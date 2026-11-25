import type { FastifyPluginAsync } from "fastify";
import type { Pool, PoolClient } from "pg";
import { verifyHmacSignature } from "@tick8s/crypto";
import { Webhook } from "svix";
import { mintTicketsForOrder, type DbQueryable } from "../services/ticket-minting.js";

/**
 * Runs a settlement unit inside a SQL transaction when backed by a real pg.Pool,
 * falling back transparently for minimal unit-test query mocks.
 */
async function withSettlementTx<T>(
  pool: Pool,
  fn: (db: DbQueryable) => Promise<T>,
): Promise<T> {
  const poolWithConnect = pool as Pool & {
    connect?: () => Promise<PoolClient>;
  };
  if (typeof poolWithConnect.connect !== "function") {
    return fn(pool);
  }
  const client = await poolWithConnect.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

interface RazorpayPaymentEntity {
  id?: string;
  order_id?: string;
  notes?: Record<string, string>;
}

interface OrderCaptureRow {
  id: string;
  event_id: string;
  status: string;
  attendee_name: string | null;
  attendee_phone: string | null;
}

interface SplitFinalizeRow {
  split_id: string;
  order_id: string;
  event_id: string;
  tier_id: string;
  quantity: number;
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

    const gatewayOrderId = entity?.order_id ?? null;
    const notes = entity?.notes ?? {};

    const outcome = await withSettlementTx(fastify.db, async (txDb) => {
      // Check idempotency across orders and split shares
      const existingOrder = await txDb.query<{ id: string }>(
        "SELECT id FROM public.orders WHERE gateway_payment_id = $1",
        [paymentId],
      );
      const existingShare = await txDb.query<{ id: string }>(
        "SELECT id FROM public.order_split_shares WHERE gateway_payment_id = $1",
        [paymentId],
      );
      if (existingOrder.rows[0] || existingShare.rows[0]) {
        return { status: "PROCESSED", duplicate: true };
      }

      // 1. Check if this payment settles one or more squad split shares
      if (gatewayOrderId) {
        const shareUpdate = await txDb.query<{ split_id: string }>(
          `UPDATE public.order_split_shares
           SET status = 'paid', gateway_payment_id = $1, paid_at = now()
           WHERE gateway_order_id = $2 AND status = 'pending'
           RETURNING split_id`,
          [paymentId, gatewayOrderId],
        );

        if (shareUpdate.rows.length > 0) {
          const splitId = shareUpdate.rows[0]!.split_id;
          const pendingCheck = await txDb.query<{ pending_count: string | number }>(
            `SELECT COUNT(*)::int AS pending_count
             FROM public.order_split_shares
             WHERE split_id = $1 AND status <> 'paid'`,
            [splitId],
          );
          const pendingCount = Number(pendingCheck.rows[0]?.pending_count ?? 1);

          if (pendingCount === 0) {
            const splitInfoRes = await txDb.query<SplitFinalizeRow>(
              `SELECT s.id AS split_id, s.order_id, s.event_id, s.tier_id, s.quantity,
                      o.attendee_name, o.attendee_phone
               FROM public.order_splits s
               JOIN public.orders o ON o.id = s.order_id
               WHERE s.id = $1 AND s.status = 'pending'`,
              [splitId],
            );
            const splitInfo = splitInfoRes.rows[0];
            if (splitInfo) {
              await txDb.query(
                "UPDATE public.order_splits SET status = 'settled' WHERE id = $1",
                [splitInfo.split_id],
              );
              await txDb.query(
                "UPDATE public.orders SET status = 'paid', gateway_payment_id = $1 WHERE id = $2",
                [paymentId, splitInfo.order_id],
              );
              await txDb.query(
                "UPDATE public.ticket_tiers SET seats_sold = LEAST(total_capacity, seats_sold + $1) WHERE id = $2",
                [splitInfo.quantity, splitInfo.tier_id],
              );
              await mintTicketsForOrder({
                db: txDb,
                orderId: splitInfo.order_id,
                eventId: splitInfo.event_id,
                tierId: splitInfo.tier_id,
                quantity: splitInfo.quantity,
                attendeeName: splitInfo.attendee_name ?? "Squad Attendee",
                attendeePhone: splitInfo.attendee_phone ?? "+910000000000",
              });
            }
          }

          return { status: "PROCESSED", duplicate: false };
        }
      }

      // 2. Standard single-payer order settlement
      const orderLookupKey = notes.orderId ?? gatewayOrderId ?? "";
      const orderRes = await txDb.query<OrderCaptureRow>(
        `UPDATE public.orders
         SET status = 'paid', gateway_payment_id = $1
         WHERE (gateway_order_id = $2 OR id::text = $3)
           AND status = 'pending'
         RETURNING id, event_id, status, attendee_name, attendee_phone`,
        [paymentId, gatewayOrderId, orderLookupKey],
      );
      const capturedOrder = orderRes.rows[0];
      if (capturedOrder && notes.tierId) {
        const qty = Math.max(1, Math.min(10, Number(notes.quantity ?? 1) || 1));
        await txDb.query(
          "UPDATE public.ticket_tiers SET seats_sold = LEAST(total_capacity, seats_sold + $1) WHERE id = $2",
          [qty, notes.tierId],
        );
        await mintTicketsForOrder({
          db: txDb,
          orderId: capturedOrder.id,
          eventId: capturedOrder.event_id,
          tierId: notes.tierId,
          quantity: qty,
          attendeeName:
            notes.attendeeName ?? capturedOrder.attendee_name ?? "Tick8s Attendee",
          attendeePhone:
            notes.attendeePhone ?? capturedOrder.attendee_phone ?? "+910000000000",
        });
      }

      return { status: "PROCESSED", duplicate: false };
    });

    return outcome;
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
        const email = payload.data.email_addresses?.[0]?.email_address ?? null;
        const fullName =
          `${payload.data.first_name ?? ""} ${payload.data.last_name ?? ""}`.trim() ||
          "Tick8s Attendee";

        await fastify.db.query(
          `INSERT INTO public.users (clerk_user_id, phone_number, email, full_name)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (clerk_user_id) DO UPDATE
           SET phone_number = COALESCE(EXCLUDED.phone_number, public.users.phone_number),
               email = COALESCE(EXCLUDED.email, public.users.email),
               full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE public.users.full_name END`,
          [payload.data.id, phone, email, fullName],
        );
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
