import { createHash } from "node:crypto";
import { readFile, readdir } from "node:fs/promises";

export interface MigrationConnection {
  query(sql: string, values?: unknown[]): Promise<{ rows: unknown[] }>;
}
export async function applyMigrations(
  client: MigrationConnection,
  directory = new URL("../migrations/", import.meta.url),
): Promise<string[]> {
  const files = (await readdir(directory))
    .filter((file) => /^\d{3}_[a-z_]+\.sql$/.test(file))
    .sort();
  const applied: string[] = [];
  await client.query("BEGIN");
  try {
    await client.query(`CREATE SCHEMA IF NOT EXISTS private;
      CREATE TABLE IF NOT EXISTS private.schema_migrations(name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now());
      ALTER TABLE private.schema_migrations ENABLE ROW LEVEL SECURITY;
      REVOKE ALL ON private.schema_migrations FROM PUBLIC, anon, authenticated;
      LOCK TABLE private.schema_migrations IN EXCLUSIVE MODE`);
    for (const file of files) {
      const sql = await readFile(new URL(file, directory), "utf8");
      const hash = createHash("sha256").update(sql).digest("hex");
      const result = await client.query(
        "SELECT checksum FROM private.schema_migrations WHERE name = $1",
        [file],
      );
      const row = result.rows[0];
      if (row !== undefined) {
        if (
          typeof row !== "object" ||
          row === null ||
          !("checksum" in row) ||
          row.checksum !== hash
        )
          throw new Error(`Migration checksum mismatch: ${file}`);
      } else {
        await client.query(sql);
        await client.query(
          "INSERT INTO private.schema_migrations(name,checksum) VALUES ($1,$2)",
          [file, hash],
        );
        applied.push(file);
      }
    }
    await client.query("COMMIT");
    return applied;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  }
}
