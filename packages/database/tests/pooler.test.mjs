import assert from "node:assert/strict";
import test from "node:test";
import { createPoolerConfig } from "../dist/index.js";

test("runtime pooler config enforces TLS, Supavisor transaction port, and cap", () => {
  const config = createPoolerConfig(
    "postgres://user:pass@db.example:6543/postgres?pgbouncer=true&sslmode=require",
  );
  assert.equal(config.port, 6543);
  assert.equal(config.max, 10);
  assert.equal(config.connectionTimeoutMillis, 5000);
  assert.deepEqual(config.ssl, { rejectUnauthorized: true });
  assert.throws(
    () =>
      createPoolerConfig(
        "postgres://user:pass@db.example:5432/postgres?pgbouncer=true",
      ),
    /6543/,
  );
  assert.throws(
    () => createPoolerConfig("postgres://user:pass@db.example:6543/postgres"),
    /pgbouncer/,
  );
  assert.throws(
    () =>
      createPoolerConfig(
        "postgres://user:pass@db.example:6543/postgres?pgbouncer=true&sslmode=disable",
      ),
    /TLS/,
  );
});
