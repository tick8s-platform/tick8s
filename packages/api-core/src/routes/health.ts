import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";

const PREFIX = '{"status":"ok","timestamp":';

export const healthRoutes: FastifyPluginAsync = async (fastify) => {
  const schema = {
    response: {
      200: z.object({ status: z.literal("ok"), timestamp: z.number() }),
    },
  };
  const handler = (_request: unknown, reply: { type: (t: string) => { send: (v: string) => unknown } }) =>
    reply.type("application/json").send(`${PREFIX}${Date.now()}}`);

  fastify.get("/api/v1/health", { schema }, handler);
  fastify.get("/health", { schema }, handler);
};
