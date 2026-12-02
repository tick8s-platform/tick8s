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
  jwk.kid = "domain-test-key";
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

  async function issueToken(sub, email, emailVerified = true) {
    return new SignJWT({
      email,
      email_verified: emailVerified,
      metadata: { role: "customer" },
    })
      .setProtectedHeader({ alg: "RS256", kid: "domain-test-key" })
      .setSubject(sub)
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);
  }

  return { server, jwksUrl, issueToken };
}

test("GET /health returns 200 ok for Render keepalive pings", async () => {
  const app = await buildServer({
    db: { query: async () => ({ rows: [] }) },
    redis: { eval: async () => 0 },
  });
  try {
    const res = await app.inject({ method: "GET", url: "/health" });
    assert.equal(res.statusCode, 200);
    assert.equal(res.json().status, "ok");
  } finally {
    await app.close();
  }
});

test("workspace bootstrap isolates privileged records and enforces idempotency, GSTIN, and ₹10k float cap", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const eventId = "11111111-1111-4111-8111-111111111111";
  const milestoneId = "44444444-4444-4444-8444-444444444444";
  const mutationStore = new Map();
  let medicalInserts = 0;

  const users = {
    sub_leader: { id: "aaaa1111-1111-4111-8111-111111111111", email: "lead@tick8s.in", role: "leader" },
    sub_crew: { id: "bbbb2222-2222-4222-8222-222222222222", email: "crew@tick8s.in", role: "crew" },
    sub_stranger: { id: "cccc3333-3333-4333-8333-333333333333", email: "outsider@tick8s.in", role: null },
  };

  const queryHandler = async (sql, params = []) => {
    const q = String(sql).replace(/\s+/g, " ").trim();
    if (q === "BEGIN" || q === "COMMIT" || q === "ROLLBACK") return { rows: [] };
    if (q.includes("FROM public.users WHERE clerk_user_id")) {
      const u = users[params[0]];
      return { rows: u ? [{ id: u.id, email: u.email }] : [] };
    }
    if (q.includes("FROM public.events WHERE slug = $1")) {
      return {
        rows: [{
          id: eventId,
          slug: "sasaram-utsav-2026",
          title: "Sasaram Utsav 2026",
          venueName: "Collectorate Maidan",
          organizationId: "55555555-5555-4555-8555-555555555555",
          startsAt: "2026-12-20T16:00:00Z",
          endsAt: "2026-12-20T22:00:00Z",
          status: "live",
        }],
      };
    }
    if (q.includes("FROM public.events e JOIN public.organizations")) {
      return { rows: [] };
    }
    if (q.includes("SELECT id FROM public.project_workstreams")) {
      return { rows: [{ id: "66666666-6666-4666-8666-666666666666" }] };
    }
    if (q.includes("FROM public.department_memberships")) {
      const u = Object.values(users).find((x) => x.id === params[1]);
      if (!u || !u.role) return { rows: [] };
      return {
        rows: [
          { dept_slug: "security", role: u.role, workstream_id: "66666666-6666-4666-8666-666666666666" },
          { dept_slug: "medical", role: u.role, workstream_id: "66666666-6666-4666-8666-666666666666" },
          { dept_slug: "artist-management", role: u.role, workstream_id: "66666666-6666-4666-8666-666666666666" },
          { dept_slug: "sponsors", role: u.role, workstream_id: "66666666-6666-4666-8666-666666666666" },
          { dept_slug: "ticketing", role: u.role, workstream_id: "66666666-6666-4666-8666-666666666666" },
        ],
      };
    }
    if (q.includes("FROM public.event_team_invites")) return { rows: [] };
    if (q.includes("FROM public.department_mutation_log")) {
      const existing = mutationStore.get(`${params[0]}:${params[1]}`);
      return { rows: existing ? [{ response_json: existing }] : [] };
    }
    if (q.includes("INSERT INTO public.department_mutation_log")) {
      mutationStore.set(`${params[0]}:${params[2]}`, JSON.parse(params[5]));
      return { rows: [] };
    }
    if (q.includes("FROM public.security_sensitive_case_details")) {
      return {
        rows: [{ id: "sec-case-1", caseType: "witness_statement", summary: "Leader confidential brief", restrictedToRole: "leader", createdAt: "2026-12-20T17:00:00Z" }],
      };
    }
    if (q.includes("INSERT INTO public.medical_incidents")) {
      medicalInserts += 1;
      return {
        rows: [{ id: `med-${medicalInserts}`, stationLabel: params[1], severity: params[2], quickTag: params[3], status: "reported", createdAt: "2026-12-20T17:10:00Z" }],
      };
    }
    if (q.includes("INSERT INTO public.sponsor_deliverables")) {
      return {
        rows: [{ id: "sp-1", sponsorName: params[1], status: "pending", gstin: params[4] }],
      };
    }
    if (q.includes("FROM public.promoter_float_caps")) {
      return { rows: [{ cap_paise: 1000000, collected_cash_paise: 950000 }] };
    }
    if (q.includes("UPDATE public.artist_commercial_milestones")) {
      return { rows: [{ id: milestoneId, status: params[0] }] };
    }
    return { rows: [] };
  };

  const db = {
    query: queryHandler,
    connect: async () => ({ query: queryHandler, release: () => {} }),
  };

  try {
    const app = await buildServer({ db, redis: { eval: async () => 0 } });
    const leaderToken = await issueToken("sub_leader", "lead@tick8s.in");
    const crewToken = await issueToken("sub_crew", "crew@tick8s.in");
    const strangerToken = await issueToken("sub_stranger", "outsider@tick8s.in");

    // 1. Outsider is rejected (403)
    const denied = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/departments/security/workspace",
      headers: { authorization: `Bearer ${strangerToken}` },
    });
    assert.equal(denied.statusCode, 403);

    // 2. Crew gets workspace without sensitive cases; Leader sees sensitive cases
    const crewWs = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/departments/security/workspace",
      headers: { authorization: `Bearer ${crewToken}` },
    });
    assert.equal(crewWs.statusCode, 200);
    assert.equal(crewWs.json().data.role, "crew");
    assert.deepEqual(crewWs.json().data.domain.securitySensitiveCases, []);

    const leadWs = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/departments/security/workspace",
      headers: { authorization: `Bearer ${leaderToken}` },
    });
    assert.equal(leadWs.statusCode, 200);
    assert.equal(leadWs.json().data.domain.securitySensitiveCases.length, 1);

    // 3. Idempotent clientMutationId prevents duplicate medical incidents on retry
    const mutId = "retry-med-incident-001";
    const m1 = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/medical/medical/incidents`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: {
        stationLabel: "Zone A Tent",
        severity: "moderate",
        quickTag: "Dehydration",
        notes: "Needs ORS",
        clientMutationId: mutId,
      },
    });
    const m2 = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/medical/medical/incidents`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: {
        stationLabel: "Zone A Tent",
        severity: "moderate",
        quickTag: "Dehydration",
        notes: "Needs ORS",
        clientMutationId: mutId,
      },
    });
    assert.equal(m1.statusCode, 201);
    assert.equal(m2.statusCode, 201);
    assert.equal(medicalInserts, 1);
    assert.equal(m1.json().data.id, m2.json().data.id);

    // 4. GSTIN checksum validation rejects invalid checksum, accepts valid Bihar GSTIN
    const badGstin = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/sponsors/sponsors/deliverables`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: {
        sponsorName: "Magadh Beverages",
        stallZone: "Food Court",
        deliverableTitle: "Backlit Truss",
        gstin: "10AABCM1429B1Z0",
      },
    });
    assert.equal(badGstin.statusCode, 400);

    const okGstin = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/sponsors/sponsors/deliverables`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: {
        sponsorName: "Magadh Beverages",
        stallZone: "Food Court",
        deliverableTitle: "Backlit Truss",
        gstin: "10AABCM1429B1ZF",
      },
    });
    assert.equal(okGstin.statusCode, 201);

    // 5. INR 10,000 hard cash float cap returns 409 conflict when exceeded
    const capRes = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/ticketing/ticketing/cash-float`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: { amountDeltaPaise: 100000 },
    });
    assert.equal(capRes.statusCode, 409);

    // 6. Artist milestone settlement blocked for crew, allowed for leader
    const crewMs = await app.inject({
      method: "PATCH",
      url: `/api/v1/events/${eventId}/departments/artist-management/artists/milestones/${milestoneId}`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: { status: "paid" },
    });
    assert.equal(crewMs.statusCode, 403);

    const leadMs = await app.inject({
      method: "PATCH",
      url: `/api/v1/events/${eventId}/departments/artist-management/artists/milestones/${milestoneId}`,
      headers: { authorization: `Bearer ${leaderToken}` },
      payload: { status: "paid" },
    });
    assert.equal(leadMs.statusCode, 200);
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});

test("GET /api/v1/promoters/dashboard hydrates live promoter metrics, tiers, and recent sales", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const promoterEventId = "11111111-1111-4111-8111-111111111111";
  const db = {
    query: async (sql, params = []) => {
      const q = String(sql).replace(/\s+/g, " ").trim();
      if (q.includes("FROM public.users WHERE clerk_user_id")) {
        return {
          rows: [
            {
              id:
                params[0] === "sub_promoter"
                  ? "77777777-7777-4777-8777-777777777777"
                  : "88888888-8888-4888-8888-888888888888",
            },
          ],
        };
      }
      if (q.includes("FROM public.promoters p")) {
        if (params[0] !== "77777777-7777-4777-8777-777777777777") return { rows: [] };
        return {
          rows: [
            {
              promoterId: "99999999-9999-4999-8999-999999999999",
              eventId: promoterEventId,
              eventSlug: "sasaram-utsav-2026",
              eventTitle: "Sasaram Utsav 2026",
              venueName: "Collectorate Maidan",
              startsAt: "2026-12-20T16:00:00Z",
              referralCode: "ROHIT26",
              upiVpa: "sasaram.fest@okaxis",
              targetQuota: 50,
              commissionRatePercent: "5.00",
              maxDailyFloatInr: "10000.00",
              todayCashCollectedInr: "2495.00",
              totalCashCollectedInr: "4990.00",
              totalCommissionInr: "249.50",
              ticketsSoldCount: 5,
            },
          ],
        };
      }
      if (q.includes("FROM public.ticket_tiers")) {
        return {
          rows: [
            {
              id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
              name: "General Entry",
              priceInr: "499.00",
              totalCapacity: 500,
              seatsSold: 120,
            },
          ],
        };
      }
      if (q.includes("FROM public.orders o")) {
        return {
          rows: [
            {
              id: "ord-1",
              orderId: "ord-1",
              attendeeName: "Priya Kumari",
              tierName: "General Entry",
              paymentMode: "cash",
              amountInr: "499.00",
              commissionInr: "24.95",
              createdAt: "2026-12-20T12:15:00Z",
            },
          ],
        };
      }
      return { rows: [] };
    },
  };

  try {
    const app = await buildServer({ db, redis: { eval: async () => 0 } });
    const uninvitedToken = await issueToken("sub_other", "other@tick8s.in");
    const denied = await app.inject({
      method: "GET",
      url: "/api/v1/promoters/dashboard",
      headers: { authorization: `Bearer ${uninvitedToken}` },
    });
    assert.equal(denied.statusCode, 403);

    const promoterToken = await issueToken("sub_promoter", "rohit@tick8s.in");
    const ok = await app.inject({
      method: "GET",
      url: "/api/v1/promoters/dashboard",
      headers: { authorization: `Bearer ${promoterToken}` },
    });
    assert.equal(ok.statusCode, 200);
    const first = ok.json().data.assignments[0];
    assert.equal(first.referralCode, "ROHIT26");
    assert.equal(first.upiVpa, "sasaram.fest@okaxis");
    assert.equal(first.todayCashCollectedInr, 2495);
    assert.equal(first.tiers[0].pricePaise, 49900);
    assert.equal(first.recentSales[0].attendeeName, "Priya Kumari");
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});

test("enforces verified Google emails, strict my-work lockout, email promoter onboarding, and gate-scanner scoping", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const eventId = "11111111-1111-4111-8111-111111111111";
  const orgId = "55555555-5555-4555-8555-555555555555";
  const adminUserId = "aaaa1111-1111-4111-8111-111111111111";
  const scannerUserId = "bbbb2222-2222-4222-8222-222222222222";
  const strangerUserId = "cccc3333-3333-4333-8333-333333333333";
  let insertedPromoterEmailInvite = false;

  const db = {
    query: async (sql, params = []) => {
      const q = String(sql).replace(/\s+/g, " ").trim();
      if (q.includes("FROM public.users WHERE clerk_user_id")) {
        if (params[0] === "sub_admin") return { rows: [{ id: adminUserId, email: "host@tick8s.in", role: "organizer" }] };
        if (params[0] === "sub_scanner") return { rows: [{ id: scannerUserId, email: "gate@tick8s.in", role: "customer" }] };
        return { rows: [{ id: strangerUserId, email: "stranger@tick8s.in", role: "customer" }] };
      }
      if (q.includes("FROM public.events WHERE slug = $1") || q.includes("SELECT id, slug, title FROM public.events WHERE slug")) {
        return {
          rows: [{
            id: eventId,
            slug: "sasaram-utsav-2026",
            title: "Sasaram Utsav 2026",
            venueName: "Collectorate Maidan",
            organizationId: orgId,
            startsAt: "2026-12-20T16:00:00Z",
            endsAt: "2026-12-20T22:00:00Z",
            status: "live",
          }],
        };
      }
      if (q.includes("FROM public.events e JOIN public.organizations o")) {
        return { rows: params[1] === adminUserId ? [{ id: eventId }] : [] };
      }
      if (q.includes("FROM public.event_team_invites eti")) {
        if (q.includes("eti.event_id = $1") && (params[1] === scannerUserId || params[2] === "gate@tick8s.in")) {
          return {
            rows: [{ portal_type: "gate_scanner", dept_slug: null, role: "gate_scanner", workstream_id: null }],
          };
        }
        if (!q.includes("eti.event_id = $1") && (params[0] === "gate@tick8s.in" || params[1] === scannerUserId)) {
          return {
            rows: [{
              eventId,
              eventSlug: "sasaram-utsav-2026",
              eventTitle: "Sasaram Utsav 2026",
              portalType: "gate_scanner",
              workstreamId: null,
              deptSlug: null,
              deptName: "Gate Scanners",
              role: "gate_scanner",
              enabledModules: { chat: true, tasks: true },
              shiftLabel: "North Gate",
            }],
          };
        }
        return { rows: [] };
      }
      if (q.includes("INSERT INTO public.users") && q.includes("phone_number")) {
        assert.ok(!q.includes(" phone,"), "must use phone_number column instead of phone");
        return { rows: [{ id: "dddd4444-4444-4444-8444-444444444444" }] };
      }
      if (q.includes("INSERT INTO public.promoters")) {
        return { rows: [{ id: "eeee5555-5555-4555-8555-555555555555", referralCode: "ROHANE26", maxDailyFloatInr: 10000, commissionRatePercent: 8 }] };
      }
      if (q.includes("INSERT INTO public.event_team_invites") && q.includes("'promoter'")) {
        insertedPromoterEmailInvite = true;
        return { rows: [{ id: "ffff6666-6666-4666-8666-666666666666" }] };
      }
      return { rows: [] };
    },
  };

  try {
    const app = await buildServer({ db, redis: { eval: async () => 0 } });

    // 1. Unverified email rejected on resolve-portal
    const unverifiedToken = await issueToken("sub_unverified", "fake@gmail.com", false);
    const unverifiedRes = await app.inject({
      method: "GET",
      url: "/api/v1/auth/resolve-portal",
      headers: { authorization: `Bearer ${unverifiedToken}` },
    });
    assert.equal(unverifiedRes.statusCode, 403);

    // 2. Uninvited Google user gets 403 on my-work
    const strangerToken = await issueToken("sub_stranger", "stranger@tick8s.in");
    const myWorkDenied = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/my-work",
      headers: { authorization: `Bearer ${strangerToken}` },
    });
    assert.equal(myWorkDenied.statusCode, 403);

    // 3. Gate-scanner invite (workstreamId: null) routes to /:slug/gate-scanners, accesses gate-scanners, blocked on medical
    const scannerToken = await issueToken("sub_scanner", "gate@tick8s.in");
    const resolveScanner = await app.inject({
      method: "GET",
      url: "/api/v1/auth/resolve-portal",
      headers: { authorization: `Bearer ${scannerToken}` },
    });
    assert.equal(resolveScanner.statusCode, 200);
    assert.equal(resolveScanner.json().data.redirectTarget, "/sasaram-utsav-2026/gate-scanners");

    const gateWs = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/departments/gate-scanners/workspace",
      headers: { authorization: `Bearer ${scannerToken}` },
    });
    assert.equal(gateWs.statusCode, 200);

    const medDenied = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/departments/medical/workspace",
      headers: { authorization: `Bearer ${scannerToken}` },
    });
    assert.equal(medDenied.statusCode, 403);

    // 4. Organizer can onboard a promoter by Google email alone and sync event_team_invites
    const adminToken = await issueToken("sub_admin", "host@tick8s.in");
    const promoRes = await app.inject({
      method: "POST",
      url: `/api/v1/organizer/events/${eventId}/promoters`,
      headers: { authorization: `Bearer ${adminToken}` },
      payload: {
        name: "Rohan Email",
        email: "rohan.promoter@gmail.com",
        maxDailyFloatInr: 10000,
        commissionRatePercent: 8,
      },
    });
    assert.equal(promoRes.statusCode, 201);
    assert.equal(promoRes.json().data.email, "rohan.promoter@gmail.com");
    assert.equal(insertedPromoterEmailInvite, true);
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});
