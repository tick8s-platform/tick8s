import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import test from "node:test";
import { buildServer } from "../dist/server.js";
import {
  packEncryptedSeed,
  resolveManifestKey,
  rotateTicketSecret,
  unpackEncryptedSeed,
} from "../dist/services/ticket-minting.js";

test("rotateTicketSecret replaces the encrypted seed and increments key_version", async () => {
  const key = resolveManifestKey();
  const initialSeed = randomBytes(32);
  let storedEnvelope = packEncryptedSeed(initialSeed, key);
  let storedVersion = 1;

  const fakeDb = {
    async query(sql, values) {
      if (sql.includes("UPDATE private.ticket_secrets")) {
        storedEnvelope = values[1];
        storedVersion += 1;
        return { rows: [{ ticket_id: values[0] }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
  };

  const nextHex = await rotateTicketSecret(
    fakeDb,
    "11111111-1111-4111-8111-111111111111",
  );
  assert.match(nextHex, /^[a-f0-9]{64}$/i);
  assert.notEqual(nextHex, initialSeed.toString("hex"));
  assert.equal(storedVersion, 2);
  assert.equal(unpackEncryptedSeed(storedEnvelope, key), nextHex);
});

test("M-ticket order passes and transfer endpoints enforce auth and token validation", async () => {
  const db = { query: async () => ({ rows: [], rowCount: 0 }) };
  const redis = { eval: async () => 0 };
  const app = await buildServer({ db, redis });

  const orderPassesRes = await app.inject({
    method: "GET",
    url: "/api/v1/orders/11111111-1111-4111-8111-111111111111/passes",
  });
  assert.equal(orderPassesRes.statusCode, 401);

  const transferInitRes = await app.inject({
    method: "POST",
    url: "/api/v1/tickets/11111111-1111-4111-8111-111111111111/transfer",
    payload: {
      recipientName: "Aman Verma",
      recipientPhone: "+919876543210",
    },
  });
  assert.equal(transferInitRes.statusCode, 401);

  const claimRes = await app.inject({
    method: "POST",
    url: `/api/v1/tickets/transfers/${"a".repeat(48)}/claim`,
  });
  assert.equal(claimRes.statusCode, 401);

  const badPreviewRes = await app.inject({
    method: "GET",
    url: "/api/v1/tickets/transfers/not-valid-hex",
  });
  assert.equal(badPreviewRes.statusCode, 400);

  await app.close();
});

test("GET /api/v1/tickets/transfers/:token returns masked preview without leaking secrets", async () => {
  const rawToken = "b".repeat(48);
  const expectedHash = createHash("sha256").update(rawToken).digest("hex");
  const startsAt = new Date(Date.now() + 86_400_000).toISOString();
  const expiresAt = new Date(Date.now() + 43_200_000).toISOString();

  const db = {
    async query(sql, values) {
      if (sql.includes("FROM public.ticket_transfers tr")) {
        assert.equal(values[0], expectedHash);
        return {
          rows: [
            {
              transferId: "33333333-3333-4333-8333-333333333333",
              ticketId: "44444444-4444-4444-8444-444444444444",
              serial: "10042",
              eventId: "11111111-1111-4111-8111-111111111111",
              eventTitle: "Genesis Fest: Rohtas After Dark",
              venueName: "Sasaram Sports Stadium",
              district: "Sasaram",
              startsAt,
              endsAt: startsAt,
              tierName: "Early Bird",
              fromUserId: "55555555-5555-4555-8555-555555555555",
              senderName: "Aarav Soni",
              recipientName: "Riya Singh",
              recipientPhone: "+919876543210",
              status: "pending",
              expiresAt,
              scanStatus: "valid",
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };
  const redis = { eval: async () => 0 };
  const app = await buildServer({ db, redis });

  const res = await app.inject({
    method: "GET",
    url: `/api/v1/tickets/transfers/${rawToken}`,
  });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.status, "SUCCESS");
  assert.equal(body.data.recipientPhoneMasked, "+91 ••••• 3210");
  assert.equal("totpSecret" in body.data, false);
  assert.equal(body.data.isSelf, false);

  await app.close();
});
