import fp from "fastify-plugin";
import { Redis } from "@upstash/redis";

export const redisPlugin = fp(
  async (fastify, options: { client?: Redis }) => {
    const client = options.client ?? Redis.fromEnv();
    fastify.decorate("redis", client);
  },
  { name: "tick8s-redis" },
);
