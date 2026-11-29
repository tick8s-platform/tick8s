import type { Redis } from "@upstash/redis";
import type { HoldResult } from "../context.js";

const HOLD_SECONDS = 15 * 60;
const HOLD_SCRIPT = `local available = tonumber(redis.call('GET', KEYS[2]) or '0')
if available < tonumber(ARGV[2]) then return 0 end
if redis.call('EXISTS', KEYS[1]) == 1 then return 0 end
redis.call('SET', KEYS[1], ARGV[1], 'EX', ARGV[3], 'NX')
redis.call('DECRBY', KEYS[2], ARGV[2])
return 1`;
const RELEASE_SCRIPT = `if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('DEL', KEYS[1])
redis.call('INCRBY', KEYS[2], ARGV[2])
return 1`;
const CONSUME_SCRIPT = `if redis.call('GET', KEYS[1]) ~= ARGV[1] then return 0 end
redis.call('DEL', KEYS[1])
return 1`;
export interface InventoryLock {
  hold(
    eventId: string,
    tierId: string,
    userId: string,
    quantity: number,
    owner: string,
  ): Promise<HoldResult>;
  release(
    eventId: string,
    tierId: string,
    userId: string,
    quantity: number,
    owner: string,
  ): Promise<boolean>;
}
export class RedisInventoryLock implements InventoryLock {
  constructor(private readonly redis: Redis) {}
  private keys(
    eventId: string,
    tierId: string,
    userId: string,
  ): [string, string] {
    return [
      `ticket:hold:${eventId}:${tierId}:${userId}`,
      `ticket:capacity:${eventId}:${tierId}`,
    ];
  }
  async hold(
    eventId: string,
    tierId: string,
    userId: string,
    quantity: number,
    owner: string,
  ): Promise<HoldResult> {
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10)
      throw new Error("Invalid hold quantity");
    const [holdKey, capacityKey] = this.keys(eventId, tierId, userId);
    const result = await this.redis.eval(
      HOLD_SCRIPT,
      [holdKey, capacityKey],
      [owner, String(quantity), String(HOLD_SECONDS)],
    );
    return { held: result === 1, holdKey, expiresInSeconds: HOLD_SECONDS };
  }
  async release(
    eventId: string,
    tierId: string,
    userId: string,
    quantity: number,
    owner: string,
  ): Promise<boolean> {
    const [holdKey, capacityKey] = this.keys(eventId, tierId, userId);
    return (
      (await this.redis.eval(
        RELEASE_SCRIPT,
        [holdKey, capacityKey],
        [owner, String(quantity)],
      )) === 1
    );
  }
  async consume(
    eventId: string,
    tierId: string,
    userId: string,
    owner: string,
  ): Promise<boolean> {
    const [holdKey] = this.keys(eventId, tierId, userId);
    return (
      (await this.redis.eval(CONSUME_SCRIPT, [holdKey], [owner])) === 1
    );
  }
}
