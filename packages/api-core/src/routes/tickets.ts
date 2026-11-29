import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import {
  initiateTransferSchema,
  transferTokenParamSchema,
  type DigitalPassDto,
  type EntryMode,
  type PendingTransferSummary,
  type TransferStatus,
} from "@tick8s/types";
import {
  resolveManifestKey,
  resolveOrCreateDbUser,
  rotateTicketSecret,
  unpackEncryptedSeed,
  withDbTransaction,
} from "../services/ticket-minting.js";

const MAX_TICKET_TRANSFERS = 2;
const TRANSFER_TTL_MS = 24 * 60 * 60 * 1000;

interface PassDbRow {
  ticketId: string;
  orderId: string;
  serial: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  district: string;
  doorsOpenAt: string | Date;
  startsAt: string | Date;
  endsAt: string | Date;
  entryMode: EntryMode;
  tierName: string;
  attendeeName: string;
  attendeePhone: string;
  scanStatus: string;
  scannedAt: string | Date | null;
  transferCount: number;
  encryptedSeed: Buffer;
  pendingTransferId: string | null;
  pendingRecipientName: string | null;
  pendingRecipientPhone: string | null;
  pendingExpiresAt: string | Date | null;
}

interface TransferPreviewRow {
  transferId: string;
  ticketId: string;
  serial: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  district: string;
  startsAt: string | Date;
  endsAt: string | Date;
  tierName: string;
  fromUserId: string;
  senderName: string;
  recipientName: string;
  recipientPhone: string;
  status: TransferStatus;
  expiresAt: string | Date;
  scanStatus: string;
}

const ticketParamsSchema = z.object({
  ticketId: z.string().uuid(),
});

const orderParamsSchema = z.object({
  orderId: z.string().uuid(),
});

function toIso(value: string | Date): string {
  return value instanceof Date
    ? value.toISOString()
    : new Date(value).toISOString();
}

function maskPhone(phone: string): string {
  if (phone.length < 6) return "••••••";
  return `${phone.slice(0, 3)} ••••• ${phone.slice(-4)}`;
}

function hashClaimToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function isTicketTransferable(row: {
  scanStatus: string;
  transferCount: number;
  endsAt: string | Date;
}): boolean {
  if (row.scanStatus !== "valid") return false;
  if (row.transferCount >= MAX_TICKET_TRANSFERS) return false;
  return new Date(row.endsAt).getTime() > Date.now();
}

function mapPassRowToDto(
  row: PassDbRow,
  key: Buffer,
  siblingTicketIds: string[],
): DigitalPassDto {
  const totpSecret = unpackEncryptedSeed(
    Buffer.isBuffer(row.encryptedSeed)
      ? row.encryptedSeed
      : Buffer.from(row.encryptedSeed),
    key,
  );

  const pendingTransfer: PendingTransferSummary | null =
    row.pendingTransferId &&
    row.pendingRecipientName &&
    row.pendingRecipientPhone &&
    row.pendingExpiresAt &&
    new Date(row.pendingExpiresAt).getTime() > Date.now()
      ? {
          transferId: row.pendingTransferId,
          recipientName: row.pendingRecipientName,
          recipientPhoneMasked: maskPhone(row.pendingRecipientPhone),
          expiresAt: toIso(row.pendingExpiresAt),
        }
      : null;

  return {
    ticketId: row.ticketId,
    orderId: row.orderId,
    serial: row.serial,
    eventId: row.eventId,
    eventTitle: row.eventTitle,
    venueName: row.venueName,
    district: row.district,
    doorsOpenAt: toIso(row.doorsOpenAt),
    startsAt: toIso(row.startsAt),
    entryMode: row.entryMode ?? "mticket_totp",
    tierName: row.tierName,
    attendeeName: row.attendeeName,
    attendeePhone: row.attendeePhone,
    scanStatus: row.scanStatus,
    scannedAt: row.scannedAt ? toIso(row.scannedAt) : null,
    totpSecret,
    serverTimeMs: Date.now(),
    transferCount: Number(row.transferCount ?? 0),
    transferable: isTicketTransferable(row),
    pendingTransfer,
    siblingTicketIds,
  };
}

const PASS_SELECT_SQL = `
  SELECT t.id AS "ticketId",
         t.order_id AS "orderId",
         t.serial::text AS "serial",
         e.id AS "eventId",
         e.title AS "eventTitle",
         e.venue_name AS "venueName",
         e.district AS "district",
         e.doors_open_at AS "doorsOpenAt",
         e.starts_at AS "startsAt",
         e.ends_at AS "endsAt",
         e.entry_mode AS "entryMode",
         tt.name AS "tierName",
         t.attendee_name AS "attendeeName",
         t.attendee_phone AS "attendeePhone",
         t.scan_status AS "scanStatus",
         t.scanned_at AS "scannedAt",
         t.transfer_count AS "transferCount",
         s.encrypted_seed AS "encryptedSeed",
         pt.id AS "pendingTransferId",
         pt.recipient_name AS "pendingRecipientName",
         pt.recipient_phone AS "pendingRecipientPhone",
         pt.expires_at AS "pendingExpiresAt"
  FROM public.tickets t
  JOIN public.orders o ON o.id = t.order_id
  JOIN public.events e ON e.id = t.event_id
  JOIN public.ticket_tiers tt ON tt.id = t.tier_id
  JOIN private.ticket_secrets s ON s.ticket_id = t.id
  LEFT JOIN public.ticket_transfers pt
    ON pt.ticket_id = t.id AND pt.status = 'pending' AND pt.expires_at > now()
`;

export const ticketRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/tickets/:ticketId/pass",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: ticketParamsSchema },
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

      const { ticketId } = ticketParamsSchema.parse(request.params);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const result = await fastify.db.query<PassDbRow>(
        `${PASS_SELECT_SQL}
         WHERE t.id = $1
           AND COALESCE(t.holder_user_id, o.user_id) = $2
           AND o.status = 'paid'`,
        [ticketId, dbUser.id],
      );

      const row = result.rows[0];
      if (!row) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Digital pass not found for your account",
            requestId: request.id,
          },
        });
      }

      const siblingsResult = await fastify.db.query<{ id: string }>(
        `SELECT t.id
         FROM public.tickets t
         JOIN public.orders o ON o.id = t.order_id
         WHERE t.order_id = $1
           AND COALESCE(t.holder_user_id, o.user_id) = $2
           AND o.status = 'paid'
         ORDER BY t.serial ASC`,
        [row.orderId, dbUser.id],
      );
      const siblingTicketIds = siblingsResult.rows.map((item) => item.id);
      if (siblingTicketIds.length === 0) {
        siblingTicketIds.push(row.ticketId);
      }

      const key = resolveManifestKey();
      return {
        status: "SUCCESS",
        data: mapPassRowToDto(row, key, siblingTicketIds),
      };
    },
  );

  fastify.get(
    "/api/v1/orders/:orderId/passes",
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

      const result = await fastify.db.query<PassDbRow>(
        `${PASS_SELECT_SQL}
         WHERE t.order_id = $1
           AND COALESCE(t.holder_user_id, o.user_id) = $2
           AND o.status = 'paid'
         ORDER BY t.serial ASC`,
        [orderId, dbUser.id],
      );

      if (result.rows.length === 0) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "No active passes found for this order",
            requestId: request.id,
          },
        });
      }

      const key = resolveManifestKey();
      const siblingTicketIds = result.rows.map((row) => row.ticketId);
      const first = result.rows[0]!;
      const passes = result.rows.map((row) =>
        mapPassRowToDto(row, key, siblingTicketIds),
      );

      return {
        status: "SUCCESS",
        data: {
          orderId,
          eventId: first.eventId,
          eventTitle: first.eventTitle,
          venueName: first.venueName,
          district: first.district,
          doorsOpenAt: toIso(first.doorsOpenAt),
          startsAt: toIso(first.startsAt),
          entryMode: first.entryMode ?? "mticket_totp",
          passes,
        },
      };
    },
  );

  fastify.post(
    "/api/v1/tickets/:ticketId/transfer",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: {
        params: ticketParamsSchema,
        body: initiateTransferSchema,
      },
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

      const { ticketId } = ticketParamsSchema.parse(request.params);
      const body = initiateTransferSchema.parse(request.body);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const outcome = await withDbTransaction(fastify.db, async (txDb) => {
        const ticketRes = await txDb.query<{
          id: string;
          event_id: string;
          scan_status: string;
          transfer_count: number;
          ends_at: string | Date;
          order_status: string;
        }>(
          `SELECT t.id, t.event_id, t.scan_status, t.transfer_count,
                  e.ends_at, o.status AS order_status
           FROM public.tickets t
           JOIN public.orders o ON o.id = t.order_id
           JOIN public.events e ON e.id = t.event_id
           WHERE t.id = $1
             AND COALESCE(t.holder_user_id, o.user_id) = $2
           FOR UPDATE OF t`,
          [ticketId, dbUser.id],
        );

        const ticket = ticketRes.rows[0];
        if (!ticket || ticket.order_status !== "paid") {
          return { kind: "not_found" as const };
        }
        if (ticket.scan_status !== "valid") {
          return {
            kind: "forbidden" as const,
            message: "Only unused valid passes can be transferred.",
          };
        }
        if (ticket.transfer_count >= MAX_TICKET_TRANSFERS) {
          return {
            kind: "forbidden" as const,
            message: `This pass has reached its maximum of ${MAX_TICKET_TRANSFERS} transfers.`,
          };
        }
        if (new Date(ticket.ends_at).getTime() <= Date.now()) {
          return {
            kind: "forbidden" as const,
            message: "Cannot transfer a pass after the event has ended.",
          };
        }

        await txDb.query(
          `UPDATE public.ticket_transfers
           SET status = 'expired'
           WHERE ticket_id = $1 AND status = 'pending' AND expires_at <= now()`,
          [ticket.id],
        );

        const existingPending = await txDb.query<{ id: string }>(
          `SELECT id FROM public.ticket_transfers
           WHERE ticket_id = $1 AND status = 'pending'`,
          [ticket.id],
        );
        if (existingPending.rows[0]) {
          return {
            kind: "conflict" as const,
            message:
              "An active transfer link already exists for this pass. Cancel it first to create a new link.",
          };
        }

        const claimToken = randomBytes(24).toString("hex");
        const tokenHash = hashClaimToken(claimToken);
        const expiresAt = new Date(
          Math.min(
            Date.now() + TRANSFER_TTL_MS,
            new Date(ticket.ends_at).getTime(),
          ),
        ).toISOString();

        const inserted = await txDb.query<{ id: string }>(
          `INSERT INTO public.ticket_transfers (
             ticket_id, event_id, from_user_id, recipient_name,
             recipient_phone, claim_token_hash, status, expires_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, 'pending', $7)
           RETURNING id`,
          [
            ticket.id,
            ticket.event_id,
            dbUser.id,
            body.recipientName,
            body.recipientPhone,
            tokenHash,
            expiresAt,
          ],
        );

        return {
          kind: "created" as const,
          transferId: inserted.rows[0]!.id,
          claimToken,
          expiresAt,
        };
      });

      if (outcome.kind === "not_found") {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Pass not found for your account",
            requestId: request.id,
          },
        });
      }
      if (outcome.kind === "forbidden") {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message: outcome.message,
            requestId: request.id,
          },
        });
      }
      if (outcome.kind === "conflict") {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "IDEMPOTENCY_CONFLICT",
            message: outcome.message,
            requestId: request.id,
          },
        });
      }

      return reply.code(201).send({
        status: "SUCCESS",
        data: {
          transferId: outcome.transferId,
          ticketId,
          claimToken: outcome.claimToken,
          claimPath: `/claim/${outcome.claimToken}`,
          recipientName: body.recipientName,
          recipientPhoneMasked: maskPhone(body.recipientPhone),
          expiresAt: outcome.expiresAt,
        },
      });
    },
  );

  fastify.delete(
    "/api/v1/tickets/:ticketId/transfer",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: ticketParamsSchema },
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

      const { ticketId } = ticketParamsSchema.parse(request.params);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const cancelled = await fastify.db.query<{ id: string }>(
        `UPDATE public.ticket_transfers
         SET status = 'cancelled'
         WHERE ticket_id = $1 AND from_user_id = $2 AND status = 'pending'
         RETURNING id`,
        [ticketId, dbUser.id],
      );

      return {
        status: "SUCCESS",
        data: {
          cancelled: cancelled.rows.length > 0,
        },
      };
    },
  );

  fastify.get(
    "/api/v1/tickets/transfers/:token",
    {
      schema: { params: transferTokenParamSchema },
    },
    async (request, reply) => {
      const { token } = transferTokenParamSchema.parse(request.params);
      if (request.headers.authorization) {
        try {
          await fastify.authenticate(request);
        } catch {
          // Optional auth for isSelf preview check
        }
      }

      const tokenHash = hashClaimToken(token);
      const res = await fastify.db.query<TransferPreviewRow>(
        `SELECT tr.id AS "transferId",
                tr.ticket_id AS "ticketId",
                t.serial::text AS "serial",
                e.id AS "eventId",
                e.title AS "eventTitle",
                e.venue_name AS "venueName",
                e.district AS "district",
                e.starts_at AS "startsAt",
                e.ends_at AS "endsAt",
                tt.name AS "tierName",
                tr.from_user_id AS "fromUserId",
                u.full_name AS "senderName",
                tr.recipient_name AS "recipientName",
                tr.recipient_phone AS "recipientPhone",
                tr.status AS "status",
                tr.expires_at AS "expiresAt",
                t.scan_status AS "scanStatus"
         FROM public.ticket_transfers tr
         JOIN public.tickets t ON t.id = tr.ticket_id
         JOIN public.events e ON e.id = tr.event_id
         JOIN public.ticket_tiers tt ON tt.id = t.tier_id
         JOIN public.users u ON u.id = tr.from_user_id
         WHERE tr.claim_token_hash = $1`,
        [tokenHash],
      );

      const row = res.rows[0];
      if (!row) {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Transfer link is invalid or no longer exists",
            requestId: request.id,
          },
        });
      }

      let currentUserId: string | null = null;
      if (request.user) {
        const currentUser = await fastify.db.query<{ id: string }>(
          "SELECT id FROM public.users WHERE clerk_user_id = $1",
          [request.user.id],
        );
        currentUserId = currentUser.rows[0]?.id ?? null;
      }

      const effectiveStatus: TransferStatus =
        row.status === "pending" &&
        new Date(row.expiresAt).getTime() <= Date.now()
          ? "expired"
          : row.status;

      return {
        status: "SUCCESS",
        data: {
          transferId: row.transferId,
          ticketId: row.ticketId,
          serial: row.serial,
          eventId: row.eventId,
          eventTitle: row.eventTitle,
          venueName: row.venueName,
          district: row.district,
          startsAt: toIso(row.startsAt),
          tierName: row.tierName,
          senderName: row.senderName,
          recipientName: row.recipientName,
          recipientPhoneMasked: maskPhone(row.recipientPhone),
          status: effectiveStatus,
          expiresAt: toIso(row.expiresAt),
          isSelf: currentUserId !== null && currentUserId === row.fromUserId,
        },
      };
    },
  );

  fastify.post(
    "/api/v1/tickets/transfers/:token/claim",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: { params: transferTokenParamSchema },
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

      const { token } = transferTokenParamSchema.parse(request.params);
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);
      const tokenHash = hashClaimToken(token);

      const outcome = await withDbTransaction(fastify.db, async (txDb) => {
        const res = await txDb.query<TransferPreviewRow>(
          `SELECT tr.id AS "transferId",
                  tr.ticket_id AS "ticketId",
                  t.serial::text AS "serial",
                  e.id AS "eventId",
                  e.title AS "eventTitle",
                  e.venue_name AS "venueName",
                  e.district AS "district",
                  e.starts_at AS "startsAt",
                  e.ends_at AS "endsAt",
                  tt.name AS "tierName",
                  tr.from_user_id AS "fromUserId",
                  u.full_name AS "senderName",
                  tr.recipient_name AS "recipientName",
                  tr.recipient_phone AS "recipientPhone",
                  tr.status AS "status",
                  tr.expires_at AS "expiresAt",
                  t.scan_status AS "scanStatus"
           FROM public.ticket_transfers tr
           JOIN public.tickets t ON t.id = tr.ticket_id
           JOIN public.events e ON e.id = tr.event_id
           JOIN public.ticket_tiers tt ON tt.id = t.tier_id
           JOIN public.users u ON u.id = tr.from_user_id
           WHERE tr.claim_token_hash = $1
           FOR UPDATE OF tr, t`,
          [tokenHash],
        );

        const row = res.rows[0];
        if (!row) {
          return { kind: "not_found" as const };
        }
        if (row.fromUserId === dbUser.id) {
          return {
            kind: "forbidden" as const,
            message: "You cannot claim your own transfer link.",
          };
        }
        if (
          dbUser.phone_number &&
          dbUser.phone_number !== row.recipientPhone
        ) {
          return {
            kind: "forbidden" as const,
            message:
              "This transfer link is issued for a different recipient mobile number.",
          };
        }
        if (row.status !== "pending") {
          return {
            kind: "conflict" as const,
            message: `This transfer link has already been ${row.status}.`,
          };
        }
        if (new Date(row.expiresAt).getTime() <= Date.now()) {
          await txDb.query(
            "UPDATE public.ticket_transfers SET status = 'expired' WHERE id = $1",
            [row.transferId],
          );
          return {
            kind: "conflict" as const,
            message: "This transfer link has expired.",
          };
        }
        if (row.scanStatus !== "valid") {
          return {
            kind: "forbidden" as const,
            message: "This pass has already been scanned or revoked.",
          };
        }

        const nextAttendeeName =
          dbUser.full_name && dbUser.full_name !== "Tick8s Attendee"
            ? dbUser.full_name
            : row.recipientName;
        const nextAttendeePhone = dbUser.phone_number ?? row.recipientPhone;

        await txDb.query(
          `UPDATE public.tickets
           SET holder_user_id = $1,
               attendee_name = $2,
               attendee_phone = $3,
               transfer_count = transfer_count + 1,
               last_transferred_at = now()
           WHERE id = $4`,
          [dbUser.id, nextAttendeeName, nextAttendeePhone, row.ticketId],
        );

        // Rotate TOTP secret so the previous holder's cached offline QR is immediately revoked
        await rotateTicketSecret(txDb, row.ticketId);

        const claimedAt = new Date().toISOString();
        await txDb.query(
          `UPDATE public.ticket_transfers
           SET status = 'claimed', to_user_id = $1, claimed_at = $2
           WHERE id = $3`,
          [dbUser.id, claimedAt, row.transferId],
        );

        return {
          kind: "claimed" as const,
          ticketId: row.ticketId,
          serial: row.serial,
          eventId: row.eventId,
          eventTitle: row.eventTitle,
          claimedAt,
        };
      });

      if (outcome.kind === "not_found") {
        return reply.code(404).send({
          status: "ERROR",
          error: {
            code: "NOT_FOUND",
            message: "Transfer link is invalid",
            requestId: request.id,
          },
        });
      }
      if (outcome.kind === "forbidden") {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message: outcome.message,
            requestId: request.id,
          },
        });
      }
      if (outcome.kind === "conflict") {
        return reply.code(409).send({
          status: "ERROR",
          error: {
            code: "IDEMPOTENCY_CONFLICT",
            message: outcome.message,
            requestId: request.id,
          },
        });
      }

      return {
        status: "SUCCESS",
        data: {
          ticketId: outcome.ticketId,
          serial: outcome.serial,
          eventId: outcome.eventId,
          eventTitle: outcome.eventTitle,
          claimedAt: outcome.claimedAt,
        },
      };
    },
  );
};
