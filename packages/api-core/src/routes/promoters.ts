import { idempotencyHeadersSchema, issueCashTicketSchema } from "@tick8s/types";
import type { FastifyPluginAsync } from "fastify";
import { randomBytes, randomUUID } from "node:crypto";
import { requireRoles } from "../plugins/auth.js";
import {
  packEncryptedSeed,
  resolveManifestKey,
} from "../services/ticket-minting.js";

export const promoterRoutes: FastifyPluginAsync = async (fastify) => {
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
