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
 * Resolves the internal UUID for a Clerk-authenticated caller, creating a
 * minimal customer record on demand if the Clerk webhook has not landed yet.
 */
export async function resolveOrCreateDbUser(
  db: DbQueryable,
  authUser: AuthUser,
): Promise<DbUserRecord> {
  const existing = await db.query<DbUserRecord>(
    `SELECT id, clerk_user_id, phone_number, full_name, role, email,
            home_district, institution_name, student_roll_no, is_student_verified, created_at
     FROM public.users
     WHERE clerk_user_id = $1`,
    [authUser.id],
  );
  if (existing.rows[0]) {
    return existing.rows[0];
  }

  const inserted = await db.query<DbUserRecord>(
    `INSERT INTO public.users (clerk_user_id, full_name, role)
     VALUES ($1, $2, $3)
     ON CONFLICT (clerk_user_id) DO UPDATE SET clerk_user_id = EXCLUDED.clerk_user_id
     RETURNING id, clerk_user_id, phone_number, full_name, role, email,
               home_district, institution_name, student_roll_no, is_student_verified, created_at`,
    [authUser.id, "Tick8s Attendee", authUser.role],
  );
  if (!inserted.rows[0]) {
    throw new Error("Failed to resolve user record");
  }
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
