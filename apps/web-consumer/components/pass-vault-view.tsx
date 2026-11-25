"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle,
  LockKey,
  Moon,
  QrCode,
  Sun,
  WifiSlash,
} from "@phosphor-icons/react";
import { ChamferedButton } from "@tick8s/ui";
import { PassTotpCanvas } from "./pass-totp-canvas";
import { fetchDigitalPass } from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  readOfflinePass,
  saveOfflinePass,
  type OfflinePassRecord,
} from "../lib/offline-db";

export function PassVaultView({ ticketId }: { ticketId: string }) {
  const session = useClerkSession();
  const [pass, setPass] = useState<OfflinePassRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [highContrast, setHighContrast] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    setIsOnline(navigator.onLine);
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadPass() {
      // 1. Read offline IndexedDB cache first for instant 0 kbps display
      const cached = await readOfflinePass(ticketId);
      if (active && cached) {
        setPass(cached);
        setLoading(false);
      }

      // 2. Refresh from live API when online and signed in
      if (!session.isLoaded) return;
      if (!session.isSignedIn) {
        if (active && !cached) {
          setLoading(false);
        }
        return;
      }

      try {
        const token = await session.getToken();
        if (!token || !active) {
          if (active && !cached) setLoading(false);
          return;
        }
        const live = await fetchDigitalPass(ticketId, token);
        const record: OfflinePassRecord = {
          ticketId: live.ticketId,
          eventId: live.eventId,
          serial: live.serial,
          eventTitle: live.eventTitle,
          venue: live.venueName,
          district: live.district,
          tierName: live.tierName,
          startsAt: live.startsAt,
          attendeeName: live.attendeeName,
          attendeePhone: live.attendeePhone,
          totpSecret: live.totpSecret,
          scanStatus: live.scanStatus,
          serverTimeOffsetMs: live.serverTimeMs - Date.now(),
          savedAt: Date.now(),
        };
        await saveOfflinePass(record);
        if (active) {
          setPass(record);
          setErrorMsg(null);
        }
      } catch (err) {
        if (active && !cached) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "Could not load pass from vault.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    void loadPass();
    return () => {
      active = false;
    };
  }, [ticketId, session]);

  if (loading) {
    return (
      <div className="pv-shell" aria-busy="true">
        <div className="pv-skeleton" />
        <style>{vaultStyles}</style>
      </div>
    );
  }

  if (!pass) {
    return (
      <div className="pv-shell">
        <div className="pv-empty">
          <LockKey size={28} weight="fill" style={{ color: "var(--mint)" }} />
          <h1 className="display" style={{ fontSize: 26, margin: "12px 0 8px" }}>
            {session.clerkEnabled && !session.isSignedIn
              ? "Sign in to open your pass"
              : "Pass not found on this device"}
          </h1>
          <p className="muted" style={{ fontSize: 14, maxWidth: 420, lineHeight: 1.6, marginBottom: 20 }}>
            {errorMsg ??
              "Open your pass once while online to cache its 15-second rotating TOTP key for offline stadium entry."}
          </p>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
            {session.clerkEnabled && !session.isSignedIn && (
              <ChamferedButton onClick={session.openSignIn}>
                Sign in
              </ChamferedButton>
            )}
            <Link href="/profile" className="ghost-button">
              View all passes
            </Link>
            <Link href="/search" className="ghost-button">
              Explore events
            </Link>
          </div>
        </div>
        <style>{vaultStyles}</style>
      </div>
    );
  }

  return (
    <div className="pv-shell">
      <div style={{ marginBottom: 14 }}>
        <Link href="/profile" className="pv-back">
          <ArrowLeft size={16} weight="bold" />
          <span>All passes</span>
        </Link>
      </div>

      <div className="pv-head">
        <div>
          <h1 className="pv-heading display">Gate pass</h1>
          <div
            className={`pv-mesh-pill tabular ${
              isOnline ? "pv-mesh-online" : "pv-mesh-offline"
            }`}
          >
            {isOnline ? (
              <>
                <CheckCircle size={15} weight="fill" />
                <span>Saved in offline vault</span>
              </>
            ) : (
              <>
                <WifiSlash size={15} weight="bold" />
                <span>0 kbps offline mode active</span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() => setHighContrast((v) => !v)}
          className={`pv-lux-btn hide-mobile ${highContrast ? "pv-lux-active" : ""}`}
          aria-label="Toggle 100,000 lux sunlight mode"
        >
          {highContrast ? <Moon size={17} weight="fill" /> : <Sun size={17} weight="fill" />}
          <span>{highContrast ? "Dark mode" : "Sunlight mode"}</span>
        </button>
      </div>

      <div
        className={`pv-stub ${highContrast ? "pv-stub-sun" : "pv-stub-dark"}`}
      >
        <div className="pv-stub-top">
          <div>
            <h2 className="display" style={{ fontSize: 22, fontWeight: 800, margin: "0 0 6px" }}>
              {pass.eventTitle}
            </h2>
            <p className="pv-meta">
              <span className="tabular">
                {new Date(pass.startsAt).toLocaleDateString("en-IN", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>{" "}
              · {pass.venue}
              <br />
              {pass.tierName ? `${pass.tierName} · ` : ""}
              <strong>{pass.attendeeName}</strong>
            </p>
          </div>

          <div className="tabular" style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, letterSpacing: "0.08em", opacity: 0.7 }}>
              PASS ID
            </div>
            <div style={{ fontSize: 20, fontWeight: 800 }}>#{pass.serial}</div>
          </div>
        </div>

        <div className="pv-perf" aria-hidden="true" />

        <div className="pv-qr-grid">
          <PassTotpCanvas
            ticketSerial={pass.serial}
            totpSecret={pass.totpSecret}
            attendeeName={pass.attendeeName}
            attendeePhone={pass.attendeePhone}
            highContrast={highContrast}
            serverTimeOffsetMs={pass.serverTimeOffsetMs ?? 0}
          />

          <div className="pv-instructions">
            <div className="pv-totp-badge tabular">
              <QrCode size={14} weight="bold" />
              <span>15s rotating TOTP</span>
            </div>
            <h3 className="display" style={{ fontSize: 20, margin: "12px 0 8px" }}>
              Scan at the gate
            </h3>
            <p className="pv-copy">
              Screenshots are rejected automatically. Turn on Sunlight mode under bright midday glare.
            </p>
            <div className="pv-specs tabular">
              SERIAL #{pass.serial} · STATUS {(pass.scanStatus ?? "valid").toUpperCase()}
            </div>
          </div>
        </div>
      </div>

      {/* Mobile bottom thumb-zone dock */}
      <aside className="pv-mobile-dock show-mobile-flex" aria-label="Pass controls">
        <button
          type="button"
          onClick={() => setHighContrast((v) => !v)}
          className={`pv-lux-btn touch-target ${highContrast ? "pv-lux-active" : ""}`}
          style={{ flex: 1, justifyContent: "center" }}
        >
          {highContrast ? <Moon size={18} weight="fill" /> : <Sun size={18} weight="fill" />}
          <span>{highContrast ? "Night mode" : "Sunlight mode"}</span>
        </button>
        <Link href="/profile" className="ghost-button touch-target" style={{ minHeight: 48 }}>
          All passes
        </Link>
      </aside>

      <style>{vaultStyles}</style>
    </div>
  );
}

const vaultStyles = `
  .pv-shell { max-width: 820px; margin: 0 auto; padding-bottom: 100px; }
  .pv-skeleton {
    height: 440px; border-radius: 12px;
    background: rgba(18, 26, 43, 0.7); border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .pv-empty {
    text-align: center; padding: 48px 24px; border-radius: 12px;
    background: rgba(14, 22, 36, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
    display: flex; flex-direction: column; align-items: center;
  }
  .pv-back { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 13px; font-weight: 600; }
  .pv-back:hover { color: var(--mint); }
  .pv-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 20px; }
  .pv-heading { font-size: clamp(2rem, 4.5vw, 3rem); font-weight: 800; letter-spacing: -0.03em; margin: 0 0 8px; }
  .pv-mesh-pill {
    display: inline-flex; align-items: center; gap: 6px; padding: 6px 12px;
    border-radius: 6px; font-size: 12px; font-weight: 600;
  }
  .pv-mesh-online { background: rgba(0, 255, 163, 0.1); border: 1px solid rgba(0, 255, 163, 0.28); color: var(--mint); }
  .pv-mesh-offline { background: rgba(255, 184, 0, 0.12); border: 1px solid rgba(255, 184, 0, 0.3); color: var(--amber); }
  .pv-lux-btn {
    min-height: 44px; padding: 0 16px; border-radius: 8px; display: inline-flex; align-items: center; gap: 8px;
    background: rgba(18, 26, 43, 0.85); border: 1px solid rgba(255, 255, 255, 0.16); font-size: 13px; font-weight: 600;
  }
  .pv-lux-active { background: var(--amber) !important; color: #090D16 !important; border-color: var(--amber) !important; }
  .pv-stub {
    padding: 28px; border-radius: 12px;
    clip-path: polygon(16px 0, 100% 0, 100% calc(100% - 16px), calc(100% - 16px) 100%, 0 100%, 0 16px);
  }
  .pv-stub-dark { background: rgba(14, 22, 36, 0.92); border: 1px solid rgba(0, 255, 163, 0.35); color: #F0F4F8; }
  .pv-stub-sun { background: #FFFFFF; border: 2px solid #000000; color: #000000; }
  .pv-stub-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .pv-meta { font-size: 13.5px; line-height: 1.55; margin: 0; opacity: 0.85; }
  .pv-perf { border-top: 1px dashed currentColor; opacity: 0.2; margin: 22px 0; }
  .pv-qr-grid { display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: center; }
  .pv-totp-badge {
    display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700;
    padding: 5px 10px; border-radius: 6px; border: 1px solid currentColor; opacity: 0.85;
  }
  .pv-copy { font-size: 13.5px; line-height: 1.6; opacity: 0.8; margin: 0 0 14px; }
  .pv-specs { font-size: 11.5px; opacity: 0.7; }
  .pv-mobile-dock {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 90; gap: 10px;
    padding: 12px 16px max(14px, env(safe-area-inset-bottom, 0px));
    background: rgba(9, 13, 22, 0.96); backdrop-filter: blur(16px);
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }
  @media (max-width: 680px) {
    .pv-qr-grid { grid-template-columns: 1fr; text-align: center; }
    .pv-stub { padding: 20px 16px; }
    .pv-stub-top { flex-direction: column; }
  }
`;
