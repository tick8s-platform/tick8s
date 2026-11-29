import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { createServer } from "node:http";
import test from "node:test";
import { SignJWT, exportJWK } from "jose";
import { buildServer } from "../dist/server.js";

async function startTestJwksServer() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const jwk = await exportJWK(publicKey);
  jwk.kid = "test-key-dash-1";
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

  async function issueToken(sub = "user_host_dash_1") {
    return new SignJWT({ metadata: { role: "organizer" } })
      .setProtectedHeader({ alg: "RS256", kid: "test-key-dash-1" })
      .setSubject(sub)
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);
  }

  return { server, jwksUrl, issueToken };
}

test("organizer dashboard endpoints require authentication", async () => {
  const db = { query: async () => ({ rows: [], rowCount: 0 }) };
  const app = await buildServer({ db, redis: { eval: async () => 0 } });

  const testEventId = "11111111-1111-4111-8111-111111111111";

  const res1 = await app.inject({ method: "GET", url: "/api/v1/organizer/workspaces" });
  assert.equal(res1.statusCode, 401);

  const res2 = await app.inject({ method: "GET", url: "/api/v1/organizer/events" });
  assert.equal(res2.statusCode, 401);

  const res3 = await app.inject({ method: "GET", url: `/api/v1/organizer/events/${testEventId}/summary` });
  assert.equal(res3.statusCode, 401);

  const res4 = await app.inject({ method: "GET", url: `/api/v1/organizer/events/${testEventId}/live-stats` });
  assert.equal(res4.statusCode, 401);

  const res5 = await app.inject({ method: "GET", url: `/api/v1/organizer/events/${testEventId}/promoters` });
  assert.equal(res5.statusCode, 401);

  const res6 = await app.inject({ method: "GET", url: `/api/v1/organizer/events/${testEventId}/attendees` });
  assert.equal(res6.statusCode, 401);

  const res7 = await app.inject({
    method: "POST",
    url: `/api/v1/organizer/events/${testEventId}/comp-ticket`,
    payload: {
      tierId: "22222222-2222-4222-8222-222222222222",
      attendeeName: "VIP Guest",
      attendeePhone: "+919876543210",
    },
  });
  assert.equal(res7.statusCode, 401);

  await app.close();
});

test("organizer dashboard endpoints return expected DTO shapes with mock db", async (t) => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    process.env.CLERK_JWKS_URL = prevJwks;
  });

  const testEventId = "11111111-1111-4111-8111-111111111111";
  const testTierId = "22222222-2222-4222-8222-222222222222";
  const testOrgId = "33333333-3333-4333-8333-333333333333";
  const testUserId = "44444444-4444-4444-8444-444444444444";

  const db = {
    async query(sql, values) {
      if (sql.includes("FROM public.users") && sql.includes("WHERE clerk_user_id")) {
        return {
          rows: [
            {
              id: testUserId,
              clerk_user_id: values[0],
              phone_number: "+919999999999",
              full_name: "Host Lead",
              role: "organizer",
              email: "host@tick8s.in",
              home_district: "Sasaram",
              institution_name: null,
              student_roll_no: null,
              is_student_verified: false,
              created_at: new Date().toISOString(),
            },
          ],
        };
      }
      if (sql.includes("FROM public.events e") && sql.includes("JOIN public.organizations o") && sql.includes("SELECT 1")) {
        return { rows: [{ "?column?": 1 }] };
      }
      if (sql.includes("FROM public.organizations o") && sql.includes("totalTicketsSold")) {
        return {
          rows: [
            {
              id: testOrgId,
              clerkOrgId: "org_test_123",
              name: "Shershah Cultural Society",
              slug: "shershah-cultural-society",
              logoUrl: null,
              role: "owner",
              activeEventsCount: 1,
              totalTicketsSold: 120,
              grossRevenueInr: 59880,
            },
          ],
        };
      }
      if (sql.includes("FROM public.events e") && sql.includes("e.organization_id AS \"organizationId\"")) {
        return {
          rows: [
            {
              id: testEventId,
              organizationId: testOrgId,
              slug: "genesis-fest-2026",
              title: "Genesis Fest 2026",
              description: "Regional cultural festival",
              status: "upcoming",
              category: "Music & Concerts",
              startsAt: "2026-12-25T18:00:00+05:30",
              endsAt: "2026-12-25T23:00:00+05:30",
              doorsOpenAt: "2026-12-25T17:00:00+05:30",
              venueName: "Sasaram Stadium Ground",
              venueAddress: "Grand Trunk Road, Sasaram, Bihar",
              district: "Sasaram",
              state: "Bihar",
              posterUrl: "/assets/host/cards/music-card.png",
              heroUrl: "/assets/host/cards/music-card.png",
              ticketsSold: 2842,
              totalCapacity: 3500,
              grossRevenueInr: 482450,
              tiers: [
                {
                  id: testTierId,
                  name: "General Entry",
                  priceInr: 499,
                  seatsSold: 2842,
                  totalCapacity: 3500,
                },
              ],
            },
          ],
        };
      }
      if (sql.includes("FROM public.events e") && sql.includes("WHERE e.id = $1")) {
        return {
          rows: [
            {
              id: testEventId,
              title: "Genesis Fest 2026",
              slug: "genesis-fest-2026",
              status: "upcoming",
              startsAt: "2026-12-25T18:00:00+05:30",
              endsAt: "2026-12-25T23:00:00+05:30",
              doorsOpenAt: "2026-12-25T17:00:00+05:30",
              venueName: "Sasaram Stadium Ground",
              district: "Sasaram",
              totalCapacity: 3500,
              ticketsSold: 2842,
              grossRevenueInr: 482450,
              tiers: [
                {
                  id: testTierId,
                  name: "General Entry",
                  priceInr: 499,
                  seatsSold: 2842,
                  totalCapacity: 3500,
                },
              ],
            },
          ],
        };
      }
      if (sql.includes("scannedCount")) {
        return { rows: [{ scannedCount: 1420 }] };
      }
      if (sql.includes("cashFloatingInr")) {
        return { rows: [{ cashFloatingInr: 34500, cashInSafeInr: 125000 }] };
      }
      if (sql.includes("activePromotersCount")) {
        return { rows: [{ activePromotersCount: 12, activeBouncersCount: 6 }] };
      }
      if (sql.includes("FROM public.orders o") && sql.includes("WHERE o.event_id = $1 AND o.status = 'paid'")) {
        return {
          rows: [
            {
              timestamp: "2026-12-25T17:45:00+05:30",
              quantity: 2,
              amountInr: 998,
              tierName: "General Entry",
              channel: "online_upi",
            },
          ],
        };
      }
      if (sql.includes("currentInsideVenue")) {
        return {
          rows: [{ totalCapacity: 3500, currentInsideVenue: 1420, ingressVelocityPerMinute: 28 }],
        };
      }
      if (sql.includes("gs.gate_name AS \"gateName\"")) {
        return {
          rows: [
            {
              gateId: "gate-1",
              gateName: "Gate 1 Main Turnstiles",
              totalScanned: 840,
              currentSpeedPerMin: 18,
              activeBouncersCount: 3,
              bleMeshHealthy: true,
            },
          ],
        };
      }
      if (sql.includes("sl.scan_result = 'valid' THEN 'VALID_ENTRY'")) {
        return {
          rows: [
            {
              id: "inc-1",
              timestamp: "2026-12-25T17:50:00+05:30",
              type: "VALID_ENTRY",
              ticketSerialNumber: "T8-1001",
              gateName: "Gate 1 Main Turnstiles",
              attendeeName: "Rahul Kumar",
            },
          ],
        };
      }
      if (sql.includes("FROM public.promoters p")) {
        return {
          rows: [
            {
              id: "prom-1",
              userId: "user-prom-1",
              name: "Vikram Ambassador",
              phone: "+919876543210",
              referralCode: "VIKRAM2026",
              ticketsSold: 45,
              cashCollectedInr: 22455,
              currentFloatInr: 7455,
              maxDailyFloatInr: 10000,
              commissionEarnedInr: 1122.75,
              commissionRatePercent: 5,
              isActive: true,
              lastActiveAt: "2026-12-25T16:30:00+05:30",
            },
          ],
        };
      }
      if (sql.includes("FROM public.tickets t") && sql.includes("totalCount")) {
        return { rows: [{ totalCount: 1 }] };
      }
      if (sql.includes("FROM public.tickets t") && sql.includes("t.serial::text AS \"serialNumber\"")) {
        return {
          rows: [
            {
              ticketId: "tick-1",
              orderId: "ord-1",
              serialNumber: "T8-1001",
              attendeeName: "Rahul Kumar",
              attendeePhone: "+919876543210",
              attendeeRollNo: null,
              attendeeInstitution: null,
              tierId: testTierId,
              tierName: "General Entry",
              tierPriceInr: 499,
              status: "valid",
              scannedAt: null,
              scannedGate: null,
              issuedAt: "2026-12-25T15:00:00+05:30",
              paymentMethod: "online_upi",
            },
          ],
        };
      }

      return { rows: [], rowCount: 0 };
    },
  };

  const app = await buildServer({ db, redis: { eval: async () => 0 } });
  t.after(() => app.close());
  const token = await issueToken();

  // Test workspaces
  const wsRes = await app.inject({
    method: "GET",
    url: "/api/v1/organizer/workspaces",
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(wsRes.statusCode, 200);
  const wsJson = JSON.parse(wsRes.body);
  assert.equal(wsJson.status, "SUCCESS");
  assert.equal(wsJson.data.length, 1);
  assert.equal(wsJson.data[0].slug, "shershah-cultural-society");

  // Test events list
  const evRes = await app.inject({
    method: "GET",
    url: "/api/v1/organizer/events",
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(evRes.statusCode, 200);
  const evJson = JSON.parse(evRes.body);
  assert.equal(evJson.status, "SUCCESS");
  assert.equal(evJson.data[0].title, "Genesis Fest 2026");

  // Test event summary
  const sumRes = await app.inject({
    method: "GET",
    url: `/api/v1/organizer/events/${testEventId}/summary`,
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(sumRes.statusCode, 200);
  const sumJson = JSON.parse(sumRes.body);
  assert.equal(sumJson.status, "SUCCESS");
  assert.equal(sumJson.data.grossRevenueInr, 482450);
  assert.ok(sumJson.data.netPayoutInr > 0);

  // Test live stats
  const liveRes = await app.inject({
    method: "GET",
    url: `/api/v1/organizer/events/${testEventId}/live-stats`,
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(liveRes.statusCode, 200);
  const liveJson = JSON.parse(liveRes.body);
  assert.equal(liveJson.data.gates.length, 1);
  assert.equal(liveJson.data.recentIncidents.length, 1);

  // Test promoters
  const promRes = await app.inject({
    method: "GET",
    url: `/api/v1/organizer/events/${testEventId}/promoters`,
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(promRes.statusCode, 200);
  const promJson = JSON.parse(promRes.body);
  assert.equal(promJson.data[0].referralCode, "VIKRAM2026");

  // Test attendees
  const attRes = await app.inject({
    method: "GET",
    url: `/api/v1/organizer/events/${testEventId}/attendees`,
    headers: { authorization: `Bearer ${token}` },
  });
  assert.equal(attRes.statusCode, 200);
  const attJson = JSON.parse(attRes.body);
  assert.equal(attJson.data.items.length, 1);
  assert.equal(attJson.data.items[0].serialNumber, "T8-1001");
});
