import { createHmac, timingSafeEqual } from 'node:crypto';

export function createHmacSignature(payload: string | Uint8Array, secret: string): string {
  if (!secret) throw new Error('Webhook secret is required');
  return createHmac('sha256', secret).update(payload).digest('hex');
}
export function verifyHmacSignature(payload: string | Uint8Array, signature: string, secret: string): boolean {
  if (!signature || !secret || !/^[a-f0-9]{64}$/i.test(signature)) return false;
  const expected = Buffer.from(createHmacSignature(payload, secret), 'hex');
  const actual = Buffer.from(signature, 'hex');
  return expected.byteLength === actual.byteLength && timingSafeEqual(expected, actual);
}
