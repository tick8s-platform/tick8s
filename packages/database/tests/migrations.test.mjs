import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const initial = readFileSync(
  new URL("../migrations/001_initial_schema.sql", import.meta.url),
  "utf8",
);
const rls = readFileSync(
  new URL("../migrations/002_rls_policies.sql", import.meta.url),
  "utf8",
);
const ledger = readFileSync(
  new URL("../migrations/003_ledger_procedures.sql", import.meta.url),
  "utf8",
);
const tables = [
  "users",
  "organizations",
  "organization_members",
  "events",
  "ticket_tiers",
  "promoters",
  "orders",
  "tickets",
  "gate_scanners",
  "scan_logs",
  "project_workstreams",
  "project_tasks",
  "noc_clearances",
  "financial_accounts",
  "financial_transfers",
  "promoter_cash_ledger",
];

test("database migrations contain the protected domain tables and search indexes", () => {
  for (const table of tables)
    assert.match(initial, new RegExp(`CREATE TABLE public\\.${table}\\b`, "i"));
  assert.match(
    initial,
    /CREATE INDEX events_search_idx ON public\.events USING gin/i,
  );
  assert.match(initial, /CREATE EXTENSION IF NOT EXISTS pg_trgm/i);
});
test("database migrations install dynamic RLS for every public table", () => {
  assert.match(initial, /ENABLE ROW LEVEL SECURITY/i);
  assert.match(initial, /FOREACH t IN ARRAY/i);
  assert.match(rls, /CREATE POLICY ticket_read/i);
  assert.match(rls, /CREATE POLICY transfer_finance_read/i);
  assert.doesNotMatch(rls, /USING\s*\(true\).*authenticated/i);
});
test("ledger migration is immutable and idempotent", () => {
  assert.match(ledger, /immutable_journal/i);
  assert.match(ledger, /IDEMPOTENCY_CONFLICT/i);
  assert.match(ledger, /FLOAT_LIMIT_EXCEEDED/i);
  assert.match(ledger, /REVOKE UPDATE, DELETE, TRUNCATE/i);
});
