import assert from "node:assert/strict";
import test from "node:test";
import { buildServer } from "../dist/server.js";

const redis = { eval: async () => 0 };

test("user profile routes require authentication", async () => {
  const db = { query: async () => ({ rows: [], rowCount: 0 }) };
  const app = await buildServer({ redis, db });

  const profileRes = await app.inject({
    method: "GET",
    url: "/api/v1/users/me/profile",
  });
  assert.equal(profileRes.statusCode, 401);

  const ordersRes = await app.inject({
    method: "GET",
    url: "/api/v1/users/me/orders",
  });
  assert.equal(ordersRes.statusCode, 401);

  const eraseRes = await app.inject({
    method: "DELETE",
    url: "/api/v1/users/me",
  });
  assert.equal(eraseRes.statusCode, 401);

  await app.close();
});
