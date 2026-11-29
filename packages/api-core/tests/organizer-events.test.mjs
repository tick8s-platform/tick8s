import assert from "node:assert/strict";
import { createHash, generateKeyPairSync } from "node:crypto";
import { createServer } from "node:http";
import test from "node:test";
import { SignJWT, exportJWK } from "jose";
import { buildServer } from "../dist/server.js";

async function startTestJwksServer() {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
  });
  const jwk = await exportJWK(publicKey);
  jwk.kid = "test-key-1";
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

  async function issueToken(sub = "user_test_host_1") {
    return new SignJWT({ metadata: { role: "customer" } })
      .setProtectedHeader({ alg: "RS256", kid: "test-key-1" })
      .setSubject(sub)
      .setIssuedAt()
      .setExpirationTime("5m")
      .sign(privateKey);
  }

  return { server, jwksUrl, issueToken };
}

test("organizer upload signature and quick-create event routes require auth", async () => {
  const db = { query: async () => ({ rows: [], rowCount: 0 }) };
  const app = await buildServer({ db, redis: { eval: async () => 0 } });

  const sigRes = await app.inject({
    method: "POST",
    url: "/api/v1/organizer/uploads/cloudinary-signature",
    payload: { folder: "events" },
  });
  assert.equal(sigRes.statusCode, 401);

  const createRes = await app.inject({
    method: "POST",
    url: "/api/v1/organizer/events",
    payload: {
      title: "Rohtas Indie Night",
      category: "Music & Concerts",
      district: "Sasaram",
      venueName: "Town Hall",
      startsAt: "2026-12-20T18:00:00+05:30",
      endsAt: "2026-12-20T21:00:00+05:30",
      ticketPriceInr: 499,
      ticketCapacity: 150,
    },
  });
  assert.equal(createRes.statusCode, 401);

  await app.close();
});

test("Cloudinary signature and quick-create event auto-provision workspace cleanly", async () => {
  const { server, jwksUrl, issueToken } = await startTestJwksServer();
  const prevJwks = process.env.CLERK_JWKS_URL;
  const prevCloud = process.env.CLOUDINARY_CLOUD_NAME;
  const prevKey = process.env.CLOUDINARY_API_KEY;
  const prevSecret = process.env.CLOUDINARY_API_SECRET;

  process.env.CLERK_JWKS_URL = jwksUrl;
  delete process.env.CLOUDINARY_CLOUD_NAME;
  delete process.env.CLOUDINARY_API_KEY;
  delete process.env.CLOUDINARY_API_SECRET;

  const queries = [];
  const db = {
    async query(sql, values) {
      queries.push({ sql, values });
      if (sql.includes("FROM public.users") && sql.includes("WHERE clerk_user_id")) {
        return {
          rows: [
            {
              id: "10000000-0000-4000-8000-000000000099",
              clerk_user_id: values[0],
              phone_number: null,
              full_name: "Aarav Host",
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
      if (sql.includes("FROM public.organizations o")) {
        return { rows: [], rowCount: 0 };
      }
      if (sql.includes("INSERT INTO public.organizations")) {
        return {
          rows: [{ id: "20000000-0000-4000-8000-000000000099" }],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM public.events WHERE slug")) {
        return { rows: [{ id: "existing-event" }], rowCount: 1 };
      }
      if (sql.includes("INSERT INTO public.events")) {
        return {
          rows: [
            {
              id: "30000000-0000-4000-8000-000000000099",
              slug: values[1],
              status: "upcoming",
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("INSERT INTO public.ticket_tiers")) {
        return {
          rows: [{ id: "40000000-0000-4000-8000-000000000099" }],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };

  const app = await buildServer({ db, redis: { eval: async () => 0 } });
  const token = await issueToken();

  try {
    // Missing Cloudinary credentials -> 503
    const unconfiguredSig = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/uploads/cloudinary-signature",
      headers: { authorization: `Bearer ${token}` },
      payload: { folder: "events" },
    });
    assert.equal(unconfiguredSig.statusCode, 503);

    // Configured Cloudinary credentials -> valid SHA-1 signature
    process.env.CLOUDINARY_CLOUD_NAME = "tick8s-demo";
    process.env.CLOUDINARY_API_KEY = "1234567890";
    process.env.CLOUDINARY_API_SECRET = "super_secret_key";

    const sigRes = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/uploads/cloudinary-signature",
      headers: { authorization: `Bearer ${token}` },
      payload: { folder: "events" },
    });
    assert.equal(sigRes.statusCode, 200);
    const sigBody = sigRes.json().data;
    assert.equal(sigBody.cloudName, "tick8s-demo");
    assert.equal(sigBody.folder, "tick8s/events");
    const expectedSig = createHash("sha1")
      .update(
        `allowed_formats=${sigBody.allowedFormats}&folder=${sigBody.folder}&timestamp=${sigBody.timestamp}super_secret_key`,
      )
      .digest("hex");
    assert.equal(sigBody.signature, expectedSig);

    // Invalid poster URL (e.g. javascript:) -> 400
    const badPosterRes = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/events",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Rohtas Indie Night",
        category: "Music & Concerts",
        district: "Sasaram",
        venueName: "Town Hall",
        startsAt: "2026-12-20T18:00:00+05:30",
        endsAt: "2026-12-20T21:00:00+05:30",
        ticketPriceInr: 499,
        ticketCapacity: 150,
        posterUrl: "data:image/webp;base64,abc",
      },
    });
    assert.equal(badPosterRes.statusCode, 400);

    // Valid event with Cloudinary URL -> 201 + auto-provisioned org + collision-safe slug
    const okRes = await app.inject({
      method: "POST",
      url: "/api/v1/organizer/events",
      headers: { authorization: `Bearer ${token}` },
      payload: {
        title: "Rohtas Indie Night",
        description: "Live acoustic showcase in Sasaram.",
        category: "Music & Concerts",
        district: "Sasaram",
        venueName: "Town Hall",
        showFormat: "single",
        startsAt: "2026-12-20T18:00:00+05:30",
        endsAt: "2026-12-20T21:00:00+05:30",
        ticketPriceInr: 499,
        ticketCapacity: 150,
        organizerName: "Rohtas Collective",
        posterUrl: "https://res.cloudinary.com/tick8s-demo/image/upload/v1/tick8s/events/poster.webp",
      },
    });
    assert.equal(okRes.statusCode, 201);
    const created = okRes.json().data;
    assert.equal(created.organizationId, "20000000-0000-4000-8000-000000000099");
    assert.equal(created.tierId, "40000000-0000-4000-8000-000000000099");
    assert.match(created.slug, /^rohtas-indie-night-[a-f0-9]{6}$/);

    const orgInsert = queries.find((q) =>
      q.sql.includes("INSERT INTO public.organizations"),
    );
    assert.ok(orgInsert, "should auto-provision organization");
    const roleUpgrade = queries.find((q) =>
      q.sql.includes("SET role = 'organizer'"),
    );
    assert.ok(roleUpgrade, "should upgrade customer role to organizer in DB");
  } finally {
    await app.close();
    await new Promise((resolve) => server.close(resolve));
    if (prevJwks !== undefined) process.env.CLERK_JWKS_URL = prevJwks;
    else delete process.env.CLERK_JWKS_URL;
    if (prevCloud !== undefined) process.env.CLOUDINARY_CLOUD_NAME = prevCloud;
    else delete process.env.CLOUDINARY_CLOUD_NAME;
    if (prevKey !== undefined) process.env.CLOUDINARY_API_KEY = prevKey;
    else delete process.env.CLOUDINARY_API_KEY;
    if (prevSecret !== undefined) process.env.CLOUDINARY_API_SECRET = prevSecret;
    else delete process.env.CLOUDINARY_API_SECRET;
  }
});
