"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import QRCode from "qrcode";

export function AppQrCode({ value = "https://tick8s.in/app" }: { value?: string }) {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      width: 108,
      margin: 1,
      color: {
        dark: "#090D16",
        light: "#F0F4F8",
      },
      errorCorrectionLevel: "M",
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        // Fallback handled by placeholder container
      });
    return () => {
      cancelled = true;
    };
  }, [value]);

  return (
    <div
      style={{
        width: 54,
        height: 54,
        background: "#F0F4F8",
        borderRadius: 6,
        padding: 3,
        display: "grid",
        placeItems: "center",
        flexShrink: 0,
        overflow: "hidden",
      }}
    >
      {dataUrl ? (
        <Image
          src={dataUrl}
          alt="Scan to open tick8's mobile pass app"
          width={48}
          height={48}
          unoptimized
          style={{ width: 48, height: 48, display: "block" }}
        />
      ) : (
        <span
          className="tabular"
          style={{ fontSize: 10, fontWeight: 700, color: "#090D16" }}
        >
          QR
        </span>
      )}
    </div>
  );
}
