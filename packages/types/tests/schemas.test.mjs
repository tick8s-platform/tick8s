import assert from "node:assert/strict";
import test from "node:test";
import {
  DynamicPassPayload,
  SeatHoldRequest,
  followArtistSchema,
  rateArtistSchema,
} from "../dist/index.js";

test("shared contracts reject invalid pass, hold, and artist payloads", () => {
  assert.equal(
    DynamicPassPayload.safeParse({ ticketId: "bad", step: 1, token: "123456" })
      .success,
    false,
  );
  assert.equal(
    SeatHoldRequest.safeParse({
      eventId: "00000000-0000-0000-0000-000000000000",
      tierId: "00000000-0000-0000-0000-000000000001",
      userId: "00000000-0000-0000-0000-000000000002",
      quantity: 11,
    }).success,
    false,
  );
  assert.equal(
    rateArtistSchema.safeParse({ stars: 6, clientKey: "device_12345678" }).success,
    false,
  );
  assert.equal(
    rateArtistSchema.safeParse({ stars: 5, clientKey: "device_12345678" }).success,
    true,
  );
  assert.equal(
    followArtistSchema.safeParse({ following: true, clientKey: "device_12345678" }).success,
    true,
  );
});
