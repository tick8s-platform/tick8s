import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { PGlite } from "@electric-sql/pglite";
import { pg_trgm } from "@electric-sql/pglite/contrib/pg_trgm";
import test from "node:test";

test("all database migrations execute on isolated PostgreSQL", async () => {
  const db = new PGlite({ extensions: { pg_trgm } });
  try {
    await db.exec(`CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
      CREATE SCHEMA auth;
      CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql IMMUTABLE AS $$ SELECT '{}'::jsonb $$;`);
    for (const file of [
      "001_initial_schema.sql",
      "002_rls_policies.sql",
      "003_ledger_procedures.sql",
      "004_consumer_portal_completion.sql",
      "005_artists_roster.sql",
      "006_mtickets_and_transfers.sql",
      "007_security_and_order_integrity.sql",
    ]) {
      await db.exec(
        await readFile(
          new URL(`../migrations/${file}`, import.meta.url),
          "utf8",
        ),
      );
    }
    await db.exec(
      await readFile(
        new URL("../seeds/003_seed_sasaram.sql", import.meta.url),
        "utf8",
      ),
    );
    await db.exec(
      await readFile(
        new URL("../seeds/005_seed_artists.sql", import.meta.url),
        "utf8",
      ),
    );
    const result = await db.query(
      `SELECT count(*)::int AS count FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace WHERE n.nspname = 'public' AND c.relkind = 'r' AND c.relrowsecurity`,
    );
    assert.equal(result.rows[0].count, 22);
    const seeded = await db.query(
      "SELECT count(*)::int AS count FROM public.ticket_tiers WHERE event_id = '00000000-0000-4000-8000-000000000100'",
    );
    assert.equal(seeded.rows[0].count, 4);
    const artistsSeeded = await db.query(
      "SELECT count(*)::int AS count FROM public.artists",
    );
    assert.equal(artistsSeeded.rows[0].count, 18);
  } finally {
    await db.close();
  }
});
