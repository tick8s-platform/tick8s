import { existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import Fastify, { type FastifyInstance } from "fastify";
import cors from "@fastify/cors";
import helmet from "@fastify/helmet";
import rateLimit from "@fastify/rate-limit";
import {
  validatorCompiler,
  serializerCompiler,
} from "fastify-type-provider-zod";
import type { ZodTypeProvider } from "fastify-type-provider-zod";
import type { Pool } from "pg";
import { Redis } from "@upstash/redis";
import { redisPlugin } from "./plugins/redis.js";
import { poolerPlugin } from "./plugins/pooler.js";
import { authPlugin } from "./plugins/auth.js";
import { healthRoutes } from "./routes/health.js";
import { eventRoutes } from "./routes/events.js";
import { artistRoutes } from "./routes/artists.js";
import { orderRoutes } from "./routes/orders.js";
import { ticketRoutes } from "./routes/tickets.js";
import { promoterRoutes } from "./routes/promoters.js";
import { organizerRoutes } from "./routes/organizer.js";
import { gateRoutes } from "./routes/gate.js";
import { webhookRoutes } from "./routes/webhooks.js";
import { userRoutes } from "./routes/users.js";
import { departmentRoutes } from "./routes/department.js";
import { departmentCoreRoutes } from "./routes/department-core.js";
import { departmentDomainRoutes } from "./routes/department-domains.js";

declare module "fastify" {
  interface FastifyInstance {
    redis: Redis;
    db: Pool;
    authenticate: (request: FastifyRequest) => Promise<void>;
  }
  interface FastifyRequest {
    rawBody?: Buffer;
  }
}
export interface BuildServerOptions {
  db?: Pool;
  redis?: Redis;
  logger?: boolean;
}
const JSON_CONTENT_TYPE = "application/json";
export async function buildServer(
  options: BuildServerOptions = {},
): Promise<FastifyInstance> {
  const fastify = Fastify({
    logger: options.logger ?? false,
  }).withTypeProvider<ZodTypeProvider>();
  fastify.setValidatorCompiler(validatorCompiler);
  fastify.setSerializerCompiler(serializerCompiler);
  fastify.addContentTypeParser(
    JSON_CONTENT_TYPE,
    { parseAs: "string" },
    (request, payload, done) => {
      const raw = Buffer.from(payload as string);
      request.rawBody = raw;
      try {
        done(null, JSON.parse(raw.toString("utf8")));
      } catch {
        done(
          Object.assign(new Error("Invalid JSON payload"), { statusCode: 400 }),
        );
      }
    },
  );
  await fastify.register(helmet, { global: true });
  const configuredOrigins = process.env.CORS_ORIGIN?.split(",")
    .map((value) => value.trim())
    .filter(Boolean);
  await fastify.register(cors, {
    origin:
      configuredOrigins && configuredOrigins.length > 0
        ? configuredOrigins
        : process.env.NODE_ENV !== "production"
          ? [/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/]
          : false,
    credentials: false,
  });
  await fastify.register(rateLimit, {
    max: 100,
    timeWindow: "1 minute",
    allowList: (request) =>
      request.url === "/api/v1/health" || request.url === "/health",
  });
  await fastify.register(redisPlugin, {
    ...(options.redis ? { client: options.redis } : {}),
  });
  await fastify.register(poolerPlugin, {
    ...(options.db ? { client: options.db } : {}),
  });
  await fastify.register(authPlugin);
  fastify.setErrorHandler((error: unknown, request, reply) => {
    const typed = error instanceof Error ? error : new Error("Unknown error");
    const statusCode =
      typeof error === "object" &&
      error !== null &&
      "statusCode" in error &&
      typeof error.statusCode === "number" &&
      error.statusCode >= 400 &&
      error.statusCode < 500
        ? error.statusCode
        : 500;
    request.log.error({ err: typed }, "request failed");
    return reply.code(statusCode).send({
      status: "ERROR",
      error: {
        code:
          statusCode === 400
            ? "VALIDATION_ERROR"
            : statusCode === 401
              ? "UNAUTHORIZED"
              : statusCode === 403
                ? "FORBIDDEN"
                : statusCode === 404
                  ? "NOT_FOUND"
                  : statusCode === 409
                    ? "IDEMPOTENCY_CONFLICT"
                    : statusCode === 429
                      ? "RATE_LIMITED"
                      : "INTERNAL_ERROR",
        message: statusCode === 500 ? "Internal server error" : typed.message,
        requestId: request.id,
      },
    });
  });
  await fastify.register(healthRoutes);
  await fastify.register(eventRoutes);
  await fastify.register(artistRoutes);
  await fastify.register(orderRoutes);
  await fastify.register(ticketRoutes);
  await fastify.register(promoterRoutes);
  await fastify.register(organizerRoutes);
  await fastify.register(gateRoutes);
  await fastify.register(webhookRoutes);
  await fastify.register(userRoutes);
  await fastify.register(departmentRoutes);
  await fastify.register(departmentCoreRoutes);
  await fastify.register(departmentDomainRoutes);
  return fastify;
}
function ensureEnvLoaded(): void {
  if (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.DATABASE_URL &&
    process.env.CLERK_JWKS_URL
  ) {
    return;
  }
  const here = dirname(fileURLToPath(import.meta.url));
  const candidates = [
    resolve(process.cwd(), ".env"),
    resolve(here, "../.env"),
    resolve(here, "../../../.env"),
  ];
  for (const envPath of candidates) {
    if (existsSync(envPath) && typeof process.loadEnvFile === "function") {
      try {
        process.loadEnvFile(envPath);
      } catch {
        // Keep existing environment variables if file cannot be parsed
      }
    }
  }
}

export async function startServer(): Promise<FastifyInstance> {
  ensureEnvLoaded();
  const app = await buildServer({ logger: true });
  const close = async () => {
    await app.close();
  };
  process.once("SIGINT", close);
  process.once("SIGTERM", close);
  await app.listen({
    host: process.env.HOST ?? "0.0.0.0",
    port: Number(process.env.PORT ?? 8000),
  });
  return app;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  void startServer();
