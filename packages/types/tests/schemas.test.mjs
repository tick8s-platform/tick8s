import assert from "node:assert/strict";
import test from "node:test";
import { DynamicPassPayload, SeatHoldRequest } from "../dist/index.js";

test("shared contracts reject invalid pass and hold payloads", () => {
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
});
