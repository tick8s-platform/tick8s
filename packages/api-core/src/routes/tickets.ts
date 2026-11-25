import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import {
  resolveManifestKey,
  resolveOrCreateDbUser,
  unpackEncryptedSeed,
} from "../services/ticket-minting.js";

interface PassDbRow {
  ticketId: string;
  serial: string;
  eventId: string;
  eventTitle: string;
  venueName: string;
  district: string;
  startsAt: string | Date;
  tierName: string;
  attendeeName: string;
  attendeePhone: string;
  scanStatus: string;
  scannedAt: string | Date | null;
  encryptedSeed: Buffer;
}

export const ticketRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/tickets/:ticketId/pass",
    {
      preHandler: async (request) => fastify.authenticate(request),
      schema: {
        params: z.object({
          ticketId: z.string().uuid(),
        }),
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

      const { ticketId } = request.params as { ticketId: string };
      const dbUser = await resolveOrCreateDbUser(fastify.db, request.user);

      const result = await fastify.db.query<PassDbRow>(
        `SELECT t.id AS "ticketId",
                t.serial::text AS "serial",
                e.id AS "eventId",
                e.title AS "eventTitle",
                e.venue_name AS "venueName",
                e.district AS "district",
                e.starts_at AS "startsAt",
                tt.name AS "tierName",
                t.attendee_name AS "attendeeName",
                t.attendee_phone AS "attendeePhone",
                t.scan_status AS "scanStatus",
                t.scanned_at AS "scannedAt",
                s.encrypted_seed AS "encryptedSeed"
         FROM public.tickets t
         JOIN public.orders o ON o.id = t.order_id
         JOIN public.events e ON e.id = t.event_id
         JOIN public.ticket_tiers tt ON tt.id = t.tier_id
         JOIN private.ticket_secrets s ON s.ticket_id = t.id
         WHERE t.id = $1 AND o.user_id = $2 AND o.status = 'paid'`,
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

      const key = resolveManifestKey();
      const totpSecret = unpackEncryptedSeed(
        Buffer.isBuffer(row.encryptedSeed)
          ? row.encryptedSeed
          : Buffer.from(row.encryptedSeed),
        key,
      );

      return {
        status: "SUCCESS",
        data: {
          ticketId: row.ticketId,
          serial: row.serial,
          eventId: row.eventId,
          eventTitle: row.eventTitle,
          venueName: row.venueName,
          district: row.district,
          startsAt:
            row.startsAt instanceof Date
              ? row.startsAt.toISOString()
              : new Date(row.startsAt).toISOString(),
          tierName: row.tierName,
          attendeeName: row.attendeeName,
          attendeePhone: row.attendeePhone,
          scanStatus: row.scanStatus,
          scannedAt: row.scannedAt
            ? row.scannedAt instanceof Date
              ? row.scannedAt.toISOString()
              : new Date(row.scannedAt).toISOString()
            : null,
          totpSecret,
          serverTimeMs: Date.now(),
        },
      };
    },
  );
};
