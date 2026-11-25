import initSqlJs from "sql.js";
import { createRequire } from "node:module";
import { encryptManifest } from "@tick8s/crypto";
const require = createRequire(import.meta.url);
const wasmPath = require.resolve("sql.js/dist/sql-wasm.wasm") as string;
export interface ManifestTicket {
  id: string;
  serial: string;
  eventId: string;
  tierId: string;
  attendeeName: string;
  attendeePhone: string;
  totpSecretSeed: string;
}
export async function buildEncryptedManifest(
  tickets: ManifestTicket[],
  key: Uint8Array,
): Promise<Uint8Array> {
  const SQL = await initSqlJs({ locateFile: () => wasmPath });
  const db = new SQL.Database();
  try {
    db.run(
      "CREATE TABLE offline_tickets (id TEXT PRIMARY KEY, serial TEXT NOT NULL, event_id TEXT NOT NULL, tier_id TEXT NOT NULL, attendee_name TEXT NOT NULL, attendee_phone TEXT NOT NULL, totp_secret_seed TEXT NOT NULL);",
    );
    const statement = db.prepare(
      "INSERT INTO offline_tickets VALUES (?, ?, ?, ?, ?, ?, ?)",
    );
    for (const ticket of tickets)
      statement.run([
        ticket.id,
        ticket.serial,
        ticket.eventId,
        ticket.tierId,
        ticket.attendeeName,
        ticket.attendeePhone,
        ticket.totpSecretSeed,
      ]);
    statement.free();
    const database = db.export();
    const encrypted = encryptManifest(database, key);
    const envelope = new Uint8Array(
      1 +
        encrypted.iv.length +
        encrypted.authTag.length +
        encrypted.ciphertext.length,
    );
    envelope[0] = encrypted.iv.length;
    envelope.set(encrypted.iv, 1);
    envelope.set(encrypted.authTag, 1 + encrypted.iv.length);
    envelope.set(
      encrypted.ciphertext,
      1 + encrypted.iv.length + encrypted.authTag.length,
    );
    return envelope;
  } finally {
    db.close();
  }
}
