import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import { requireRoles } from "../plugins/auth.js";
import {
  buildEncryptedManifest,
  type ManifestTicket,
} from "../services/manifest-builder.js";
import {
  resolveManifestKey,
  unpackEncryptedSeed,
} from "../services/ticket-minting.js";

export const gateRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/gate/manifest/:eventId",
    {
      preHandler: requireRoles("bouncer", "organizer", "admin"),
      schema: { params: z.object({ eventId: z.string().uuid() }) },
    },
    async (request, reply) => {
      const { eventId } = request.params as { eventId: string };
      const authUser = request.user!;

      const userRes = await fastify.db.query<{ id: string; role: string }>(
        "SELECT id, role FROM public.users WHERE clerk_user_id = $1 LIMIT 1",
        [authUser.id],
      );
      const dbUser = userRes.rows[0];
      if (!dbUser) {
        return reply.code(403).send({
          status: "ERROR",
          error: {
            code: "FORBIDDEN",
            message: "User is not authorized for this event gate",
            requestId: request.id,
          },
        });
      }

      if (dbUser.role !== "admin") {
        const accessRes = await fastify.db.query<{ authorized: boolean }>(
          `SELECT (
             EXISTS (
               SELECT 1
               FROM public.events e
               JOIN public.organizations o ON o.id = e.organization_id
               LEFT JOIN public.organization_members om
                 ON om.organization_id = o.id AND om.user_id = $2
               WHERE e.id = $1
                 AND (o.owner_id = $2 OR om.role IN ('admin', 'staff'))
             )
             OR EXISTS (
               SELECT 1
               FROM public.gate_scanners gs
               WHERE gs.event_id = $1
                 AND gs.bouncer_id = $2
                 AND gs.is_active = true
             )
           ) AS authorized`,
          [eventId, dbUser.id],
        );
        if (!accessRes.rows[0]?.authorized) {
          return reply.code(403).send({
            status: "ERROR",
            error: {
              code: "FORBIDDEN",
              message: "You are not assigned to this event's gate manifest",
              requestId: request.id,
            },
          });
        }
      }

      const key = resolveManifestKey();
      const result = await fastify.db.query<ManifestTicket>(
        'SELECT t.id, t.serial::text, t.event_id AS "eventId", t.tier_id AS "tierId", t.attendee_name AS "attendeeName", t.attendee_phone AS "attendeePhone", encode(s.encrypted_seed,\'hex\') AS "totpSecretSeed" FROM public.tickets t JOIN private.ticket_secrets s ON s.ticket_id=t.id WHERE t.event_id=$1 AND t.scan_status=\'valid\'',
        [eventId],
      );
      const tickets = result.rows.map((ticket) => ({
        ...ticket,
        totpSecretSeed: unpackEncryptedSeed(
          Buffer.from(ticket.totpSecretSeed, "hex"),
          key,
        ),
      }));
      const manifest = await buildEncryptedManifest(tickets, key);
      return reply
        .type("application/octet-stream")
        .header("x-manifest-encryption", "aes-256-gcm")
        .send(Buffer.from(manifest));
    },
  );
};
