import assert from "node:assert/strict";
import test from "node:test";
import { createHmacSignature } from "@tick8s/crypto";
import { buildServer } from "../dist/server.js";

const secret = "webhook-test-secret";
process.env.RAZORPAY_WEBHOOK_SECRET = secret;
const redis = { eval: async () => 0 };
const db = {
  calls: [],
  async query(sql, values) {
    this.calls.push({ sql, values });
    return { rows: [], rowCount: 1 };
  },
};

test("Razorpay webhook rejects invalid signatures and accepts a signed payload", async () => {
  const app = await buildServer({ redis, db });
  const payload = JSON.stringify({
    event: "payment.captured",
    payload: { payment: { entity: { id: "pay_test_1" } } },
  });
  const invalid = await app.inject({
    method: "POST",
    url: "/api/v1/webhooks/razorpay",
    headers: {
      "x-razorpay-signature": "0".repeat(64),
      "content-type": "application/json",
    },
    payload,
  });
  assert.equal(invalid.statusCode, 400);
  const valid = await app.inject({
    method: "POST",
    url: "/api/v1/webhooks/razorpay",
    headers: {
      "x-razorpay-signature": createHmacSignature(payload, secret),
      "content-type": "application/json",
    },
    payload,
  });
  assert.equal(valid.statusCode, 200);
  await app.close();
});
