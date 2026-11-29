import assert from "node:assert/strict";
import test from "node:test";
import { buildServer } from "../dist/server.js";

test("GET /api/v1/artists/district and /api/v1/artists/:slug return artist dossier and events", async () => {
  const now = new Date("2026-12-16T18:30:00+05:30").toISOString();
  const db = {
    async query(sql, values) {
      if (sql.includes("FROM public.artists a") && sql.includes("LOWER(a.slug) = LOWER($1)")) {
        if (values[0] === "missing-artist") {
          return { rows: [], rowCount: 0 };
        }
        return {
          rows: [
            {
              id: "10000000-0000-4000-8000-000000000001",
              slug: "aarav-collective",
              name: "Aarav Collective",
              role_title: "Folk & Fusion Band",
              genre: "Folk & Fusion",
              initials: "AC",
              district: "Sasaram",
              state: "Bihar",
              bio: "Five-piece Sasaram band.",
              expertise: ["Live 5-piece band"],
              languages: ["Hindi", "Bhojpuri"],
              set_duration: "75 min full band set",
              instagram_handle: "@aaravcollective",
              image_url: null,
              tone: "mint",
              featured_carousel: true,
              past_appearances: [],
              star_average: "4.5",
              star_count: 2,
              follower_count: 3,
              user_stars: 5,
              is_following: true,
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM public.artists a")) {
        return {
          rows: [
            {
              id: "10000000-0000-4000-8000-000000000001",
              slug: "aarav-collective",
              name: "Aarav Collective",
              role_title: "Folk & Fusion Band",
              genre: "Folk & Fusion",
              initials: "AC",
              district: "Sasaram",
              state: "Bihar",
              bio: "Five-piece Sasaram band.",
              expertise: ["Live 5-piece band"],
              languages: ["Hindi", "Bhojpuri"],
              set_duration: "75 min full band set",
              instagram_handle: "@aaravcollective",
              image_url: null,
              tone: "mint",
              featured_carousel: true,
              past_appearances: [],
              star_average: "0",
              star_count: 0,
              follower_count: 0,
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("FROM public.events e")) {
        return {
          rows: [
            {
              id: "11111111-1111-4111-8111-111111111111",
              organization_id: "22222222-2222-4222-8222-222222222222",
              slug: "genesis-fest-rohtas-after-dark",
              title: "Genesis Fest: Rohtas After Dark",
              description: "District night",
              district: "Sasaram",
              state: "Bihar",
              venue_name: "Sasaram Sports Stadium",
              venue_address: "GT Road",
              doors_open_at: now,
              starts_at: now,
              ends_at: now,
              status: "upcoming",
              category: "Music",
              poster_url: "/assets/events/genesis.png",
              hero_url: "/assets/hero/genesis.png",
              offer_label: "Early Bird",
              is_featured: true,
              performers: ["Aarav Collective"],
              tags: ["local"],
              noc_verified: true,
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
              event_id: "11111111-1111-4111-8111-111111111111",
              name: "Early Bird",
              description: "First wave",
              price_inr: "499.00",
              total_capacity: 500,
              seats_sold: 100,
              max_per_order: 10,
              squad_min_qty: 4,
              squad_discount_pct: "15.00",
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };

  const app = await buildServer({ db, redis: { eval: async () => 0 } });

  const listRes = await app.inject({
    method: "GET",
    url: "/api/v1/artists/district?district=Sasaram",
  });
  assert.equal(listRes.statusCode, 200);
  assert.equal(listRes.json().data[0].slug, "aarav-collective");

  const detailRes = await app.inject({
    method: "GET",
    url: "/api/v1/artists/aarav-collective?clientKey=device_12345678",
  });
  assert.equal(detailRes.statusCode, 200);
  assert.equal(detailRes.json().data.artist.starAverage, 4.5);
  assert.equal(detailRes.json().data.artist.userStars, 5);
  assert.equal(detailRes.json().data.events.length, 1);

  const notFoundRes = await app.inject({
    method: "GET",
    url: "/api/v1/artists/missing-artist",
  });
  assert.equal(notFoundRes.statusCode, 404);

  await app.close();
});

test("POST /api/v1/artists/:slug/star validates 1-5 stars and persists rating", async () => {
  const queries = [];
  const db = {
    async query(sql, values) {
      queries.push({ sql, values });
      if (sql.includes("SELECT id, slug FROM public.artists")) {
        return {
          rows: [{ id: "10000000-0000-4000-8000-000000000001", slug: "aarav-collective" }],
          rowCount: 1,
        };
      }
      if (sql.includes("AS star_average")) {
        return {
          rows: [
            {
              star_average: "5.00",
              star_count: 1,
              follower_count: 1,
              user_stars: 5,
              is_following: true,
            },
          ],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 1 };
    },
  };

  const app = await buildServer({ db, redis: { eval: async () => 0 } });

  const invalidRes = await app.inject({
    method: "POST",
    url: "/api/v1/artists/aarav-collective/star",
    payload: { stars: 7, clientKey: "device_12345678" },
  });
  assert.equal(invalidRes.statusCode, 400);

  const validRes = await app.inject({
    method: "POST",
    url: "/api/v1/artists/aarav-collective/star",
    payload: { stars: 5, clientKey: "device_12345678" },
  });
  assert.equal(validRes.statusCode, 200);
  assert.equal(validRes.json().data.starAverage, 5);
  assert.equal(validRes.json().data.starCount, 1);
  assert.ok(queries.some((q) => q.sql.includes("INSERT INTO public.artist_stars")));

  const followRes = await app.inject({
    method: "POST",
    url: "/api/v1/artists/aarav-collective/follow",
    payload: { following: true, clientKey: "device_12345678" },
  });
  assert.equal(followRes.statusCode, 200);
  assert.equal(followRes.json().data.isFollowing, true);

  await app.close();
});
