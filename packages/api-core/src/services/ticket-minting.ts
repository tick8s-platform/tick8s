import { createHash, randomBytes } from "node:crypto";
import type { Pool, PoolClient } from "pg";
import { decryptManifest, encryptManifest } from "@tick8s/crypto";
import type { AuthUser } from "../context.js";

export type DbQueryable = Pick<Pool, "query"> | Pick<PoolClient, "query">;

/**
 * Runs a unit of work inside a SQL transaction when backed by a real pg.Pool,
 * falling back transparently for minimal unit-test query mocks.
 */
export async function withDbTransaction<T>(
  pool: Pick<Pool, "query"> & { connect?: () => Promise<PoolClient> },
  fn: (db: DbQueryable) => Promise<T>,
): Promise<T> {
  if (typeof pool.connect !== "function") {
    return fn(pool);
  }
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await fn(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export interface DbUserRecord {
  id: string;
  clerk_user_id: string;
  phone_number: string | null;
  full_name: string;
  role: string;
  email: string | null;
  home_district: string;
  institution_name: string | null;
  student_roll_no: string | null;
  is_student_verified: boolean;
  created_at: string | Date;
}

/**
 * Resolves a verified primary email from the Clerk session claim or Clerk Users API fallback.
 * Throws 403 if the session explicitly marks the email as unverified.
 */
export async function resolveVerifiedEmail(
  authUser: Pick<AuthUser, "id" | "email" | "emailVerified">,
  fallbackDbEmail?: string | null,
): Promise<string | null> {
  if (authUser.email && authUser.emailVerified === false) {
    throw Object.assign(new Error("Verified Google email is required"), {
      statusCode: 403,
    });
  }
  const direct = (authUser.email ?? fallbackDbEmail ?? null)?.trim().toLowerCase() ?? null;
  if (direct) return direct;

  const clerkSecret = process.env.CLERK_SECRET_KEY || process.env.CLERK_BACKEND_API;
  if (clerkSecret && authUser.id.startsWith("user_")) {
    try {
      const clerkRes = await fetch(
        `https://api.clerk.com/v1/users/${encodeURIComponent(authUser.id)}`,
        {
          headers: { Authorization: `Bearer ${clerkSecret}` },
        },
      );
      if (clerkRes.ok) {
        const clerkUser = (await clerkRes.json()) as {
          primary_email_address_id?: string | null;
          email_addresses?: Array<{
            id: string;
            email_address?: string;
            verification?: { status?: string | null };
          }>;
        };
        const primary = clerkUser.email_addresses?.find(
          (e) => e.id === clerkUser.primary_email_address_id,
        );
        const candidate = primary ?? clerkUser.email_addresses?.[0];
        if (candidate?.email_address) {
          const verificationStatus = candidate.verification?.status;
          if (verificationStatus && verificationStatus !== "verified") {
            throw Object.assign(new Error("Verified Google email is required"), {
              statusCode: 403,
            });
          }
          return candidate.email_address.trim().toLowerCase();
        }
      }
    } catch (err) {
      if (typeof err === "object" && err !== null && "statusCode" in err) {
        throw err;
      }
      // Ignore transient Clerk API network failures
    }
  }
  return null;
}

/**
 * Reconciles pre-onboarded invites and placeholder accounts (`team_*`, `prom_*`, `staff_*`)
 * onto the live Google/Clerk database user matching the verified email.
 */
export async function claimPendingEmailAssignments(
  db: DbQueryable,
  dbUserId: string,
  normalizedEmail: string | null,
): Promise<void> {
  if (!normalizedEmail) return;

  await db
    .query(
      `UPDATE public.users SET email = $1, updated_at = now()
       WHERE id = $2 AND (email IS NULL OR lower(email) <> $1)`,
      [normalizedEmail, dbUserId],
    )
    .catch(() => undefined);

  await db
    .query(
      `UPDATE public.event_team_invites
       SET user_id = $1, updated_at = now()
       WHERE lower(email) = $2 AND user_id IS NULL AND is_active = true`,
      [dbUserId, normalizedEmail],
    )
    .catch(() => undefined);

  const placeholders = await db
    .query<{ id: string; role: string }>(
      `SELECT id, role
       FROM public.users
       WHERE lower(email) = $1
         AND id <> $2
         AND (clerk_user_id LIKE 'team\\_%' OR clerk_user_id LIKE 'prom\\_%' OR clerk_user_id LIKE 'staff\\_%')`,
      [normalizedEmail, dbUserId],
    )
    .catch(() => ({ rows: [] as Array<{ id: string; role: string }> }));

  for (const ph of placeholders.rows) {
    if (!ph.id) continue;
    await db
      .query(
        `INSERT INTO public.organization_members (organization_id, user_id, role)
         SELECT organization_id, $1, role FROM public.organization_members WHERE user_id = $2
         ON CONFLICT (organization_id, user_id) DO NOTHING`,
        [dbUserId, ph.id],
      )
      .catch(() => undefined);
    await db
      .query(`DELETE FROM public.organization_members WHERE user_id = $1`, [ph.id])
      .catch(() => undefined);

    await db
      .query(
        `UPDATE public.promoters SET user_id = $1 WHERE user_id = $2
         AND NOT EXISTS (SELECT 1 FROM public.promoters p2 WHERE p2.event_id = promoters.event_id AND p2.user_id = $1)`,
        [dbUserId, ph.id],
      )
      .catch(() => undefined);

    await db
      .query(
        `INSERT INTO public.department_memberships (event_id, workstream_id, user_id, dept_slug, role)
         SELECT event_id, workstream_id, $1, dept_slug, role FROM public.department_memberships WHERE user_id = $2
         ON CONFLICT (event_id, workstream_id, user_id) DO NOTHING`,
        [dbUserId, ph.id],
      )
      .catch(() => undefined);
    await db
      .query(`DELETE FROM public.department_memberships WHERE user_id = $1`, [ph.id])
      .catch(() => undefined);

    await db
      .query(
        `UPDATE public.event_team_invites SET user_id = $1, updated_at = now() WHERE user_id = $2`,
        [dbUserId, ph.id],
      )
      .catch(() => undefined);

    if (ph.role === "promoter" || ph.role === "organizer") {
      await db
        .query(
          `UPDATE public.users SET role = $1, updated_at = now()
           WHERE id = $2 AND role = 'customer'`,
          [ph.role, dbUserId],
        )
        .catch(() => undefined);
    }

    await db
      .query(`DELETE FROM public.users WHERE id = $1`, [ph.id])
      .catch(() => undefined);
  }
}

/**
 * Resolves the internal UUID for a Clerk-authenticated caller, claiming any matching
 * pre-invited placeholder account or creating a minimal customer record on demand.
 */
export async function resolveOrCreateDbUser(
  db: DbQueryable,
  authUser: AuthUser,
  verifiedEmail?: string | null,
): Promise<DbUserRecord> {
  const existing = await db.query<DbUserRecord>(
    `SELECT id, clerk_user_id, phone_number, full_name, role, email,
            home_district, institution_name, student_roll_no, is_student_verified, created_at
     FROM public.users
     WHERE clerk_user_id = $1`,
    [authUser.id],
  );
  if (existing.rows[0]) {
    if (verifiedEmail && !existing.rows[0].email) {
      await claimPendingEmailAssignments(db, existing.rows[0].id, verifiedEmail);
    }
    return existing.rows[0];
  }

  const emailToUse = verifiedEmail ?? authUser.email?.trim().toLowerCase() ?? null;
  if (emailToUse) {
    const claimed = await db
      .query<DbUserRecord>(
        `UPDATE public.users
         SET clerk_user_id = $1, email = $2, updated_at = now()
         WHERE id = (
           SELECT id FROM public.users
           WHERE lower(email) = $2
             AND (clerk_user_id LIKE 'team\\_%' OR clerk_user_id LIKE 'prom\\_%' OR clerk_user_id LIKE 'staff\\_%')
           ORDER BY created_at ASC
           LIMIT 1
         )
         RETURNING id, clerk_user_id, phone_number, full_name, role, email,
                   home_district, institution_name, student_roll_no, is_student_verified, created_at`,
        [authUser.id, emailToUse],
      )
      .catch(() => ({ rows: [] as DbUserRecord[] }));
    if (claimed.rows[0]) {
      await claimPendingEmailAssignments(db, claimed.rows[0].id, emailToUse);
      return claimed.rows[0];
    }
  }

  const inserted = await db.query<DbUserRecord>(
    `INSERT INTO public.users (clerk_user_id, full_name, email, role)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (clerk_user_id) DO UPDATE
     SET email = COALESCE(EXCLUDED.email, public.users.email)
     RETURNING id, clerk_user_id, phone_number, full_name, role, email,
               home_district, institution_name, student_roll_no, is_student_verified, created_at`,
    [authUser.id, "Tick8s Attendee", emailToUse, authUser.role],
  );
  if (!inserted.rows[0]) {
    throw new Error("Failed to resolve user record");
  }
  await claimPendingEmailAssignments(db, inserted.rows[0].id, emailToUse);
  return inserted.rows[0];
}

export function resolveManifestKey(): Buffer {
  const keyHex = process.env.MANIFEST_ENCRYPTION_KEY_HEX;
  if (keyHex && /^[a-f0-9]{64}$/i.test(keyHex)) {
    return Buffer.from(keyHex, "hex");
  }
  if (process.env.NODE_ENV === "production") {
    throw Object.assign(new Error("Manifest encryption is not configured"), {
      statusCode: 503,
    });
  }
  return createHash("sha256")
    .update("tick8s:dev:manifest-key:non-prod")
    .digest();
}

export function packEncryptedSeed(rawSeed: Buffer, key: Buffer): Buffer {
  const encrypted = encryptManifest(new Uint8Array(rawSeed), new Uint8Array(key));
  return Buffer.concat([
    Buffer.from([encrypted.iv.byteLength]),
    Buffer.from(encrypted.iv),
    Buffer.from(encrypted.authTag),
    Buffer.from(encrypted.ciphertext),
  ]);
}

export function unpackEncryptedSeed(envelope: Buffer, key: Buffer): string {
  const ivLength = envelope[0];
  if (ivLength !== 12 || envelope.length < 29) {
    throw new Error("Invalid ticket secret envelope");
  }
  const plaintext = decryptManifest(
    {
      iv: envelope.subarray(1, 1 + ivLength),
      authTag: envelope.subarray(1 + ivLength, 1 + ivLength + 16),
      ciphertext: envelope.subarray(1 + ivLength + 16),
    },
    key,
  );
  return Buffer.from(plaintext).toString("hex");
}

export interface MintTicketsParams {
  db: DbQueryable;
  orderId: string;
  eventId: string;
  tierId: string;
  quantity: number;
  attendeeName: string;
  attendeePhone: string;
  holderUserId?: string;
}

/**
 * Generates N tickets for a paid order with AES-256-GCM encrypted 32-byte
 * TOTP secrets stored in private.ticket_secrets.
 */
export async function mintTicketsForOrder(
  params: MintTicketsParams,
): Promise<string[]> {
  const key = resolveManifestKey();
  const ticketIds: string[] = [];

  let holderUserId = params.holderUserId ?? null;
  if (!holderUserId) {
    const orderOwner = await params.db.query<{ user_id: string }>(
      "SELECT user_id FROM public.orders WHERE id = $1",
      [params.orderId],
    );
    holderUserId = orderOwner.rows[0]?.user_id ?? null;
  }

  for (let i = 0; i < params.quantity; i += 1) {
    const inserted = await params.db.query<{ id: string }>(
      `INSERT INTO public.tickets (order_id, event_id, tier_id, holder_user_id, attendee_name, attendee_phone)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        params.orderId,
        params.eventId,
        params.tierId,
        holderUserId,
        params.attendeeName,
        params.attendeePhone,
      ],
    );
    const ticketId = inserted.rows[0]?.id;
    if (!ticketId) throw new Error("Failed to insert ticket row");

    const rawSeed = randomBytes(32);
    const envelope = packEncryptedSeed(rawSeed, key);
    await params.db.query(
      `INSERT INTO private.ticket_secrets (ticket_id, encrypted_seed, key_version)
       VALUES ($1, $2, 1)
       ON CONFLICT (ticket_id) DO NOTHING`,
      [ticketId, envelope],
    );
    ticketIds.push(ticketId);
  }

  return ticketIds;
}

/**
 * Rotates a ticket's 32-byte TOTP secret in private.ticket_secrets so any
 * previously cached M-ticket QR on a sender's device is immediately invalidated.
 */
export async function rotateTicketSecret(
  db: DbQueryable,
  ticketId: string,
): Promise<string> {
  const key = resolveManifestKey();
  const rawSeed = randomBytes(32);
  const envelope = packEncryptedSeed(rawSeed, key);
  const updated = await db.query<{ ticket_id: string }>(
    `UPDATE private.ticket_secrets
     SET encrypted_seed = $2, key_version = key_version + 1
     WHERE ticket_id = $1
     RETURNING ticket_id`,
    [ticketId, envelope],
  );
  if (!updated.rows[0]) {
    await db.query(
      `INSERT INTO private.ticket_secrets (ticket_id, encrypted_seed, key_version)
       VALUES ($1, $2, 1)
       ON CONFLICT (ticket_id) DO UPDATE
       SET encrypted_seed = EXCLUDED.encrypted_seed,
           key_version = private.ticket_secrets.key_version + 1`,
      [ticketId, envelope],
    );
  }
  return rawSeed.toString("hex");
}
