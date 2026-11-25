import * as OTPAuth from "otpauth";
import { DynamicPassPayload, TicketId } from "@tick8s/types";

export const TOTP_PERIOD_SECONDS = 15;
function timestamp(nowMs: number): number {
  if (!Number.isSafeInteger(nowMs) || nowMs < 0)
    throw new RangeError("Timestamp must be nonnegative integer milliseconds");
  return nowMs;
}
function totp(secretHex: string): OTPAuth.TOTP {
  if (!/^[a-f\d]{64}$/i.test(secretHex))
    throw new Error("TOTP secret must be 32 bytes encoded as hex");
  return new OTPAuth.TOTP({
    issuer: "Tick8s",
    algorithm: "SHA256",
    digits: 6,
    period: TOTP_PERIOD_SECONDS,
    secret: OTPAuth.Secret.fromHex(secretHex),
  });
}
export function generateTOTP(
  secretHex: string,
  nowMs = Date.now(),
): { code: string; expiresAt: number; remainingSeconds: number } {
  timestamp(nowMs);
  const expiresAt = (Math.floor(nowMs / 15000) + 1) * 15000;
  return {
    code: totp(secretHex).generate({ timestamp: nowMs }),
    expiresAt,
    remainingSeconds: Math.ceil((expiresAt - nowMs) / 1000),
  };
}
export function generatePassToken(
  ticketId: string,
  secretHex: string,
  nowMs = Date.now(),
): string {
  TicketId.parse(ticketId);
  return `${ticketId}:${Math.floor(timestamp(nowMs) / 15000)}:${generateTOTP(secretHex, nowMs).code}`;
}
export function verifyPassToken(
  ticketId: string,
  secretHex: string,
  token: string,
  nowMs = Date.now(),
): boolean {
  timestamp(nowMs);
  const engine = totp(secretHex);
  if (token.length > 80 || !TicketId.safeParse(ticketId).success) return false;
  const parts = token.split(":");
  if (parts.length !== 3 || !/^(0|[1-9]\d*)$/.test(parts[1] ?? ""))
    return false;
  const parsed = DynamicPassPayload.safeParse({
    ticketId: parts[0],
    step: Number(parts[1]),
    token: parts[2],
  });
  if (!parsed.success || parsed.data.ticketId !== ticketId) return false;
  const { step, token: code } = parsed.data;
  // Only current/previous step. Never accept future tokens or a relabelled step.
  const age = Math.floor(nowMs / 15000) - step;
  if (age !== 0 && age !== 1) return false;
  return (
    engine.validate({ token: code, timestamp: step * 15000, window: 0 }) === 0
  );
}
