import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import test from "node:test";
import { createHmacSignature } from "@tick8s/crypto";
import { buildServer } from "../dist/server.js";
import { computeOrderBreakdown } from "../dist/services/pricing.js";
import {
  packEncryptedSeed,
  resolveManifestKey,
  unpackEncryptedSeed,
} from "../dist/services/ticket-minting.js";

test("computeOrderBreakdown applies 2.5% fee, 18% GST on fee, and squad discount at 4+", () => {
  const single = computeOrderBreakdown({
    unitPriceInr: 499,
    quantity: 1,
    squadMinQty: 4,
    squadDiscountPct: 15,
  });
  assert.equal(single.grossPaise, 49900);
  assert.equal(single.discountPaise, 0);
  assert.equal(single.platformFeePaise, 1248);
  assert.equal(single.gstPaise, 225);
  assert.equal(single.totalPaise, 49900 + 1248 + 225);

  const squad = computeOrderBreakdown({
    unitPriceInr: 499,
    quantity: 4,
    squadMinQty: 4,
    squadDiscountPct: 15,
  });
  assert.equal(squad.grossPaise, 199600);
  assert.equal(squad.discountPaise, 29940);
  assert.equal(
    squad.totalPaise,
    squad.grossPaise - squad.discountPaise + squad.platformFeePaise + squad.gstPaise,
  );

  const campusPromo = computeOrderBreakdown({
    unitPriceInr: 499,
    quantity: 4,
    squadMinQty: 4,
    squadDiscountPct: 15,
    promoCode: "CAMPUS20",
  });
  assert.equal(campusPromo.discountPaise, 39920);

  const upiBelowMin = computeOrderBreakdown({
    unitPriceInr: 299,
    quantity: 1,
    squadMinQty: 4,
    squadDiscountPct: 15,
    promoCode: "UPI50",
  });
  assert.equal(upiBelowMin.discountPaise, 0);

  const upiApplied = computeOrderBreakdown({
    unitPriceInr: 499,
    quantity: 1,
    squadMinQty: 4,
    squadDiscountPct: 15,
    promoCode: "UPI50",
  });
  assert.equal(upiApplied.discountPaise, 5000);
});

test("encrypted TOTP seed envelope roundtrips cleanly", () => {
  const key = resolveManifestKey();
  const seed = randomBytes(32);
  const envelope = packEncryptedSeed(seed, key);
  const unpackedHex = unpackEncryptedSeed(envelope, key);
  assert.equal(unpackedHex, seed.toString("hex"));
});

test("consumer protected routes require authentication", async () => {
  const db = { query: async () => ({ rows: [], rowCount: 0 }) };
  const redis = { eval: async () => 0, set: async () => "OK" };
  const app = await buildServer({ db, redis });

  const orderRes = await app.inject({
    method: "POST",
    url: "/api/v1/orders/initiate",
    payload: {
      eventId: "11111111-1111-4111-8111-111111111111",
      tierId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
      quantity: 2,
      attendeeName: "Rahul Kumar",
      attendeePhone: "+919876543210",
    },
  });
  assert.equal(orderRes.statusCode, 401);

  const passRes = await app.inject({
    method: "GET",
    url: "/api/v1/tickets/11111111-1111-4111-8111-111111111111/pass",
  });
  assert.equal(passRes.statusCode, 401);

  await app.close();
});

test("events route returns unified DTO with nested tiers and nocVerified", async () => {
  const now = new Date("2026-12-16T18:30:00+05:30").toISOString();
  const db = {
    async query(sql) {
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
  const redis = { eval: async () => 0 };
  const app = await buildServer({ db, redis });

  const res = await app.inject({ method: "GET", url: "/api/v1/events" });
  assert.equal(res.statusCode, 200);
  const body = res.json();
  assert.equal(body.status, "SUCCESS");
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].minPriceInr, 499);
  assert.equal(body.data[0].nocVerified, true);
  assert.equal(body.data[0].tiers[0].remaining, 400);

  await app.close();
});

test("Razorpay webhook mints tickets and encrypts secrets on payment.captured", async () => {
  const secret = "webhook-test-secret";
  process.env.RAZORPAY_WEBHOOK_SECRET = secret;
  const queries = [];
  const db = {
    async query(sql, values) {
      queries.push({ sql, values });
      if (sql.includes("UPDATE public.orders")) {
        return {
          rows: [
            {
              id: "99999999-9999-4999-8999-999999999999",
              event_id: "11111111-1111-4111-8111-111111111111",
              status: "paid",
              attendee_name: "Rahul",
              attendee_phone: "+919876543210",
            },
          ],
          rowCount: 1,
        };
      }
      if (sql.includes("UPDATE public.ticket_tiers")) {
        return {
          rows: [{ id: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa" }],
          rowCount: 1,
        };
      }
      if (sql.includes("INSERT INTO public.tickets")) {
        return {
          rows: [{ id: "77777777-7777-4777-8777-777777777777" }],
          rowCount: 1,
        };
      }
      return { rows: [], rowCount: 0 };
    },
  };
  const redis = { eval: async () => 0 };
  const app = await buildServer({ db, redis });

  const payload = JSON.stringify({
    event: "payment.captured",
    payload: {
      payment: {
        entity: {
          id: "pay_live_123",
          order_id: "order_rzp_123",
          notes: {
            orderId: "99999999-9999-4999-8999-999999999999",
            tierId: "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
            quantity: "2",
          },
        },
      },
    },
  });

  const res = await app.inject({
    method: "POST",
    url: "/api/v1/webhooks/razorpay",
    headers: {
      "x-razorpay-signature": createHmacSignature(payload, secret),
      "content-type": "application/json",
    },
    payload,
  });

  assert.equal(res.statusCode, 200);
  const ticketInserts = queries.filter((q) =>
    q.sql.includes("INSERT INTO public.tickets"),
  );
  const secretInserts = queries.filter((q) =>
    q.sql.includes("INSERT INTO private.ticket_secrets"),
  );
  assert.equal(ticketInserts.length, 2);
  assert.equal(secretInserts.length, 2);
  await app.close();
});
