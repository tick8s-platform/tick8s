import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

export interface EncryptedManifest {
  iv: Uint8Array;
  authTag: Uint8Array;
  ciphertext: Uint8Array;
}
const AAD = Buffer.from("tick8s:sqlite-manifest:v1");
const MAX_BYTES = 16 * 1024 * 1024;
function validateKey(key: Uint8Array): void {
  if (key.byteLength !== 32) throw new Error("Manifest key must be 32 bytes");
}
export function encryptManifest(
  data: Uint8Array,
  key: Uint8Array,
): EncryptedManifest {
  validateKey(key);
  if (data.byteLength > MAX_BYTES) throw new Error("Manifest exceeds 16 MiB");
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key, iv, { authTagLength: 16 });
  cipher.setAAD(AAD);
  const ciphertext = Buffer.concat([cipher.update(data), cipher.final()]);
  return {
    iv: new Uint8Array(iv),
    ciphertext: new Uint8Array(ciphertext),
    authTag: new Uint8Array(cipher.getAuthTag()),
  };
}
export function decryptManifest(
  manifest: EncryptedManifest,
  key: Uint8Array,
): Uint8Array {
  validateKey(key);
  if (
    manifest.iv.byteLength !== 12 ||
    manifest.authTag.byteLength !== 16 ||
    manifest.ciphertext.byteLength > MAX_BYTES
  )
    throw new Error("Invalid manifest envelope");
  const decipher = createDecipheriv("aes-256-gcm", key, manifest.iv, {
    authTagLength: 16,
  });
  decipher.setAAD(AAD);
  decipher.setAuthTag(manifest.authTag);
  return new Uint8Array(
    Buffer.concat([decipher.update(manifest.ciphertext), decipher.final()]),
  );
}
