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
  jwk.kid = "test-dept-key-1";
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

  async function issueToken(sub, email) {
    return new SignJWT({
      email,
      email_verified: true,
      metadata: { role: "customer" },
    })
      .setProtectedHeader({ alg: "RS256", kid: "test-dept-key-1" })
      .setSubject(sub)
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);
  }

  return { server, jwksUrl, issueToken };
}

test("Google email auto-routing resolves single assignment and rejects uninvited emails", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const eventId = "11111111-1111-4111-8111-111111111111";
  const wsSecurityId = "22222222-2222-4222-8222-222222222222";

  const db = {
    query: async (sql, params) => {
      if (sql.includes("FROM public.users WHERE clerk_user_id")) {
        return { rows: [{ id: "33333333-3333-4333-8333-333333333333", email: params[0] === "sub_invited" ? "sec@tick8s.in" : "stranger@tick8s.in" }], rowCount: 1 };
      }
      if (sql.includes("FROM public.event_team_invites eti")) {
        if (params[0] === "stranger@tick8s.in") return { rows: [], rowCount: 0 };
        return {
          rows: [
            {
              eventId,
              eventSlug: "genesis-fest",
              eventTitle: "Genesis Fest",
              portalType: "department",
              workstreamId: wsSecurityId,
              deptSlug: "security",
              deptName: "Security",
              role: "leader",
              enabledModules: { chat: true, tasks: true, sos_security_ban: true },
              shiftLabel: "16:00-23:00",
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };

  try {
    const app = await buildServer({ db, redis: { eval: async () => 0 } });

    const strangerToken = await issueToken("sub_stranger", "stranger@tick8s.in");
    const deniedRes = await app.inject({
      method: "GET",
      url: "/api/v1/auth/resolve-portal",
      headers: { authorization: `Bearer ${strangerToken}` },
    });
    assert.equal(deniedRes.statusCode, 403);
    assert.equal(deniedRes.json().error.code, "NOT_INVITED");

    const invitedToken = await issueToken("sub_invited", "sec@tick8s.in");
    const okRes = await app.inject({
      method: "GET",
      url: "/api/v1/auth/resolve-portal",
      headers: { authorization: `Bearer ${invitedToken}` },
    });
    assert.equal(okRes.statusCode, 200);
    assert.equal(okRes.json().data.redirectTarget, "/genesis-fest/security");
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});

test("enforces strict department isolation and Leader vs Co-Leader vs Crew privileges", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const eventId = "11111111-1111-4111-8111-111111111111";
  const wsSecurityId = "22222222-2222-4222-8222-222222222222";
  const wsLogisticsId = "44444444-4444-4444-8444-444444444444";
  const taskId = "55555555-5555-4555-8555-555555555555";
  const ticketId = "66666666-6666-4666-8666-666666666666";

  const roleBySub = {
    sub_leader: { id: "u-1", email: "lead@tick8s.in", ws: wsSecurityId, role: "leader" },
    sub_colead: { id: "u-2", email: "colead@tick8s.in", ws: wsSecurityId, role: "co_leader" },
    sub_crew: { id: "u-3", email: "crew@tick8s.in", ws: wsSecurityId, role: "crew" },
    sub_logistics: { id: "u-4", email: "log@tick8s.in", ws: wsLogisticsId, role: "leader" },
  };

  let ticketRevoked = false;

  const queryHandler = async (sql, params) => {
    if (sql.includes("FROM public.users WHERE clerk_user_id")) {
      const entry = roleBySub[params[0]];
      return { rows: entry ? [{ id: entry.id, email: entry.email }] : [], rowCount: entry ? 1 : 0 };
    }
    if (sql.includes("FROM public.event_team_invites eti") && sql.includes("eti.workstream_id = $1")) {
      const targetWs = params[0];
      const userId = params[1];
      const match = Object.values(roleBySub).find((u) => u.id === userId && u.ws === targetWs);
      return {
        rows: match ? [{ eventId, role: match.role }] : [],
        rowCount: match ? 1 : 0,
      };
    }
    if (sql.includes("UPDATE public.project_workstreams SET enabled_modules")) {
      return { rows: [{ id: params[1], enabledModules: JSON.parse(params[0]) }], rowCount: 1 };
    }
    if (sql.includes("INSERT INTO public.event_team_invites")) {
      return { rows: [{ id: "inv-1", email: params[2], role: params[3], shiftLabel: params[4] }], rowCount: 1 };
    }
    if (sql.includes("INSERT INTO public.project_tasks")) {
      return { rows: [{ id: taskId, title: params[2], status: "pending", severity: params[3], assigneeId: params[4] }], rowCount: 1 };
    }
    if (sql.includes("INSERT INTO public.attendee_bans")) {
      return { rows: [{ id: "ban-1", ticketId: params[1], reason: params[3], isActive: true, createdAt: new Date().toISOString() }], rowCount: 1 };
    }
    if (sql.includes("UPDATE public.tickets SET scan_status = 'revoked'")) {
      ticketRevoked = true;
      return { rows: [], rowCount: 1 };
    }
    return { rows: [], rowCount: 0 };
  };

  const db = {
    query: queryHandler,
    connect: async () => ({
      query: queryHandler,
      release: () => {},
    }),
  };

  try {
    const app = await buildServer({ db, redis: { eval: async () => 0 } });
    const leaderToken = await issueToken("sub_leader", "lead@tick8s.in");
    const coLeadToken = await issueToken("sub_colead", "colead@tick8s.in");
    const crewToken = await issueToken("sub_crew", "crew@tick8s.in");
    const logToken = await issueToken("sub_logistics", "log@tick8s.in");

    // 1. Cross-department isolation: Logistics leader cannot access Security portal
    const crossDeptRes = await app.inject({
      method: "GET",
      url: `/api/v1/dept/${wsSecurityId}/bootstrap`,
      headers: { authorization: `Bearer ${logToken}` },
    });
    assert.equal(crossDeptRes.statusCode, 403);

    // 2. Feature toggles: Co-Leader blocked (403), Leader allowed (200)
    const coLeadToggle = await app.inject({
      method: "PATCH",
      url: `/api/v1/dept/${wsSecurityId}/toggles`,
      headers: { authorization: `Bearer ${coLeadToken}` },
      payload: { enabledModules: { chat: true, tasks: true, sos_security_ban: true } },
    });
    assert.equal(coLeadToggle.statusCode, 403);

    const leaderToggle = await app.inject({
      method: "PATCH",
      url: `/api/v1/dept/${wsSecurityId}/toggles`,
      headers: { authorization: `Bearer ${leaderToken}` },
      payload: { enabledModules: { chat: true, tasks: true, sos_security_ban: true } },
    });
    assert.equal(leaderToggle.statusCode, 200);

    // 3. Invite Co-Leader: Co-Leader blocked (403), Leader allowed (201)
    const coLeadInviteCo = await app.inject({
      method: "POST",
      url: `/api/v1/dept/${wsSecurityId}/invites`,
      headers: { authorization: `Bearer ${coLeadToken}` },
      payload: { email: "newcolead@tick8s.in", role: "co_leader" },
    });
    assert.equal(coLeadInviteCo.statusCode, 403);

    const leaderInviteCo = await app.inject({
      method: "POST",
      url: `/api/v1/dept/${wsSecurityId}/invites`,
      headers: { authorization: `Bearer ${leaderToken}` },
      payload: { email: "newcolead@tick8s.in", role: "co_leader" },
    });
    assert.equal(leaderInviteCo.statusCode, 201);

    // 4. Task creation: Crew blocked (403), Co-Leader allowed (201)
    const crewTask = await app.inject({
      method: "POST",
      url: `/api/v1/dept/${wsSecurityId}/tasks`,
      headers: { authorization: `Bearer ${crewToken}` },
      payload: { title: "Check Gate 1" },
    });
    assert.equal(crewTask.statusCode, 403);

    const coLeadTask = await app.inject({
      method: "POST",
      url: `/api/v1/dept/${wsSecurityId}/tasks`,
      headers: { authorization: `Bearer ${coLeadToken}` },
      payload: { title: "Check Gate 1" },
    });
    assert.equal(coLeadTask.statusCode, 201);

    // 5. Task deletion: Co-Leader blocked (403), Leader allowed (200)
    const coLeadDelete = await app.inject({
      method: "DELETE",
      url: `/api/v1/dept/${wsSecurityId}/tasks/${taskId}`,
      headers: { authorization: `Bearer ${coLeadToken}` },
    });
    assert.equal(coLeadDelete.statusCode, 403);

    const leaderDelete = await app.inject({
      method: "DELETE",
      url: `/api/v1/dept/${wsSecurityId}/tasks/${taskId}`,
      headers: { authorization: `Bearer ${leaderToken}` },
    });
    assert.equal(leaderDelete.statusCode, 200);

    // 6. Security instant attendee ban revokes ticket scan_status
    const banRes = await app.inject({
      method: "POST",
      url: `/api/v1/dept/${wsSecurityId}/security/ban-ticket`,
      headers: { authorization: `Bearer ${coLeadToken}` },
      payload: { ticketId, reason: "Misbehavior at Main Stage" },
    });
    assert.equal(banRes.statusCode, 201);
    assert.equal(ticketRevoked, true);
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});

test("my-work returns camelCase MyWorkSummary and attendance check-in/out roundtrips", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  process.env.CLERK_JWKS_URL = jwksUrl;

  const eventId = "22222222-2222-4222-8222-222222222222";
  const userId = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
  const shiftId = "77777777-7777-4777-8777-777777777777";
  let checkedInAt = null;
  let checkedOutAt = null;

  const db = {
    async query(sql, params = []) {
      const q = String(sql).replace(/\s+/g, " ").trim();
      if (q.includes("FROM public.users WHERE clerk_user_id")) {
        return { rows: [{ id: userId, email: "colead@tick8s.in" }] };
      }
      if (q.startsWith("SELECT id, slug, title FROM public.events WHERE slug")) {
        return { rows: [{ id: eventId, slug: "sasaram-utsav-2026", title: "Sasaram Utsav 2026" }] };
      }
      if (q.includes("FROM public.events e JOIN public.organizations")) {
        return { rows: [] };
      }
      if (q.includes("FROM public.department_memberships")) {
        return { rows: [{ dept_slug: "medical", role: "co_leader", workstream_id: "33333333-3333-4333-8333-333333333333" }] };
      }
      if (q.includes("FROM public.event_team_invites eti")) {
        return { rows: [] };
      }
      if (q.includes("FROM public.department_tasks")) {
        return {
          rows: [
            {
              id: "66666666-6666-4666-8666-666666666666",
              dept_slug: "medical",
              title: "Restock ORS Satchets",
              priority: "high",
              status: "in_progress",
              zone_label: "Medical Bay 1",
              due_at: "2026-12-02T14:00:00Z",
            },
          ],
        };
      }
      if (q.includes("FROM public.department_announcements")) {
        return {
          rows: [
            {
              id: "88888888-8888-4888-8888-888888888888",
              dept_slug: "medical",
              title: "Gate 1 Surge Advisory",
              body: "Keep stretchers ready near Gate 1.",
              severity: "urgent",
              created_at: "2026-12-02T10:00:00Z",
            },
          ],
        };
      }
      if (q.includes("FROM public.department_shifts s") && q.includes("LIMIT 1")) {
        return {
          rows: [
            {
              id: shiftId,
              dept_slug: "medical",
              zone_label: "Main Medical Tent",
              starts_at: "2026-12-02T12:00:00Z",
              ends_at: "2026-12-02T22:00:00Z",
              supervisor_name: "Dr. Ananya Tiwari",
              supervisor_phone: "+919800112233",
              checked_in_at: checkedInAt,
            },
          ],
        };
      }
      if (q.startsWith("SELECT id, user_id FROM public.department_shifts")) {
        return { rows: params[0] === shiftId ? [{ id: shiftId, user_id: userId }] : [] };
      }
      if (q === "BEGIN" || q === "COMMIT" || q === "ROLLBACK") {
        return { rows: [] };
      }
      if (q.startsWith("SELECT id FROM public.attendance_records")) {
        return { rows: [] };
      }
      if (q.startsWith("INSERT INTO public.attendance_records")) {
        checkedInAt = "2026-12-02T12:05:00Z";
        return {
          rows: [
            {
              id: "99999999-9999-4999-8999-999999999999",
              shiftId,
              userId,
              checkInMethod: params[2],
              checkedInAt,
              checkedOutAt: null,
            },
          ],
        };
      }
      if (q.startsWith("UPDATE public.attendance_records SET checked_out_at")) {
        checkedOutAt = "2026-12-02T22:02:00Z";
        return {
          rows: [
            {
              id: "99999999-9999-4999-8999-999999999999",
              shiftId,
              userId,
              checkInMethod: "manual",
              checkedInAt,
              checkedOutAt,
            },
          ],
        };
      }
      return { rows: [] };
    },
    async connect() {
      return { query: this.query.bind(this), release() {} };
    },
  };

  try {
    const app = await buildServer({ db });
    const token = await issueToken("sub_med_co", "colead@tick8s.in");

    const myWorkRes = await app.inject({
      method: "GET",
      url: "/api/v1/events/sasaram-utsav-2026/my-work",
      headers: { authorization: `Bearer ${token}` },
    });
    assert.equal(myWorkRes.statusCode, 200);
    const body = myWorkRes.json();
    assert.equal(body.data.activeShift.shiftId, shiftId);
    assert.equal(body.data.activeShift.deptSlug, "medical");
    assert.equal(body.data.activeShift.deptName, "Medical");
    assert.equal(body.data.activeShift.zoneLabel, "Main Medical Tent");
    assert.equal(body.data.activeTasks[0].deptSlug, "medical");
    assert.equal(body.data.activeTasks[0].zoneLabel, "Medical Bay 1");
    assert.equal(body.data.unacknowledgedAnnouncements[0].deptSlug, "medical");

    const checkInRes = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/medical/shifts/${shiftId}/attendance`,
      headers: { authorization: `Bearer ${token}` },
      payload: { action: "check_in", method: "manual" },
    });
    assert.equal(checkInRes.statusCode, 200);
    assert.equal(checkInRes.json().data.shiftId, shiftId);

    const checkOutRes = await app.inject({
      method: "POST",
      url: `/api/v1/events/${eventId}/departments/medical/shifts/${shiftId}/attendance`,
      headers: { authorization: `Bearer ${token}` },
      payload: { action: "check_out" },
    });
    assert.equal(checkOutRes.statusCode, 200);
    assert.ok(checkOutRes.json().data.checkedOutAt);
  } finally {
    process.env.CLERK_JWKS_URL = prevJwks;
    server.close();
  }
});
