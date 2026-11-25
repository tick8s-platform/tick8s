import fp from "fastify-plugin";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type {
  FastifyPluginAsync,
  FastifyRequest,
  preHandlerHookHandler,
} from "fastify";
import type { AuthUser } from "../context.js";

declare module "fastify" {
  interface FastifyRequest {
    user?: AuthUser;
  }
}
const roles = [
  "customer",
  "promoter",
  "organizer",
  "bouncer",
  "admin",
] as const;
function parseRole(value: unknown): AuthUser["role"] {
  return typeof value === "string" &&
    (roles as readonly string[]).includes(value)
    ? (value as AuthUser["role"])
    : "customer";
}
export const authPlugin: FastifyPluginAsync = fp(
  async (fastify) => {
    fastify.decorateRequest("user", undefined as unknown as AuthUser);
    const jwksUrl = process.env.CLERK_JWKS_URL;
    const jwks = jwksUrl ? createRemoteJWKSet(new URL(jwksUrl)) : undefined;
    fastify.decorate("authenticate", async (request: FastifyRequest) => {
      const authorization = request.headers.authorization;
      if (!authorization?.startsWith("Bearer ") || !jwks)
        throw Object.assign(new Error("Authentication required"), {
          statusCode: 401,
        });
      const token = authorization.slice(7);
      const verifyOptions = process.env.CLERK_ISSUER
        ? {
            issuer: process.env.CLERK_ISSUER,
            ...(process.env.CLERK_AUDIENCE
              ? { audience: [process.env.CLERK_AUDIENCE] }
              : {}),
          }
        : {};
      const verified = await jwtVerify(token, jwks, verifyOptions);
      const claims = verified.payload;
      const orgId =
        typeof claims.org_id === "string" ? claims.org_id : undefined;
      request.user = {
        id: String(claims.sub),
        role: parseRole(
          claims.metadata && typeof claims.metadata === "object"
            ? (claims.metadata as Record<string, unknown>).role
            : undefined,
        ),
        ...(orgId ? { orgId } : {}),
      };
    });
  },
  { name: "tick8s-auth" },
);
export function requireRoles(
  ...allowed: AuthUser["role"][]
): preHandlerHookHandler {
  return async (request) => {
    await request.server.authenticate(request);
    if (!request.user || !allowed.includes(request.user.role))
      throw Object.assign(new Error("Forbidden"), { statusCode: 403 });
  };
}
