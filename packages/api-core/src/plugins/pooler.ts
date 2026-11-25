import fp from "fastify-plugin";
import { createDatabasePool } from "@tick8s/database";
import type { Pool } from "pg";

export const poolerPlugin = fp(
  async (fastify, options: { client?: Pool }) => {
    const client = options.client ?? createDatabasePool();
    fastify.decorate("db", client);
    fastify.addHook("onClose", async () => {
      if (!options.client) await client.end();
    });
  },
  { name: "tick8s-pooler" },
);
