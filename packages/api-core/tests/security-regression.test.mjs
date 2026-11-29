import assert from "node:assert/strict";
import { createHmac, generateKeyPairSync } from "node:crypto";
import { createServer } from "node:http";
import test from "node:test";
import { createHmacSignature } from "@tick8s/crypto";
import { SignJWT, exportJWK } from "jose";
import { buildServer } from "../dist/server.js";

async function startTestJwks() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const jwk = await exportJWK(publicKey);
  jwk.kid = "sec-key-1";
  jwk.use = "sig";
  jwk.alg = "RS256";

  const server = createServer((req, res) => {
    if (req.url === "/.well-known/jwks.json") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify({ keys: [jwk] }));
      return;
    }
    res.writeHead(404);
    res.end();
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const addr = server.address();
  const jwksUrl = `http://127.0.0.1:${addr.port}/.well-known/jwks.json`;

  async function sign(sub, role = "customer", exp = "5m") {
    return new SignJWT({ metadata: { role } })
      .setProtectedHeader({ alg: "RS256", kid: "sec-key-1" })
      .setSubject(sub)
      .setIssuedAt()
      .setExpirationTime(exp)
      .sign(privateKey);
  }

  return { server, jwksUrl, sign };
}

test("malformed JSON returns 400 and invalid/expired JWT returns 401", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const app = await buildServer({
    db: { query: async () => ({ rows: [], rowCount: 0 }) },
    redis: { eval: async () => 0, set: async () => "OK" },
  });

  try {
    const badJsonRes = await app.inject({
      method: "POST",
      url: "/api/v1/orders/initiate",
      headers: { "content-type": "application/json" },
      payload: "{bad",
    });
    assert.equal(badJsonRes.statusCode, 400);
    assert.equal(badJsonRes.json().error.code, "VALIDATION_ERROR");

    const badJwtRes = await app.inject({
      method: "GET",
      url: "/api/v1/users/me/profile",
      headers: { authorization: "Bearer not-a-valid-jwt" },
    });
    assert.equal(badJwtRes.statusCode, 401);

    const expiredJwt = await sign("user_expired", "customer", "-10s");
    const expiredRes = await app.inject({
      method: "GET",
      url: "/api/v1/users/me/profile",
      headers: { authorization: `Bearer ${expiredJwt}` },
    });
    assert.equal(expiredRes.statusCode, 401);
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
  }
});

test("gate manifest blocks cross-tenant organizer and allows assigned organizer", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const app = await buildServer({
    db: {
      async query(sql, values) {
        if (sql.includes("SELECT role FROM public.users")) {
          return { rows: [{ role: "organizer" }], rowCount: 1 };
        }
        if (sql.includes("SELECT id, role FROM public.users")) {
          return {
            rows: [
              {
                id:
                  values[0] === "user_org_a"
                    ? "10000000-0000-4000-8000-000000000001"
                    : "10000000-0000-4000-8000-000000000002",
                role: "organizer",
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("AS authorized")) {
          return {
            rows: [
              {
                authorized:
                  values[1] === "10000000-0000-4000-8000-000000000001",
              },
            ],
            rowCount: 1,
          };
        }
        return { rows: [], rowCount: 0 };
      },
    },
    redis: { eval: async () => 0 },
  });

  try {
    const tokenA = await sign("user_org_a", "organizer");
    const tokenB = await sign("user_org_b", "organizer");

    const denied = await app.inject({
      method: "GET",
      url: "/api/v1/gate/manifest/11111111-1111-4111-8111-111111111111",
      headers: { authorization: `Bearer ${tokenB}` },
    });
    assert.equal(denied.statusCode, 403);

    const allowed = await app.inject({
      method: "GET",
      url: "/api/v1/gate/manifest/11111111-1111-4111-8111-111111111111",
      headers: { authorization: `Bearer ${tokenA}` },
    });
    assert.equal(allowed.statusCode, 200);
    assert.equal(
      allowed.headers["x-manifest-encryption"],
      "aes-256-gcm",
    );
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
  }
});

test("settlement verify-otp enforces ownership and cryptographic OTP", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  const prevSecret = process.env.SETTLEMENT_OTP_SECRET;
  process.env.CLERK_JWKS_URL = jwksUrl;
  process.env.SETTLEMENT_OTP_SECRET = "settlement-secret-test";

  const settlementId = "55555555-5555-4555-8555-555555555555";
  const orgId = "66666666-6666-4666-8666-666666666666";
  const digest = createHmac("sha256", process.env.SETTLEMENT_OTP_SECRET)
    .update(`${settlementId}:${orgId}`)
    .digest();
  const validOtp = String(digest.readUInt32BE(0) % 1_000_000).padStart(6, "0");

  const app = await buildServer({
    db: {
      async query(sql, values) {
        if (sql.includes("SELECT role FROM public.users")) {
          return { rows: [{ role: "organizer" }], rowCount: 1 };
        }
        if (sql.includes("FROM public.users")) {
          return {
            rows: [
              {
                id: "10000000-0000-4000-8000-000000000001",
                clerk_user_id: values[0],
                phone_number: "+919876543210",
                full_name: "Org Admin",
                role: "organizer",
                email: null,
                home_district: "Sasaram",
                institution_name: null,
                student_roll_no: null,
                is_student_verified: false,
                created_at: new Date().toISOString(),
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("FROM public.financial_transfers ft")) {
          return {
            rows: [{ id: settlementId, organization_id: orgId }],
            rowCount: 1,
          };
        }
        return { rows: [], rowCount: 0 };
      },
    },
    redis: { eval: async () => 0 },
  });

  try {
    const token = await sign("user_org_admin", "organizer");
    const badOtp = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/settlement/verify-otp",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        settlementId,
        otp: validOtp === "000000" ? "111111" : "000000",
      },
    });
    assert.equal(badOtp.statusCode, 401);

    const goodOtp = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/settlement/verify-otp",
      headers: { authorization: `Bearer ${token}` },
      payload: { settlementId, otp: validOtp },
    });
    assert.equal(goodOtp.statusCode, 200);
    assert.equal(goodOtp.json().data.reconciled, true);
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
    if (prevSecret !== undefined) process.env.SETTLEMENT_OTP_SECRET = prevSecret;
    else delete process.env.SETTLEMENT_OTP_SECRET;
  }
});

test("order release ignores client quantity tampering and webhook rejects oversell", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  const prevWebhook = process.env.RAZORPAY_WEBHOOK_SECRET;
  process.env.CLERK_JWKS_URL = jwksUrl;
  process.env.RAZORPAY_WEBHOOK_SECRET = "rzp-sec-test";

  const evalCalls = [];
  const app = await buildServer({
    db: {
      async query(sql, values) {
        if (sql.includes("FROM public.users")) {
          return {
            rows: [
              {
                id: "10000000-0000-4000-8000-000000000010",
                clerk_user_id: values[0],
                phone_number: "+919876543210",
                full_name: "Buyer",
                role: "customer",
                email: null,
                home_district: "Sasaram",
                institution_name: null,
                student_roll_no: null,
                is_student_verified: false,
                created_at: new Date().toISOString(),
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("SET status = 'expired'") && sql.includes("RETURNING")) {
          return {
            rows: [
              {
                id: values[0],
                event_id: "11111111-1111-4111-8111-111111111111",
                tier_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                quantity: 1,
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("UPDATE public.orders") && sql.includes("SET status = 'paid'")) {
          return {
            rows: [
              {
                id: "99999999-9999-4999-8999-999999999999",
                event_id: "11111111-1111-4111-8111-111111111111",
                user_id: "10000000-0000-4000-8000-000000000010",
                tier_id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                quantity: 2,
                net_amount: "1000.00",
                status: "paid",
                attendee_name: "Buyer",
                attendee_phone: "+919876543210",
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("UPDATE public.ticket_tiers")) {
          // Simulate sold out tier
          return { rows: [], rowCount: 0 };
        }
        return { rows: [], rowCount: 0 };
      },
    },
    redis: {
      async eval(script, keys, args) {
        evalCalls.push({ script, keys, args });
        return 1;
      },
      set: async () => "OK",
    },
  });

  try {
    const token = await sign("user_buyer_1");
    const relRes = await app.inject({
      method: "POST",
      url: "/api/v1/orders/99999999-9999-4999-8999-999999999999/release",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        tierId: "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb",
        quantity: 10,
      },
    });
    assert.equal(relRes.statusCode, 200);
    assert.equal(evalCalls.length, 1);
    assert.equal(
      evalCalls[0].keys[1],
      "ticket:capacity:11111111-1111-4111-8111-111111111111:aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    );
    assert.equal(evalCalls[0].args[1], "1");

    const webhookPayload = JSON.stringify({
      event: "payment.captured",
      payload: {
        payment: {
          entity: {
            id: "pay_oversell_1",
            order_id: "order_rzp_oversell",
            amount: 100000,
            currency: "INR",
          },
        },
      },
    });
    const hookRes = await app.inject({
      method: "POST",
      url: "/api/v1/webhooks/razorpay",
      headers: {
        "x-razorpay-signature": createHmacSignature(
          webhookPayload,
          process.env.RAZORPAY_WEBHOOK_SECRET,
        ),
        "content-type": "application/json",
      },
      payload: webhookPayload,
    });
    assert.equal(hookRes.statusCode, 409);
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
    if (prevWebhook !== undefined) process.env.RAZORPAY_WEBHOOK_SECRET = prevWebhook;
    else delete process.env.RAZORPAY_WEBHOOK_SECRET;
  }
});

test("profile update never self-verifies student status and transfer claim checks recipient phone", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const app = await buildServer({
    db: {
      async query(sql, values) {
        if (sql.includes("FROM public.users")) {
          return {
            rows: [
              {
                id: "10000000-0000-4000-8000-000000000022",
                clerk_user_id: values[0],
                phone_number: "+919111111111",
                full_name: "Other User",
                role: "customer",
                email: null,
                home_district: "Sasaram",
                institution_name: null,
                student_roll_no: null,
                is_student_verified: false,
                created_at: new Date().toISOString(),
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("UPDATE public.users")) {
          return {
            rows: [
              {
                id: "10000000-0000-4000-8000-000000000022",
                full_name: values[0],
                phone_number: values[1],
                email: values[2],
                home_district: values[5],
                institution_name: values[3],
                student_roll_no: values[4],
                is_student_verified: values[6],
                role: "customer",
                created_at: new Date().toISOString(),
              },
            ],
            rowCount: 1,
          };
        }
        if (sql.includes("FROM public.ticket_transfers tr")) {
          return {
            rows: [
              {
                transferId: "33333333-3333-4333-8333-333333333333",
                ticketId: "44444444-4444-4444-8444-444444444444",
                serial: "10042",
                eventId: "11111111-1111-4111-8111-111111111111",
                eventTitle: "Genesis Fest",
                venueName: "Stadium",
                district: "Sasaram",
                startsAt: new Date(Date.now() + 86_400_000).toISOString(),
                endsAt: new Date(Date.now() + 90_000_000).toISOString(),
                tierName: "Early Bird",
                fromUserId: "99999999-9999-4999-8999-999999999999",
                senderName: "Sender",
                recipientName: "Intended",
                recipientPhone: "+919876543210",
                status: "pending",
                expiresAt: new Date(Date.now() + 43_200_000).toISOString(),
                scanStatus: "valid",
              },
            ],
            rowCount: 1,
          };
        }
        return { rows: [], rowCount: 0 };
      },
    },
    redis: { eval: async () => 0 },
  });

  try {
    const token = await sign("user_other");
    const patchRes = await app.inject({
      method: "PATCH",
      url: "/api/v1/users/me/profile",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        institutionName: "Fake College",
        studentRollNo: "FAKE-001",
      },
    });
    assert.equal(patchRes.statusCode, 200);
    assert.equal(patchRes.json().data.isStudentVerified, false);

    const claimRes = await app.inject({
      method: "POST",
      url: `/api/v1/tickets/transfers/${"c".repeat(48)}/claim`,
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(claimRes.statusCode, 403);
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
  }
});

test("promoter cash POS validates price, enforces daily float, and marks order paid", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const queries = [];
  let currentFloatInr = 0;
  const db = {
    async connect() {
      return {
        async query(sql, values) {
          queries.push({ sql, values });
          if (sql === "BEGIN" || sql === "COMMIT" || sql === "ROLLBACK") {
            return { rows: [], rowCount: 0 };
          }
          if (sql.includes("SELECT id FROM public.users")) {
            return {
              rows: [{ id: "10000000-0000-4000-8000-000000000055" }],
              rowCount: 1,
            };
          }
          if (sql.includes("FROM public.promoters")) {
            return {
              rows: [
                {
                  id: "20000000-0000-4000-8000-000000000055",
                  max_daily_float: "500.00",
                  commission_rate_percent: "10.00",
                },
              ],
              rowCount: 1,
            };
          }
          if (sql.includes("FROM public.ticket_tiers")) {
            return {
              rows: [
                {
                  id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
                  price_inr: "300.00",
                  seats_sold: 0,
                  total_capacity: 100,
                },
              ],
              rowCount: 1,
            };
          }
          if (sql.includes("FROM public.promoter_cash_ledger")) {
            return {
              rows: [{ total_collected: String(currentFloatInr) }],
              rowCount: 1,
            };
          }
          return { rows: [], rowCount: 1 };
        },
        release() {},
      };
    },
    async query(sql) {
      if (sql.includes("SELECT role FROM public.users")) {
        return { rows: [{ role: "promoter" }], rowCount: 1 };
      }
      return { rows: [], rowCount: 0 };
    },
  };

  const app = await buildServer({
    db,
    redis: { eval: async () => 0, decrby: async () => 0 },
  });

  try {
    const token = await sign("user_promoter_1", "promoter");

    const mismatchRes = await app.inject({
      method: "POST",
      url: "/api/v1/promoters/pos/issue-cash-ticket",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        eventId: "11111111-1111-4111-8111-111111111111",
        tierId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        attendeeName: "Cash Guest",
        attendeePhone: "+919876543210",
        cashCollectedPaise: 100,
      },
    });
    assert.equal(mismatchRes.statusCode, 400);

    const okRes = await app.inject({
      method: "POST",
      url: "/api/v1/promoters/pos/issue-cash-ticket",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        eventId: "11111111-1111-4111-8111-111111111111",
        tierId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        attendeeName: "Cash Guest",
        attendeePhone: "+919876543210",
        cashCollectedPaise: 30000,
      },
    });
    assert.equal(okRes.statusCode, 201);
    assert.ok(
      queries.some(
        (q) =>
          q.sql.includes("INSERT INTO public.orders") &&
          q.sql.includes("'paid'"),
      ),
    );
    assert.ok(
      queries.some((q) =>
        q.sql.includes("INSERT INTO public.promoter_cash_ledger"),
      ),
    );

    currentFloatInr = 300;
    const floatExceededRes = await app.inject({
      method: "POST",
      url: "/api/v1/promoters/pos/issue-cash-ticket",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        eventId: "11111111-1111-4111-8111-111111111111",
        tierId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
        attendeeName: "Cash Guest 2",
        attendeePhone: "+919876543211",
        cashCollectedPaise: 30000,
      },
    });
    assert.equal(floatExceededRes.statusCode, 409);
    assert.equal(floatExceededRes.json().error.code, "FLOAT_LIMIT_EXCEEDED");
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
  }
});

test("customer cannot mint artists Cloudinary signature or submit external poster host", async () => {
  const { server, jwksUrl, sign } = await startTestJwks();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const app = await buildServer({
    db: { query: async () => ({ rows: [], rowCount: 0 }) },
    redis: { eval: async () => 0 },
  });

  try {
    const token = await sign("user_customer_1", "customer");

    const sigRes = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/uploads/cloudinary-signature",
      headers: { authorization: `Bearer ${token}` },
      payload: { folder: "artists" },
    });
    assert.equal(sigRes.statusCode, 403);

    const badHostRes = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/events",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Test Event",
        category: "Music",
        district: "Sasaram",
        venueName: "Hall",
        startsAt: "2026-12-20T18:00:00+05:30",
        endsAt: "2026-12-20T21:00:00+05:30",
        ticketPriceInr: 199,
        ticketCapacity: 50,
        posterUrl: "https://evil.example/tracker.png",
      },
    });
    assert.equal(badHostRes.statusCode, 400);
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
  }
});

