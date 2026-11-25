import { encryptManifest } from "@tick8s/crypto";
import { issueCashTicketSchema } from "@tick8s/types";
import type { FastifyPluginAsync } from "fastify";
import { randomBytes, randomUUID } from "node:crypto";
import { requireRoles } from "../plugins/auth.js";

export const promoterRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post(
    "/api/v1/promoters/pos/issue-cash-ticket",
    {
      preHandler: requireRoles("promoter", "organizer", "admin"),
      schema: { body: issueCashTicketSchema },
    },
    async (request, reply) => {
      const body = issueCashTicketSchema.parse(request.body);
      const keyHex = process.env.MANIFEST_ENCRYPTION_KEY_HEX;
      if (!keyHex || !/^[a-f0-9]{64}$/i.test(keyHex))
        return reply.code(503).send({
          status: "ERROR",
          error: {
            code: "INTERNAL_ERROR",
            message: "Ticket secret encryption is not configured",
            requestId: request.id,
          },
        });

      const client = await fastify.db.connect();
      const orderId = randomUUID();
      const ticketId = randomUUID();
      const seed = randomBytes(32).toString("hex");
      const encrypted = encryptManifest(
        Buffer.from(seed, "hex"),
        Buffer.from(keyHex, "hex"),
      );
      const envelope = Buffer.concat([
        Buffer.from([encrypted.iv.length]),
        Buffer.from(encrypted.iv),
        Buffer.from(encrypted.authTag),
        Buffer.from(encrypted.ciphertext),
      ]);

      try {
        await client.query("BEGIN");
        const user = await client.query<{ id: string }>(
          "SELECT id FROM public.users WHERE clerk_user_id = $1",
          [request.user?.id],
        );
        const promoter = await client.query<{ id: string }>(
          "SELECT id FROM public.promoters WHERE user_id = $1 AND event_id = $2 AND is_active = true FOR UPDATE",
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
        if (tier.rows[0].seats_sold >= tier.rows[0].total_capacity) {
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
        await client.query(
          "INSERT INTO public.orders(id,event_id,user_id,promoter_id,gross_amount,payment_mode,idempotency_key) VALUES($1,$2,$3,$4,$5,$6,$7)",
          [
            orderId,
            body.eventId,
            user.rows[0].id,
            promoter.rows[0].id,
            Number(tier.rows[0].price_inr),
            "cash",
            orderId,
          ],
        );
        await client.query(
          "UPDATE public.ticket_tiers SET seats_sold = seats_sold + 1 WHERE id = $1",
          [body.tierId],
        );
        await client.query(
          "INSERT INTO public.tickets(id,order_id,event_id,tier_id,attendee_name,attendee_phone,attendee_roll_no) VALUES($1,$2,$3,$4,$5,$6,$7)",
          [
            ticketId,
            orderId,
            body.eventId,
            body.tierId,
            body.attendeeName,
            body.attendeePhone,
            body.attendeeRollNo ?? null,
          ],
        );
        await client.query(
          "INSERT INTO private.ticket_secrets(ticket_id, encrypted_seed, key_version) VALUES($1, $2, $3)",
          [ticketId, envelope, 1],
        );
        await client.query("COMMIT");
        return reply.code(201).send({
          status: "SUCCESS",
          data: { orderId, ticketId, seedStored: true },
        });
      } catch (error) {
        await client.query("ROLLBACK");
        throw error;
      } finally {
        client.release();
      }
    },
  );
};
