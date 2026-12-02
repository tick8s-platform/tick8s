import type { FastifyInstance, FastifyRequest } from "fastify";
import type { CanonicalDepartmentSlug, DepartmentRole } from "@tick8s/types";
import {
  claimPendingEmailAssignments,
  resolveOrCreateDbUser,
  resolveVerifiedEmail,
  withDbTransaction,
  type DbQueryable,
} from "./ticket-minting.js";

export interface AuthenticatedIdentity {
  dbUserId: string;
  email: string | null;
  role: string;
}

/**
 * Resolves the caller's verified primary email and database UUID, claiming any
 * matching placeholder (`team_*` / `prom_*` / `staff_*`) records and invites.
 */
export async function resolveAuthenticatedIdentity(
  fastify: FastifyInstance,
  request: FastifyRequest,
): Promise<AuthenticatedIdentity> {
  if (!request.user) {
    throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
  }
  const userRes = await fastify.db.query<{
    id: string;
    email: string | null;
    role?: string;
  }>(
    `SELECT id, email, role FROM public.users WHERE clerk_user_id = $1 LIMIT 1`,
    [request.user.id],
  );
  const resolvedEmail = await resolveVerifiedEmail(request.user, userRes.rows[0]?.email ?? null);
  const dbUser =
    userRes.rows[0] ?? (await resolveOrCreateDbUser(fastify.db, request.user, resolvedEmail));
  if (resolvedEmail) {
    await claimPendingEmailAssignments(fastify.db, dbUser.id, resolvedEmail);
  }
  return {
    dbUserId: dbUser.id,
    email: resolvedEmail ?? dbUser.email?.trim().toLowerCase() ?? null,
    role: dbUser.role ?? request.user.role,
  };
}

export interface ResolvedEventSummary {
  id: string;
  slug: string;
  title: string;
  venueName: string;
  organizationId: string;
  startsAt: string;
  endsAt: string;
  status: string;
}

export interface DepartmentUserContext {
  dbUserId: string;
  email: string | null;
  role: DepartmentRole;
  workstreamId: string | null;
  assignedDepartments: CanonicalDepartmentSlug[];
  isOrgAdmin: boolean;
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function resolveEventByKey(
  db: DbQueryable,
  eventKey: string,
): Promise<ResolvedEventSummary | null> {
  const isUuid = UUID_REGEX.test(eventKey);
  const res = await db.query<{
    id: string;
    slug: string;
    title: string;
    venueName: string;
    organizationId: string;
    startsAt: string | Date;
    endsAt: string | Date;
    status: string;
  }>(
    `SELECT id, slug, title, venue_name AS "venueName", organization_id AS "organizationId",
            starts_at AS "startsAt", ends_at AS "endsAt", status
     FROM public.events
     WHERE ${isUuid ? "id = $1::uuid" : "slug = $1"}
     LIMIT 1`,
    [eventKey],
  );
  const row = res.rows[0];
  if (!row) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    venueName: row.venueName ?? "",
    organizationId: row.organizationId,
    startsAt: row.startsAt instanceof Date ? row.startsAt.toISOString() : String(row.startsAt),
    endsAt: row.endsAt instanceof Date ? row.endsAt.toISOString() : String(row.endsAt),
    status: row.status,
  };
}

export async function resolveDepartmentContext(
  fastify: FastifyInstance,
  request: FastifyRequest,
  eventId: string,
  deptSlug?: string,
  options: { requireAccess?: boolean } = {},
): Promise<DepartmentUserContext> {
  if (!request.user) {
    throw Object.assign(new Error("Authentication required"), { statusCode: 401 });
  }

  const { dbUserId, email } = await resolveAuthenticatedIdentity(fastify, request);

  // Check Organization owner / admin first (staff role is scoped to assigned departments)
  const orgRes = await fastify.db.query<{ id: string }>(
    `SELECT e.id
     FROM public.events e
     JOIN public.organizations o ON o.id = e.organization_id
     LEFT JOIN public.organization_members om
       ON om.organization_id = o.id AND om.user_id = $2 AND om.role = 'admin'
     WHERE e.id = $1 AND (o.owner_id = $2 OR om.user_id IS NOT NULL)
     LIMIT 1`,
    [eventId, dbUserId],
  );

  let workstreamId: string | null = null;
  if (deptSlug) {
    const ws = await fastify.db.query<{ id: string }>(
      `SELECT id FROM public.project_workstreams WHERE event_id = $1 AND slug = $2 LIMIT 1`,
      [eventId, deptSlug],
    );
    workstreamId = ws.rows[0]?.id ?? null;
  }

  if (orgRes.rows[0]) {
    const allWs = await fastify.db.query<{ slug: string }>(
      `SELECT slug FROM public.project_workstreams WHERE event_id = $1`,
      [eventId],
    );
    return {
      dbUserId,
      email,
      role: "leader",
      workstreamId,
      assignedDepartments: allWs.rows.map((r) => r.slug as CanonicalDepartmentSlug),
      isOrgAdmin: true,
    };
  }

  const [memRows, inviteRows] = await Promise.all([
    fastify.db.query<{ dept_slug: string; role: DepartmentRole; workstream_id: string }>(
      `SELECT dept_slug, role, workstream_id
       FROM public.department_memberships
       WHERE event_id = $1 AND user_id = $2`,
      [eventId, dbUserId],
    ),
    fastify.db.query<{
      portal_type: string;
      dept_slug: string | null;
      role: string;
      workstream_id: string | null;
    }>(
      `SELECT eti.portal_type, pw.slug AS dept_slug, eti.role, eti.workstream_id
       FROM public.event_team_invites eti
       LEFT JOIN public.project_workstreams pw ON pw.id = eti.workstream_id
       WHERE eti.event_id = $1
         AND eti.is_active = true
         AND (eti.user_id = $2 OR ($3::text IS NOT NULL AND lower(eti.email) = $3))`,
      [eventId, dbUserId, email],
    ),
  ]);

  const deptMap = new Map<string, { role: DepartmentRole; workstreamId: string | null }>();
  for (const row of inviteRows.rows) {
    if (row.portal_type === "promoter") continue;
    const effectiveSlug =
      row.dept_slug ?? (row.portal_type === "gate_scanner" ? "gate-scanners" : null);
    if (!effectiveSlug) continue;
    const mappedRole: DepartmentRole =
      row.role === "leader" || row.role === "co_leader" ? row.role : "crew";
    deptMap.set(effectiveSlug, { role: mappedRole, workstreamId: row.workstream_id });
  }
  for (const row of memRows.rows) {
    deptMap.set(row.dept_slug, { role: row.role, workstreamId: row.workstream_id });
  }

  const assignedDepartments = Array.from(deptMap.keys()) as CanonicalDepartmentSlug[];
  const deptMatch = deptSlug ? deptMap.get(deptSlug) : undefined;

  if (options.requireAccess) {
    if (deptSlug && !deptMatch) {
      throw Object.assign(
        new Error("Access restricted to assigned department members"),
        { statusCode: 403 },
      );
    }
    if (!deptSlug && assignedDepartments.length === 0) {
      throw Object.assign(
        new Error("You are not assigned to this event workspace"),
        { statusCode: 403 },
      );
    }
  }

  const firstRole = Array.from(deptMap.values())[0]?.role ?? "crew";
  return {
    dbUserId,
    email,
    role: deptMatch?.role ?? firstRole,
    workstreamId: deptMatch?.workstreamId ?? workstreamId,
    assignedDepartments,
    isOrgAdmin: false,
  };
}

export async function withIdempotentMutation<T>(
  pool: Parameters<typeof withDbTransaction>[0],
  meta: {
    eventId: string;
    deptSlug: string;
    clientMutationId?: string | undefined;
    actorId: string;
    endpoint: string;
  },
  fn: (db: DbQueryable) => Promise<T>,
): Promise<{ data: T; deduplicated: boolean }> {
  return withDbTransaction(pool, async (client) => {
    if (meta.clientMutationId) {
      const existing = await client.query<{ response_json: T }>(
        `SELECT response_json
         FROM public.department_mutation_log
         WHERE event_id = $1 AND client_mutation_id = $2
         LIMIT 1`,
        [meta.eventId, meta.clientMutationId],
      );
      if (existing.rows[0]) {
        return { data: existing.rows[0].response_json, deduplicated: true };
      }
    }

    const result = await fn(client);

    if (meta.clientMutationId) {
      await client.query(
        `INSERT INTO public.department_mutation_log
          (event_id, dept_slug, client_mutation_id, actor_id, endpoint, response_json)
         VALUES ($1, $2, $3, $4, $5, $6::jsonb)
         ON CONFLICT (event_id, client_mutation_id) DO NOTHING`,
        [
          meta.eventId,
          meta.deptSlug,
          meta.clientMutationId,
          meta.actorId,
          meta.endpoint,
          JSON.stringify(result ?? {}),
        ],
      );
    }

    return { data: result, deduplicated: false };
  });
}

export function isValidIndianGstin(raw: string): boolean {
  const gstin = raw.trim().toUpperCase();
  if (!/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) {
    return false;
  }
  const charset = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  let sum = 0;
  for (let i = 0; i < 14; i += 1) {
    const val = charset.indexOf(gstin[i]!);
    if (val < 0) return false;
    const factor = i % 2 === 0 ? 1 : 2;
    const product = val * factor;
    sum += Math.floor(product / 36) + (product % 36);
  }
  const checkIndex = (36 - (sum % 36)) % 36;
  return charset[checkIndex] === gstin[14];
}
