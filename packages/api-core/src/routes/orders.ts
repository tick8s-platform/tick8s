import { randomUUID } from "node:crypto";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import { initiateOrderSchema } from "@tick8s/types";
import { RedisInventoryLock } from "../services/redlock.js";
import {
  computeOrderBreakdown,
  createGatewayOrder,
} from "../services/pricing.js";
import { resolveOrCreateDbUser } from "../services/ticket-minting.js";

interface TierRow {
  id: string;
  event_id: string;
  price_inr: string | number;
  total_capacity: number;
  seats_sold: number;
  max_per_order: number;
  squad_min_qty: number;
  squad_discount_pct: string | number;
  is_active: boolean;
}

interface OrderStatusRow {
  id: string;
  event_id: string;
  tier_id: string | null;
  quantity: number | null;
  status: string;
  net_amount: string | number;
  hold_expires_at: string | Date | null;
  idempotency_key: string;
}

const orderParamsSchema = z.object({
  orderId: z.string().uuid(),
});

export const orderRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post(
    "/api/v1/orders/initiate",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { body: initiateOrderSchema },
    },
    async (request, reply) => {
      if (!request.user) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }

      const body = initiateOrderSchema.parse(request.body);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const tierResult = await fastify.db.query<TierRow>(
        `SELECT tt.id, tt.event_id, tt.price_inr, tt.total_capacity, tt.seats_sold,
                tt.max_per_order, tt.squad_min_qty, tt.squad_discount_pct, tt.is_active
         FROM public.ticket_tiers tt
         JOIN public.events e ON e.id = tt.event_id
         WHERE tt.id = $1 AND tt.event_id = $2
           AND tt.is_active = true
           AND e.status IN ('upcoming', 'doors_open', 'live')`,
        [body.tierId, body.eventId],
      );
      const tier = tierResult.rows[0];
      if (!tier) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Ticket tier is not available for this event",
            requestId: request.id,
          },
        });
      }

      const activeHoldsResult = await fastify.db.query<{ held_qty: string | number }>(
        `SELECT COALESCE(SUM(quantity), 0)::int AS held_qty
         FROM public.orders
         WHERE event_id = $1
           AND tier_id = $2
           AND status = 'pending'
           AND hold_expires_at > now()`,
        [body.eventId, body.tierId],
      );
      const activeHeldQty = Number(activeHoldsResult.rows[0]?.held_qty ?? 0);
      const remaining = Math.max(
        0,
        tier.total_capacity - tier.seats_sold - activeHeldQty,
      );
      if (body.quantity > tier.max_per_order || body.quantity > remaining) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "INSUFFICIENT_SEAT_INVENTORY",
            message: "Requested seats are no longer available",
            requestId: request.id,
          },
        });
      }

      const orderId = randomUUID();
      const lock = new RedisInventoryLock(fastify.redis);
      let holdKey = `ticket:hold:${body.eventId}:${body.tierId}:${dbUser.id}`;
      let expiresInSeconds = 15 * 60;
      let redisHeld = false;

      try {
        const capacityKey = `ticket:capacity:${body.eventId}:${body.tierId}`;
        await fastify.redis.set(capacityKey, String(remaining), { nx: true });
        const hold = await lock.hold(
          body.eventId,
          body.tierId,
          dbUser.id,
          body.quantity,
          orderId,
        );
        if (!hold.held) {
          return reply.code(409).send({
            status: "ERROR",
            error: {
              code: "INSUFFICIENT_SEAT_INVENTORY",
              message: "Seats are currently held or sold out. Please retry shortly.",
              requestId: request.id,
            },
          });
        }
        redisHeld = true;
        holdKey = hold.holdKey;
        expiresInSeconds = hold.expiresInSeconds;
      } catch (err) {
        request.log.warn({ err }, "redis hold unavailable, continuing with DB guard");
      }

      try {
        const breakdown = computeOrderBreakdown({
          unitPriceInr: Number(tier.price_inr),
          quantity: body.quantity,
          squadMinQty: tier.squad_min_qty,
          squadDiscountPct: Number(tier.squad_discount_pct),
          promoCode: body.promoCode,
        });

        const gateway = await createGatewayOrder({
          amountPaise: breakdown.totalPaise,
          receipt: `t8_${orderId.slice(0, 12)}`,
          notes: {
            orderId,
            eventId: body.eventId,
            tierId: body.tierId,
            quantity: String(body.quantity),
            attendeeName: body.attendeeName,
            attendeePhone: body.attendeePhone,
            ...(body.promoCode ? { promoCode: body.promoCode } : {}),
          },
        });

        const expiresAt = new Date(
          Date.now() + expiresInSeconds * 1000,
        ).toISOString();

        await fastify.db.query(
          `INSERT INTO public.orders (
            id, event_id, tier_id, quantity, user_id, gross_amount, discount_amount, platform_fee,
            payment_mode, status, idempotency_key, gateway_order_id, hold_expires_at,
            attendee_name, attendee_phone
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'upi', 'pending', $9, $10, $11, $12, $13)`,
          [
            orderId,
            body.eventId,
            body.tierId,
            body.quantity,
            dbUser.id,
            breakdown.grossPaise / 100,
            breakdown.discountPaise / 100,
            (breakdown.platformFeePaise + breakdown.gstPaise) / 100,
            orderId,
            gateway.gatewayOrderId,
            expiresAt,
            body.attendeeName,
            body.attendeePhone,
          ],
        );

        return reply.code(201).send({
          status: "SUCCESS",
          data: {
            orderId,
            gatewayOrderId: gateway.gatewayOrderId,
            holdKey,
            amountPaise: breakdown.totalPaise,
            currency: "INR",
            expiresAt,
            expiresInSeconds,
            breakdown,
          },
        });
      } catch (err) {
        if (redisHeld) {
          await lock
            .release(body.eventId, body.tierId, dbUser.id, body.quantity, orderId)
            .catch(() => {});
        }
        throw err;
      }
    },
  );

  fastify.get(
    "/api/v1/orders/:orderId/status",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: orderParamsSchema },
    },
    async (request, reply) => {
      if (!request.user) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }
      const { orderId } = orderParamsSchema.parse(request.params);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const orderResult = await fastify.db.query<OrderStatusRow>(
        `SELECT id, event_id, tier_id, quantity, status, net_amount, hold_expires_at, idempotency_key
         FROM public.orders
         WHERE id = $1 AND user_id = $2`,
        [orderId, dbUser.id],
      );
      const order = orderResult.rows[0];
      if (!order) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Order not found",
            requestId: request.id,
          },
        });
      }

      const ticketsResult = await fastify.db.query<{ id: string }>(
        "SELECT id FROM public.tickets WHERE order_id = $1 ORDER BY created_at ASC",
        [order.id],
      );

      let effectiveStatus = order.status;
      if (
        effectiveStatus === "pending" &&
        order.hold_expires_at &&
        new Date(order.hold_expires_at).getTime() <= Date.now()
      ) {
        effectiveStatus = "expired";
        const expiredRes = await fastify.db
          .query<{ id: string }>(
            "UPDATE public.orders SET status = 'expired' WHERE id = $1 AND status = 'pending' RETURNING id",
            [order.id],
          )
          .catch(() => ({ rows: [] as Array<{ id: string }> }));
        if (expiredRes.rows[0] && order.tier_id && order.quantity) {
          await new RedisInventoryLock(fastify.redis)
            .release(order.event_id, order.tier_id, dbUser.id, order.quantity, order.id)
            .catch(() => {});
        }
      }

      return {
        status: "SUCCESS",
        data: {
          orderId: order.id,
          status: effectiveStatus,
          holdExpiresAt: order.hold_expires_at
            ? new Date(order.hold_expires_at).toISOString()
            : null,
          amountPaise: Math.round(Number(order.net_amount) * 100),
          ticketIds: ticketsResult.rows.map((row) => row.id),
        },
      };
    },
  );

  fastify.post(
    "/api/v1/orders/:orderId/release",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: orderParamsSchema },
    },
    async (request, reply) => {
      if (!request.user) {
        return reply.code(401).send({
          status: "ERROR",
          error: {
            code: "UNAUTHORIZED",
            message: "Authentication required",
            requestId: request.id,
          },
        });
      }
      const { orderId } = orderParamsSchema.parse(request.params);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const updated = await fastify.db.query<{
        id: string;
        event_id: string;
        tier_id: string | null;
        quantity: number | null;
      }>(
        `UPDATE public.orders
         SET status = 'expired'
         WHERE id = $1 AND user_id = $2 AND status = 'pending'
         RETURNING id, event_id, tier_id, quantity`,
        [orderId, dbUser.id],
      );
      const releasedRow = updated.rows[0];
      if (!releasedRow) {
        return { status: "SUCCESS", data: { released: false } };
      }

      if (releasedRow.tier_id && releasedRow.quantity) {
        await new RedisInventoryLock(fastify.redis)
          .release(
            releasedRow.event_id,
            releasedRow.tier_id,
            dbUser.id,
            releasedRow.quantity,
            releasedRow.id,
          )
          .catch(() => {});
      }

      return { status: "SUCCESS", data: { released: true } };
    },
  );
};
