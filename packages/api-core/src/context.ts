import type { Pool } from "pg";
import type { Redis } from "@upstash/redis";

export interface AuthUser {
  id: string;
  role: "customer" | "promoter" | "organizer" | "bouncer" | "admin";
  orgId?: string;
}
export interface ApiRuntime {
  db: Pool;
  redis: Redis;
}
export interface HoldResult {
  held: boolean;
  holdKey: string;
  expiresInSeconds: number;
}
