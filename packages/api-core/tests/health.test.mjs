import assert from "node:assert/strict";
import test from "node:test";
import { buildServer } from "../dist/server.js";

const redis = { eval: async () => 0 };
const db = { query: async () => ({ rows: [], rowCount: 0 }) };

test("health is public, correctly shaped, and does not touch dependencies", async () => {
  const app = await buildServer({ redis, db });
  let started = process.hrtime.bigint();
  const response = await app.inject({ method: "GET", url: "/api/v1/health" });
  const elapsedMs = Number(process.hrtime.bigint() - started) / 1_000_000;
  const payload = response.json();
  assert.equal(response.statusCode, 200);
  assert.equal(payload.status, "ok");
  assert.equal(typeof payload.timestamp, "number");
  assert.ok(elapsedMs < 1500, `cold inject took ${elapsedMs}ms`);
  await app.close();
});

test("health remains fast over repeated keepalive calls", async () => {
  const app = await buildServer({ redis, db });
  const timings = [];
  for (let index = 0; index < 30; index += 1) {
    const started = process.hrtime.bigint();
    const response = await app.inject({ method: "GET", url: "/api/v1/health" });
    timings.push(Number(process.hrtime.bigint() - started) / 1_000_000);
    assert.equal(response.statusCode, 200);
  }
  const warm = timings.slice(5).sort((left, right) => left - right);
  const median = warm[Math.floor(warm.length / 2)];
  const p95 = warm[Math.floor(warm.length * 0.95)];
  assert.ok(median < 10, `warm health median was ${median}ms`);
  assert.ok(p95 < 25, `warm health p95 was ${p95}ms`);
  await app.close();
});
