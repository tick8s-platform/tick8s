import { randomBytes, randomUUID } from "node:crypto";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import {
  splitInitiateSchema,
  splitPayShareSchema,
  type SplitStatusDto,
} from "@tick8s/types";
import { RedisInventoryLock } from "../services/redlock.js";
import {
  computeOrderBreakdown,
  createGatewayOrder,
} from "../services/pricing.js";
import { resolveOrCreateDbUser } from "../services/ticket-minting.js";

const SPLIT_HOLD_SECONDS = 30 * 60;

interface SplitTierRow {
  id: string;
  event_id: string;
  name: string;
  price_inr: string | number;
  total_capacity: number;
  seats_sold: number;
  max_per_order: number;
  squad_min_qty: number;
  squad_discount_pct: string | number;
}

interface SplitRow {
  split_id: string;
  order_id: string;
  room_code: string;
  split_token: string;
  event_id: string;
  event_title: string;
  event_slug: string;
  venue_name: string;
  district: string;
  starts_at: string | Date;
  tier_id: string;
  tier_name: string;
  quantity: number;
  total_amount_paise: number;
  status: "pending" | "settled" | "expired";
  expires_at: string | Date;
}

interface ShareRow {
  id: string;
  member_name: string;
  member_phone: string | null;
  is_leader: boolean;
  amount_paise: number;
  status: "pending" | "paid" | "refunded";
  paid_at: string | Date | null;
}

function maskPhone(phone: string | null): string | null {
  if (!phone || phone.length < 6) return null;
  return `${phone.slice(0, 3)} ••••• ${phone.slice(-4)}`;
}

function toIso(value: string | Date): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString();
}

async function fetchSplitStatus(
  db: Parameters<FastifyPluginAsync>[0]["db"],
  token: string,
): Promise<SplitStatusDto | null> {
  const splitRes = await db.query<SplitRow>(
    `SELECT s.id AS split_id, s.order_id, s.room_code, s.split_token, s.event_id,
            e.title AS event_title, e.slug AS event_slug, e.venue_name, e.district, e.starts_at,
            s.tier_id, tt.name AS tier_name, s.quantity, s.total_amount_paise, s.status, s.expires_at
     FROM public.order_splits s
     JOIN public.events e ON e.id = s.event_id
     JOIN public.ticket_tiers tt ON tt.id = s.tier_id
     WHERE s.split_token = $1`,
    [token],
  );
  const split = splitRes.rows[0];
  if (!split) return null;

  const sharesRes = await db.query<ShareRow>(
    `SELECT id, member_name, member_phone, is_leader, amount_paise, status, paid_at
     FROM public.order_split_shares
     WHERE split_id = $1
     ORDER BY is_leader DESC, created_at ASC`,
    [split.split_id],
  );

  const ticketsRes = await db.query<{ id: string }>(
    "SELECT id FROM public.tickets WHERE order_id = $1 ORDER BY created_at ASC",
    [split.order_id],
  );

  const settledAmountPaise = sharesRes.rows.reduce(
    (sum, share) => (share.status === "paid" ? sum + share.amount_paise : sum),
    0,
  );
  const expiresAtIso = toIso(split.expires_at);
  const effectiveStatus =
    split.status === "pending" && Date.parse(expiresAtIso) <= Date.now()
      ? ("expired" as const)
      : split.status;

  return {
    splitId: split.split_id,
    orderId: split.order_id,
    roomCode: split.room_code,
    splitToken: split.split_token,
    eventId: split.event_id,
    eventTitle: split.event_title,
    eventSlug: split.event_slug,
    venueName: split.venue_name,
    district: split.district,
    startsAt: toIso(split.starts_at),
    tierName: split.tier_name,
    quantity: split.quantity,
    totalAmountPaise: split.total_amount_paise,
    settledAmountPaise,
    status: effectiveStatus,
    expiresAt: expiresAtIso,
    shares: sharesRes.rows.map((share) => ({
      id: share.id,
      memberName: share.member_name,
      memberPhoneMasked: maskPhone(share.member_phone),
      isLeader: share.is_leader,
      amountPaise: share.amount_paise,
      status: share.status,
      paidAt: share.paid_at ? toIso(share.paid_at) : null,
    })),
    ticketIds: ticketsRes.rows.map((row) => row.id),
  };
}

export const splitRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post(
    "/api/v1/orders/split/initiate",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { body: splitInitiateSchema },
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

      const body = splitInitiateSchema.parse(request.body);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const tierResult = await fastify.db.query<SplitTierRow>(
        `SELECT tt.id, tt.event_id, tt.name, tt.price_inr, tt.total_capacity, tt.seats_sold,
                tt.max_per_order, tt.squad_min_qty, tt.squad_discount_pct
         FROM public.ticket_tiers tt
         JOIN public.events e ON e.id = tt.event_id
         WHERE tt.id = $1 AND tt.event_id = $2 AND tt.is_active = true
           AND e.status IN ('upcoming', 'doors_open', 'live')`,
        [body.tierId, body.eventId],
      );
      const tier = tierResult.rows[0];
      if (!tier) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Ticket tier not available",
            requestId: request.id,
          },
        });
      }

      const remaining = tier.total_capacity - tier.seats_sold;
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

      const breakdown = computeOrderBreakdown({
        unitPriceInr: Number(tier.price_inr),
        quantity: body.quantity,
        squadMinQty: tier.squad_min_qty,
        squadDiscountPct: Number(tier.squad_discount_pct),
      });

      const membersTotalPaise = body.members.reduce(
        (sum, member) => sum + member.amountPaise,
        0,
      );
      if (Math.abs(membersTotalPaise - breakdown.totalPaise) > 100) {
        return reply.code(400).send({
          status: "ERROR",
          error: {
            code: "VALIDATION_ERROR",
            message: "Split shares must equal the order total",
            requestId: request.id,
          },
        });
      }

      const orderId = randomUUID();
      const splitId = randomUUID();
      const splitToken = randomBytes(16).toString("hex");
      const roomCode = `SQ-${orderId.slice(0, 6).toUpperCase()}`;
      const expiresAt = new Date(
        Date.now() + SPLIT_HOLD_SECONDS * 1000,
      ).toISOString();

      try {
        const lock = new RedisInventoryLock(fastify.redis);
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
              message: "Seats are currently held or sold out",
              requestId: request.id,
            },
          });
        }
      } catch (err) {
        request.log.warn({ err }, "redis hold unavailable for split, using DB guard");
      }

      await fastify.db.query(
        `INSERT INTO public.orders (
          id, event_id, user_id, gross_amount, discount_amount, platform_fee,
          payment_mode, status, idempotency_key, hold_expires_at,
          attendee_name, attendee_phone
        ) VALUES ($1, $2, $3, $4, $5, $6, 'upi', 'pending', $7, $8, $9, $10)`,
        [
          orderId,
          body.eventId,
          dbUser.id,
          breakdown.grossPaise / 100,
          breakdown.discountPaise / 100,
          (breakdown.platformFeePaise + breakdown.gstPaise) / 100,
          orderId,
          expiresAt,
          body.attendeeName,
          body.attendeePhone,
        ],
      );

      await fastify.db.query(
        `INSERT INTO public.order_splits (
          id, order_id, event_id, tier_id, leader_user_id, room_code,
          split_token, quantity, total_amount_paise, expires_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          splitId,
          orderId,
          body.eventId,
          body.tierId,
          dbUser.id,
          roomCode,
          splitToken,
          body.quantity,
          breakdown.totalPaise,
          expiresAt,
        ],
      );

      for (let i = 0; i < body.members.length; i += 1) {
        const member = body.members[i]!;
        await fastify.db.query(
          `INSERT INTO public.order_split_shares (
            split_id, member_name, member_phone, is_leader, amount_paise
          ) VALUES ($1, $2, $3, $4, $5)`,
          [
            splitId,
            member.name,
            member.phone ?? (i === 0 ? body.attendeePhone : null),
            i === 0,
            member.amountPaise,
          ],
        );
      }

      const statusDto = await fetchSplitStatus(fastify.db, splitToken);
      return reply.code(201).send({
        status: "SUCCESS",
        data: statusDto,
      });
    },
  );

  fastify.get(
    "/api/v1/splits/:token",
    {
      schema: {
        params: z.object({
          token: z.string().regex(/^[a-f0-9]{16,64}$/i),
        }),
      },
    },
    async (request, reply) => {
      const { token } = request.params as { token: string };
      const statusDto = await fetchSplitStatus(fastify.db, token);
      if (!statusDto) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Squad split session not found",
            requestId: request.id,
          },
        });
      }
      return { status: "SUCCESS", data: statusDto };
    },
  );

  fastify.post(
    "/api/v1/splits/:token/shares/:shareId/pay",
    {
      schema: {
        params: z.object({
          token: z.string().regex(/^[a-f0-9]{16,64}$/i),
          shareId: z.string().uuid(),
        }),
        body: splitPayShareSchema,
      },
    },
    async (request, reply) => {
      const { token, shareId } = request.params as {
        token: string;
        shareId: string;
      };
      const body = splitPayShareSchema.parse(request.body);

      const split = await fetchSplitStatus(fastify.db, token);
      if (!split) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Squad split session not found",
            requestId: request.id,
          },
        });
      }

      if (split.status === "expired" || Date.parse(split.expiresAt) <= Date.now()) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "INSUFFICIENT_SEAT_INVENTORY",
            message: "Squad hold has expired",
            requestId: request.id,
          },
        });
      }

      const targetShares = body.coverRemaining
        ? split.shares.filter((s) => s.status === "pending")
        : split.shares.filter((s) => s.id === shareId && s.status === "pending");

      if (targetShares.length === 0) {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "IDEMPOTENCY_CONFLICT",
            message: "Selected share is already paid",
            requestId: request.id,
          },
        });
      }

      const amountPaise = targetShares.reduce(
        (sum, s) => sum + s.amountPaise,
        0,
      );
      const gateway = await createGatewayOrder({
        amountPaise,
        receipt: `sq_${split.roomCode}_${shareId.slice(0, 8)}`,
        notes: {
          splitId: split.splitId,
          orderId: split.orderId,
          shareId,
          coverRemaining: body.coverRemaining ? "true" : "false",
          ...(body.payerName ? { payerName: body.payerName } : {}),
        },
      });

      if (!body.coverRemaining && (body.payerName || body.payerPhone)) {
        await fastify.db.query(
          `UPDATE public.order_split_shares
           SET gateway_order_id = $1,
               member_name = COALESCE($2, member_name),
               member_phone = COALESCE($3, member_phone)
           WHERE id = ANY($4::uuid[]) AND status = 'pending'`,
          [
            gateway.gatewayOrderId,
            body.payerName ?? null,
            body.payerPhone ?? null,
            targetShares.map((s) => s.id),
          ],
        );
      } else {
        await fastify.db.query(
          `UPDATE public.order_split_shares
           SET gateway_order_id = $1
           WHERE id = ANY($2::uuid[]) AND status = 'pending'`,
          [gateway.gatewayOrderId, targetShares.map((s) => s.id)],
        );
      }

      return {
        status: "SUCCESS",
        data: {
          gatewayOrderId: gateway.gatewayOrderId,
          amountPaise,
          currency: "INR" as const,
          shareIds: targetShares.map((s) => s.id),
          expiresAt: split.expiresAt,
        },
      };
    },
  );
};
