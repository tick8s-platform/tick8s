import type { FastifyPluginAsync } from "fastify";
import { verifyHmacSignature } from "@tick8s/crypto";
import { Webhook } from "svix";
import { RedisInventoryLock } from "../services/redlock.js";
import {
  claimPendingEmailAssignments,
  mintTicketsForOrder,
  withDbTransaction,
} from "../services/ticket-minting.js";

interface RazorpayPaymentEntity {
  id?: string;
  order_id?: string;
  amount?: number;
  currency?: string;
  status?: string;
  notes?: Record<string, string>;
}

interface OrderCaptureRow {
  id: string;
  event_id: string;
  user_id?: string | null;
  tier_id?: string | null;
  quantity?: number | null;
  net_amount?: string | number | null;
  status: string;
  attendee_name: string | null;
  attendee_phone: string | null;
}

export const webhookRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post("/api/v1/webhooks/razorpay", async (request, reply) => {
    const signature = request.headers["x-razorpay-signature"];
    const raw = (request as typeof request & { rawBody?: Buffer }).rawBody;
    if (
      typeof signature !== "string" ||
      !raw ||
      !verifyHmacSignature(
        raw,
        signature,
        process.env.RAZORPAY_WEBHOOK_SECRET ?? "",
      )
    ) {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid webhook signature",
          requestId: request.id,
        },
      });
    }

    const body = request.body as {
      event?: string;
      payload?: { payment?: { entity?: RazorpayPaymentEntity } };
    };
    const entity = body.payload?.payment?.entity;
    const paymentId = entity?.id;
    if (!paymentId) {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "VALIDATION_ERROR",
          message: "Missing payment id",
          requestId: request.id,
        },
      });
    }

    if (body.event && body.event !== "payment.captured" && body.event !== "order.paid") {
      return { status: "PROCESSED", ignored: true };
    }

    if (entity.currency && entity.currency.toUpperCase() !== "INR") {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "VALIDATION_ERROR",
          message: "Unsupported payment currency",
          requestId: request.id,
        },
      });
    }

    const paidAmountPaise =
      typeof entity.amount === "number" && Number.isFinite(entity.amount)
        ? Math.round(entity.amount)
        : null;
    if (process.env.NODE_ENV === "production" && paidAmountPaise === null) {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "VALIDATION_ERROR",
          message: "Payment amount is required",
          requestId: request.id,
        },
      });
    }

    const gatewayOrderId = entity?.order_id ?? null;
    const notes = entity?.notes ?? {};

    const outcome = await withDbTransaction(fastify.db, async (txDb) => {
      // Check idempotency across orders
      const existingOrder = await txDb.query<{ id: string }>(
        "SELECT id FROM public.orders WHERE gateway_payment_id = $1",
        [paymentId],
      );
      if (existingOrder.rows[0]) {
        return { status: "PROCESSED", duplicate: true } as const;
      }

      // Standard single-payer order settlement: reject expired holds and underpayments
      const orderLookupKey = notes.orderId ?? gatewayOrderId ?? "";
      const orderRes = await txDb.query<OrderCaptureRow>(
        `UPDATE public.orders
         SET status = 'paid', gateway_payment_id = $1
         WHERE (gateway_order_id = $2 OR id::text = $3)
           AND status = 'pending'
           AND (hold_expires_at IS NULL OR hold_expires_at > now())
           AND ($4::integer IS NULL OR ROUND(net_amount * 100)::integer <= $4)
         RETURNING id, event_id, user_id, tier_id, quantity, net_amount, status, attendee_name, attendee_phone`,
        [paymentId, gatewayOrderId, orderLookupKey, paidAmountPaise],
      );
      const capturedOrder = orderRes.rows[0];
      if (!capturedOrder) {
        return { status: "PROCESSED", duplicate: false } as const;
      }

      const resolvedTierId = capturedOrder.tier_id ?? notes.tierId ?? null;
      const resolvedQty =
        typeof capturedOrder.quantity === "number" && capturedOrder.quantity > 0
          ? capturedOrder.quantity
          : Math.max(1, Math.min(10, Number(notes.quantity ?? 1) || 1));

      if (!resolvedTierId) {
        throw Object.assign(
          new Error("Order has no associated ticket tier for minting"),
          { statusCode: 409 },
        );
      }

      const tierRes = await txDb.query<{ id: string }>(
        `UPDATE public.ticket_tiers
         SET seats_sold = seats_sold + $1
         WHERE id = $2
           AND event_id = $3
           AND seats_sold + $1 <= total_capacity
         RETURNING id`,
        [resolvedQty, resolvedTierId, capturedOrder.event_id],
      );
      if (!tierRes.rows[0]) {
        throw Object.assign(
          new Error("Insufficient remaining capacity to fulfill order"),
          { statusCode: 409 },
        );
      }

      await mintTicketsForOrder({
        db: txDb,
        orderId: capturedOrder.id,
        eventId: capturedOrder.event_id,
        tierId: resolvedTierId,
        quantity: resolvedQty,
        attendeeName:
          notes.attendeeName ?? capturedOrder.attendee_name ?? "Tick8s Attendee",
        attendeePhone:
          notes.attendeePhone ?? capturedOrder.attendee_phone ?? "+910000000000",
        ...(capturedOrder.user_id ? { holderUserId: capturedOrder.user_id } : {}),
      });

      return {
        status: "PROCESSED",
        duplicate: false,
        consumedHold: capturedOrder.user_id
          ? {
              eventId: capturedOrder.event_id,
              tierId: resolvedTierId,
              userId: capturedOrder.user_id,
              orderId: capturedOrder.id,
            }
          : null,
      } as const;
    });

    if ("consumedHold" in outcome && outcome.consumedHold) {
      await new RedisInventoryLock(fastify.redis)
        .consume(
          outcome.consumedHold.eventId,
          outcome.consumedHold.tierId,
          outcome.consumedHold.userId,
          outcome.consumedHold.orderId,
        )
        .catch(() => {});
    }

    return { status: outcome.status, duplicate: outcome.duplicate };
  });

  fastify.post("/api/v1/webhooks/clerk", async (request, reply) => {
    const secret = process.env.CLERK_WEBHOOK_SECRET;
    if (!secret) {
      return reply.code(503).send({
        status: "ERROR",
        error: {
          code: "INTERNAL_ERROR",
          message: "Webhook verification is not configured",
          requestId: request.id,
        },
      });
    }
    const raw = (request as typeof request & { rawBody?: Buffer }).rawBody;
    if (!raw) {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "VALIDATION_ERROR",
          message: "Raw payload required",
          requestId: request.id,
        },
      });
    }
    try {
      const headers = Object.fromEntries(
        Object.entries(request.headers).filter(
          (entry): entry is [string, string] => typeof entry[1] === "string",
        ),
      );
      const payload = new Webhook(secret).verify(
        raw.toString("utf8"),
        headers,
      ) as {
        type?: string;
        data?: {
          id?: string;
          phone_numbers?: Array<{ phone_number?: string }>;
          email_addresses?: Array<{ email_address?: string }>;
          first_name?: string;
          last_name?: string;
        };
      };

      if (
        (payload.type === "user.created" || payload.type === "user.updated") &&
        payload.data?.id
      ) {
        const phone = payload.data.phone_numbers?.[0]?.phone_number ?? null;
        const email =
          payload.data.email_addresses?.[0]?.email_address?.trim().toLowerCase() ??
          null;
        const fullName =
          `${payload.data.first_name ?? ""} ${payload.data.last_name ?? ""}`.trim() ||
          "Tick8s Attendee";

        try {
          const synced = await fastify.db.query<{ id: string }>(
            `INSERT INTO public.users (clerk_user_id, phone_number, email, full_name)
             VALUES ($1, $2, $3, $4)
             ON CONFLICT (clerk_user_id) DO UPDATE
             SET phone_number = COALESCE(EXCLUDED.phone_number, public.users.phone_number),
                 email = COALESCE(EXCLUDED.email, public.users.email),
                 full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE public.users.full_name END
             RETURNING id`,
            [payload.data.id, phone, email, fullName],
          );
          if (synced.rows[0]?.id && email) {
            await claimPendingEmailAssignments(fastify.db, synced.rows[0].id, email);
          }
        } catch (err) {
          if (
            typeof err === "object" &&
            err !== null &&
            "code" in err &&
            (err as { code?: string }).code === "23505"
          ) {
            // Avoid failing Clerk user sync if an unverified profile claimed the phone number
            const synced = await fastify.db.query<{ id: string }>(
              `INSERT INTO public.users (clerk_user_id, email, full_name)
               VALUES ($1, $2, $3)
               ON CONFLICT (clerk_user_id) DO UPDATE
               SET email = COALESCE(EXCLUDED.email, public.users.email),
                   full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE public.users.full_name END
               RETURNING id`,
              [payload.data.id, email, fullName],
            );
            if (synced.rows[0]?.id && email) {
              await claimPendingEmailAssignments(fastify.db, synced.rows[0].id, email);
            }
          } else {
            throw err;
          }
        }
      }
      return { status: "PROCESSED" };
    } catch {
      return reply.code(400).send({
        status: "ERROR",
        error: {
          code: "UNAUTHORIZED",
          message: "Invalid webhook signature",
          requestId: request.id,
        },
      });
    }
  });
};
