import { createHash } from "node:crypto";
import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { resolveOrCreateDbUser } from "../services/ticket-minting.js";

const updateProfileSchema = z.strictObject({
  fullName: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().max(255).optional(),
  institutionName: z.string().trim().min(2).max(160).optional(),
  studentRollNo: z.string().trim().min(1).max(60).optional(),
  homeDistrict: z.string().trim().min(2).max(100).optional(),
  phoneNumber: z
    .string()
    .trim()
    .regex(/^\+[1-9][0-9]{7,14}$/, "Enter a valid mobile number in +91 format.")
    .optional(),
});

interface TicketRow {
  ticketId: string;
  serial: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  district: string;
  startsAt: string | Date;
  endsAt: string | Date;
  eventStatus: string;
  tierName: string;
  scanStatus: string;
  scannedAt: string | Date | null;
  orderId: string;
  netAmount: string | number;
  paymentMode: string;
}

interface OrderRow {
  id: string;
  eventId: string;
  eventTitle: string;
  eventSlug: string;
  venueName: string;
  district: string;
  startsAt: string | Date;
  grossAmount: string | number;
  discountAmount: string | number;
  platformFee: string | number;
  netAmount: string | number;
  paymentMode: string;
  status: string;
  createdAt: string | Date;
  ticketCount: string | number;
  firstTicketId: string | null;
  firstTicketSerial: string | null;
  tierName: string | null;
}

function toIsoString(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : String(value);
}

export const userRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/users/me/profile",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const clerkUserId = request.user?.id;
      if (!clerkUserId) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }

      const user = await resolveOrCreateDbUser(fastify.db, request.user!);

      const ticketsResult = await fastify.db.query<TicketRow>(
        `SELECT
          t.id AS "ticketId",
          t.serial::text AS "serial",
          e.id AS "eventId",
          e.title AS "eventTitle",
          e.venue_name AS "venueName",
          e.district AS "district",
          e.starts_at AS "startsAt",
          e.ends_at AS "endsAt",
          e.status AS "eventStatus",
          tt.name AS "tierName",
          t.scan_status AS "scanStatus",
          t.scanned_at AS "scannedAt",
          o.id AS "orderId",
          o.net_amount AS "netAmount",
          o.payment_mode AS "paymentMode"
        FROM public.tickets t
        JOIN public.orders o ON o.id = t.order_id
        JOIN public.events e ON e.id = t.event_id
        JOIN public.ticket_tiers tt ON tt.id = t.tier_id
        WHERE COALESCE(t.holder_user_id, o.user_id) = $1
          AND o.status = 'paid'
        ORDER BY e.starts_at DESC`,
        [user.id],
      );

      const nowMs = Date.now();
      const upcomingTickets = ticketsResult.rows
        .filter(
          (row) =>
            row.eventStatus !== "completed" &&
            row.eventStatus !== "cancelled" &&
            row.eventStatus !== "archived" &&
            Date.parse(toIsoString(row.endsAt)) >= nowMs,
        )
        .map((row) => ({
          ticketId: row.ticketId,
          serial: row.serial,
          eventId: row.eventId,
          eventTitle: row.eventTitle,
          venueName: row.venueName,
          district: row.district,
          startDateTime: toIsoString(row.startsAt),
          tierName: row.tierName,
          scanStatus: row.scanStatus,
          orderId: row.orderId,
          amountInr: Number(row.netAmount),
          paymentMode: row.paymentMode,
        }));

      const pastEvents = ticketsResult.rows
        .filter(
          (row) =>
            row.eventStatus === "completed" ||
            Date.parse(toIsoString(row.endsAt)) < nowMs,
        )
        .map((row) => ({
          ticketId: row.ticketId,
          eventId: row.eventId,
          eventTitle: row.eventTitle,
          venueName: row.venueName,
          attendedDate: toIsoString(row.startsAt),
          ...(row.scannedAt ? { scanTimestamp: toIsoString(row.scannedAt) } : {}),
          tierName: row.tierName,
          orderId: row.orderId,
          amountInr: Number(row.netAmount),
        }));

      return {
        status: "SUCCESS",
        data: {
          userId: user.id,
          clerkUserId: user.clerk_user_id,
          fullName: user.full_name,
          phone: user.phone_number ?? "",
          email: user.email ?? undefined,
          homeDistrict: user.home_district,
          institutionName: user.institution_name ?? undefined,
          studentRollNo: user.student_roll_no ?? undefined,
          role: user.role,
          memberSince: toIsoString(user.created_at),
          isStudentVerified: Boolean(user.is_student_verified),
          upcomingTickets,
          pastEvents,
        },
      };
    },
  );

  fastify.patch(
    "/api/v1/users/me/profile",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { body: updateProfileSchema },
    },
    async (request, reply) => {
      const clerkUserId = request.user?.id;
      if (!clerkUserId) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }

      const body = updateProfileSchema.parse(request.body);
      const current = await resolveOrCreateDbUser(fastify.db, request.user!);

      const nextName = body.fullName ?? current.full_name;
      const nextPhone = body.phoneNumber ?? current.phone_number;
      const nextEmail = body.email ?? current.email;
      const nextInstitution = body.institutionName ?? current.institution_name;
      const nextRollNo = body.studentRollNo ?? current.student_roll_no;
      const nextDistrict = body.homeDistrict ?? current.home_district;
      const studentFieldsChanged =
        (body.institutionName !== undefined &&
          body.institutionName !== current.institution_name) ||
        (body.studentRollNo !== undefined &&
          body.studentRollNo !== current.student_roll_no);
      const nextVerified = studentFieldsChanged
        ? false
        : Boolean(current.is_student_verified);

      let updated;
      try {
        updated = await fastify.db.query<{
          id: string;
          full_name: string;
          phone_number: string | null;
          email: string | null;
          home_district: string;
          institution_name: string | null;
          student_roll_no: string | null;
          is_student_verified: boolean;
          role: string;
          created_at: string | Date;
        }>(
          `UPDATE public.users
           SET full_name = $1,
               phone_number = $2,
               email = $3,
               institution_name = $4,
               student_roll_no = $5,
               home_district = $6,
               is_student_verified = $7
           WHERE id = $8
           RETURNING id, full_name, phone_number, email, home_district,
                     institution_name, student_roll_no, is_student_verified, role, created_at`,
          [
            nextName,
            nextPhone,
            nextEmail,
            nextInstitution,
            nextRollNo,
            nextDistrict,
            nextVerified,
            current.id,
          ],
        );
      } catch (err) {
        if (
          typeof err === "object" &&
          err !== null &&
          "code" in err &&
          (err as { code?: string }).code === "23505"
        ) {
          return reply.code(409).send({
            status: "ERROR",
            error: {
              code: "CONFLICT",
              message: "That mobile number is already linked to another Tick8's account.",
              requestId: request.id,
            },
          });
        }
        throw err;
      }
      const user = updated.rows[0];

      return {
        status: "SUCCESS",
        data: {
          userId: user?.id ?? current.id,
          fullName: user?.full_name ?? nextName,
          phone: user?.phone_number ?? nextPhone ?? "",
          email: user?.email ?? nextEmail ?? undefined,
          homeDistrict: user?.home_district ?? nextDistrict,
          institutionName: user?.institution_name ?? nextInstitution ?? undefined,
          studentRollNo: user?.student_roll_no ?? nextRollNo ?? undefined,
          isStudentVerified: user?.is_student_verified ?? nextVerified,
          role: user?.role ?? current.role,
          memberSince: toIsoString(user?.created_at ?? current.created_at),
        },
      };
    },
  );

  fastify.get(
    "/api/v1/users/me/orders",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const clerkUserId = request.user?.id;
      if (!clerkUserId) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }

      const user = await resolveOrCreateDbUser(fastify.db, request.user!);

      const ordersResult = await fastify.db.query<OrderRow>(
        `SELECT
          o.id AS "id",
          e.id AS "eventId",
          e.title AS "eventTitle",
          e.slug AS "eventSlug",
          e.venue_name AS "venueName",
          e.district AS "district",
          e.starts_at AS "startsAt",
          o.gross_amount AS "grossAmount",
          o.discount_amount AS "discountAmount",
          o.platform_fee AS "platformFee",
          o.net_amount AS "netAmount",
          o.payment_mode AS "paymentMode",
          o.status AS "status",
          o.created_at AS "createdAt",
          COUNT(t.id) FILTER (WHERE COALESCE(t.holder_user_id, o.user_id) = $1)::int AS "ticketCount",
          MIN(t.id::text) FILTER (WHERE COALESCE(t.holder_user_id, o.user_id) = $1) AS "firstTicketId",
          MIN(t.serial::text) FILTER (WHERE COALESCE(t.holder_user_id, o.user_id) = $1) AS "firstTicketSerial",
          MIN(tt.name) AS "tierName"
        FROM public.orders o
        JOIN public.events e ON e.id = o.event_id
        LEFT JOIN public.tickets t ON t.order_id = o.id
        LEFT JOIN public.ticket_tiers tt ON tt.id = t.tier_id
        WHERE o.user_id = $1
        GROUP BY o.id, e.id
        ORDER BY o.created_at DESC`,
        [user.id],
      );

      return {
        status: "SUCCESS",
        data: ordersResult.rows.map((row) => {
          const totalFeePaise = Math.round(Number(row.platformFee) * 100);
          const baseFeePaise = Math.round(totalFeePaise / 1.18);
          const gstPaise = Math.max(0, totalFeePaise - baseFeePaise);
          return {
            id: row.id,
            eventId: row.eventId,
            title: row.eventTitle,
            slug: row.eventSlug,
            venue: row.venueName,
            district: row.district,
            eventDate: toIsoString(row.startsAt),
            createdAt: toIsoString(row.createdAt),
            grossInr: Number(row.grossAmount),
            discountInr: Number(row.discountAmount),
            platformFeeInr: baseFeePaise / 100,
            gstInr: gstPaise / 100,
            amountInr: Number(row.netAmount),
            paymentMode: row.paymentMode,
            status: row.status,
            ticketCount: Number(row.ticketCount),
            ticketId: row.firstTicketId ?? "",
            ticketSerial: row.firstTicketSerial ?? "",
            tierName: row.tierName ?? "General Access",
          };
        }),
      };
    },
  );

  fastify.delete(
    "/api/v1/users/me",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const clerkUserId = request.user?.id;
      if (!clerkUserId) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }

      const userResult = await fastify.db.query<{ id: string }>(
        "SELECT id FROM public.users WHERE clerk_user_id = $1",
        [clerkUserId],
      );
      const user = userResult.rows[0];
      if (!user) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "User record not found",
            requestId: request.id,
          },
        });
      }

      // Statutory safety check: block erasure if user holds unsettled promoter cash float.
      const floatResult = await fastify.db.query<{ float_balance: string | number }>(
        `SELECT COALESCE(SUM(
          CASE WHEN ft.debit_account_id = fa.id THEN ft.amount ELSE -ft.amount END
        ), 0) AS float_balance
        FROM public.promoters p
        JOIN public.financial_accounts fa ON fa.promoter_id = p.id
          AND fa.account_type = 'promoter_cash_in_hand'
        LEFT JOIN public.financial_transfers ft
          ON ft.debit_account_id = fa.id OR ft.credit_account_id = fa.id
        WHERE p.user_id = $1`,
        [user.id],
      );
      const unsettledFloat = Number(floatResult.rows[0]?.float_balance ?? 0);
      if (unsettledFloat > 0) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "FLOAT_LIMIT_EXCEEDED",
            message: `Cannot erase account while holding ₹${unsettledFloat.toFixed(2)} in unsettled promoter cash float.`,
            requestId: request.id,
          },
        });
      }

      // Block erasure if user owns active non-completed events.
      const activeEventsResult = await fastify.db.query<{ active_count: string | number }>(
        `SELECT COUNT(*)::int AS active_count
        FROM public.events e
        JOIN public.organizations o ON o.id = e.organization_id
        WHERE o.owner_id = $1 AND e.status IN ('draft', 'upcoming', 'doors_open', 'live')`,
        [user.id],
      );
      const activeEvents = Number(activeEventsResult.rows[0]?.active_count ?? 0);
      if (activeEvents > 0) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message:
              "Cannot erase account while hosting active or upcoming events. Conclude or cancel events first.",
            requestId: request.id,
          },
        });
      }

      const redactedPhoneSuffix = createHash("sha256")
        .update(user.id)
        .digest("hex")
        .slice(0, 8)
        .replace(/[a-f]/g, (ch) => String(ch.charCodeAt(0) % 10));

      await fastify.db.query(
        `UPDATE public.users
         SET full_name = 'DELETED_USER',
             phone_number = $1,
             email = NULL,
             institution_name = NULL,
             student_roll_no = NULL,
             is_student_verified = false
         WHERE id = $2`,
        [`+9100${redactedPhoneSuffix}`, user.id],
      );

      const scrubbedTickets = await fastify.db.query<{ id: string }>(
        `UPDATE public.tickets
        SET attendee_name = 'DELETED_USER',
            attendee_phone = '+910000000000',
            attendee_roll_no = NULL
        WHERE holder_user_id = $1
           OR order_id IN (SELECT id FROM public.orders WHERE user_id = $1)
        RETURNING id`,
        [user.id],
      );

      const preservedOrders = await fastify.db.query<{ count: string | number }>(
        "SELECT COUNT(*)::int AS count FROM public.orders WHERE user_id = $1",
        [user.id],
      );

      const certificateHash = createHash("sha256")
        .update(`${user.id}:${new Date().toISOString()}:DPDP_ACT_2023_ERASURE`)
        .digest("hex");

      return {
        status: "SUCCESS",
        data: {
          erasedUserId: user.id,
          certificateHash,
          ticketsAnonymized: scrubbedTickets.rowCount ?? scrubbedTickets.rows.length,
          financialRecordsPreserved: Number(preservedOrders.rows[0]?.count ?? 0),
          erasedAt: new Date().toISOString(),
        },
      };
    },
  );
};
