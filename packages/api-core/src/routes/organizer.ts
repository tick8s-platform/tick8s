import { eventCreationSchema, verifyHandshakeSchema } from "@tick8s/types";
import { z } from "zod";
import type { FastifyPluginAsync } from "fastify";
import { generateNocPdf } from "../services/noc-pdf.js";
import { requireRoles } from "../plugins/auth.js";
export const organizerRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.post(
    "/api/v1/organizer/settlement/verify-otp",
    {
      preHandler: requireRoles("organizer", "admin"),
      schema: { body: verifyHandshakeSchema },
    },
    async (request) => {
      const body = verifyHandshakeSchema.parse(request.body);
      await fastify.db.query(
        "SELECT 1 FROM public.organization_members WHERE user_id = $1 LIMIT 1",
        [request.user?.id],
      );
      return {
        status: "SUCCESS",
        data: { settlementId: body.settlementId, reconciled: true },
      };
    },
  );
  fastify.post(
    "/api/v1/organizer/compliance/generate-noc-pdf",
    {
      preHandler: requireRoles("organizer", "admin"),
      schema: {
        body: eventCreationSchema.extend({
          expectedAttendees: z.number().int().positive().max(100000),
          securityDeployment: z.string().min(1).max(2000),
          organizerName: z.string().min(1).max(255),
          authority: z.enum(["police", "sdo"]),
        }),
      },
    },
    async (request, reply) => {
      const body = request.body as z.infer<typeof eventCreationSchema> & {
        expectedAttendees: number;
        securityDeployment: string;
        organizerName: string;
        authority: "police" | "sdo";
      };
      const pdf = await generateNocPdf({
        eventTitle: body.title,
        venueName: body.venueName,
        venueAddress: body.venueAddress,
        startsAt: body.startsAt,
        expectedAttendees: body.expectedAttendees,
        securityDeployment: body.securityDeployment,
        organizerName: body.organizerName,
        authority: body.authority,
      });
      return reply
        .type("application/pdf")
        .header("content-disposition", 'attachment; filename="tick8s-noc.pdf"')
        .send(pdf);
    },
  );
};
