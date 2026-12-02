"use client";

import * as OTPAuth from "otpauth";
import QRCode from "qrcode";

export async function generateQrDataUrl(payload: string): Promise<string> {
  return QRCode.toDataURL(payload, {
    width: 240,
    margin: 2,
    errorCorrectionLevel: "M",
    color: {
      dark: "#131a15",
      light: "#fdfdfc",
    },
  });
}

export function buildUpiUri(params: {
  pa: string;
  pn: string;
  am: number;
  tn: string;
  tr: string;
}): string {
  const qs = new URLSearchParams({
    pa: params.pa,
    pn: params.pn,
    am: params.am.toFixed(2),
    cu: "INR",
    tn: params.tn,
    tr: params.tr,
  });
  return `upi://pay?${qs.toString()}`;
}

export function generateRotatingTotp(
  label: string,
  base32Secret: string,
  period = 15,
): { code: string; remainingSec: number; uri: string } {
  const totp = new OTPAuth.TOTP({
    issuer: "Tick8s EMOS",
    label,
    algorithm: "SHA1",
    digits: 6,
    period,
    secret: OTPAuth.Secret.fromBase32(base32Secret),
  });
  const nowSec = Math.floor(Date.now() / 1000);
  const remainingSec = period - (nowSec % period);
  return {
    code: totp.generate(),
    remainingSec,
    uri: totp.toString(),
  };
}

export function verifyRotatingTotp(
  token: string,
  base32Secret: string,
  period = 15,
): boolean {
  const clean = token.replace(/\s+/g, "").trim();
  if (!/^\d{6}$/.test(clean)) return false;
  const totp = new OTPAuth.TOTP({
    issuer: "Tick8s EMOS",
    label: "Pass",
    algorithm: "SHA1",
    digits: 6,
    period,
    secret: OTPAuth.Secret.fromBase32(base32Secret),
  });
  const delta = totp.validate({ token: clean, window: 1 });
  return delta !== null;
}
