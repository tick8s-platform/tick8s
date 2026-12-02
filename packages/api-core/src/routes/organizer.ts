import { createHash, createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import {
  PREBUILT_DEPARTMENTS,
  cloudinarySignatureRequestSchema,
  createDepartmentWorkstreamSchema,
  createTeamInviteSchema,
  eventCreationSchema,
  issueCompTicketSchema,
  quickCreateEventSchema,
  updateDepartmentTogglesSchema,
  updateEventDetailsSchema,
  verifyHandshakeSchema,
} from "@tick8s/types";
import { z } from "zod";
import type { FastifyInstance, FastifyPluginAsync, FastifyRequest } from "fastify";
import { generateNocPdf } from "../services/noc-pdf.js";
import { signCloudinaryUpload } from "../services/cloudinary.js";
import { requireRoles } from "../plugins/auth.js";
import {
  mintTicketsForOrder,
  resolveOrCreateDbUser,
  withDbTransaction,
} from "../services/ticket-minting.js";
import { resolveAuthenticatedIdentity } from "../services/department-access.js";

function toSlug(input: string, fallback: string): string {
  const base = input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 88)
    .replace(/-+$/g, "");
  return base || fallback;
}

async function verifyEventHostAccess(
  fastify: FastifyInstance,
  request: FastifyRequest,
  eventId: string,
): Promise<{ dbUserId: string; role: string }> {
  const { dbUserId, role } = await resolveAuthenticatedIdentity(fastify, request);

  if (role === "admin") {
    return { dbUserId, role: "admin" };
  }

  const accessRes = await fastify.db.query(
    `SELECT 1
     FROM public.events e
     JOIN public.organizations o ON o.id = e.organization_id
     LEFT JOIN public.organization_members om
       ON om.organization_id = o.id AND om.user_id = $2
     WHERE e.id = $1
       AND (o.owner_id = $2 OR om.user_id = $2)`,
    [eventId, dbUserId],
  );

  if (!accessRes.rows[0]) {
    throw Object.assign(
      new Error("You do not have organizer access to this event"),
      {
        statusCode: 403,
        code: "FORBIDDEN",
      },
    );
  }

  return { dbUserId, role };
}

async function verifyWorkspaceAccess(
  fastify: FastifyInstance,
  request: FastifyRequest,
  organizationId: string,
  requireAdmin = false,
): Promise<{ dbUserId: string }> {
  const { dbUserId, role } = await resolveAuthenticatedIdentity(fastify, request);
  if (role === "admin") {
    return { dbUserId };
  }
  const accessRes = await fastify.db.query(
    `SELECT 1
     FROM public.organizations o
     LEFT JOIN public.organization_members om
       ON om.organization_id = o.id AND om.user_id = $2
     WHERE o.id = $1
       AND (
         o.owner_id = $2 OR
         ${requireAdmin ? "om.role = 'admin'" : "om.user_id IS NOT NULL"}
       )
     LIMIT 1`,
    [organizationId, dbUserId],
  );
  if (!accessRes.rows[0]) {
    throw Object.assign(
      new Error("You do not have permission for this organization workspace"),
      { statusCode: 403, code: "FORBIDDEN" },
    );
  }
  return { dbUserId };
}

export const organizerRoutes: FastifyPluginAsync = async (fastify) => {
  // 1. List Host Workspaces
  fastify.get(
    "/api/v1/organizer/workspaces",
    {
      preHandler: async (request) => fastify.authenticate(request),
    },
    async (request) => {
      const { dbUserId: resolvedUserId } = await resolveAuthenticatedIdentity(fastify, request);
      const dbUser = { id: resolvedUserId };

      const workspacesRes = await fastify.db.query(
        `SELECT 
           o.id,
           o.clerk_org_id AS "clerkOrgId",
           o.name,
           o.slug,
           NULL::text AS "logoUrl",
           CASE WHEN o.owner_id = $1 THEN 'owner' ELSE COALESCE(om.role, 'member') END AS role,
           COUNT(DISTINCT e.id)::int AS "activeEventsCount",
           COALESCE(SUM(tt.seats_sold), 0)::int AS "totalTicketsSold",
           COALESCE(SUM(tt.seats_sold * tt.price_inr), 0)::float AS "grossRevenueInr"
         FROM public.organizations o
         LEFT JOIN public.organization_members om ON om.organization_id = o.id AND om.user_id = $1
         LEFT JOIN public.events e ON e.organization_id = o.id
         LEFT JOIN public.ticket_tiers tt ON tt.event_id = e.id
         WHERE o.owner_id = $1 OR om.user_id = $1
         GROUP BY o.id, o.clerk_org_id, o.name, o.slug, o.owner_id, om.role
         ORDER BY o.name ASC`,
        [dbUser.id],
      );

      return {
        status: "SUCCESS",
        data: workspacesRes.rows,
      };
    },
  );

  // 2. List Host Events (optional organizationId filter)
  fastify.get(
    "/api/v1/organizer/events",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: {
        querystring: z.object({
          organizationId: z.string().uuid().optional(),
        }),
      },
    },
    async (request) => {
      const authUser = request.user!;
      const dbUser = await resolveOrCreateDbUser(fastify.db, authUser);
      const query = request.query as { organizationId?: string };

      const eventsRes = await fastify.db.query(
        `SELECT 
           e.id,
           e.organization_id AS "organizationId",
           e.slug,
           e.title,
           e.description,
           e.status,
           e.category,
           to_char(e.starts_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "startsAt",
           to_char(e.ends_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "endsAt",
           CASE WHEN e.doors_open_at IS NOT NULL THEN to_char(e.doors_open_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') ELSE NULL END AS "doorsOpenAt",
           e.venue_name AS "venueName",
           e.venue_address AS "venueAddress",
           e.district,
           e.state,
           e.poster_url AS "posterUrl",
           e.hero_url AS "heroUrl",
           COALESCE(SUM(tt.seats_sold), 0)::int AS "ticketsSold",
           COALESCE(SUM(tt.total_capacity), 0)::int AS "totalCapacity",
           COALESCE(SUM(tt.seats_sold * tt.price_inr), 0)::float AS "grossRevenueInr",
           COALESCE(
             json_agg(
               json_build_object(
                 'id', tt.id,
                 'name', tt.name,
                 'priceInr', tt.price_inr::float,
                 'seatsSold', tt.seats_sold,
                 'totalCapacity', tt.total_capacity
               )
             ) FILTER (WHERE tt.id IS NOT NULL),
             '[]'::json
           ) AS tiers
         FROM public.events e
         JOIN public.organizations o ON o.id = e.organization_id
         LEFT JOIN public.organization_members om ON om.organization_id = o.id AND om.user_id = $1
         LEFT JOIN public.ticket_tiers tt ON tt.event_id = e.id
         WHERE (o.owner_id = $1 OR om.user_id = $1 OR $2 = 'admin')
           AND ($3::uuid IS NULL OR e.organization_id = $3::uuid)
         GROUP BY e.id
         ORDER BY e.starts_at DESC`,
        [dbUser.id, dbUser.role, query.organizationId ?? null],
      );

      return {
        status: "SUCCESS",
        data: eventsRes.rows,
      };
    },
  );

  // 3. Event Operations Summary & Metrics Rollup
  fastify.get(
    "/api/v1/organizer/events/:id/summary",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: z.object({ id: z.string().uuid() }) },
    },
    async (request, reply) => {
      const { id: eventId } = request.params as { id: string };
      await verifyEventHostAccess(fastify, request, eventId);

      const eventRes = await fastify.db.query(
        `SELECT 
           e.id,
           e.title,
           e.slug,
           e.status,
           to_char(e.starts_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "startsAt",
           to_char(e.ends_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "endsAt",
           CASE WHEN e.doors_open_at IS NOT NULL THEN to_char(e.doors_open_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') ELSE NULL END AS "doorsOpenAt",
           e.venue_name AS "venueName",
           e.district,
           COALESCE(SUM(tt.total_capacity), 0)::int AS "totalCapacity",
           COALESCE(SUM(tt.seats_sold), 0)::int AS "ticketsSold",
           COALESCE(SUM(tt.seats_sold * tt.price_inr), 0)::float AS "grossRevenueInr",
           COALESCE(
             json_agg(
               json_build_object(
                 'id', tt.id,
                 'name', tt.name,
                 'priceInr', tt.price_inr::float,
                 'seatsSold', tt.seats_sold,
                 'totalCapacity', tt.total_capacity
               )
             ) FILTER (WHERE tt.id IS NOT NULL),
             '[]'::json
           ) AS tiers
         FROM public.events e
         LEFT JOIN public.ticket_tiers tt ON tt.event_id = e.id
         WHERE e.id = $1
         GROUP BY e.id`,
        [eventId],
      );

      const eventRow = eventRes.rows[0];
      if (!eventRow) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Event not found",
            requestId: request.id,
          },
        });
      }

      const scansRes = await fastify.db.query(
        `SELECT COUNT(t.id)::int AS "scannedCount"
         FROM public.tickets t
         WHERE t.event_id = $1 AND t.scan_status = 'scanned'`,
        [eventId],
      );
      const scannedCount = Number(scansRes.rows[0]?.scannedCount ?? 0);

      const cashRes = await fastify.db.query(
        `SELECT 
           COALESCE(SUM(pcl.amount_collected - pcl.amount_remitted), 0)::float AS "cashFloatingInr",
           COALESCE(SUM(pcl.amount_remitted), 0)::float AS "cashInSafeInr"
         FROM public.promoter_cash_ledger pcl
         JOIN public.promoters p ON p.id = pcl.promoter_id
         WHERE p.event_id = $1`,
        [eventId],
      );
      const cashRow = cashRes.rows[0] ?? {
        cashFloatingInr: 0,
        cashInSafeInr: 0,
      };

      const countersRes = await fastify.db.query(
        `SELECT 
           (SELECT COUNT(p.id)::int FROM public.promoters p WHERE p.event_id = $1 AND p.is_active = true) AS "activePromotersCount",
           (SELECT COUNT(gs.id)::int FROM public.gate_scanners gs WHERE gs.event_id = $1 AND gs.is_active = true) AS "activeBouncersCount"`,
        [eventId],
      );
      const counters = countersRes.rows[0] ?? {
        activePromotersCount: 0,
        activeBouncersCount: 0,
      };

      const grossRevenueInr = Number(eventRow.grossRevenueInr ?? 0);
      // Net payout = Gross - 2.5% fee - 18% GST on that 2.5% fee (~2.95% total deduction)
      const platformFee = grossRevenueInr * 0.025;
      const gstOnFee = platformFee * 0.18;
      const netPayoutInr = Math.max(0, grossRevenueInr - platformFee - gstOnFee);

      const recentOrders = await fastify.db.query(
        `SELECT 
           to_char(o.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS timestamp,
           o.quantity,
           (o.total_paise / 100.0)::float AS "amountInr",
           COALESCE(tt.name, 'General Entry') AS "tierName",
           CASE 
             WHEN o.payment_method = 'comp_vip' THEN 'comp_vip'
             WHEN o.promoter_id IS NOT NULL THEN 'promoter_cash'
             ELSE 'online_upi'
           END AS channel
         FROM public.orders o
         LEFT JOIN public.ticket_tiers tt ON tt.id = o.tier_id
         WHERE o.event_id = $1 AND o.status = 'paid'
         ORDER BY o.created_at DESC
         LIMIT 10`,
        [eventId],
      );

      return {
        status: "SUCCESS",
        data: {
          eventId: eventRow.id,
          title: eventRow.title,
          slug: eventRow.slug,
          status: eventRow.status,
          startsAt: eventRow.startsAt,
          endsAt: eventRow.endsAt,
          doorsOpenAt: eventRow.doorsOpenAt,
          venueName: eventRow.venueName,
          district: eventRow.district,
          totalCapacity: Number(eventRow.totalCapacity ?? 0),
          ticketsSold: Number(eventRow.ticketsSold ?? 0),
          scannedCount,
          grossRevenueInr,
          netPayoutInr: Math.round(netPayoutInr * 100) / 100,
          cashFloatingInr: Number(cashRow.cashFloatingInr ?? 0),
          cashInSafeInr: Number(cashRow.cashInSafeInr ?? 0),
          activePromotersCount: Number(counters.activePromotersCount ?? 0),
          activeBouncersCount: Number(counters.activeBouncersCount ?? 0),
          tiers: eventRow.tiers,
          recentSales: recentOrders.rows,
        },
      };
    },
  );

  // 4. Live Gate Ingress & Capacity HUD
  fastify.get(
    "/api/v1/organizer/events/:id/live-stats",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: z.object({ id: z.string().uuid() }) },
    },
    async (request) => {
      const { id: eventId } = request.params as { id: string };
      await verifyEventHostAccess(fastify, request, eventId);

      const capacityRes = await fastify.db.query(
        `SELECT 
           COALESCE(SUM(tt.total_capacity), 0)::int AS "totalCapacity",
           (SELECT COUNT(t.id)::int FROM public.tickets t WHERE t.event_id = $1 AND t.scan_status = 'scanned') AS "currentInsideVenue",
           (SELECT COUNT(sl.id)::int 
            FROM public.scan_logs sl 
            JOIN public.tickets t ON t.id = sl.ticket_id 
            WHERE t.event_id = $1 AND sl.scanned_at >= now() - interval '5 minutes') / 5 AS "ingressVelocityPerMinute"
         FROM public.ticket_tiers tt
         WHERE tt.event_id = $1`,
        [eventId],
      );
      const capRow = capacityRes.rows[0] ?? {
        totalCapacity: 0,
        currentInsideVenue: 0,
        ingressVelocityPerMinute: 0,
      };

      const gatesRes = await fastify.db.query(
        `SELECT 
           gs.id AS "gateId",
           gs.gate_name AS "gateName",
           COALESCE(COUNT(sl.id) FILTER (WHERE sl.scan_result = 'valid'), 0)::int AS "totalScanned",
           COALESCE(COUNT(sl.id) FILTER (WHERE sl.scan_result = 'valid' AND sl.scanned_at >= now() - interval '5 minutes'), 0)::int / 5 AS "currentSpeedPerMin",
           COUNT(DISTINCT gs.bouncer_id)::int AS "activeBouncersCount",
           (gs.is_active AND (gs.last_synced_at IS NULL OR gs.last_synced_at >= now() - interval '15 minutes')) AS "bleMeshHealthy"
         FROM public.gate_scanners gs
         LEFT JOIN public.scan_logs sl ON sl.scanner_id = gs.id
         WHERE gs.event_id = $1
         GROUP BY gs.id, gs.gate_name, gs.is_active, gs.last_synced_at`,
        [eventId],
      );

      const incidentsRes = await fastify.db.query(
        `SELECT
           sl.id,
           to_char(sl.scanned_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS timestamp,
           CASE 
             WHEN sl.scan_result = 'valid' THEN 'VALID_ENTRY'
             WHEN sl.scan_result = 'duplicate' THEN 'DUPLICATE_REJECTED'
             WHEN sl.scan_result = 'invalid_signature' THEN 'INVALID_TOKEN'
             ELSE 'MANUAL_OVERRIDE'
           END AS type,
           COALESCE('T8-' || t.serial::text, 'T8-PASS') AS "ticketSerialNumber",
           COALESCE(gs.gate_name, 'Gate 1') AS "gateName",
           COALESCE(t.attendee_name, 'Attendee') AS "attendeeName"
         FROM public.scan_logs sl
         JOIN public.tickets t ON t.id = sl.ticket_id
         LEFT JOIN public.gate_scanners gs ON gs.id = sl.scanner_id
         WHERE t.event_id = $1
         ORDER BY sl.scanned_at DESC
         LIMIT 20`,
        [eventId],
      );

      return {
        status: "SUCCESS",
        data: {
          eventId,
          totalCapacity: Number(capRow.totalCapacity ?? 0),
          currentInsideVenue: Number(capRow.currentInsideVenue ?? 0),
          ingressVelocityPerMinute: Number(capRow.ingressVelocityPerMinute ?? 0),
          gates: gatesRes.rows,
          recentIncidents: incidentsRes.rows,
        },
      };
    },
  );

  // 5. Promoter Quotas & Cash Float Ledger
  fastify.get(
    "/api/v1/organizer/events/:id/promoters",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: z.object({ id: z.string().uuid() }) },
    },
    async (request) => {
      const { id: eventId } = request.params as { id: string };
      await verifyEventHostAccess(fastify, request, eventId);

      const promotersRes = await fastify.db.query(
        `SELECT
           p.id,
           p.user_id AS "userId",
           COALESCE(u.full_name, 'Campus Ambassador') AS name,
           COALESCE(u.phone_number, '') AS phone,
           u.email AS email,
           p.referral_code AS "referralCode",
           COALESCE(COUNT(DISTINCT o.id) FILTER (WHERE o.status = 'paid'), 0)::int AS "ticketsSold",
           COALESCE(SUM(pcl.amount_collected), 0)::float AS "cashCollectedInr",
           COALESCE(SUM(pcl.amount_collected - pcl.amount_remitted), 0)::float AS "currentFloatInr",
           p.max_daily_float::float AS "maxDailyFloatInr",
           COALESCE(SUM(pcl.amount_collected) * (p.commission_rate_percent / 100), 0)::float AS "commissionEarnedInr",
           p.commission_rate_percent::float AS "commissionRatePercent",
           p.is_active AS "isActive",
           CASE WHEN MAX(pcl.created_at) IS NOT NULL 
             THEN to_char(MAX(pcl.created_at), 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"')
             ELSE NULL 
           END AS "lastActiveAt"
         FROM public.promoters p
         JOIN public.users u ON u.id = p.user_id
         LEFT JOIN public.orders o ON o.promoter_id = p.id
         LEFT JOIN public.promoter_cash_ledger pcl ON pcl.promoter_id = p.id
         WHERE p.event_id = $1
         GROUP BY p.id, p.user_id, u.full_name, u.phone_number, u.email, p.referral_code, p.max_daily_float, p.commission_rate_percent, p.is_active
         ORDER BY "cashCollectedInr" DESC`,
        [eventId],
      );

      return {
        status: "SUCCESS",
        data: promotersRes.rows,
      };
    },
  );

  // 6. Attendee Directory with Filters & Pagination
  fastify.get(
    "/api/v1/organizer/events/:id/attendees",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: {
        params: z.object({ id: z.string().uuid() }),
        querystring: z.object({
          page: z.coerce.number().int().positive().default(1),
          limit: z.coerce.number().int().positive().max(100).default(50),
          search: z.string().trim().optional(),
          tierId: z.string().uuid().optional(),
          status: z.enum(["valid", "scanned", "revoked"]).optional(),
        }),
      },
    },
    async (request) => {
      const { id: eventId } = request.params as { id: string };
      await verifyEventHostAccess(fastify, request, eventId);
      const query = request.query as {
        page: number;
        limit: number;
        search?: string;
        tierId?: string;
        status?: string;
      };
      const offset = (query.page - 1) * query.limit;

      const attendeesRes = await fastify.db.query(
        `SELECT
           t.id AS "ticketId",
           t.order_id AS "orderId",
           'T8-' || t.serial::text AS "serialNumber",
           t.attendee_name AS "attendeeName",
           t.attendee_phone AS "attendeePhone",
           u.student_roll_no AS "attendeeRollNo",
           u.institution_name AS "attendeeInstitution",
           tt.id AS "tierId",
           tt.name AS "tierName",
           tt.price_inr::float AS "tierPriceInr",
           t.scan_status AS status,
           CASE WHEN t.scanned_at IS NOT NULL THEN to_char(t.scanned_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') ELSE NULL END AS "scannedAt",
           NULL::text AS "scannedGate",
           to_char(t.created_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "issuedAt",
           COALESCE(o.payment_method, 'online_upi') AS "paymentMethod"
         FROM public.tickets t
         JOIN public.ticket_tiers tt ON tt.id = t.tier_id
         JOIN public.orders o ON o.id = t.order_id
         LEFT JOIN public.users u ON u.id = t.holder_user_id
         WHERE t.event_id = $1
           AND ($2::text IS NULL OR t.attendee_name ILIKE '%' || $2 || '%' OR t.attendee_phone ILIKE '%' || $2 || '%' OR t.serial::text ILIKE '%' || $2 || '%')
           AND ($3::uuid IS NULL OR tt.id = $3::uuid)
           AND ($4::text IS NULL OR t.scan_status = $4)
         ORDER BY t.created_at DESC
         LIMIT $5 OFFSET $6`,
        [
          eventId,
          query.search ?? null,
          query.tierId ?? null,
          query.status ?? null,
          query.limit,
          offset,
        ],
      );

      const countRes = await fastify.db.query(
        `SELECT COUNT(t.id)::int AS "totalCount"
         FROM public.tickets t
         JOIN public.ticket_tiers tt ON tt.id = t.tier_id
         WHERE t.event_id = $1
           AND ($2::text IS NULL OR t.attendee_name ILIKE '%' || $2 || '%' OR t.attendee_phone ILIKE '%' || $2 || '%' OR t.serial::text ILIKE '%' || $2 || '%')
           AND ($3::uuid IS NULL OR tt.id = $3::uuid)
           AND ($4::text IS NULL OR t.scan_status = $4)`,
        [
          eventId,
          query.search ?? null,
          query.tierId ?? null,
          query.status ?? null,
        ],
      );

      return {
        status: "SUCCESS",
        data: {
          items: attendeesRes.rows,
          total: Number(countRes.rows[0]?.totalCount ?? 0),
          page: query.page,
          limit: query.limit,
        },
      };
    },
  );

  // 7. Issue Immediate Complimentary / VIP Pass
  fastify.post(
    "/api/v1/organizer/events/:id/comp-ticket",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: {
        params: z.object({ id: z.string().uuid() }),
        body: issueCompTicketSchema,
      },
    },
    async (request, reply) => {
      const { id: eventId } = request.params as { id: string };
      const body = issueCompTicketSchema.parse(request.body);
      const { dbUserId } = await verifyEventHostAccess(
        fastify,
        request,
        eventId,
      );

      const minted = await withDbTransaction(fastify.db, async (tx) => {
        const tierRes = await tx.query<{
          id: string;
          name: string;
          seats_sold: number;
          total_capacity: number;
        }>(
          `SELECT id, name, seats_sold, total_capacity
           FROM public.ticket_tiers
           WHERE id = $1 AND event_id = $2
           FOR UPDATE`,
          [body.tierId, eventId],
        );
        const tier = tierRes.rows[0];
        if (!tier) {
          throw Object.assign(new Error("Selected ticket tier not found"), {
            statusCode: 404,
            code: "NOT_FOUND",
          });
        }
        if (tier.seats_sold >= tier.total_capacity) {
          throw Object.assign(
            new Error("Ticket tier capacity is fully exhausted"),
            {
              statusCode: 409,
              code: "INSUFFICIENT_SEAT_INVENTORY",
            },
          );
        }

        const orderId = randomUUID();
        await tx.query(
          `INSERT INTO public.orders (
             id, event_id, user_id, tier_id, quantity, gross_paise,
             platform_fee_paise, gst_paise, total_paise, status, payment_method
           ) VALUES (
             $1, $2, $3, $4, 1, 0, 0, 0, 0, 'paid', 'comp_vip'
           )`,
          [orderId, eventId, dbUserId, tier.id],
        );

        const [ticketId] = await mintTicketsForOrder({
          db: tx,
          orderId,
          eventId,
          tierId: tier.id,
          quantity: 1,
          attendeeName: body.attendeeName,
          attendeePhone: body.attendeePhone,
          holderUserId: dbUserId,
        });

        await tx.query(
          `UPDATE public.ticket_tiers
           SET seats_sold = seats_sold + 1
           WHERE id = $1`,
          [tier.id],
        );

        const ticketRes = await tx.query<{
          id: string;
          serial: string;
          scan_status: string;
          created_at: string;
        }>(
          `SELECT id, serial::text, scan_status, created_at
           FROM public.tickets
           WHERE id = $1`,
          [ticketId],
        );
        const ticketRow = ticketRes.rows[0]!;

        return {
          ticketId: ticketRow.id,
          orderId,
          serialNumber: `T8-${ticketRow.serial}`,
          attendeeName: body.attendeeName,
          attendeePhone: body.attendeePhone,
          tierName: tier.name,
          status: ticketRow.scan_status,
          issuedAt: ticketRow.created_at,
        };
      });

      return reply.code(201).send({
        status: "SUCCESS",
        data: minted,
      });
    },
  );

  fastify.post(
    "/api/v1/organizer/uploads/cloudinary-signature",
    {
      preHandler: async (request) => fastify.authenticate(request),
      config: { rateLimit: { max: 20, timeWindow: "1 minute" } },
      schema: { body: cloudinarySignatureRequestSchema },
    },
    async (request, reply) => {
      const body = cloudinarySignatureRequestSchema.parse(request.body);
      if (
        body.folder === "artists" &&
        request.user?.role !== "organizer" &&
        request.user?.role !== "admin"
      ) {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message: "Organizer or admin role required for artist media uploads",
            requestId: request.id,
          },
        });
      }
      try {
        const signed = signCloudinaryUpload(body.folder);
        return {
          status: "SUCCESS",
          data: signed,
        };
      } catch (error) {
        const statusCode =
          typeof error === "object" &&
          error !== null &&
          "statusCode" in error &&
          error.statusCode === 503
            ? 503
            : 500;
        const message =
          error instanceof Error
            ? error.message
            : "Cloudinary upload credentials are not configured";
        return reply.code(statusCode).send({
          status: "ERROR",
          error: {
            code: "INTERNAL_ERROR",
            message,
            requestId: request.id,
          },
        });
      }
    },
  );

  fastify.post(
    "/api/v1/organizer/events",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { body: quickCreateEventSchema },
    },
    async (request, reply) => {
      const body = quickCreateEventSchema.parse(request.body);
      const authUser = request.user!;

      const created = await withDbTransaction(fastify.db, async (tx) => {
        const dbUser = await resolveOrCreateDbUser(tx, authUser);

        const existingOrg = await tx.query<{ id: string }>(
          `SELECT o.id
           FROM public.organizations o
           LEFT JOIN public.organization_members om
             ON om.organization_id = o.id AND om.user_id = $1
           WHERE (o.owner_id = $1 OR om.user_id = $1)
             AND ($2::uuid IS NULL OR o.id = $2::uuid)
           ORDER BY o.created_at ASC
           LIMIT 1`,
          [dbUser.id, body.organizationId ?? null],
        );

        let organizationId = existingOrg.rows[0]?.id;
        if (!organizationId) {
          const workspaceLabel =
            body.organizerName?.trim() ||
            (dbUser.full_name && dbUser.full_name !== "Tick8s Attendee"
              ? dbUser.full_name
              : "Tick8s Host Workspace");
          const suffix = randomBytes(3).toString("hex");
          const orgSlug = `${toSlug(workspaceLabel, "host-workspace")}-${suffix}`.slice(
            0,
            100,
          );
          const clerkOrgId = `local_org_${dbUser.id.replace(/-/g, "").slice(0, 12)}_${suffix}`;

          const insertedOrg = await tx.query<{ id: string }>(
            `INSERT INTO public.organizations (clerk_org_id, owner_id, name, slug)
             VALUES ($1, $2, $3, $4)
             RETURNING id`,
            [clerkOrgId, dbUser.id, workspaceLabel.slice(0, 255), orgSlug],
          );
          organizationId = insertedOrg.rows[0]?.id;
          if (!organizationId) {
            throw new Error("Failed to provision host workspace");
          }

          await tx.query(
            `INSERT INTO public.organization_members (organization_id, user_id, role)
             VALUES ($1, $2, 'admin')
             ON CONFLICT (organization_id, user_id) DO NOTHING`,
            [organizationId, dbUser.id],
          );

          await tx.query(
            `UPDATE public.users
             SET role = 'organizer'
             WHERE id = $1 AND role = 'customer'`,
            [dbUser.id],
          );
        }

        const baseSlug = toSlug(body.title, "tick8s-event");
        const slugProbe = await tx.query<{ id: string }>(
          "SELECT id FROM public.events WHERE slug = $1 LIMIT 1",
          [baseSlug],
        );
        const finalSlug = slugProbe.rows[0]
          ? `${baseSlug.slice(0, 92)}-${randomBytes(3).toString("hex")}`
          : baseSlug;

        const doorsOpenAt = body.doorsOpenAt ?? body.startsAt;
        const venueAddress =
          body.venueAddress?.trim() ||
          `${body.venueName}, ${body.district}, ${body.state}`;
        const posterUrl = body.posterUrl ?? null;
        const tags = body.showFormat === "recurring" ? ["recurring"] : [];

        const insertedEvent = await tx.query<{
          id: string;
          slug: string;
          status: string;
        }>(
          `INSERT INTO public.events (
             organization_id, slug, title, description, district, state,
             venue_name, venue_address, doors_open_at, starts_at, ends_at,
             status, category, poster_url, hero_url, tags
           ) VALUES (
             $1, $2, $3, $4, $5, $6,
             $7, $8, $9, $10, $11,
             'upcoming', $12, $13, $14, $15
           )
           RETURNING id, slug, status`,
          [
            organizationId,
            finalSlug,
            body.title,
            body.description,
            body.district,
            body.state,
            body.venueName,
            venueAddress,
            doorsOpenAt,
            body.startsAt,
            body.endsAt,
            body.category,
            posterUrl,
            posterUrl,
            tags,
          ],
        );
        const eventRow = insertedEvent.rows[0];
        if (!eventRow) {
          throw new Error("Failed to insert event");
        }

        const insertedTier = await tx.query<{ id: string }>(
          `INSERT INTO public.ticket_tiers (
             event_id, name, description, price_inr, total_capacity, max_per_order
           ) VALUES ($1, $2, $3, $4, $5, $6)
           RETURNING id`,
          [
            eventRow.id,
            "General Entry",
            "Instant UPI & offline QR gate pass",
            body.ticketPriceInr,
            body.ticketCapacity,
            Math.min(10, body.ticketCapacity),
          ],
        );
        const tierId = insertedTier.rows[0]?.id;
        if (!tierId) {
          throw new Error("Failed to insert default ticket tier");
        }

        return {
          eventId: eventRow.id,
          organizationId,
          slug: eventRow.slug,
          tierId,
          status: eventRow.status,
        };
      });

      return reply.code(201).send({
        status: "SUCCESS",
        data: created,
      });
    },
  );
  fastify.post(
    "/api/v1/organizer/settlement/verify-otp",
    {
      preHandler: requireRoles("organizer", "admin"),
      schema: { body: verifyHandshakeSchema },
    },
    async (request, reply) => {
      const body = verifyHandshakeSchema.parse(request.body);
      const otpSecret = process.env.SETTLEMENT_OTP_SECRET?.trim();
      if (!otpSecret) {
        return reply.code(503).send({
          status: "ERROR",
          error: {
            code: "INTERNAL_ERROR",
            message: "Settlement OTP verification is not configured",
            requestId: request.id,
          },
        });
      }

      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user!);
      const transferRes = await fastify.db.query<{
        id: string;
        organization_id: string;
      }>(
        `SELECT ft.id, ft.organization_id
         FROM public.financial_transfers ft
         JOIN public.organizations o ON o.id = ft.organization_id
         LEFT JOIN public.organization_members om
           ON om.organization_id = o.id AND om.user_id = $2
         WHERE ft.id = $1
           AND (o.owner_id = $2 OR om.role IN ('admin', 'finance'))
         LIMIT 1`,
        [body.settlementId, dbUser.id],
      );
      const settlement = transferRes.rows[0];
      if (!settlement) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Settlement transfer not found for your organization",
            requestId: request.id,
          },
        });
      }

      const digest = createHmac("sha256", otpSecret)
        .update(`${settlement.id}:${settlement.organization_id}`)
        .digest();
      const expectedCode = String(digest.readUInt32BE(0) % 1_000_000).padStart(
        6,
        "0",
      );
      const expectedBuf = Buffer.from(expectedCode, "utf8");
      const providedBuf = Buffer.from(body.otp, "utf8");
      if (
        expectedBuf.byteLength !== providedBuf.byteLength ||
        !timingSafeEqual(expectedBuf, providedBuf)
      ) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Invalid settlement handshake OTP",
            requestId: request.id,
          },
        });
      }

      return {
        status: "SUCCESS",
        data: { settlementId: settlement.id, reconciled: true },
      };
    },
  );
  fastify.post(
    "/api/v1/organizer/compliance/generate-noc-pdf",
    {
      preHandler: requireRoles("organizer", "admin"),
      schema: {
        body: eventCreationSchema.extend({
          expectedAttendees: z.number().int().positive().max(100000),
          securityDeployment: z.string().min(1).max(2000),
          organizerName: z.string().min(1).max(255),
          authority: z.enum(["police", "sdo"]),
        }),
      },
    },
    async (request, reply) => {
      const body = request.body as z.infer<typeof eventCreationSchema> & {
        expectedAttendees: number;
        securityDeployment: string;
        organizerName: string;
        authority: "police" | "sdo";
      };
      const pdf = await generateNocPdf({
        eventTitle: body.title,
        venueName: body.venueName,
        venueAddress: body.venueAddress,
        startsAt: body.startsAt,
        expectedAttendees: body.expectedAttendees,
        securityDeployment: body.securityDeployment,
        organizerName: body.organizerName,
        authority: body.authority,
      });
      return reply
        .type("application/pdf")
        .header("content-disposition", 'attachment; filename="tick8s-noc.pdf"')
        .send(pdf);
    },
  );

  // Host OS: Project Plan Tasks
  fastify.get(
    "/api/v1/organizer/events/:eventId/plan-tasks",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const res = await fastify.db.query<{
        id: string;
        eventId: string;
        workstream: string;
        title: string;
        status: "pending" | "in_progress" | "overdue" | "blocked" | "completed";
        severity: "low" | "medium" | "high" | "critical";
        assigneeName: string;
        dueLabel: string;
      }>(
        `SELECT pt.id, pt.event_id AS "eventId", pw.name AS workstream, pt.title, pt.status, pt.severity,
                COALESCE(u.full_name, 'Unassigned') AS "assigneeName",
                COALESCE(to_char(pt.due_at, 'DD Mon · HH24:MI'), 'Show Week') AS "dueLabel"
         FROM public.project_tasks pt
         JOIN public.project_workstreams pw ON pw.id = pt.workstream_id AND pw.event_id = pt.event_id
         LEFT JOIN public.users u ON u.id = pt.assignee_id
         WHERE pt.event_id = $1
         ORDER BY pt.created_at DESC`,
        [eventId],
      );

      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/plan-tasks",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const body = z
        .strictObject({
          title: z.string().min(2).max(255),
          workstream: z.string().min(2).max(100),
          severity: z.enum(["low", "medium", "high", "critical"]).default("medium"),
          status: z
            .enum(["pending", "in_progress", "overdue", "blocked", "completed"])
            .default("pending"),
          assigneeName: z.string().min(1).max(120).optional(),
          dueLabel: z.string().min(1).max(60).optional(),
        })
        .parse(request.body);

      const wsRes = await fastify.db.query<{ id: string }>(
        `INSERT INTO public.project_workstreams (event_id, name)
         VALUES ($1, $2)
         ON CONFLICT (event_id, name) DO UPDATE SET name = EXCLUDED.name
         RETURNING id`,
        [eventId, body.workstream],
      );
      const wsId = wsRes.rows[0]!.id;

      const taskRes = await fastify.db.query<{ id: string }>(
        `INSERT INTO public.project_tasks (event_id, workstream_id, title, status, severity)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id`,
        [eventId, wsId, body.title, body.status, body.severity],
      );

      return reply.code(201).send({
        status: "SUCCESS",
        data: {
          id: taskRes.rows[0]!.id,
          eventId,
          workstream: body.workstream,
          title: body.title,
          status: body.status,
          severity: body.severity,
          assigneeName: body.assigneeName ?? "Production Lead",
          dueLabel: body.dueLabel ?? "This Week",
        },
      });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/plan-tasks/:taskId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, taskId } = z
        .strictObject({ eventId: z.string().uuid(), taskId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const body = z
        .strictObject({
          status: z
            .enum(["pending", "in_progress", "overdue", "blocked", "completed"])
            .optional(),
          title: z.string().min(2).max(255).optional(),
          workstream: z.string().min(2).max(100).optional(),
          severity: z.enum(["low", "medium", "high", "critical"]).optional(),
        })
        .parse(request.body);

      let workstreamId: string | undefined;
      if (body.workstream) {
        const wsRes = await fastify.db.query<{ id: string }>(
          `INSERT INTO public.project_workstreams (event_id, name)
           VALUES ($1, $2)
           ON CONFLICT (event_id, name) DO UPDATE SET name = EXCLUDED.name
           RETURNING id`,
          [eventId, body.workstream],
        );
        workstreamId = wsRes.rows[0]?.id;
      }

      await fastify.db.query(
        `UPDATE public.project_tasks
         SET status = COALESCE($1, status),
             title = COALESCE($2, title),
             workstream_id = COALESCE($3, workstream_id),
             severity = COALESCE($4, severity),
             updated_at = now()
         WHERE id = $5 AND event_id = $6`,
        [
          body.status ?? null,
          body.title ?? null,
          workstreamId ?? null,
          body.severity ?? null,
          taskId,
          eventId,
        ],
      );

      return { status: "SUCCESS", data: { id: taskId, ...body } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/plan-tasks/:taskId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, taskId } = z
        .strictObject({ eventId: z.string().uuid(), taskId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.project_tasks WHERE id = $1 AND event_id = $2`,
        [taskId, eventId],
      );
      return { status: "SUCCESS", data: { id: taskId, deleted: true } };
    },
  );

  // Host OS: Sponsors
  fastify.get(
    "/api/v1/organizer/events/:eventId/sponsors",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const res = await fastify.db.query(
        `SELECT id, event_id AS "eventId", brand_name AS "brandName", tier,
                amount_inr::float8 AS "amountInr", payment_status AS "paymentStatus",
                vip_passes_quota AS "vipPassesQuota", vip_passes_claimed AS "vipPassesClaimed",
                deliverables, contact_name AS "contactName"
         FROM public.event_sponsors
         WHERE event_id = $1
         ORDER BY created_at DESC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/sponsors",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const body = z
        .strictObject({
          brandName: z.string().min(2).max(160),
          tier: z.enum(["title", "stage", "stall", "digital"]),
          amountInr: z.number().nonnegative(),
          paymentStatus: z
            .enum(["pitched", "invoiced", "received"])
            .default("pitched"),
          vipPassesQuota: z.number().int().nonnegative().default(10),
          deliverables: z.string().max(500).default(""),
          contactName: z.string().max(120).nullable().default(null),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `INSERT INTO public.event_sponsors
           (event_id, brand_name, tier, amount_inr, payment_status, vip_passes_quota, deliverables, contact_name)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         RETURNING id, event_id AS "eventId", brand_name AS "brandName", tier,
                   amount_inr::float8 AS "amountInr", payment_status AS "paymentStatus",
                   vip_passes_quota AS "vipPassesQuota", vip_passes_claimed AS "vipPassesClaimed",
                   deliverables, contact_name AS "contactName"`,
        [
          eventId,
          body.brandName,
          body.tier,
          body.amountInr,
          body.paymentStatus,
          body.vipPassesQuota,
          body.deliverables,
          body.contactName,
        ],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  // Host OS: Vendor Network
  fastify.get(
    "/api/v1/organizer/events/:eventId/vendors",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const res = await fastify.db.query(
        `SELECT id, event_id AS "eventId", vendor_name AS "vendorName", category,
                contact_name AS "contactName", contact_phone AS "contactPhone",
                gstin, quoted_inr::float8 AS "quotedInr",
                advance_paid_inr::float8 AS "advancePaidInr", status
         FROM public.event_vendors
         WHERE event_id = $1
         ORDER BY created_at DESC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/vendors",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const body = z
        .strictObject({
          vendorName: z.string().min(2).max(160),
          category: z.enum([
            "sound_lights",
            "stage_truss",
            "security",
            "bar_catering",
            "medical_fire",
            "other",
          ]),
          contactName: z.string().min(2).max(120),
          contactPhone: z.string().min(5).max(40),
          gstin: z.string().max(20).nullable().default(null),
          quotedInr: z.number().nonnegative(),
          advancePaidInr: z.number().nonnegative().default(0),
          status: z
            .enum(["shortlisted", "booked", "on_site", "settled"])
            .default("booked"),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `INSERT INTO public.event_vendors
           (event_id, vendor_name, category, contact_name, contact_phone, gstin, quoted_inr, advance_paid_inr, status)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
         RETURNING id, event_id AS "eventId", vendor_name AS "vendorName", category,
                   contact_name AS "contactName", contact_phone AS "contactPhone",
                   gstin, quoted_inr::float8 AS "quotedInr",
                   advance_paid_inr::float8 AS "advancePaidInr", status`,
        [
          eventId,
          body.vendorName,
          body.category,
          body.contactName,
          body.contactPhone,
          body.gstin,
          body.quotedInr,
          body.advancePaidInr,
          body.status,
        ],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  // Host OS: Finances Summary & Transfers
  fastify.get(
    "/api/v1/organizer/events/:eventId/finances",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const transferRes = await fastify.db.query(
        `SELECT ft.id, ft.idempotency_key AS reference,
                to_char(ft.created_at, 'DD Mon YYYY') AS "settledAt",
                ft.amount::float8 AS "grossInr",
                ROUND((ft.amount * 0.025)::numeric, 2)::float8 AS "platformFeeInr",
                ROUND((ft.amount * 0.0045)::numeric, 2)::float8 AS "gstInr",
                ROUND((ft.amount * 0.9705)::numeric, 2)::float8 AS "netTransferInr",
                'settled'::text AS status,
                NULL::text AS "utrNumber"
         FROM public.financial_transfers ft
         JOIN public.events e ON e.organization_id = ft.organization_id
         WHERE e.id = $1
         ORDER BY ft.created_at DESC
         LIMIT 25`,
        [eventId],
      );

      return { status: "SUCCESS", data: transferRes.rows };
    },
  );

  // Host OS: Complete Event Details Editor (GET + PATCH)
  fastify.get(
    "/api/v1/organizer/events/:eventId/details",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const res = await fastify.db.query(
        `SELECT
           e.id AS "eventId",
           e.slug,
           e.title,
           COALESCE(e.description, '') AS description,
           e.category,
           e.status,
           e.district,
           e.state,
           e.venue_name AS "venueName",
           COALESCE(e.venue_address, '') AS "venueAddress",
           e.google_maps_url AS "googleMapsUrl",
           CASE WHEN e.doors_open_at IS NOT NULL THEN to_char(e.doors_open_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') ELSE NULL END AS "doorsOpenAt",
           to_char(e.starts_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "startsAt",
           to_char(e.ends_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "endsAt",
           e.poster_url AS "posterUrl",
           e.hero_url AS "heroUrl",
           e.offer_label AS "offerLabel",
           COALESCE(e.age_restriction, 'All Ages') AS "ageRestriction",
           COALESCE(e.languages, '{}'::text[]) AS languages,
           COALESCE(e.performers, '[]'::jsonb) AS performers,
           COALESCE(e.performer_profiles, '[]'::jsonb) AS "performerProfiles",
           COALESCE(e.tags, '{}'::text[]) AS tags,
           COALESCE(e.faqs, '[]'::jsonb) AS faqs,
           COALESCE(e.terms_and_conditions, '') AS "termsAndConditions",
           COALESCE(e.gate_rules, '[]'::jsonb) AS "gateRules",
           COALESCE(e.facilities, '[]'::jsonb) AS facilities,
           COALESCE(e.gallery_urls, '[]'::jsonb) AS "galleryUrls",
           COALESCE(e.highlight_notes, '[]'::jsonb) AS "highlightNotes",
           COALESCE(e.schedule_steps, '[]'::jsonb) AS "scheduleSteps"
         FROM public.events e
         WHERE e.id = $1
         LIMIT 1`,
        [eventId],
      );

      const row = res.rows[0];
      if (!row) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Event not found",
            requestId: request.id,
          },
        });
      }

      return { status: "SUCCESS", data: row };
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/details",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { body: updateEventDetailsSchema },
    },
    async (request, reply) => {
      const { eventId } = z
        .strictObject({ eventId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);

      const body = updateEventDetailsSchema.parse(request.body);
      const doorsOpenAt = body.doorsOpenAt ?? body.startsAt;

      const updatedRes = await fastify.db.query(
        `UPDATE public.events
         SET
           title = $2,
           description = $3,
           category = $4,
           status = $5,
           district = $6,
           state = $7,
           venue_name = $8,
           venue_address = $9,
           google_maps_url = $27,
           doors_open_at = $10,
           starts_at = $11,
           ends_at = $12,
           poster_url = $13,
           hero_url = $14,
           offer_label = $15,
           age_restriction = $16,
           languages = $17::text[],
           performers = $18::jsonb,
           performer_profiles = $28::jsonb,
           tags = $19::text[],
           faqs = $20::jsonb,
           terms_and_conditions = $21,
           gate_rules = $22::jsonb,
           facilities = $23::jsonb,
           gallery_urls = $24::jsonb,
           highlight_notes = $25::jsonb,
           schedule_steps = $26::jsonb,
           updated_at = now()
         WHERE id = $1
         RETURNING
           id AS "eventId",
           slug,
           title,
           description,
           category,
           status,
           district,
           state,
           venue_name AS "venueName",
           venue_address AS "venueAddress",
           google_maps_url AS "googleMapsUrl",
           to_char(doors_open_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "doorsOpenAt",
           to_char(starts_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "startsAt",
           to_char(ends_at, 'YYYY-MM-DD"T"HH24:MI:SS"+05:30"') AS "endsAt",
           poster_url AS "posterUrl",
           hero_url AS "heroUrl",
           offer_label AS "offerLabel",
           age_restriction AS "ageRestriction",
           languages,
           performers,
           performer_profiles AS "performerProfiles",
           tags,
           faqs,
           terms_and_conditions AS "termsAndConditions",
           gate_rules AS "gateRules",
           facilities,
           gallery_urls AS "galleryUrls",
           highlight_notes AS "highlightNotes",
           schedule_steps AS "scheduleSteps"`,
        [
          eventId,
          body.title,
          body.description,
          body.category,
          body.status,
          body.district,
          body.state,
          body.venueName,
          body.venueAddress,
          doorsOpenAt,
          body.startsAt,
          body.endsAt,
          body.posterUrl,
          body.heroUrl,
          body.offerLabel,
          body.ageRestriction,
          body.languages,
          JSON.stringify(body.performers),
          body.tags,
          JSON.stringify(body.faqs),
          body.termsAndConditions,
          JSON.stringify(body.gateRules),
          JSON.stringify(body.facilities),
          JSON.stringify(body.galleryUrls),
          JSON.stringify(body.highlightNotes),
          JSON.stringify(body.scheduleSteps),
          body.googleMapsUrl ?? null,
          JSON.stringify(body.performerProfiles ?? []),
        ],
      );

      const updated = updatedRes.rows[0];
      if (!updated) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Event not found",
            requestId: request.id,
          },
        });
      }

      return { status: "SUCCESS", data: updated };
    },
  );

  // Host OS: Workspaces (Create & Rename)
  fastify.post(
    "/api/v1/organizer/workspaces",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const body = z
        .strictObject({
          name: z.string().min(2).max(200),
        })
        .parse(request.body);

      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user!);
      const baseSlug = toSlug(body.name, "workspace");
      const slug = `${baseSlug}-${randomBytes(2).toString("hex")}`;
      const clerkOrgId = `org_local_${randomUUID().slice(0, 12)}`;

      const orgRes = await fastify.db.query<{ id: string; name: string; slug: string }>(
        `INSERT INTO public.organizations (clerk_org_id, owner_id, name, slug)
         VALUES ($1, $2, $3, $4)
         RETURNING id, name, slug`,
        [clerkOrgId, dbUser.id, body.name, slug],
      );
      const org = orgRes.rows[0]!;
      await fastify.db.query(
        `INSERT INTO public.organization_members (organization_id, user_id, role)
         VALUES ($1, $2, 'admin')
         ON CONFLICT DO NOTHING`,
        [org.id, dbUser.id],
      );

      return reply.code(201).send({
        status: "SUCCESS",
        data: {
          id: org.id,
          clerkOrgId,
          name: org.name,
          slug: org.slug,
          logoUrl: null,
          role: "admin",
          activeEventsCount: 0,
          totalTicketsSold: 0,
          grossRevenueInr: 0,
        },
      });
    },
  );

  fastify.patch(
    "/api/v1/organizer/workspaces/:organizationId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { organizationId } = z
        .strictObject({ organizationId: z.string().uuid() })
        .parse(request.params);
      const body = z.strictObject({ name: z.string().min(2).max(200) }).parse(request.body);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user!);

      const res = await fastify.db.query<{ id: string; name: string; slug: string }>(
        `UPDATE public.organizations o
         SET name = $2, updated_at = now()
         WHERE o.id = $1
           AND (
             o.owner_id = $3
             OR EXISTS (
               SELECT 1 FROM public.organization_members om
               WHERE om.organization_id = o.id AND om.user_id = $3 AND om.role = 'admin'
             )
           )
         RETURNING o.id, o.name, o.slug`,
        [organizationId, body.name, dbUser.id],
      );
      if (!res.rows[0]) {
        return reply.code(403).send({
          status: "ERROR",
          error: { code: "FORBIDDEN", message: "No access to rename workspace", requestId: request.id },
        });
      }
      return { status: "SUCCESS", data: { ...res.rows[0], role: "admin" } };
    },
  );

  // Host OS: Organization Payout & Tax Settings
  fastify.get(
    "/api/v1/organizer/workspaces/:organizationId/payout-settings",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { organizationId } = z
        .strictObject({ organizationId: z.string().uuid() })
        .parse(request.params);

      const res = await fastify.db.query(
        `SELECT organization_id AS "organizationId",
                legal_entity_name AS "legalEntityName",
                gstin,
                bank_name AS "bankName",
                account_mask AS "accountMask",
                ifsc_code AS "ifscCode",
                upi_vpa AS "upiVpa",
                payout_cycle AS "payoutCycle",
                kyc_verified AS "kycVerified"
         FROM public.organization_payout_settings
         WHERE organization_id = $1
         LIMIT 1`,
        [organizationId],
      );

      return { status: "SUCCESS", data: res.rows[0] ?? null };
    },
  );

  fastify.patch(
    "/api/v1/organizer/workspaces/:organizationId/payout-settings",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { organizationId } = z
        .strictObject({ organizationId: z.string().uuid() })
        .parse(request.params);

      const body = z
        .strictObject({
          legalEntityName: z.string().min(2).max(200),
          gstin: z.string().max(20).nullable().optional(),
          bankName: z.string().max(120).optional(),
          accountMask: z.string().max(24).optional(),
          ifscCode: z.string().max(20).optional(),
          upiVpa: z.string().max(120).nullable().optional(),
          payoutCycle: z.enum(["t_plus_2", "weekly_friday", "instant"]).optional(),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `INSERT INTO public.organization_payout_settings
           (organization_id, legal_entity_name, gstin, bank_name, account_mask, ifsc_code, upi_vpa, payout_cycle, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, now())
         ON CONFLICT (organization_id) DO UPDATE SET
           legal_entity_name = EXCLUDED.legal_entity_name,
           gstin = COALESCE(EXCLUDED.gstin, public.organization_payout_settings.gstin),
           bank_name = COALESCE(NULLIF(EXCLUDED.bank_name, ''), public.organization_payout_settings.bank_name),
           account_mask = COALESCE(NULLIF(EXCLUDED.account_mask, ''), public.organization_payout_settings.account_mask),
           ifsc_code = COALESCE(NULLIF(EXCLUDED.ifsc_code, ''), public.organization_payout_settings.ifsc_code),
           upi_vpa = COALESCE(EXCLUDED.upi_vpa, public.organization_payout_settings.upi_vpa),
           payout_cycle = COALESCE(EXCLUDED.payout_cycle, public.organization_payout_settings.payout_cycle),
           updated_at = now()
         RETURNING organization_id AS "organizationId",
                   legal_entity_name AS "legalEntityName",
                   gstin,
                   bank_name AS "bankName",
                   account_mask AS "accountMask",
                   ifsc_code AS "ifscCode",
                   upi_vpa AS "upiVpa",
                   payout_cycle AS "payoutCycle",
                   kyc_verified AS "kycVerified"`,
        [
          organizationId,
          body.legalEntityName,
          body.gstin ?? null,
          body.bankName ?? "",
          body.accountMask ?? "",
          body.ifscCode ?? "",
          body.upiVpa ?? null,
          body.payoutCycle ?? "t_plus_2",
        ],
      );

      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  // Host OS: Workstreams (Departments) CRUD & Seeding
  fastify.get(
    "/api/v1/organizer/events/:eventId/workstreams",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query(
        `SELECT id, event_id AS "eventId", name, slug, is_prebuilt AS "isPrebuilt",
                icon, accent_color AS "accentColor", enabled_modules AS "enabledModules"
         FROM public.project_workstreams
         WHERE event_id = $1
         ORDER BY is_prebuilt DESC, name ASC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/workstreams/seed-defaults",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({ slugs: z.array(z.string().min(1)).optional() })
        .optional()
        .parse(request.body);
      const selected = body?.slugs?.length
        ? PREBUILT_DEPARTMENTS.filter((d) => body.slugs!.includes(d.slug))
        : PREBUILT_DEPARTMENTS;

      const seeded = [];
      for (const dept of selected) {
        const res = await fastify.db.query(
          `INSERT INTO public.project_workstreams (event_id, name, slug, is_prebuilt, icon, accent_color, enabled_modules)
           VALUES ($1, $2, $3, true, $4, $5, $6::jsonb)
           ON CONFLICT (event_id, slug) DO UPDATE
             SET is_prebuilt = true, icon = EXCLUDED.icon, accent_color = EXCLUDED.accent_color
           RETURNING id, event_id AS "eventId", name, slug, is_prebuilt AS "isPrebuilt",
                     icon, accent_color AS "accentColor", enabled_modules AS "enabledModules"`,
          [eventId, dept.name, dept.slug, dept.icon, dept.accentColor, JSON.stringify(dept.defaultModules)],
        );
        if (res.rows[0]) seeded.push(res.rows[0]);
      }
      return reply.code(201).send({ status: "SUCCESS", data: seeded });
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/workstreams",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = createDepartmentWorkstreamSchema.parse(request.body);
      const slug = body.slug ?? toSlug(body.name, `dept-${Date.now()}`);
      const modules = body.enabledModules ?? { chat: true, tasks: true };
      const res = await fastify.db.query(
        `INSERT INTO public.project_workstreams (event_id, name, slug, is_prebuilt, icon, accent_color, enabled_modules)
         VALUES ($1, $2, $3, false, $4, $5, $6::jsonb)
         ON CONFLICT (event_id, slug) DO UPDATE
           SET name = EXCLUDED.name, icon = EXCLUDED.icon, accent_color = EXCLUDED.accent_color,
               enabled_modules = EXCLUDED.enabled_modules
         RETURNING id, event_id AS "eventId", name, slug, is_prebuilt AS "isPrebuilt",
                   icon, accent_color AS "accentColor", enabled_modules AS "enabledModules"`,
        [
          eventId,
          body.name.trim(),
          slug,
          body.icon ?? "layers",
          body.accentColor ?? "#00FFA3",
          JSON.stringify(modules),
        ],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/workstreams/:workstreamId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, workstreamId } = z
        .strictObject({ eventId: z.string().uuid(), workstreamId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          name: z.string().min(2).max(100).optional(),
          enabledModules: updateDepartmentTogglesSchema.shape.enabledModules.optional(),
        })
        .parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.project_workstreams
         SET name = COALESCE($1, name),
             enabled_modules = COALESCE($2::jsonb, enabled_modules)
         WHERE id = $3 AND event_id = $4
         RETURNING id, event_id AS "eventId", name, slug, is_prebuilt AS "isPrebuilt",
                   icon, accent_color AS "accentColor", enabled_modules AS "enabledModules"`,
        [
          body.name?.trim() ?? null,
          body.enabledModules ? JSON.stringify(body.enabledModules) : null,
          workstreamId,
          eventId,
        ],
      );
      return { status: "SUCCESS", data: res.rows[0] ?? { id: workstreamId, eventId } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/workstreams/:workstreamId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, workstreamId } = z
        .strictObject({ eventId: z.string().uuid(), workstreamId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.project_workstreams WHERE id = $1 AND event_id = $2`,
        [workstreamId, eventId],
      );
      return { status: "SUCCESS", data: { id: workstreamId, deleted: true } };
    },
  );

  // Host OS: Email-to-Portal Team Invites (Google OAuth Auto-Routing)
  fastify.get(
    "/api/v1/organizer/events/:eventId/team-invites",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query(
        `SELECT eti.id, eti.event_id AS "eventId", eti.workstream_id AS "workstreamId",
                pw.name AS "deptName", pw.slug AS "deptSlug",
                eti.email, eti.user_id AS "userId", eti.portal_type AS "portalType",
                eti.role, eti.shift_label AS "shiftLabel", eti.is_active AS "isActive",
                eti.created_at AS "createdAt"
         FROM public.event_team_invites eti
         LEFT JOIN public.project_workstreams pw ON pw.id = eti.workstream_id
         WHERE eti.event_id = $1 AND eti.is_active = true
         ORDER BY eti.created_at DESC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/team-invites",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      const { dbUserId } = await verifyEventHostAccess(fastify, request, eventId);
      const body = createTeamInviteSchema.parse(request.body);
      const cleanEmail = body.email.trim().toLowerCase();

      // Match existing real user first (excluding unlinked placeholders if possible)
      const matchedUser = await fastify.db.query<{ id: string }>(
        `SELECT id FROM public.users
         WHERE lower(email) = $1
         ORDER BY (CASE WHEN clerk_user_id LIKE 'team\\_%' OR clerk_user_id LIKE 'prom\\_%' OR clerk_user_id LIKE 'staff\\_%' THEN 1 ELSE 0 END) ASC,
                  created_at ASC
         LIMIT 1`,
        [cleanEmail],
      );
      const invitedUserId = matchedUser.rows[0]?.id ?? null;

      const res = await fastify.db.query(
        `INSERT INTO public.event_team_invites
           (event_id, workstream_id, email, user_id, portal_type, role, shift_label, invited_by, is_active)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true)
         ON CONFLICT (event_id, lower(email), portal_type, COALESCE(workstream_id, '00000000-0000-0000-0000-000000000000'::uuid))
         DO UPDATE SET user_id = COALESCE(EXCLUDED.user_id, public.event_team_invites.user_id),
                       role = EXCLUDED.role,
                       shift_label = EXCLUDED.shift_label,
                       is_active = true,
                       updated_at = now()
         RETURNING id, event_id AS "eventId", workstream_id AS "workstreamId",
                   email, user_id AS "userId", portal_type AS "portalType", role, shift_label AS "shiftLabel", is_active AS "isActive"`,
        [
          eventId,
          body.workstreamId ?? null,
          cleanEmail,
          invitedUserId,
          body.portalType,
          body.role,
          body.shiftLabel ?? "",
          dbUserId,
        ],
      );

      if (invitedUserId && body.portalType === "department" && body.workstreamId) {
        const ws = await fastify.db.query<{ slug: string }>(
          `SELECT slug FROM public.project_workstreams WHERE id = $1 AND event_id = $2 LIMIT 1`,
          [body.workstreamId, eventId],
        );
        const deptSlug = ws.rows[0]?.slug;
        const mappedRole = body.role === "leader" || body.role === "co_leader" ? body.role : "crew";
        if (deptSlug) {
          await fastify.db.query(
            `INSERT INTO public.department_memberships (event_id, workstream_id, user_id, dept_slug, role)
             VALUES ($1, $2, $3, $4, $5)
             ON CONFLICT (event_id, workstream_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
            [eventId, body.workstreamId, invitedUserId, deptSlug, mappedRole],
          );
        }
      }

      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/team-invites/revoke",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          workstreamId: z.string().uuid().nullable().optional(),
          email: z.string().trim().toLowerCase().email().optional(),
          userId: z.string().uuid().optional(),
        })
        .refine((v) => Boolean(v.email || v.userId), "Provide email or userId to revoke")
        .parse(request.body);

      let emailToRevoke = body.email ?? null;
      if (!emailToRevoke && body.userId) {
        const uRes = await fastify.db.query<{ email: string | null }>(
          `SELECT email FROM public.users WHERE id = $1 LIMIT 1`,
          [body.userId],
        );
        emailToRevoke = uRes.rows[0]?.email?.trim().toLowerCase() ?? null;
      }

      await fastify.db.query(
        `UPDATE public.event_team_invites
         SET is_active = false, updated_at = now()
         WHERE event_id = $1
           AND ($2::uuid IS NULL OR workstream_id = $2)
           AND (
             ($3::text IS NOT NULL AND lower(email) = $3) OR
             ($4::uuid IS NOT NULL AND user_id = $4)
           )`,
        [eventId, body.workstreamId ?? null, emailToRevoke, body.userId ?? null],
      );

      if (body.workstreamId && (body.userId || emailToRevoke)) {
        await fastify.db.query(
          `DELETE FROM public.department_memberships dm
           USING public.users u
           WHERE dm.user_id = u.id
             AND dm.event_id = $1
             AND dm.workstream_id = $2
             AND (dm.user_id = $3 OR ($4::text IS NOT NULL AND lower(u.email) = $4))`,
          [eventId, body.workstreamId, body.userId ?? null, emailToRevoke],
        );
      }

      return { status: "SUCCESS", data: { revoked: true } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/team-invites/:inviteId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, inviteId } = z
        .strictObject({ eventId: z.string().uuid(), inviteId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `UPDATE public.event_team_invites SET is_active = false, updated_at = now()
         WHERE id = $1 AND event_id = $2`,
        [inviteId, eventId],
      );
      return { status: "SUCCESS", data: { id: inviteId, revoked: true } };
    },
  );

  // Host OS: Sponsors Update & Delete
  fastify.patch(
    "/api/v1/organizer/events/:eventId/sponsors/:sponsorId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, sponsorId } = z
        .strictObject({ eventId: z.string().uuid(), sponsorId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          brandName: z.string().min(2).max(160).optional(),
          tier: z.enum(["title", "stage", "stall", "digital"]).optional(),
          amountInr: z.number().nonnegative().optional(),
          paymentStatus: z.enum(["pitched", "invoiced", "received"]).optional(),
          vipPassesQuota: z.number().int().nonnegative().optional(),
          deliverables: z.string().max(500).optional(),
          contactName: z.string().max(120).nullable().optional(),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `UPDATE public.event_sponsors
         SET brand_name = COALESCE($1, brand_name),
             tier = COALESCE($2, tier),
             amount_inr = COALESCE($3, amount_inr),
             payment_status = COALESCE($4, payment_status),
             vip_passes_quota = COALESCE($5, vip_passes_quota),
             deliverables = COALESCE($6, deliverables),
             contact_name = CASE WHEN $7::boolean THEN $8 ELSE contact_name END,
             updated_at = now()
         WHERE id = $9 AND event_id = $10
         RETURNING id, event_id AS "eventId", brand_name AS "brandName", tier,
                   amount_inr::float8 AS "amountInr", payment_status AS "paymentStatus",
                   vip_passes_quota AS "vipPassesQuota", vip_passes_claimed AS "vipPassesClaimed",
                   deliverables, contact_name AS "contactName"`,
        [
          body.brandName ?? null,
          body.tier ?? null,
          body.amountInr ?? null,
          body.paymentStatus ?? null,
          body.vipPassesQuota ?? null,
          body.deliverables ?? null,
          body.contactName !== undefined,
          body.contactName ?? null,
          sponsorId,
          eventId,
        ],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/sponsors/:sponsorId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, sponsorId } = z
        .strictObject({ eventId: z.string().uuid(), sponsorId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.event_sponsors WHERE id = $1 AND event_id = $2`,
        [sponsorId, eventId],
      );
      return { status: "SUCCESS", data: { id: sponsorId, deleted: true } };
    },
  );

  // Host OS: Vendors Update & Delete
  fastify.patch(
    "/api/v1/organizer/events/:eventId/vendors/:vendorId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, vendorId } = z
        .strictObject({ eventId: z.string().uuid(), vendorId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          vendorName: z.string().min(2).max(160).optional(),
          category: z
            .enum(["sound_lights", "stage_truss", "security", "bar_catering", "medical_fire", "other"])
            .optional(),
          contactName: z.string().min(2).max(120).optional(),
          contactPhone: z.string().min(5).max(40).optional(),
          gstin: z.string().max(20).nullable().optional(),
          quotedInr: z.number().nonnegative().optional(),
          advancePaidInr: z.number().nonnegative().optional(),
          status: z.enum(["shortlisted", "booked", "on_site", "settled"]).optional(),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `UPDATE public.event_vendors
         SET vendor_name = COALESCE($1, vendor_name),
             category = COALESCE($2, category),
             contact_name = COALESCE($3, contact_name),
             contact_phone = COALESCE($4, contact_phone),
             gstin = CASE WHEN $5::boolean THEN $6 ELSE gstin END,
             quoted_inr = COALESCE($7, quoted_inr),
             advance_paid_inr = COALESCE($8, advance_paid_inr),
             status = COALESCE($9, status),
             updated_at = now()
         WHERE id = $10 AND event_id = $11
         RETURNING id, event_id AS "eventId", vendor_name AS "vendorName", category,
                   contact_name AS "contactName", contact_phone AS "contactPhone",
                   gstin, quoted_inr::float8 AS "quotedInr",
                   advance_paid_inr::float8 AS "advancePaidInr", status`,
        [
          body.vendorName ?? null,
          body.category ?? null,
          body.contactName ?? null,
          body.contactPhone ?? null,
          body.gstin !== undefined,
          body.gstin ?? null,
          body.quotedInr ?? null,
          body.advancePaidInr ?? null,
          body.status ?? null,
          vendorId,
          eventId,
        ],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/vendors/:vendorId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, vendorId } = z
        .strictObject({ eventId: z.string().uuid(), vendorId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.event_vendors WHERE id = $1 AND event_id = $2`,
        [vendorId, eventId],
      );
      return { status: "SUCCESS", data: { id: vendorId, deleted: true } };
    },
  );

  // Host OS: Ticket Tiers CRUD
  fastify.post(
    "/api/v1/organizer/events/:eventId/tiers",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          name: z.string().min(2).max(100),
          priceInr: z.number().nonnegative(),
          totalCapacity: z.number().int().positive(),
          maxPerOrder: z.number().int().min(1).max(10).default(10),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `INSERT INTO public.ticket_tiers (event_id, name, price_inr, total_capacity, max_per_order)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, name, price_inr::float8 AS "priceInr", total_capacity AS "totalCapacity",
                   seats_sold AS "seatsSold", is_active AS "isActive"`,
        [eventId, body.name.trim(), body.priceInr, body.totalCapacity, body.maxPerOrder],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/tiers/:tierId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, tierId } = z
        .strictObject({ eventId: z.string().uuid(), tierId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          name: z.string().min(2).max(100).optional(),
          priceInr: z.number().nonnegative().optional(),
          totalCapacity: z.number().int().positive().optional(),
          isActive: z.boolean().optional(),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `UPDATE public.ticket_tiers
         SET name = COALESCE($1, name),
             price_inr = COALESCE($2, price_inr),
             total_capacity = COALESCE($3, total_capacity),
             is_active = COALESCE($4, is_active)
         WHERE id = $5 AND event_id = $6
         RETURNING id, name, price_inr::float8 AS "priceInr", total_capacity AS "totalCapacity",
                   seats_sold AS "seatsSold", is_active AS "isActive"`,
        [
          body.name ?? null,
          body.priceInr ?? null,
          body.totalCapacity ?? null,
          body.isActive ?? null,
          tierId,
          eventId,
        ],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/tiers/:tierId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId, tierId } = z
        .strictObject({ eventId: z.string().uuid(), tierId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const soldCheck = await fastify.db.query<{ seats_sold: number }>(
        `SELECT seats_sold FROM public.ticket_tiers WHERE id = $1 AND event_id = $2`,
        [tierId, eventId],
      );
      if ((soldCheck.rows[0]?.seats_sold ?? 0) > 0) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "TIER_HAS_SALES",
            message: "Cannot delete a ticket slab with sold passes; pause it instead.",
            requestId: request.id,
          },
        });
      }
      await fastify.db.query(
        `DELETE FROM public.ticket_tiers WHERE id = $1 AND event_id = $2`,
        [tierId, eventId],
      );
      return { status: "SUCCESS", data: { id: tierId, deleted: true } };
    },
  );

  // Host OS: Promo Codes CRUD
  fastify.get(
    "/api/v1/organizer/events/:eventId/promos",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query(
        `SELECT id, event_id AS "eventId", code, discount_type AS "discountType",
                discount_value::float8 AS "discountValue", usage_limit AS "usageLimit",
                used_count AS "usedCount", is_active AS "isActive"
         FROM public.promo_codes
         WHERE event_id = $1
         ORDER BY created_at DESC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/promos",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          code: z.string().regex(/^[A-Z0-9_-]{3,20}$/),
          discountType: z.enum(["flat", "percent"]),
          discountValue: z.number().positive(),
          usageLimit: z.number().int().positive().default(100),
        })
        .parse(request.body);

      const res = await fastify.db.query(
        `INSERT INTO public.promo_codes (event_id, code, discount_type, discount_value, usage_limit)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, event_id AS "eventId", code, discount_type AS "discountType",
                   discount_value::float8 AS "discountValue", usage_limit AS "usageLimit",
                   used_count AS "usedCount", is_active AS "isActive"`,
        [eventId, body.code, body.discountType, body.discountValue, body.usageLimit],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/promos/:promoId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, promoId } = z
        .strictObject({ eventId: z.string().uuid(), promoId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          isActive: z.boolean().optional(),
          usageLimit: z.number().int().positive().optional(),
        })
        .parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.promo_codes
         SET is_active = COALESCE($1, is_active),
             usage_limit = COALESCE($2, usage_limit)
         WHERE id = $3 AND event_id = $4
         RETURNING id, event_id AS "eventId", code, discount_type AS "discountType",
                   discount_value::float8 AS "discountValue", usage_limit AS "usageLimit",
                   used_count AS "usedCount", is_active AS "isActive"`,
        [body.isActive ?? null, body.usageLimit ?? null, promoId, eventId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/promos/:promoId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, promoId } = z
        .strictObject({ eventId: z.string().uuid(), promoId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.promo_codes WHERE id = $1 AND event_id = $2`,
        [promoId, eventId],
      );
      return { status: "SUCCESS", data: { id: promoId, deleted: true } };
    },
  );

  // Host OS: Gate Scanner PINs CRUD
  fastify.get(
    "/api/v1/organizer/events/:eventId/scanner-pins",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query(
        `SELECT id, event_id AS "eventId", volunteer_name AS "volunteerName",
                gate_name AS "gateName", pin_last_four AS "pinLastFour",
                is_active AS "isActive", 0::int AS "scansToday"
         FROM public.gate_scanner_pins
         WHERE event_id = $1
         ORDER BY created_at DESC`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/scanner-pins",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          volunteerName: z.string().min(2).max(120),
          gateName: z.string().min(2).max(120),
          pin: z.string().regex(/^\d{4}$/).optional(),
        })
        .parse(request.body);

      const pin = body.pin ?? String(Math.floor(1000 + Math.random() * 9000));
      const pinHash = createHash("sha256").update(pin).digest("hex");

      const res = await fastify.db.query(
        `INSERT INTO public.gate_scanner_pins (event_id, volunteer_name, gate_name, pin_hash, pin_last_four)
         VALUES ($1, $2, $3, $4, $5)
         RETURNING id, event_id AS "eventId", volunteer_name AS "volunteerName",
                   gate_name AS "gateName", pin_last_four AS "pinLastFour",
                   is_active AS "isActive", 0::int AS "scansToday"`,
        [eventId, body.volunteerName.trim(), body.gateName.trim(), pinHash, pin],
      );
      return reply.code(201).send({ status: "SUCCESS", data: res.rows[0] });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/scanner-pins/:pinId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, pinId } = z
        .strictObject({ eventId: z.string().uuid(), pinId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z.strictObject({ isActive: z.boolean() }).parse(request.body);
      const res = await fastify.db.query(
        `UPDATE public.gate_scanner_pins SET is_active = $1 WHERE id = $2 AND event_id = $3
         RETURNING id, event_id AS "eventId", volunteer_name AS "volunteerName",
                   gate_name AS "gateName", pin_last_four AS "pinLastFour",
                   is_active AS "isActive", 0::int AS "scansToday"`,
        [body.isActive, pinId, eventId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/scanner-pins/:pinId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, pinId } = z
        .strictObject({ eventId: z.string().uuid(), pinId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `DELETE FROM public.gate_scanner_pins WHERE id = $1 AND event_id = $2`,
        [pinId, eventId],
      );
      return { status: "SUCCESS", data: { id: pinId, deleted: true } };
    },
  );

  // Host OS: Attendee Manual Check-In & Refund
  fastify.post(
    "/api/v1/organizer/events/:eventId/attendees/:ticketId/check-in",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, ticketId } = z
        .strictObject({ eventId: z.string().uuid(), ticketId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `UPDATE public.tickets
         SET scan_status = 'scanned', scanned_at = COALESCE(scanned_at, now())
         WHERE id = $1 AND event_id = $2 AND scan_status = 'valid'`,
        [ticketId, eventId],
      );
      return { status: "SUCCESS", data: { ticketId, status: "scanned" } };
    },
  );

  fastify.post(
    "/api/v1/organizer/events/:eventId/attendees/:ticketId/refund",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, ticketId } = z
        .strictObject({ eventId: z.string().uuid(), ticketId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      await fastify.db.query(
        `UPDATE public.tickets
         SET scan_status = 'refunded'
         WHERE id = $1 AND event_id = $2`,
        [ticketId, eventId],
      );
      return { status: "SUCCESS", data: { ticketId, status: "refunded" } };
    },
  );

  // Host OS: Promoter Management (Add, Update Cap/Commission/Active, Delete)
  fastify.post(
    "/api/v1/organizer/events/:eventId/promoters",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      const { dbUserId: organizerUserId } = await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          name: z.string().trim().min(2).max(120),
          phone: z.string().trim().min(8).max(20).optional(),
          email: z.string().trim().toLowerCase().email().max(255).optional(),
          referralCode: z.string().regex(/^[A-Z0-9_-]{3,20}$/).optional(),
          maxDailyFloatInr: z.number().nonnegative().default(10000),
          commissionRatePercent: z.number().min(0).max(50).default(10),
        })
        .refine((v) => Boolean(v.phone || v.email), "Provide a phone number or Google email address")
        .parse(request.body);

      const cleanPhone = body.phone ? body.phone.replace(/[\s-]/g, "") : "";
      const e164 = cleanPhone
        ? cleanPhone.startsWith("+")
          ? cleanPhone
          : `+91${cleanPhone.slice(-10)}`
        : null;
      const cleanEmail = body.email?.trim().toLowerCase() ?? null;

      let existingUser = null as { id: string; email: string | null; phone_number: string | null } | null;
      if (cleanEmail) {
        const byEmail = await fastify.db.query<{ id: string; email: string | null; phone_number: string | null }>(
          `SELECT id, email, phone_number FROM public.users
           WHERE lower(email) = $1
           ORDER BY (CASE WHEN clerk_user_id LIKE 'team\\_%' OR clerk_user_id LIKE 'prom\\_%' OR clerk_user_id LIKE 'staff\\_%' THEN 1 ELSE 0 END) ASC
           LIMIT 1`,
          [cleanEmail],
        );
        existingUser = byEmail.rows[0] ?? null;
      }
      if (!existingUser && e164) {
        const byPhone = await fastify.db.query<{ id: string; email: string | null; phone_number: string | null }>(
          `SELECT id, email, phone_number FROM public.users WHERE phone_number = $1 LIMIT 1`,
          [e164],
        );
        existingUser = byPhone.rows[0] ?? null;
      }

      let userId: string;
      let resolvedEmail = cleanEmail;
      let resolvedPhone = e164 ?? "";
      if (existingUser) {
        userId = existingUser.id;
        resolvedEmail = cleanEmail ?? existingUser.email?.trim().toLowerCase() ?? null;
        resolvedPhone = e164 ?? existingUser.phone_number ?? "";
        await fastify.db.query(
          `UPDATE public.users
           SET full_name = CASE WHEN full_name = 'Tick8s Attendee' THEN $1 ELSE full_name END,
               email = COALESCE(email, $2),
               phone_number = COALESCE(phone_number, $3),
               role = CASE WHEN role = 'customer' THEN 'promoter'::public.user_role ELSE role END,
               updated_at = now()
           WHERE id = $4`,
          [body.name.trim(), resolvedEmail, e164, userId],
        );
      } else {
        const userRes = await fastify.db.query<{ id: string }>(
          `INSERT INTO public.users (clerk_user_id, full_name, phone_number, email, role)
           VALUES ($1, $2, $3, $4, 'promoter')
           RETURNING id`,
          [`prom_${randomUUID().slice(0, 12)}`, body.name.trim(), e164, cleanEmail],
        );
        userId = userRes.rows[0]!.id;
      }

      const code =
        body.referralCode ??
        `${body.name.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6)}${Math.floor(10 + Math.random() * 89)}`;

      const res = await fastify.db.query(
        `INSERT INTO public.promoters (event_id, user_id, referral_code, max_daily_float, commission_rate_percent, is_active)
         VALUES ($1, $2, $3, $4, $5, true)
         ON CONFLICT (event_id, user_id) DO UPDATE
         SET max_daily_float = EXCLUDED.max_daily_float,
             commission_rate_percent = EXCLUDED.commission_rate_percent,
             is_active = true
         RETURNING id, referral_code AS "referralCode", max_daily_float::float8 AS "maxDailyFloatInr",
                   commission_rate_percent::float8 AS "commissionRatePercent"`,
        [eventId, userId, code, body.maxDailyFloatInr, body.commissionRatePercent],
      );
      const row = res.rows[0]!;

      if (resolvedEmail) {
        await fastify.db.query(
          `INSERT INTO public.event_team_invites
             (event_id, workstream_id, email, user_id, portal_type, role, shift_label, invited_by, is_active)
           VALUES ($1, NULL, $2, $3, 'promoter', 'promoter', $4, $5, true)
           ON CONFLICT (event_id, lower(email), portal_type, COALESCE(workstream_id, '00000000-0000-0000-0000-000000000000'::uuid))
           DO UPDATE SET user_id = EXCLUDED.user_id, shift_label = EXCLUDED.shift_label, is_active = true, updated_at = now()`,
          [eventId, resolvedEmail, userId, row.referralCode, organizerUserId],
        );
      }

      return reply.code(201).send({
        status: "SUCCESS",
        data: {
          id: row.id,
          userId,
          name: body.name.trim(),
          phone: resolvedPhone,
          email: resolvedEmail,
          referralCode: row.referralCode,
          ticketsSold: 0,
          cashCollectedInr: 0,
          currentFloatInr: 0,
          maxDailyFloatInr: row.maxDailyFloatInr,
          commissionRatePercent: row.commissionRatePercent,
          commissionEarnedInr: 0,
          isActive: true,
          lastActiveAt: null,
        },
      });
    },
  );

  fastify.patch(
    "/api/v1/organizer/events/:eventId/promoters/:promoterId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, promoterId } = z
        .strictObject({ eventId: z.string().uuid(), promoterId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          maxDailyFloatInr: z.number().nonnegative().optional(),
          commissionRatePercent: z.number().min(0).max(50).optional(),
          isActive: z.boolean().optional(),
        })
        .parse(request.body);
      const updated = await fastify.db.query<{ user_id: string }>(
        `UPDATE public.promoters
         SET max_daily_float = COALESCE($1, max_daily_float),
             commission_rate_percent = COALESCE($2, commission_rate_percent),
             is_active = COALESCE($3, is_active)
         WHERE id = $4 AND event_id = $5
         RETURNING user_id`,
        [
          body.maxDailyFloatInr ?? null,
          body.commissionRatePercent ?? null,
          body.isActive ?? null,
          promoterId,
          eventId,
        ],
      );
      if (body.isActive !== undefined && updated.rows[0]?.user_id) {
        await fastify.db.query(
          `UPDATE public.event_team_invites
           SET is_active = $1, updated_at = now()
           WHERE event_id = $2 AND portal_type = 'promoter' AND user_id = $3`,
          [body.isActive, eventId, updated.rows[0].user_id],
        );
      }
      return { status: "SUCCESS", data: { id: promoterId, ...body } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId/promoters/:promoterId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, promoterId } = z
        .strictObject({ eventId: z.string().uuid(), promoterId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const del = await fastify.db.query<{ user_id: string }>(
        `DELETE FROM public.promoters WHERE id = $1 AND event_id = $2 RETURNING user_id`,
        [promoterId, eventId],
      );
      if (del.rows[0]?.user_id) {
        await fastify.db.query(
          `UPDATE public.event_team_invites
           SET is_active = false, updated_at = now()
           WHERE event_id = $1 AND portal_type = 'promoter' AND user_id = $2`,
          [eventId, del.rows[0].user_id],
        );
      }
      return { status: "SUCCESS", data: { id: promoterId, deleted: true } };
    },
  );

  // Host OS: Workspace Team Members CRUD
  fastify.get(
    "/api/v1/organizer/workspaces/:organizationId/members",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { organizationId } = z
        .strictObject({ organizationId: z.string().uuid() })
        .parse(request.params);
      await verifyWorkspaceAccess(fastify, request, organizationId, false);
      const res = await fastify.db.query<{
        id: string;
        name: string;
        phoneOrEmail: string;
        role: string;
        isPending: boolean;
      }>(
        `SELECT u.id, COALESCE(u.full_name, 'Team Member') AS name,
                COALESCE(u.email, u.phone_number, '') AS "phoneOrEmail",
                om.role,
                (u.clerk_user_id LIKE 'team\\_%' OR u.clerk_user_id LIKE 'prom\\_%' OR u.clerk_user_id LIKE 'staff\\_%') AS "isPending"
         FROM public.organization_members om
         JOIN public.users u ON u.id = om.user_id
         WHERE om.organization_id = $1
         ORDER BY om.role ASC, u.full_name ASC`,
        [organizationId],
      );
      const mapped = res.rows.map((r) => ({
        id: r.id,
        name: r.name,
        phoneOrEmail: r.phoneOrEmail,
        role:
          r.role === "admin"
            ? "Owner"
            : r.role === "finance"
              ? "Finance / Cashier"
              : "Gate Supervisor",
        status: r.isPending ? "Invited" : "Active",
      }));
      return { status: "SUCCESS", data: mapped };
    },
  );

  fastify.post(
    "/api/v1/organizer/workspaces/:organizationId/members",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { organizationId } = z
        .strictObject({ organizationId: z.string().uuid() })
        .parse(request.params);
      await verifyWorkspaceAccess(fastify, request, organizationId, true);
      const body = z
        .strictObject({
          name: z.string().min(2).max(120),
          phoneOrEmail: z.string().min(4).max(160),
          role: z.enum(["Production Lead", "Gate Supervisor", "Finance / Cashier"]),
        })
        .parse(request.body);

      const dbRole = body.role === "Finance / Cashier" ? "finance" : "staff";
      const isEmail = body.phoneOrEmail.includes("@");
      const cleanEmail = isEmail ? body.phoneOrEmail.trim().toLowerCase() : null;
      const cleanPhone = body.phoneOrEmail.replace(/[\s-]/g, "");
      const e164 = !isEmail
        ? cleanPhone.startsWith("+")
          ? cleanPhone
          : `+91${cleanPhone.slice(-10)}`
        : null;

      const existing = cleanEmail
        ? await fastify.db.query<{ id: string; clerk_user_id: string }>(
            `SELECT id, clerk_user_id FROM public.users
             WHERE lower(email) = $1
             ORDER BY (CASE WHEN clerk_user_id LIKE 'team\\_%' OR clerk_user_id LIKE 'prom\\_%' OR clerk_user_id LIKE 'staff\\_%' THEN 1 ELSE 0 END) ASC
             LIMIT 1`,
            [cleanEmail],
          )
        : await fastify.db.query<{ id: string; clerk_user_id: string }>(
            `SELECT id, clerk_user_id FROM public.users WHERE phone_number = $1 LIMIT 1`,
            [e164],
          );

      let userId: string;
      let isPending = true;
      if (existing.rows[0]) {
        userId = existing.rows[0].id;
        isPending = existing.rows[0].clerk_user_id.startsWith("team_") || existing.rows[0].clerk_user_id.startsWith("prom_") || existing.rows[0].clerk_user_id.startsWith("staff_");
      } else {
        const userRes = await fastify.db.query<{ id: string }>(
          `INSERT INTO public.users (clerk_user_id, full_name, email, phone_number, role)
           VALUES ($1, $2, $3, $4, 'organizer')
           RETURNING id`,
          [
            `team_${randomUUID().slice(0, 12)}`,
            body.name.trim(),
            cleanEmail,
            e164,
          ],
        );
        userId = userRes.rows[0]!.id;
      }

      await fastify.db.query(
        `INSERT INTO public.organization_members (organization_id, user_id, role)
         VALUES ($1, $2, $3)
         ON CONFLICT (organization_id, user_id) DO UPDATE SET role = EXCLUDED.role`,
        [organizationId, userId, dbRole],
      );

      return reply.code(201).send({
        status: "SUCCESS",
        data: {
          id: userId,
          name: body.name.trim(),
          phoneOrEmail: cleanEmail ?? body.phoneOrEmail.trim(),
          role: body.role,
          status: isPending ? "Invited" : "Active",
        },
      });
    },
  );

  fastify.patch(
    "/api/v1/organizer/workspaces/:organizationId/members/:userId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { organizationId, userId } = z
        .strictObject({ organizationId: z.string().uuid(), userId: z.string().uuid() })
        .parse(request.params);
      await verifyWorkspaceAccess(fastify, request, organizationId, true);
      const body = z
        .strictObject({
          role: z.enum(["Production Lead", "Gate Supervisor", "Finance / Cashier"]),
        })
        .parse(request.body);
      const dbRole = body.role === "Finance / Cashier" ? "finance" : "staff";
      await fastify.db.query(
        `UPDATE public.organization_members SET role = $1 WHERE organization_id = $2 AND user_id = $3`,
        [dbRole, organizationId, userId],
      );
      return { status: "SUCCESS", data: { id: userId, role: body.role } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/workspaces/:organizationId/members/:userId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { organizationId, userId } = z
        .strictObject({ organizationId: z.string().uuid(), userId: z.string().uuid() })
        .parse(request.params);
      await verifyWorkspaceAccess(fastify, request, organizationId, true);
      await fastify.db.query(
        `DELETE FROM public.organization_members WHERE organization_id = $1 AND user_id = $2 AND role <> 'admin'`,
        [organizationId, userId],
      );
      await fastify.db.query(
        `UPDATE public.event_team_invites eti
         SET is_active = false, updated_at = now()
         FROM public.events e
         WHERE eti.event_id = e.id AND e.organization_id = $1 AND eti.user_id = $2`,
        [organizationId, userId],
      );
      await fastify.db.query(
        `DELETE FROM public.department_memberships dm
         USING public.events e
         WHERE dm.event_id = e.id AND e.organization_id = $1 AND dm.user_id = $2`,
        [organizationId, userId],
      );
      return { status: "SUCCESS", data: { id: userId, deleted: true } };
    },
  );

  // Host OS: Run-of-Show Timeline Sync
  fastify.get(
    "/api/v1/organizer/events/:eventId/run-of-show",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query<{ scheduleSteps: unknown }>(
        `SELECT COALESCE(schedule_steps, '[]'::jsonb) AS "scheduleSteps" FROM public.events WHERE id = $1 LIMIT 1`,
        [eventId],
      );
      return { status: "SUCCESS", data: res.rows[0]?.scheduleSteps ?? [] };
    },
  );

  fastify.put(
    "/api/v1/organizer/events/:eventId/run-of-show",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          cues: z.array(
            z.strictObject({
              id: z.string().min(1),
              time: z.string().min(1),
              title: z.string().min(1),
              owner: z.string().min(1),
              department: z.string().min(1),
              status: z.enum(["ready", "in_progress", "upcoming"]),
            }),
          ),
        })
        .parse(request.body);
      await fastify.db.query(
        `UPDATE public.events SET schedule_steps = $1::jsonb, updated_at = now() WHERE id = $2`,
        [JSON.stringify(body.cues), eventId],
      );
      return { status: "SUCCESS", data: body.cues };
    },
  );

  // Host OS: Sponsor VIP Pass Claim Increment
  fastify.post(
    "/api/v1/organizer/events/:eventId/sponsors/:sponsorId/claim-vip",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId, sponsorId } = z
        .strictObject({ eventId: z.string().uuid(), sponsorId: z.string().uuid() })
        .parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const res = await fastify.db.query(
        `UPDATE public.event_sponsors
         SET vip_passes_claimed = vip_passes_claimed + 1, updated_at = now()
         WHERE id = $1 AND event_id = $2
         RETURNING id, vip_passes_claimed AS "vipPassesClaimed"`,
        [sponsorId, eventId],
      );
      return { status: "SUCCESS", data: res.rows[0] };
    },
  );

  // Host OS: Event Quick Status & Draft Delete
  fastify.patch(
    "/api/v1/organizer/events/:eventId/status",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const body = z
        .strictObject({
          status: z.enum(["draft", "upcoming", "live", "doors_open", "completed", "cancelled"]),
        })
        .parse(request.body);
      await fastify.db.query(
        `UPDATE public.events SET status = $1, updated_at = now() WHERE id = $2`,
        [body.status, eventId],
      );
      return { status: "SUCCESS", data: { id: eventId, status: body.status } };
    },
  );

  fastify.delete(
    "/api/v1/organizer/events/:eventId",
    { preHandler: async (request) => fastify.authenticate(request) },
    async (request, reply) => {
      const { eventId } = z.strictObject({ eventId: z.string().uuid() }).parse(request.params);
      await verifyEventHostAccess(fastify, request, eventId);
      const salesRes = await fastify.db.query<{ sold: number }>(
        `SELECT COALESCE(SUM(seats_sold), 0)::int AS sold FROM public.ticket_tiers WHERE event_id = $1`,
        [eventId],
      );
      if ((salesRes.rows[0]?.sold ?? 0) > 0) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "EVENT_HAS_SALES",
            message: "Cannot delete an event with sold tickets; mark it cancelled instead.",
            requestId: request.id,
          },
        });
      }
      await fastify.db.query(`DELETE FROM public.events WHERE id = $1`, [eventId]);
      return { status: "SUCCESS", data: { id: eventId, deleted: true } };
    },
  );
};
