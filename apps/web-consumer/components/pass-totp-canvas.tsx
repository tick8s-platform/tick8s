"use client";

import QRCode from "qrcode";
import { generateTOTP } from "@tick8s/crypto";
import { useEffect, useRef, useState } from "react";

interface PassTotpCanvasProps {
  ticketSerial: string;
  totpSecret: string;
  attendeeName: string;
  attendeePhone: string;
  highContrast?: boolean;
  serverTimeOffsetMs?: number;
}

const TOTP_PERIOD_S = 15;

export function PassTotpCanvas({
  ticketSerial,
  totpSecret,
  attendeeName,
  attendeePhone,
  highContrast = false,
  serverTimeOffsetMs = 0,
}: PassTotpCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [secondsLeft, setSecondsLeft] = useState(15);
  const [code, setCode] = useState("------");

  const hasSecret = Boolean(totpSecret && totpSecret.trim().length >= 8);

  useEffect(() => {
    if (!hasSecret) return;
    let cancelled = false;
    const render = async () => {
      const calibratedNow = Math.max(0, Date.now() + serverTimeOffsetMs);
      const totp = generateTOTP(totpSecret, calibratedNow);
      if (cancelled) return;
      setSecondsLeft(totp.remainingSeconds);
      setCode(totp.code);
      const canvas = canvasRef.current;
      if (!canvas) return;
      const payload = JSON.stringify({
        s: ticketSerial,
        t: totp.code,
        e: totp.expiresAt,
      });

      // 100,000 Lux Mode: Pure #000000 on solid #FFFFFF for extreme noon sunlight readability
      // Normal Concert Mode: #00FFA3 on #090D16 Obsidian Void
      await QRCode.toCanvas(canvas, payload, {
        width: 260,
        margin: 1,
        color: {
          dark: highContrast ? "#000000" : "#00FFA3",
          light: highContrast ? "#FFFFFF" : "#090D16",
        },
      });

      if (cancelled) return;
      const context = canvas.getContext("2d");
      if (!context) return;
      context.save();
      context.globalAlpha = highContrast ? 0.45 : 0.28;
      context.fillStyle = highContrast ? "#000000" : "#F0F4F8";
      context.font = '700 10px "JetBrains Mono", monospace';
      context.translate(20, 235);
      context.rotate(-0.35);
      context.fillText(`${attendeeName} · ${attendeePhone}`, 0, 0);
      context.restore();
    };

    void render();
    const interval = window.setInterval(() => void render(), 1000);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [hasSecret, attendeeName, attendeePhone, ticketSerial, totpSecret, highContrast, serverTimeOffsetMs]);

  // Smooth SVG ring decay: 15s period, stroke shrinks as the token nears refresh.
  const ringPct = Math.max(0, Math.min(1, secondsLeft / TOTP_PERIOD_S));
  const R = 15;
  const CIRC = 2 * Math.PI * R;

  // Explicit high-contrast palettes: never rely on var(--ink) here — in
  // sunlight mode the stub background is pure white, so ghost-white text
  // would be invisible to a gate bouncer midday.
  const stripBg = highContrast ? "rgba(0, 0, 0, 0.06)" : "rgba(18, 26, 43, 0.75)";
  const stripBorder = highContrast ? "1px solid rgba(0, 0, 0, 0.25)" : "1px solid rgba(255, 255, 255, 0.1)";
  const inkColor = highContrast ? "#000000" : "var(--muted, #8B9BB4)";
  const accentColor = highContrast ? "#000000" : "var(--mint, #00FFA3)";

  if (!hasSecret) {
    return (
      <div
        style={{
          width: "100%",
          maxWidth: 280,
          padding: "28px 18px",
          borderRadius: 12,
          textAlign: "center",
          background: highContrast ? "rgba(0,0,0,0.06)" : "rgba(18, 26, 43, 0.72)",
          border: highContrast ? "1px solid rgba(0,0,0,0.25)" : "1px solid rgba(255,255,255,0.12)",
        }}
      >
        <div className="tabular" style={{ fontSize: 12, fontWeight: 700, color: accentColor, marginBottom: 6 }}>
          SECRET NOT SYNCED
        </div>
        <p style={{ fontSize: 12.5, lineHeight: 1.5, color: inkColor, margin: 0 }}>
          Connect briefly while signed in to sync this pass&apos;s encrypted TOTP key for offline stadium scanning.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", justifyItems: "center", gap: 14, width: "100%" }}>
      <div
        className="qr-canvas-holder"
        style={{
          padding: 12,
          background: highContrast ? "#FFFFFF" : "var(--void, #090D16)",
          border: highContrast ? "2px solid #000000" : "1px solid rgba(255, 255, 255, 0.12)",
          borderRadius: 12,
          transition: "background 200ms ease, border-color 200ms ease",
        }}
      >
        <canvas
          ref={canvasRef}
          width={260}
          height={260}
          aria-label={`Rotating QR pass token for ${ticketSerial}`}
          style={{ display: "block", maxWidth: "100%", height: "auto" }}
        />
      </div>

      {/* TOTP Countdown Ring & Live Code Display */}
      <div
        className="totp-status-strip tabular"
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          background: stripBg,
          padding: "6px 14px",
          borderRadius: 8,
          border: stripBorder,
          width: "100%",
          justifyContent: "center",
        }}
      >
        {/* 15-second SVG decay ring */}
        <svg
          width="34"
          height="34"
          viewBox="0 0 34 34"
          role="img"
          aria-label={`Token rotates in ${secondsLeft} seconds`}
          style={{ flexShrink: 0 }}
        >
          <circle
            cx="17"
            cy="17"
            r={R}
            fill="none"
            stroke={highContrast ? "rgba(0, 0, 0, 0.15)" : "rgba(255, 255, 255, 0.12)"}
            strokeWidth="3"
          />
          <circle
            cx="17"
            cy="17"
            r={R}
            fill="none"
            stroke={accentColor}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={CIRC * (1 - ringPct)}
            transform="rotate(-90 17 17)"
            style={{ transition: "stroke-dashoffset 900ms linear" }}
          />
          <text
            x="17"
            y="20.5"
            textAnchor="middle"
            fill={accentColor}
            style={{
              fontFamily: 'var(--font-jetbrains-mono, "JetBrains Mono"), monospace',
              fontSize: secondsLeft >= 10 ? 9 : 10,
              fontWeight: 700,
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {secondsLeft}
          </text>
        </svg>

        <span
          style={{
            fontSize: 12,
            fontWeight: 500,
            color: inkColor,
          }}
        >
          Rotates every {TOTP_PERIOD_S}s
        </span>
        <span
          style={{
            color: accentColor,
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.04em",
          }}
        >
          {code}
        </span>
      </div>

      <style>{`
        @keyframes pulseDot {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.4); opacity: 0.6; }
        }

        @media (prefers-reduced-motion: reduce) {
          .totp-status-strip circle[stroke-linecap="round"] {
            transition: none;
          }
        }
      `}</style>
    </div>
  );
}
