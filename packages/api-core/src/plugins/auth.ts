import fp from "fastify-plugin";
import { createRemoteJWKSet, jwtVerify } from "jose";
import type {
  FastifyPluginAsync,
  FastifyRequest,
  preHandlerHookHandler,
} from "fastify";
import type { AuthUser } from "../context.js";
import {
  claimPendingEmailAssignments,
  resolveVerifiedEmail,
} from "../services/ticket-minting.js";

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
      const token = authorization.slice(7).trim();
      if (!token) {
        throw Object.assign(new Error("Authentication required"), {
          statusCode: 401,
        });
      }
      const verifyOptions = {
        ...(process.env.CLERK_ISSUER
          ? { issuer: process.env.CLERK_ISSUER }
          : {}),
        ...(process.env.CLERK_AUDIENCE
          ? { audience: [process.env.CLERK_AUDIENCE] }
          : {}),
      };
      let verified;
      try {
        verified = await jwtVerify(token, jwks, verifyOptions);
      } catch {
        throw Object.assign(
          new Error("Invalid or expired authentication token"),
          { statusCode: 401 },
        );
      }
      const claims = verified.payload;
      if (typeof claims.sub !== "string" || claims.sub.length === 0) {
        throw Object.assign(new Error("Invalid authentication subject"), {
          statusCode: 401,
        });
      }
      const orgId =
        typeof claims.org_id === "string" ? claims.org_id : undefined;
      const email =
        typeof claims.email === "string"
          ? claims.email.trim().toLowerCase()
          : undefined;
      const emailVerified =
        typeof claims.email_verified === "boolean"
          ? claims.email_verified
          : undefined;
      const metadataRole =
        claims.public_metadata && typeof claims.public_metadata === "object"
          ? (claims.public_metadata as Record<string, unknown>).role
          : claims.metadata && typeof claims.metadata === "object"
            ? (claims.metadata as Record<string, unknown>).role
            : undefined;
      request.user = {
        id: claims.sub,
        role: parseRole(metadataRole),
        ...(orgId ? { orgId } : {}),
        ...(email ? { email } : {}),
        ...(emailVerified !== undefined ? { emailVerified } : {}),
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
    if (!request.user) {
      throw Object.assign(new Error("Forbidden"), { statusCode: 403 });
    }
    let effectiveRole = request.user.role;
    const dbRes = await request.server.db
      .query<{ role: string }>(
        "SELECT role FROM public.users WHERE clerk_user_id = $1 LIMIT 1",
        [request.user.id],
      )
      .catch(() => ({ rows: [] as Array<{ role: string }> }));
    if (dbRes.rows[0]?.role) {
      effectiveRole = parseRole(dbRes.rows[0].role);
      request.user.role = effectiveRole;
    }
    if (!allowed.includes(effectiveRole) && allowed.includes("promoter")) {
      const email = await resolveVerifiedEmail(request.user);
      const userIdRes = await request.server.db
        .query<{ id: string }>(
          "SELECT id FROM public.users WHERE clerk_user_id = $1 LIMIT 1",
          [request.user.id],
        )
        .catch(() => ({ rows: [] as Array<{ id: string }> }));
      if (userIdRes.rows[0]?.id && email) {
        await claimPendingEmailAssignments(request.server.db, userIdRes.rows[0].id, email);
      }
      const promoAccess = await request.server.db
        .query<{ id: string }>(
          `SELECT p.id
           FROM public.users u
           LEFT JOIN public.promoters p ON p.user_id = u.id AND p.is_active = true
           LEFT JOIN public.event_team_invites eti
             ON eti.is_active = true AND eti.portal_type = 'promoter'
             AND (eti.user_id = u.id OR ($2::text IS NOT NULL AND lower(eti.email) = $2))
           WHERE u.clerk_user_id = $1 AND (p.id IS NOT NULL OR eti.id IS NOT NULL)
           LIMIT 1`,
          [request.user.id, email],
        )
        .catch(() => ({ rows: [] as Array<{ id: string }> }));
      if (promoAccess.rows[0]) {
        effectiveRole = "promoter";
        request.user.role = "promoter";
      }
    }
    if (!allowed.includes(effectiveRole))
      throw Object.assign(new Error("Forbidden"), { statusCode: 403 });
  };
}
