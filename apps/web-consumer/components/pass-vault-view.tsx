"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import { PassVaultFallback } from "./skeletons";
import {
  ArrowLeft,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  Copy,
  LockKey,
  Moon,
  PaperPlaneTilt,
  QrCode,
  ShieldCheck,
  Sun,
  WhatsappLogo,
  WifiSlash,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { PassTotpCanvas } from "./pass-totp-canvas";
import { IndianPhoneInput } from "./indian-phone-input";
import {
  cancelTicketTransfer,
  fetchDigitalPass,
  fetchOrderPasses,
  initiateTicketTransfer,
} from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  mapDigitalPassToOfflineRecord,
  readOfflinePass,
  readOfflinePassesByOrder,
  saveOfflinePass,
  saveOfflinePasses,
  type OfflinePassRecord,
} from "../lib/offline-db";
import { demoOfflinePasses } from "../lib/demo-data";
import { toIndianE164 } from "../lib/phone";

interface PassVaultViewProps {
  ticketId?: string;
  orderId?: string;
}

interface CreatedTransferLink {
  ticketId: string;
  claimUrl: string;
  recipientName: string;
  recipientPhoneMasked: string;
  expiresAt: string;
}

interface WakeLockSentinelLike {
  release: () => Promise<void>;
}

export function PassVaultView({ ticketId, orderId }: PassVaultViewProps) {
  const session = useClerkSession();
  const [passes, setPasses] = useState<OfflinePassRecord[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(true);
  const [highContrast, setHighContrast] = useState(false);
  const [wakeLocked, setWakeLocked] = useState(false);

  // Transfer UI state
  const [transferTicketId, setTransferTicketId] = useState<string | null>(null);
  const [recipientName, setRecipientName] = useState("");
  const [recipientPhoneDigits, setRecipientPhoneDigits] = useState("");
  const [transferBusy, setTransferBusy] = useState(false);
  const [transferError, setTransferError] = useState<string | null>(null);
  const [createdTransfer, setCreatedTransfer] =
    useState<CreatedTransferLink | null>(null);
  const [copiedTransfer, setCopiedTransfer] = useState(false);

  const deckRef = useRef<HTMLDivElement | null>(null);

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

  // Keep phone screen awake while displaying live gate QR passes
  useEffect(() => {
    if (passes.length === 0 || typeof navigator === "undefined") return;
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: "screen") => Promise<WakeLockSentinelLike> };
    };
    if (!nav.wakeLock) return;

    let cancelled = false;
    let sentinel: WakeLockSentinelLike | null = null;

    const acquire = async () => {
      try {
        sentinel = await nav.wakeLock!.request("screen");
        if (!cancelled) setWakeLocked(true);
      } catch {
        if (!cancelled) setWakeLocked(false);
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void acquire();
      }
    };

    void acquire();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
      if (sentinel) {
        void sentinel.release().catch(() => {});
      }
      setWakeLocked(false);
    };
  }, [passes.length]);

  useEffect(() => {
    let active = true;

    async function loadPasses() {
      let cachedList: OfflinePassRecord[] = [];

      // 1. Read offline IndexedDB cache first for instant 0 kbps display
      if (orderId) {
        cachedList = await readOfflinePassesByOrder(orderId);
      } else if (ticketId) {
        const singleCached = await readOfflinePass(ticketId);
        if (singleCached?.orderId) {
          const siblings = await readOfflinePassesByOrder(singleCached.orderId);
          cachedList = siblings.length > 0 ? siblings : [singleCached];
        } else if (singleCached) {
          cachedList = [singleCached];
        }
      }

      if (active && cachedList.length > 0) {
        setPasses(cachedList);
        if (ticketId) {
          const idx = cachedList.findIndex((p) => p.ticketId === ticketId);
          if (idx >= 0) setActiveIndex(idx);
        }
        setLoading(false);
      } else {
        const demoMatches = orderId
          ? demoOfflinePasses.filter((p) => p.orderId === orderId)
          : ticketId
            ? (() => {
                const match = demoOfflinePasses.find(
                  (p) => p.ticketId === ticketId,
                );
                if (!match) return [];
                const siblings = demoOfflinePasses.filter(
                  (p) => p.orderId === match.orderId,
                );
                return siblings.length > 0 ? siblings : [match];
              })()
            : [];
        if (active && demoMatches.length > 0) {
          setPasses(demoMatches);
          if (ticketId) {
            const idx = demoMatches.findIndex((p) => p.ticketId === ticketId);
            if (idx >= 0) setActiveIndex(idx);
          }
          setLoading(false);
          return;
        }
      }

      // 2. Refresh from live API when online and signed in
      if (!session.isLoaded) return;
      if (session.clerkEnabled && !session.isSignedIn) {
        if (active) {
          setPasses([]);
          setLoading(false);
        }
        return;
      }
      if (!session.isSignedIn) {
        if (active && cachedList.length === 0) {
          setLoading(false);
        }
        return;
      }

      try {
        const token = await session.getToken();
        if (!token || !active) {
          if (active && cachedList.length === 0) setLoading(false);
          return;
        }

        let liveRecords: OfflinePassRecord[] = [];
        if (orderId) {
          const batch = await fetchOrderPasses(orderId, token);
          liveRecords = batch.passes.map(mapDigitalPassToOfflineRecord);
          await saveOfflinePasses(liveRecords);
        } else if (ticketId) {
          const single = await fetchDigitalPass(ticketId, token);
          if (single.siblingTicketIds.length > 1) {
            try {
              const batch = await fetchOrderPasses(single.orderId, token);
              liveRecords = batch.passes.map(mapDigitalPassToOfflineRecord);
              await saveOfflinePasses(liveRecords);
            } catch {
              liveRecords = [mapDigitalPassToOfflineRecord(single)];
              await saveOfflinePass(liveRecords[0]!);
            }
          } else {
            liveRecords = [mapDigitalPassToOfflineRecord(single)];
            await saveOfflinePass(liveRecords[0]!);
          }
        }

        if (active && liveRecords.length > 0) {
          setPasses(liveRecords);
          if (ticketId) {
            const idx = liveRecords.findIndex((p) => p.ticketId === ticketId);
            if (idx >= 0) setActiveIndex(idx);
          }
          setErrorMsg(null);
        }
      } catch (err) {
        if (active && cachedList.length === 0) {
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

    void loadPasses();
    return () => {
      active = false;
    };
  }, [ticketId, orderId, session]);

  const scrollToIndex = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(passes.length - 1, nextIndex));
      setActiveIndex(clamped);
      const deck = deckRef.current;
      if (deck) {
        deck.scrollTo({
          left: clamped * deck.clientWidth,
          behavior: "smooth",
        });
      }
    },
    [passes.length],
  );

  const handleDeckScroll = useCallback(() => {
    const deck = deckRef.current;
    if (!deck || deck.clientWidth <= 0) return;
    const next = Math.round(deck.scrollLeft / deck.clientWidth);
    if (next !== activeIndex && next >= 0 && next < passes.length) {
      setActiveIndex(next);
    }
  }, [activeIndex, passes.length]);

  // Keep scroll position aligned when activeIndex is set from initial ticketId
  useEffect(() => {
    const deck = deckRef.current;
    if (!deck || passes.length <= 1) return;
    if (deck.clientWidth > 0) {
      deck.scrollTo({ left: activeIndex * deck.clientWidth, behavior: "auto" });
    }
  }, [passes.length, activeIndex]);

  const handleStartTransfer = useCallback((passId: string) => {
    setTransferTicketId((cur) => (cur === passId ? null : passId));
    setRecipientName("");
    setRecipientPhoneDigits("");
    setTransferError(null);
  }, []);

  const handleCreateTransfer = useCallback(
    async (pass: OfflinePassRecord) => {
      setTransferError(null);
      const trimmedName = recipientName.trim();
      const phone = toIndianE164(recipientPhoneDigits);
      if (trimmedName.length < 2) {
        setTransferError("Enter your friend's full name.");
        return;
      }
      if (!phone) {
        setTransferError("Enter a valid 10-digit +91 mobile number.");
        return;
      }
      const token = await session.getToken();
      if (!token) {
        setTransferError("Sign in online to transfer this M-ticket.");
        return;
      }

      setTransferBusy(true);
      try {
        const res = await initiateTicketTransfer(
          pass.ticketId,
          { recipientName: trimmedName, recipientPhone: phone },
          token,
        );
        const origin =
          typeof window !== "undefined"
            ? window.location.origin
            : "https://tick8s.in";
        const claimUrl = `${origin}${res.claimPath}`;

        const updatedPass: OfflinePassRecord = {
          ...pass,
          pendingTransfer: {
            transferId: res.transferId,
            recipientName: res.recipientName,
            recipientPhoneMasked: res.recipientPhoneMasked,
            expiresAt: res.expiresAt,
          },
          savedAt: Date.now(),
        };
        await saveOfflinePass(updatedPass);
        setPasses((prev) =>
          prev.map((item) =>
            item.ticketId === pass.ticketId ? updatedPass : item,
          ),
        );
        setCreatedTransfer({
          ticketId: pass.ticketId,
          claimUrl,
          recipientName: res.recipientName,
          recipientPhoneMasked: res.recipientPhoneMasked,
          expiresAt: res.expiresAt,
        });
        setTransferTicketId(null);
      } catch (err) {
        setTransferError(
          err instanceof Error
            ? err.message
            : "Could not create transfer link.",
        );
      } finally {
        setTransferBusy(false);
      }
    },
    [recipientName, recipientPhoneDigits, session],
  );

  const handleCancelTransfer = useCallback(
    async (pass: OfflinePassRecord) => {
      const token = await session.getToken();
      if (!token) return;
      setTransferBusy(true);
      try {
        const ok = await cancelTicketTransfer(pass.ticketId, token);
        if (ok) {
          const updatedPass: OfflinePassRecord = {
            ...pass,
            pendingTransfer: null,
            savedAt: Date.now(),
          };
          await saveOfflinePass(updatedPass);
          setPasses((prev) =>
            prev.map((item) =>
              item.ticketId === pass.ticketId ? updatedPass : item,
            ),
          );
          if (createdTransfer?.ticketId === pass.ticketId) {
            setCreatedTransfer(null);
          }
        }
      } finally {
        setTransferBusy(false);
      }
    },
    [session, createdTransfer],
  );

  const activePass = passes[activeIndex] ?? passes[0] ?? null;

  return (
    <Tick8sSkeleton
      name="pass-vault-view"
      loading={loading}
      select="viewport"
      fallback={<PassVaultFallback />}
      snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
      fixture={
        <div className="pv-shell">
          <div style={{ marginBottom: 14 }}>
            <span className="pv-back">
              <ArrowLeft size={16} weight="bold" />
              <span>All passes</span>
            </span>
          </div>
          <div className="pv-head">
            <div>
              <h1 className="pv-heading display">Gate pass</h1>
              <div className="pv-mesh-pill tabular pv-mesh-online">
                <CheckCircle size={15} weight="fill" />
                <span>Saved in offline vault</span>
              </div>
            </div>
            <button type="button" className="pv-lux-btn hide-mobile">
              <Sun size={17} weight="fill" />
              <span>Sunlight mode</span>
            </button>
          </div>
          <div className="pv-stub pv-stub-dark">
            <div className="pv-stub-top">
              <div>
                <h2
                  className="display"
                  style={{ fontSize: 22, fontWeight: 800, margin: "0 0 6px" }}
                >
                  Genesis Fest: Rohtas After Dark
                </h2>
                <p className="pv-meta">
                  <span className="tabular">16 Dec 2026</span> · Sasaram Sports
                  Stadium
                  <br />
                  Early Bird · <strong>Aarav Kumar</strong>
                </p>
              </div>
              <div className="tabular" style={{ textAlign: "right" }}>
                <div
                  style={{ fontSize: 10, letterSpacing: "0.08em", opacity: 0.7 }}
                >
                  PASS ID
                </div>
                <div style={{ fontSize: 20, fontWeight: 800 }}>#T89481</div>
              </div>
            </div>
            <div className="pv-perf" aria-hidden="true" />
            <div className="pv-qr-grid">
              <div
                style={{
                  width: 200,
                  height: 200,
                  margin: "0 auto",
                  borderRadius: 12,
                  background: "#090D16",
                }}
              />
              <div className="pv-instructions">
                <div className="pv-totp-badge tabular">
                  <QrCode size={14} weight="bold" />
                  <span>15s rotating TOTP</span>
                </div>
                <h3
                  className="display"
                  style={{ fontSize: 20, margin: "12px 0 8px" }}
                >
                  Scan at the gate
                </h3>
                <p className="pv-copy">
                  Screenshots are rejected automatically. Turn on Sunlight mode
                  under bright midday glare.
                </p>
                <div className="pv-specs tabular">
                  SERIAL #T89481 · STATUS VALID
                </div>
              </div>
            </div>
          </div>
          <style>{vaultStyles}</style>
        </div>
      }
    >
      {!activePass ? (
        <div className="pv-shell">
          <div className="pv-empty">
            <LockKey
              size={28}
              weight="fill"
              style={{ color: "var(--mint)" }}
            />
            <h1 className="display" style={{ fontSize: 26, margin: "12px 0 8px" }}>
              {session.clerkEnabled && !session.isSignedIn
                ? "Sign in to open your pass"
                : "Pass not found on this device"}
            </h1>
            <p
              className="muted"
              style={{
                fontSize: 14,
                maxWidth: 420,
                lineHeight: 1.6,
                marginBottom: 20,
              }}
            >
              {errorMsg ??
                "Open your pass once while online to cache its 15-second rotating TOTP key for offline stadium entry."}
            </p>
            <div
              style={{
                display: "flex",
                gap: 10,
                flexWrap: "wrap",
                justifyContent: "center",
              }}
            >
              {session.clerkEnabled && !session.isSignedIn && (
                <Button variant="default" size="lg" onClick={session.openSignIn}>
                  Sign in
                </Button>
              )}
              <Button
                variant="secondary"
                size="lg"
                render={<Link href="/profile?tab=orders" />}
              >
                View all passes
              </Button>
              <Button
                variant="secondary"
                size="lg"
                render={<Link href="/search" />}
              >
                Explore events
              </Button>
            </div>
          </div>
          <style>{vaultStyles}</style>
        </div>
      ) : (
        <div className="pv-shell">
          <div style={{ marginBottom: 14 }}>
            <Link href="/profile?tab=orders" className="pv-back">
              <ArrowLeft size={16} weight="bold" />
              <span>All passes</span>
            </Link>
          </div>

          <div className="pv-head">
            <div>
              <h1 className="pv-heading display">
                {passes.length > 1 ? "M-Ticket passes" : "Gate pass"}
              </h1>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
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
                {wakeLocked && (
                  <div className="pv-mesh-pill tabular pv-mesh-online">
                    <ShieldCheck size={14} weight="fill" />
                    <span>Screen stay-awake on</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              className={`pv-lux-btn hide-mobile ${highContrast ? "pv-lux-active" : ""}`}
              aria-label="Toggle 100,000 lux sunlight mode"
            >
              {highContrast ? (
                <Moon size={17} weight="fill" />
              ) : (
                <Sun size={17} weight="fill" />
              )}
              <span>{highContrast ? "Dark mode" : "Sunlight mode"}</span>
            </button>
          </div>

          {/* Group swipe controls when order has multiple passes */}
          {passes.length > 1 && (
            <div className="pv-deck-bar" aria-label="Group pass switcher">
              <div className="pv-deck-count tabular">
                PASS {activeIndex + 1} OF {passes.length} · SWIPE FOR NEXT
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <button
                  type="button"
                  onClick={() => scrollToIndex(activeIndex - 1)}
                  disabled={activeIndex === 0}
                  className="pv-nav-btn touch-target"
                  aria-label="Previous ticket"
                >
                  <CaretLeft size={18} weight="bold" />
                </button>
                <div className="pv-dots" role="tablist" aria-label="Select ticket">
                  {passes.map((item, index) => (
                    <button
                      key={item.ticketId}
                      type="button"
                      role="tab"
                      aria-selected={index === activeIndex}
                      aria-label={`Ticket ${index + 1} (#${item.serial})`}
                      onClick={() => scrollToIndex(index)}
                      className={`pv-dot ${index === activeIndex ? "is-active" : ""}`}
                    >
                      <span className="pv-dot-visual" aria-hidden="true" />
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => scrollToIndex(activeIndex + 1)}
                  disabled={activeIndex === passes.length - 1}
                  className="pv-nav-btn touch-target"
                  aria-label="Next ticket"
                >
                  <CaretRight size={18} weight="bold" />
                </button>
              </div>
            </div>
          )}

          {/* Swipeable M-ticket deck */}
          <div
            ref={deckRef}
            onScroll={handleDeckScroll}
            className="pv-deck"
            role="region"
            aria-label="M-ticket pass deck"
          >
            {passes.map((pass) => {
              const isTransferOpen = transferTicketId === pass.ticketId;
              const sessionLink =
                createdTransfer?.ticketId === pass.ticketId
                  ? createdTransfer
                  : null;
              const whatsappHref = sessionLink
                ? `https://wa.me/?text=${encodeURIComponent(
                    `Hey ${sessionLink.recipientName}! Here is your Tick8's M-Ticket for ${pass.eventTitle} (${pass.venue}). Claim it into your vault before entry: ${sessionLink.claimUrl}`,
                  )}`
                : null;

              return (
                <div key={pass.ticketId} className="pv-deck-slide">
                  <div
                    className={`pv-stub ${highContrast ? "pv-stub-sun" : "pv-stub-dark"}`}
                  >
                    <div className="pv-stub-top">
                      <div>
                        <div className="pv-entry-badge tabular">
                          {pass.entryMode === "eticket_pdf"
                            ? "E-TICKET / PDF ACCEPTED"
                            : pass.entryMode === "hybrid"
                              ? "HYBRID M-TICKET · LIVE QR"
                              : "M-TICKET ONLY · NO PRINT REQUIRED"}
                        </div>
                        <h2
                          className="display"
                          style={{
                            fontSize: 22,
                            fontWeight: 800,
                            margin: "8px 0 6px",
                          }}
                        >
                          {pass.eventTitle}
                        </h2>
                        <p className="pv-meta">
                          <span className="tabular">
                            {new Date(pass.startsAt).toLocaleDateString(
                              "en-IN",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </span>{" "}
                          · {pass.venue}
                          <br />
                          {pass.tierName ? `${pass.tierName} · ` : ""}
                          <strong>{pass.attendeeName}</strong>
                        </p>
                      </div>

                      <div className="tabular" style={{ textAlign: "right" }}>
                        <div
                          style={{
                            fontSize: 10,
                            letterSpacing: "0.08em",
                            opacity: 0.7,
                          }}
                        >
                          PASS ID
                        </div>
                        <div style={{ fontSize: 20, fontWeight: 800 }}>
                          #{pass.serial}
                        </div>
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
                        <h3
                          className="display"
                          style={{ fontSize: 20, margin: "12px 0 8px" }}
                        >
                          Scan at the gate
                        </h3>
                        <p className="pv-copy">
                          Screenshots and printed confirmations are rejected at
                          M-ticket gates. Turn on Sunlight mode under bright
                          midday glare.
                        </p>
                        <div className="pv-specs tabular">
                          SERIAL #{pass.serial} · STATUS{" "}
                          {(pass.scanStatus ?? "valid").toUpperCase()}
                        </div>

                        {/* Transfer status / action controls */}
                        <div className="pv-transfer-zone">
                          {pass.pendingTransfer ? (
                            <div className="pv-transfer-pending">
                              <div className="tabular" style={{ fontSize: 11.5, fontWeight: 700 }}>
                                TRANSFER PENDING · {pass.pendingTransfer.recipientName.toUpperCase()} (
                                {pass.pendingTransfer.recipientPhoneMasked})
                              </div>
                              <p style={{ fontSize: 12.5, margin: "6px 0 10px", opacity: 0.85 }}>
                                Once your friend claims this M-ticket, your QR
                                secret rotates and stops working at the gate.
                              </p>
                              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                {whatsappHref && (
                                  <Button
                                    variant="default"
                                    size="lg"
                                    render={
                                      <a
                                        href={whatsappHref}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                      />
                                    }
                                  >
                                    <WhatsappLogo size={16} weight="fill" />
                                    <span>Send on WhatsApp</span>
                                  </Button>
                                )}
                                {sessionLink && (
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="lg"
                                    onClick={() => {
                                      void navigator.clipboard.writeText(
                                        sessionLink.claimUrl,
                                      );
                                      setCopiedTransfer(true);
                                      window.setTimeout(
                                        () => setCopiedTransfer(false),
                                        1800,
                                      );
                                    }}
                                  >
                                    {copiedTransfer ? (
                                      <Check size={15} weight="bold" />
                                    ) : (
                                      <Copy size={15} weight="bold" />
                                    )}
                                    <span>
                                      {copiedTransfer ? "Copied" : "Copy link"}
                                    </span>
                                  </Button>
                                )}
                                {isOnline && (
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="lg"
                                    disabled={transferBusy}
                                    onClick={() => void handleCancelTransfer(pass)}
                                  >
                                    <X size={14} weight="bold" />
                                    <span>Cancel transfer</span>
                                  </Button>
                                )}
                              </div>
                            </div>
                          ) : pass.transferable && isOnline ? (
                            <Button
                              type="button"
                              variant="secondary"
                              size="lg"
                              onClick={() => handleStartTransfer(pass.ticketId)}
                            >
                              <PaperPlaneTilt size={15} weight="bold" />
                              <span>
                                {isTransferOpen
                                  ? "Close transfer"
                                  : "Transfer M-ticket to friend"}
                              </span>
                            </Button>
                          ) : pass.scanStatus === "scanned" ? (
                            <div className="tabular" style={{ fontSize: 12, opacity: 0.75 }}>
                              Checked in at venue gate
                            </div>
                          ) : null}
                        </div>
                      </div>
                    </div>

                    {/* Inline Transfer Form */}
                    {isTransferOpen && !pass.pendingTransfer && (
                      <div className="pv-transfer-drawer">
                        <div className="pv-transfer-drawer-head">
                          <div>
                            <div className="display" style={{ fontSize: 15.5, fontWeight: 700 }}>
                              Send pass #{pass.serial} to a friend
                            </div>
                            <p style={{ fontSize: 12.5, margin: "3px 0 0", opacity: 0.75 }}>
                              Arriving separately? Generate a secure WhatsApp claim link. Claiming rotates the TOTP key so only your friend&apos;s phone enters.
                            </p>
                          </div>
                        </div>

                        <div className="pv-transfer-fields">
                          <div>
                            <label
                              htmlFor={`tr-name-${pass.ticketId}`}
                              className="pv-field-label"
                            >
                              Friend&apos;s full name
                            </label>
                            <input
                              id={`tr-name-${pass.ticketId}`}
                              type="text"
                              value={recipientName}
                              onChange={(e) => setRecipientName(e.target.value)}
                              placeholder="Riya Singh"
                              className="pv-input"
                              maxLength={120}
                            />
                          </div>
                          <div>
                            <label
                              htmlFor={`tr-phone-${pass.ticketId}`}
                              className="pv-field-label"
                            >
                              Friend&apos;s WhatsApp number
                            </label>
                            <IndianPhoneInput
                              id={`tr-phone-${pass.ticketId}`}
                              valueDigits={recipientPhoneDigits}
                              onChangeDigits={setRecipientPhoneDigits}
                              placeholder="9876543210"
                            />
                          </div>
                        </div>

                        {transferError && (
                          <p style={{ color: "#FF6B8F", fontSize: 12.5, margin: "8px 0 0" }}>
                            {transferError}
                          </p>
                        )}

                        <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap" }}>
                          <Button
                            variant="default"
                            size="lg"
                            loading={transferBusy}
                            onClick={() => void handleCreateTransfer(pass)}
                          >
                            {transferBusy ? "Creating link..." : "Create claim link"}
                          </Button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="lg"
                            onClick={() => setTransferTicketId(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mobile bottom thumb-zone dock */}
          <aside className="pv-mobile-dock show-mobile-flex" aria-label="Pass controls">
            <button
              type="button"
              onClick={() => setHighContrast((v) => !v)}
              className={`pv-lux-btn touch-target ${highContrast ? "pv-lux-active" : ""}`}
              style={{ flex: 1, justifyContent: "center" }}
            >
              {highContrast ? (
                <Moon size={18} weight="fill" />
              ) : (
                <Sun size={18} weight="fill" />
              )}
              <span>{highContrast ? "Night mode" : "Sunlight mode"}</span>
            </button>
            <Button
              variant="secondary"
              size="xl"
              render={<Link href="/profile?tab=orders" />}
            >
              All passes
            </Button>
          </aside>

          <style>{vaultStyles}</style>
        </div>
      )}
    </Tick8sSkeleton>
  );
}

const vaultStyles = `
  .pv-shell { max-width: 820px; margin: 0 auto; padding-bottom: 100px; }
  .pv-empty {
    text-align: center; padding: 48px 24px; border-radius: 12px;
    background: rgba(14, 22, 36, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
    display: flex; flex-direction: column; align-items: center;
  }
  .pv-back { display: inline-flex; align-items: center; gap: 6px; color: var(--muted); font-size: 13px; font-weight: 600; }
  .pv-back:hover { color: var(--mint); }
  .pv-head { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 18px; }
  .pv-heading { font-size: clamp(2rem, 4.5vw, 3rem); font-weight: 700; letter-spacing: -0.03em; margin: 0 0 8px; }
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
  .pv-deck-bar {
    display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
    margin-bottom: 12px; padding: 10px 14px; border-radius: 10px;
    background: rgba(18, 26, 43, 0.72); border: 1px solid rgba(255, 255, 255, 0.08);
  }
  .pv-deck-count { font-size: 12px; font-weight: 600; color: var(--mint); }
  .pv-nav-btn {
    min-width: 44px; min-height: 44px; border-radius: 8px;
    display: grid; place-items: center;
    background: rgba(9, 13, 22, 0.7); border: 1px solid rgba(255, 255, 255, 0.14); color: var(--ink);
  }
  .pv-nav-btn:disabled { opacity: 0.35; cursor: not-allowed; }
  .pv-dots { display: inline-flex; align-items: center; gap: 2px; padding: 0 2px; }
  .pv-dot {
    min-width: 32px; min-height: 44px; padding: 0 4px;
    display: inline-flex; align-items: center; justify-content: center;
    background: transparent; border: none; cursor: pointer;
  }
  .pv-dot-visual {
    width: 10px; height: 10px; border-radius: 999px;
    background: rgba(255, 255, 255, 0.22); transition: width 160ms ease, background 160ms ease;
  }
  .pv-dot.is-active .pv-dot-visual { width: 24px; background: var(--mint); }
  .pv-deck {
    display: flex; overflow-x: auto; scroll-snap-type: x mandatory;
    scrollbar-width: none; -ms-overflow-style: none;
  }
  .pv-deck::-webkit-scrollbar { display: none; }
  .pv-deck-slide { flex: 0 0 100%; width: 100%; scroll-snap-align: center; }
  .pv-stub {
    padding: 28px; border-radius: 12px;
  }
  .pv-stub-dark { background: rgba(14, 22, 36, 0.92); border: 1px solid rgba(0, 255, 163, 0.35); color: #F0F4F8; }
  .pv-stub-sun { background: #FFFFFF; border: 2px solid #000000; color: #000000; }
  .pv-entry-badge {
    display: inline-flex; align-items: center; padding: 4px 10px; border-radius: 6px;
    font-size: 11px; font-weight: 600;
    background: rgba(0, 255, 163, 0.12); border: 1px solid rgba(0, 255, 163, 0.35); color: var(--mint);
  }
  .pv-stub-sun .pv-entry-badge {
    background: rgba(0, 0, 0, 0.08); border-color: rgba(0, 0, 0, 0.3); color: #000000;
  }
  .pv-stub-top { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; }
  .pv-meta { font-size: 13.5px; line-height: 1.55; margin: 0; opacity: 0.85; }
  .pv-perf { border-top: 1px dashed currentColor; opacity: 0.2; margin: 22px 0; }
  .pv-qr-grid { display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: center; }
  .pv-totp-badge {
    display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 700;
    padding: 5px 10px; border-radius: 6px; border: 1px solid currentColor; opacity: 0.85;
  }
  .pv-copy { font-size: 13.5px; line-height: 1.6; opacity: 0.8; margin: 0 0 12px; }
  .pv-specs { font-size: 11.5px; opacity: 0.7; }
  .pv-transfer-zone { margin-top: 16px; }
  .pv-inline-btn {
    min-height: 44px; padding: 0 14px; border-radius: 8px; display: inline-flex; align-items: center; gap: 8px;
    background: rgba(255, 255, 255, 0.06); border: 1px solid currentColor; color: inherit;
    font-size: 13px; font-weight: 600; cursor: pointer;
  }
  .pv-transfer-pending {
    padding: 12px 14px; border-radius: 8px;
    background: rgba(255, 184, 0, 0.12); border: 1px solid rgba(255, 184, 0, 0.4);
    text-align: left;
  }
  .pv-transfer-drawer {
    margin-top: 20px; padding-top: 18px; border-top: 1px dashed rgba(255, 255, 255, 0.2);
    text-align: left;
  }
  .pv-transfer-fields {
    display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; margin-top: 14px;
  }
  .pv-field-label { display: block; font-size: 12px; font-weight: 600; margin-bottom: 6px; opacity: 0.85; }
  .pv-input {
    width: 100%; min-height: 44px; padding: 0 12px; border-radius: 8px;
    background: rgba(9, 13, 22, 0.75); border: 1px solid rgba(255, 255, 255, 0.16);
    color: #F0F4F8; font-size: 14px;
  }
  .pv-stub-sun .pv-input { background: #F8FAFC; border-color: #CBD5E1; color: #090D16; }
  .pv-mobile-dock {
    position: fixed; left: 0; right: 0; bottom: 0; z-index: 90; gap: 10px;
    padding: 12px 16px max(14px, env(safe-area-inset-bottom, 0px));
    background: #090d16;
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }
  @media (max-width: 680px) {
    .pv-qr-grid { grid-template-columns: 1fr; text-align: center; }
    .pv-stub { padding: 20px 16px; }
    .pv-stub-top { flex-direction: column; }
    .pv-transfer-fields { grid-template-columns: 1fr; }
    .pv-transfer-zone { display: flex; justify-content: center; }
    .pv-input { font-size: 16px; min-height: 46px; }
    .pv-shell:has(input:focus) .pv-mobile-dock { display: none !important; }
  }
`;
