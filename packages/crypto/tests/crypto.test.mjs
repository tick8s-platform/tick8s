import assert from "node:assert/strict";
import test from "node:test";
import {
  decryptManifest,
  deserializeGossipPacket,
  encryptManifest,
  generatePassToken,
  serializeGossipPacket,
  verifyGossipPacket,
  verifyPassToken,
} from "../dist/index.js";

test("15-second TOTP accepts current token and rejects unrelated ticket", () => {
  const now = 1_700_000_000_000;
  const secret =
    "00112233445566778899aabbccddeeff00112233445566778899aabbccddeeff";
  const ticket = "00000000-0000-4000-8000-000000000001";
  const token = generatePassToken(ticket, secret, now);
  assert.equal(verifyPassToken(ticket, secret, token, now), true);
  assert.equal(
    verifyPassToken("00000000-0000-4000-8000-000000000002", secret, token, now),
    false,
  );
});
test("AES-256-GCM manifest round trips and rejects tampering", () => {
  const key = new Uint8Array(32).fill(7);
  const input = new TextEncoder().encode("encrypted manifest");
  const encrypted = encryptManifest(input, key);
  assert.deepEqual(decryptManifest(encrypted, key), input);
  encrypted.ciphertext[0] ^= 1;
  assert.throws(() => decryptManifest(encrypted, key));
});
test("16-byte gossip packet round trips and detects corruption", () => {
  const packet = {
    ticketSerial: 123n,
    scannedAtEpoch: 1700000000,
    deviceId: 42,
    gateId: 3,
    packetType: 1,
  };
  const bytes = serializeGossipPacket(packet);
  assert.equal(bytes.byteLength, 16);
  assert.equal(verifyGossipPacket(bytes), true);
  assert.deepEqual(deserializeGossipPacket(bytes, 1), packet);
  bytes[0] ^= 1;
  assert.equal(verifyGossipPacket(bytes), false);
});
