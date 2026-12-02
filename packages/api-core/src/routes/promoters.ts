import {
  idempotencyHeadersSchema,
  issueCashTicketSchema,
  type PromoterDashboardAssignmentDto,
} from "@tick8s/types";
import type { FastifyPluginAsync } from "fastify";
import { randomBytes, randomUUID } from "node:crypto";
import { requireRoles } from "../plugins/auth.js";
import { resolveAuthenticatedIdentity } from "../services/department-access.js";
import {
  packEncryptedSeed,
  resolveManifestKey,
} from "../services/ticket-minting.js";

export const promoterRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/promoters/dashboard",
    {
      preHandler: async (request) => fastify.authenticate(request),
    },
    async (request, reply) => {
      const { dbUserId } = await resolveAuthenticatedIdentity(fastify, request);

      const promoterRows = await fastify.db.query<{
        promoterId: string;
        eventId: string;
        eventSlug: string;
        eventTitle: string;
        venueName: string;
        startsAt: string | Date;
        referralCode: string;
        upiVpa: string | null;
        targetQuota: number;
        commissionRatePercent: string | number;
        maxDailyFloatInr: string | number;
        todayCashCollectedInr: string | number;
        totalCashCollectedInr: string | number;
        totalCommissionInr: string | number;
        ticketsSoldCount: string | number;
      }>(
        `SELECT p.id AS "promoterId",
                p.event_id AS "eventId",
                e.slug AS "eventSlug",
                e.title AS "eventTitle",
                e.venue_name AS "venueName",
                e.starts_at AS "startsAt",
                p.referral_code AS "referralCode",
                ops.upi_vpa AS "upiVpa",
                p.target_quota AS "targetQuota",
                p.commission_rate_percent AS "commissionRatePercent",
                p.max_daily_float AS "maxDailyFloatInr",
                COALESCE((
                  SELECT SUM(pcl.amount_collected)
                  FROM public.promoter_cash_ledger pcl
                  WHERE pcl.promoter_id = p.id
                    AND pcl.created_at >= (now() AT TIME ZONE 'Asia/Kolkata')::date::timestamptz
                ), 0) AS "todayCashCollectedInr",
                COALESCE((
                  SELECT SUM(pcl.amount_collected)
                  FROM public.promoter_cash_ledger pcl
                  WHERE pcl.promoter_id = p.id
                ), 0) AS "totalCashCollectedInr",
                COALESCE((
                  SELECT SUM(pcl.promoter_commission)
                  FROM public.promoter_cash_ledger pcl
                  WHERE pcl.promoter_id = p.id
                ), 0) AS "totalCommissionInr",
                COALESCE((
                  SELECT COUNT(*)
                  FROM public.orders o
                  WHERE o.promoter_id = p.id AND o.status = 'paid'
                ), 0)::int AS "ticketsSoldCount"
         FROM public.promoters p
         JOIN public.events e ON e.id = p.event_id
         LEFT JOIN public.organization_payout_settings ops
           ON ops.organization_id = e.organization_id
         WHERE p.user_id = $1 AND p.is_active = true
         ORDER BY e.starts_at DESC`,
        [dbUserId],
      );

      if (promoterRows.rows.length === 0) {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message: "No active promoter assignments found for this account",
            requestId: request.id,
          },
        });
      }

      const assignments: PromoterDashboardAssignmentDto[] = await Promise.all(
        promoterRows.rows.map(async (row) => {
          const [tiersRes, salesRes] = await Promise.all([
            fastify.db.query<{
              id: string;
              name: string;
              priceInr: string | number;
              totalCapacity: number;
              seatsSold: number;
            }>(
              `SELECT id, name, price_inr AS "priceInr", total_capacity AS "totalCapacity", seats_sold AS "seatsSold"
               FROM public.ticket_tiers
               WHERE event_id = $1 AND is_active = true
               ORDER BY price_inr ASC`,
              [row.eventId],
            ),
            fastify.db.query<{
              id: string;
              orderId: string;
              attendeeName: string;
              tierName: string | null;
              paymentMode: string;
              amountInr: string | number;
              commissionInr: string | number;
              createdAt: string | Date;
            }>(
              `SELECT o.id,
                      o.id AS "orderId",
                      o.attendee_name AS "attendeeName",
                      tt.name AS "tierName",
                      o.payment_mode AS "paymentMode",
                      COALESCE(pcl.amount_collected, o.net_amount) AS "amountInr",
                      COALESCE(pcl.promoter_commission, 0) AS "commissionInr",
                      o.created_at AS "createdAt"
               FROM public.orders o
               LEFT JOIN public.ticket_tiers tt ON tt.id = o.tier_id
               LEFT JOIN public.promoter_cash_ledger pcl ON pcl.order_id = o.id
               WHERE o.promoter_id = $1 AND o.status = 'paid'
               ORDER BY o.created_at DESC
               LIMIT 20`,
              [row.promoterId],
            ),
          ]);

          return {
            promoterId: row.promoterId,
            eventId: row.eventId,
            eventSlug: row.eventSlug,
            eventTitle: row.eventTitle,
            venueName: row.venueName,
            startsAt:
              row.startsAt instanceof Date
                ? row.startsAt.toISOString()
                : String(row.startsAt),
            referralCode: row.referralCode,
            upiVpa: row.upiVpa?.trim() || "",
            targetQuota: Number(row.targetQuota ?? 50),
            commissionRatePercent: Number(row.commissionRatePercent ?? 0),
            maxDailyFloatInr: Number(row.maxDailyFloatInr ?? 10000),
            todayCashCollectedInr: Number(row.todayCashCollectedInr ?? 0),
            totalCashCollectedInr: Number(row.totalCashCollectedInr ?? 0),
            totalCommissionInr: Number(row.totalCommissionInr ?? 0),
            ticketsSoldCount: Number(row.ticketsSoldCount ?? 0),
            tiers: tiersRes.rows.map((t) => {
              const priceInr = Number(t.priceInr);
              return {
                id: t.id,
                name: t.name,
                priceInr,
                pricePaise: Math.round(priceInr * 100),
                remaining: Math.max(0, Number(t.totalCapacity) - Number(t.seatsSold)),
              };
            }),
            recentSales: salesRes.rows.map((s) => ({
              id: s.id,
              orderId: s.orderId,
              attendeeName: s.attendeeName,
              tierName: s.tierName ?? "Event Pass",
              paymentMode:
                s.paymentMode === "cash"
                  ? "cash"
                  : s.paymentMode === "upi"
                    ? "upi"
                    : "online",
              amountInr: Number(s.amountInr),
              commissionInr: Number(s.commissionInr),
              createdAt:
                s.createdAt instanceof Date
                  ? s.createdAt.toISOString()
                  : String(s.createdAt),
            })),
          };
        }),
      );

      return {
        status: "SUCCESS",
        data: { assignments },
      };
    },
  );

  fastify.post(
    "/api/v1/promoters/pos/issue-cash-ticket",
    {
      preHandler: requireRoles("promoter", "organizer", "admin"),
      schema: { body: issueCashTicketSchema },
    },
    async (request, reply) => {
      const body = issueCashTicketSchema.parse(request.body);
      const headerParse = idempotencyHeadersSchema.safeParse({
        "idempotency-key": request.headers["idempotency-key"],
      });
      const idempotencyKey = headerParse.success
        ? headerParse.data["idempotency-key"]
        : randomUUID();
      const key = resolveManifestKey();

      const client = await fastify.db.connect();
      const orderId = randomUUID();
      const ticketId = randomUUID();
      const envelope = packEncryptedSeed(randomBytes(32), key);

      try {
        await client.query("BEGIN");
        const user = await client.query<{ id: string }>(
          "SELECT id FROM public.users WHERE clerk_user_id = $1",
          [request.user?.id],
        );
        const promoter = await client.query<{
          id: string;
          max_daily_float: string | number;
          commission_rate_percent: string | number;
        }>(
          `SELECT id, max_daily_float, commission_rate_percent
           FROM public.promoters
           WHERE user_id = $1 AND event_id = $2 AND is_active = true
           FOR UPDATE`,
          [user.rows[0]?.id, body.eventId],
        );
        if (!user.rows[0] || !promoter.rows[0]) {
          await client.query("ROLLBACK");
          return reply.code(403).send({
            status: "ERROR",
            error: {
              code: "FORBIDDEN",
              message: "Promoter is not assigned to this event",
              requestId: request.id,
            },
          });
        }

        if (headerParse.success) {
          const replay = await client.query<{
            order_id: string;
            ticket_id: string;
          }>(
            `SELECT o.id AS order_id, t.id AS ticket_id
             FROM public.orders o
             JOIN public.tickets t ON t.order_id = o.id
             WHERE o.idempotency_key = $1 AND o.promoter_id = $2
             LIMIT 1`,
            [idempotencyKey, promoter.rows[0].id],
          );
          if (replay.rows[0]) {
            await client.query("COMMIT");
            return reply.code(200).send({
              status: "SUCCESS",
              data: {
                orderId: replay.rows[0].order_id,
                ticketId: replay.rows[0].ticket_id,
                seedStored: true,
              },
            });
          }
        }

        const tier = await client.query<{
          id: string;
          price_inr: string;
          seats_sold: number;
          total_capacity: number;
        }>(
          "SELECT id, price_inr, seats_sold, total_capacity FROM public.ticket_tiers WHERE id = $1 AND event_id = $2 AND is_active = true FOR UPDATE",
          [body.tierId, body.eventId],
        );
        if (!tier.rows[0]) {
          await client.query("ROLLBACK");
          return reply.code(404).send({
            status: "ERROR",
            error: {
              code: "NOT_FOUND",
              message: "Ticket tier not found",
              requestId: request.id,
            },
          });
        }

        const expectedPaise = Math.round(Number(tier.rows[0].price_inr) * 100);
        if (body.cashCollectedPaise !== expectedPaise) {
          await client.query("ROLLBACK");
          return reply.code(400).send({
            status: "ERROR",
            error: {
              code: "VALIDATION_ERROR",
              message: "Collected cash amount does not match ticket tier price",
              requestId: request.id,
            },
          });
        }

        const activeHolds = await client.query<{ held_qty: string | number }>(
          `SELECT COALESCE(SUM(quantity), 0)::int AS held_qty
           FROM public.orders
           WHERE event_id = $1 AND tier_id = $2 AND status = 'pending' AND hold_expires_at > now()`,
          [body.eventId, body.tierId],
        );
        const heldQty = Number(activeHolds.rows[0]?.held_qty ?? 0);
        if (tier.rows[0].seats_sold + heldQty >= tier.rows[0].total_capacity) {
          await client.query("ROLLBACK");
          return reply.code(409).send({
            status: "ERROR",
            error: {
              code: "INSUFFICIENT_SEAT_INVENTORY",
              message: "Ticket tier is sold out",
              requestId: request.id,
            },
          });
        }

        const grossInr = Number(tier.rows[0].price_inr);
        const floatRes = await client.query<{ total_collected: string | number }>(
          `SELECT COALESCE(SUM(amount_collected), 0) AS total_collected
           FROM public.promoter_cash_ledger
           WHERE promoter_id = $1
             AND created_at >= (now() AT TIME ZONE 'Asia/Kolkata')::date::timestamptz`,
          [promoter.rows[0].id],
        );
        const todayCollected = Number(floatRes.rows[0]?.total_collected ?? 0);
        const maxFloat = Number(promoter.rows[0].max_daily_float);
        if (todayCollected + grossInr > maxFloat) {
          await client.query("ROLLBACK");
          return reply.code(409).send({
            status: "ERROR",
            error: {
              code: "FLOAT_LIMIT_EXCEEDED",
              message: "Promoter daily cash float limit exceeded",
              requestId: request.id,
            },
          });
        }

        await client.query(
          `INSERT INTO public.orders(
             id, event_id, tier_id, quantity, user_id, promoter_id,
             gross_amount, platform_fee, payment_mode, status, idempotency_key,
             attendee_name, attendee_phone
           ) VALUES($1,$2,$3,1,$4,$5,$6,0,'cash','paid',$7,$8,$9)`,
          [
            orderId,
            body.eventId,
            body.tierId,
            user.rows[0].id,
            promoter.rows[0].id,
            grossInr,
            idempotencyKey,
            body.attendeeName,
            body.attendeePhone,
          ],
        );
        await client.query(
          "UPDATE public.ticket_tiers SET seats_sold = seats_sold + 1 WHERE id = $1",
          [body.tierId],
        );
        await client.query(
          "INSERT INTO public.tickets(id,order_id,event_id,tier_id,holder_user_id,attendee_name,attendee_phone,attendee_roll_no) VALUES($1,$2,$3,$4,$5,$6,$7,$8)",
          [
            ticketId,
            orderId,
            body.eventId,
            body.tierId,
            user.rows[0].id,
            body.attendeeName,
            body.attendeePhone,
            body.attendeeRollNo ?? null,
          ],
        );
        await client.query(
          "INSERT INTO private.ticket_secrets(ticket_id, encrypted_seed, key_version) VALUES($1, $2, $3)",
          [ticketId, envelope, 1],
        );
        const commission =
          Math.round(
            grossInr * Number(promoter.rows[0].commission_rate_percent),
          ) / 100;
        await client.query(
          `INSERT INTO public.promoter_cash_ledger(
             promoter_id, order_id, amount_collected, promoter_commission
           ) VALUES($1, $2, $3, $4)`,
          [promoter.rows[0].id, orderId, grossInr, commission],
        );
        await client.query("COMMIT");

        await fastify.redis
          .decrby(`ticket:capacity:${body.eventId}:${body.tierId}`, 1)
          .catch(() => {});

        return reply.code(201).send({
          status: "SUCCESS",
          data: { orderId, ticketId, seedStored: true },
        });
      } catch (error) {
        await client.query("ROLLBACK").catch(() => {});
        throw error;
      } finally {
        client.release();
      }
    },
  );
};
