import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import { requireRoles } from "../plugins/auth.js";
import {
  buildEncryptedManifest,
  type ManifestTicket,
} from "../services/manifest-builder.js";
import { decryptManifest } from "@tick8s/crypto";
export const gateRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/gate/manifest/:eventId",
    {
      preHandler: requireRoles("bouncer", "organizer", "admin"),
      schema: { params: z.object({ eventId: z.string().uuid() }) },
    },
    async (request, reply) => {
      const { eventId } = request.params as { eventId: string };
      const result = await fastify.db.query<ManifestTicket>(
        'SELECT id, serial::text, event_id AS "eventId", tier_id AS "tierId", attendee_name AS "attendeeName", attendee_phone AS "attendeePhone", encode(encrypted_seed,\'hex\') AS "totpSecretSeed" FROM public.tickets t JOIN private.ticket_secrets s ON s.ticket_id=t.id WHERE t.event_id=$1 AND t.scan_status=\'valid\'',
        [eventId],
      );
      const keyHex = process.env.MANIFEST_ENCRYPTION_KEY_HEX;
      if (!keyHex || !/^[a-f0-9]{64}$/i.test(keyHex))
        return reply.code(503).send({
          status: "ERROR",
          error: {
            code: "INTERNAL_ERROR",
            message: "Manifest encryption is not configured",
            requestId: request.id,
          },
        });
      const key = Buffer.from(keyHex, "hex");
      const tickets = result.rows.map((ticket) => {
        const envelope = Buffer.from(ticket.totpSecretSeed, "hex");
        const ivLength = envelope[0];
        if (ivLength !== 12 || envelope.length < 29)
          throw new Error("Invalid ticket secret envelope");
        const plaintext = decryptManifest(
          {
            iv: envelope.subarray(1, 1 + ivLength),
            authTag: envelope.subarray(1 + ivLength, 1 + ivLength + 16),
            ciphertext: envelope.subarray(1 + ivLength + 16),
          },
          key,
        );
        return {
          ...ticket,
          totpSecretSeed: Buffer.from(plaintext).toString("hex"),
        };
      });
      const manifest = await buildEncryptedManifest(tickets, key);
      return reply
        .type("application/octet-stream")
        .header("x-manifest-encryption", "aes-256-gcm")
        .send(Buffer.from(manifest));
    },
  );
};
