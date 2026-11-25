import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
const PREFIX = '{"status":"ok","timestamp":';
export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get(
    "/api/v1/health",
    {
      schema: {
        response: {
          200: z.object({ status: z.literal("ok"), timestamp: z.number() }),
        },
      },
    },
    (_request, reply) =>
      reply.type("application/json").send(`${PREFIX}${Date.now()}}`),
  );
};
