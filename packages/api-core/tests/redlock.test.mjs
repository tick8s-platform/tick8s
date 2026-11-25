import assert from "node:assert/strict";
import test from "node:test";
import { RedisInventoryLock } from "../dist/services/redlock.js";

class FakeRedis {
  holds = new Map();
  capacity = new Map([["ticket:capacity:event:tier", 2]]);
  async eval(script, keys, args) {
    const [holdKey, capacityKey] = keys;
    if (script.includes("available")) {
      if (
        (this.capacity.get(capacityKey) ?? 0) < Number(args[1]) ||
        this.holds.has(holdKey)
      )
        return 0;
      this.holds.set(holdKey, args[0]);
      this.capacity.set(
        capacityKey,
        (this.capacity.get(capacityKey) ?? 0) - Number(args[1]),
      );
      return 1;
    }
    if (this.holds.get(holdKey) !== args[0]) return 0;
    this.holds.delete(holdKey);
    this.capacity.set(
      capacityKey,
      (this.capacity.get(capacityKey) ?? 0) + Number(args[1]),
    );
    return 1;
  }
}

test("holds atomically reject exhausted inventory and duplicate ownership", async () => {
  const service = new RedisInventoryLock(new FakeRedis());
  const first = await service.hold("event", "tier", "user-a", 2, "order-a");
  const exhausted = await service.hold("event", "tier", "user-b", 1, "order-b");
  assert.equal(first.held, true);
  assert.equal(exhausted.held, false);
  assert.equal(
    await service.release("event", "tier", "user-a", 2, "wrong-owner"),
    false,
  );
  assert.equal(
    await service.release("event", "tier", "user-a", 2, "order-a"),
    true,
  );
  assert.equal(
    (await service.hold("event", "tier", "user-b", 1, "order-b")).held,
    true,
  );
});
