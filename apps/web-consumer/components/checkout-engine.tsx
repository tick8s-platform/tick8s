"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  DeviceMobile,
  Lightning,
  LockKey,
  ShieldCheck,
  Tag,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import { ChamferedButton, TabularPrice } from "@tick8s/ui";
import { getEventTiers, type DiscoveryEvent } from "../lib/demo-data";
import {
  fetchDigitalPass,
  fetchOrderStatus,
  initiateOrder,
  releaseOrderHold,
  type OrderInitiateResult,
} from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import { saveOfflinePass } from "../lib/offline-db";
import { loadLocalProfile } from "../lib/profile-store";
import {
  UPI_APP_TARGETS,
  buildUpiIntentUri,
  computeClientOrderBreakdown,
  formatInrFromPaise,
  getRazorpayPublicKey,
  openRazorpayCheckout,
} from "../lib/razorpay";

function normalizeIndianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91")) {
    return `+${digits}`;
  }
  if (raw.trim().startsWith("+")) {
    return `+${digits}`;
  }
  return raw.trim();
}

function isValidE164(phone: string): boolean {
  return /^\+[1-9]\d{7,14}$/.test(phone);
}

export function CheckoutEngine({
  event,
  initialTierIndex = 0,
  initialQuantity = 1,
}: {
  event: DiscoveryEvent;
  initialTierIndex?: number;
  initialQuantity?: number;
}) {
  const router = useRouter();
  const session = useClerkSession();
  const tiers = useMemo(() => getEventTiers(event), [event]);

  const [tierIndex, setTierIndex] = useState(
    Math.max(0, Math.min(tiers.length - 1, initialTierIndex)),
  );
  const [quantity, setQuantity] = useState(
    Math.max(1, Math.min(10, initialQuantity)),
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [status, setStatus] = useState<
    "idle" | "holding" | "error" | "confirmed"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<OrderInitiateResult | null>(
    null,
  );
  const [remaining, setRemaining] = useState(15 * 60);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);

  // Hydrate attendee details from Clerk or local profile without faking defaults
  useEffect(() => {
    const local = loadLocalProfile();
    setName((prev) => prev || session.fullName || local.fullName || "");
    setPhone((prev) => prev || session.phone || local.phone || "");
  }, [session.fullName, session.phone]);

  const tier = tiers[tierIndex] ?? tiers[0]!;
  const maxOrderQty = Math.min(10, tier.maxPerOrder ?? 10, Math.max(1, tier.passesLeft));
  const squadMinQty = tier.squadMinQty ?? 4;
  const squadDiscountPct = tier.squadDiscountPct ?? 15;

  const breakdown = computeClientOrderBreakdown({
    unitPriceInr: tier.price,
    quantity,
    squadMinQty,
    squadDiscountPct,
  });
  const totalInrExact = breakdown.totalPaise / 100;

  const displaySeconds = activeOrder ? remaining : 15 * 60;
  const timer = `${Math.floor(displaySeconds / 60)
    .toString()
    .padStart(2, "0")}:${(displaySeconds % 60).toString().padStart(2, "0")}`;

  // Countdown tick when a real hold is active
  useEffect(() => {
    if (!activeOrder) return;
    const targetMs = Date.parse(activeOrder.expiresAt);
    const update = () => {
      const left = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      setRemaining(left);
    };
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [activeOrder]);

  // Poll backend order status while UPI modal is open
  useEffect(() => {
    if (!activeOrder || status === "confirmed") return;
    let cancelled = false;

    const poll = async () => {
      try {
        const token = await session.getToken();
        if (!token || cancelled) return;
        const result = await fetchOrderStatus(activeOrder.orderId, token);
        if (cancelled) return;

        if (result.status === "paid" && result.ticketIds.length > 0) {
          setStatus("confirmed");
          const firstTicketId = result.ticketIds[0]!;
          try {
            const pass = await fetchDigitalPass(firstTicketId, token);
            await saveOfflinePass({
              ticketId: pass.ticketId,
              eventId: pass.eventId,
              serial: pass.serial,
              eventTitle: pass.eventTitle,
              venue: pass.venueName,
              district: pass.district,
              tierName: pass.tierName,
              startsAt: pass.startsAt,
              attendeeName: pass.attendeeName,
              attendeePhone: pass.attendeePhone,
              totpSecret: pass.totpSecret,
              scanStatus: pass.scanStatus,
              serverTimeOffsetMs: pass.serverTimeMs - Date.now(),
              savedAt: Date.now(),
            });
          } catch {
            // Pass vault page will re-fetch if Dexie pre-cache missed
          }
          router.push(`/tickets/${firstTicketId}`);
        } else if (result.status === "expired" || result.status === "failed") {
          setActiveOrder(null);
          setErrorMsg("Hold expired before payment settled. Please try again.");
        }
      } catch {
        // Keep polling quietly on transient mobile packet drops
      }
    };

    const interval = window.setInterval(() => void poll(), 2500);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
    };
  }, [activeOrder, status, session, router]);

  const handleReserve = useCallback(async () => {
    setErrorMsg(null);
    const trimmedName = name.trim();
    const normalizedPhone = normalizeIndianPhone(phone);

    if (trimmedName.length < 2) {
      setErrorMsg("Enter your full name as shown on your photo ID.");
      return;
    }
    if (!isValidE164(normalizedPhone)) {
      setErrorMsg("Enter a valid 10-digit Indian WhatsApp mobile number.");
      return;
    }

    if (session.clerkEnabled && !session.isSignedIn) {
      session.openSignIn();
      return;
    }

    const token = await session.getToken();
    if (!token) {
      setErrorMsg(
        "Sign in with your phone or email to lock your 15-minute ticket hold.",
      );
      if (session.clerkEnabled) session.openSignIn();
      return;
    }

    setStatus("holding");
    try {
      const order = await initiateOrder(
        {
          eventId: event.id,
          tierId: tier.id,
          quantity,
          attendeeName: trimmedName,
          attendeePhone: normalizedPhone,
        },
        token,
      );
      setActiveOrder(order);
      setStatus("idle");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Could not lock passes right now. Please retry.",
      );
    }
  }, [name, phone, session, event.id, tier.id, quantity]);

  const handleCloseModal = useCallback(async () => {
    if (activeOrder) {
      const token = await session.getToken().catch(() => null);
      if (token) {
        await releaseOrderHold(activeOrder.orderId, token, {
          tierId: tier.id,
          quantity,
        });
      }
    }
    setActiveOrder(null);
  }, [activeOrder, session, tier.id, quantity]);

  return (
    <div className="ck-root">
      <div className="ck-header">
        <div>
          <h1 className="ck-title display">Checkout</h1>
          <p className="ck-subtitle">
            {event.title} · <span className="tabular">{event.dateLabel}</span> ·{" "}
            {event.district}
          </p>
        </div>
        <Link href={`/events/${event.slug}`} className="ghost-button hide-mobile">
          Back to event
        </Link>
      </div>

      {session.clerkEnabled && session.isLoaded && !session.isSignedIn && (
        <div className="ck-auth-banner">
          <div className="ck-auth-copy">
            <LockKey size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
            <div>
              <strong>Sign in to lock seats</strong>
              <p className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                Your passes sync to your encrypted offline vault and GST invoice ledger.
              </p>
            </div>
          </div>
          <ChamferedButton size="sm" onClick={session.openSignIn}>
            Sign in
          </ChamferedButton>
        </div>
      )}

      <div className="ck-grid">
        <div className="ck-left">
          {/* 1. Tier Selector */}
          <section className="ck-card" aria-label="Ticket tier">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              1 · Select tier
            </div>
            <div className="ck-tier-list">
              {tiers.map((item, index) => {
                const selected = index === tierIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setTierIndex(index);
                      setQuantity((q) =>
                        Math.min(q, item.maxPerOrder ?? 10, Math.max(1, item.passesLeft)),
                      );
                    }}
                    className={`ck-tier-row ${selected ? "ck-tier-active" : ""}`}
                  >
                    <div>
                      <div className="display" style={{ fontWeight: 700, fontSize: 15 }}>
                        {item.name}
                      </div>
                      <div className="muted" style={{ fontSize: 12.5, marginTop: 3 }}>
                        {item.note} ·{" "}
                        <span style={{ color: "var(--amber)" }}>
                          {item.passesLeft} left
                        </span>
                      </div>
                    </div>
                    <div className="tabular" style={{ fontSize: 18, fontWeight: 800, color: "var(--mint)" }}>
                      ₹{item.price}
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* 2. Quantity */}
          <section className="ck-card" aria-label="Pass quantity">
            <div className="ck-qty-row">
              <div>
                <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>
                  2 · Number of passes
                </div>
                <div className="muted" style={{ fontSize: 12.5, marginTop: 3 }}>
                  {quantity >= squadMinQty && squadDiscountPct > 0 ? (
                    <span style={{ color: "var(--mint)" }}>
                      <Tag size={13} weight="fill" style={{ display: "inline", marginRight: 4 }} />
                      Squad {squadDiscountPct}% discount applied
                    </span>
                  ) : (
                    `Add ${Math.max(1, squadMinQty - quantity)} more for ${squadDiscountPct}% squad savings`
                  )}
                </div>
              </div>

              <div className="ck-stepper">
                <button
                  type="button"
                  className="ck-step-btn touch-target"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <span className="tabular ck-qty-val" aria-live="polite">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="ck-step-btn touch-target"
                  onClick={() => setQuantity((q) => Math.min(maxOrderQty, q + 1))}
                  disabled={quantity >= maxOrderQty}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            </div>
          </section>

          {/* 3. Attendee Details */}
          <section className="ck-card" aria-label="Attendee details">
            <div className="eyebrow" style={{ marginBottom: 12 }}>
              3 · Attendee details
            </div>
            <div className="ck-fields">
              <div>
                <label className="ck-label" htmlFor="attendee-name">
                  Full name (matches gate photo ID)
                </label>
                <input
                  id="attendee-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="ck-input"
                  placeholder="Rahul Kumar"
                  autoComplete="name"
                />
              </div>

              <div>
                <label className="ck-label" htmlFor="attendee-phone">
                  WhatsApp mobile number
                </label>
                <input
                  id="attendee-phone"
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="ck-input tabular"
                  placeholder="+91 98765 43210"
                  autoComplete="tel"
                />
              </div>
            </div>

            <div className="ck-trust-line">
              <ShieldCheck size={16} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
              <span>
                15-second rotating Ed25519 QR unlocks automatically after UPI confirmation.
              </span>
            </div>
          </section>
        </div>

        {/* Desktop Perforated Ticket Stub Summary */}
        <aside className="ck-summary hide-mobile" aria-label="Order summary">
          <div className="ck-summary-head">
            <span className="eyebrow">Order summary</span>
            <span className="tabular ck-hold-chip">
              {activeOrder ? `HOLD ${timer}` : "15 MIN HOLD"}
            </span>
          </div>

          <div className="ck-breakdown">
            <div className="ck-row">
              <span className="muted">
                {tier.name} × {quantity}
              </span>
              <span className="tabular">{formatInrFromPaise(breakdown.grossPaise)}</span>
            </div>
            {breakdown.discountPaise > 0 && (
              <div className="ck-row" style={{ color: "var(--mint)" }}>
                <span>Squad discount ({squadDiscountPct}%)</span>
                <span className="tabular">−{formatInrFromPaise(breakdown.discountPaise)}</span>
              </div>
            )}
            <div className="ck-row">
              <span className="muted">Platform fee (2.5%)</span>
              <span className="tabular">{formatInrFromPaise(breakdown.platformFeePaise)}</span>
            </div>
            <div className="ck-row">
              <span className="muted">GST (18% on fee)</span>
              <span className="tabular">{formatInrFromPaise(breakdown.gstPaise)}</span>
            </div>
            <div className="ck-total-row">
              <span>Total payable</span>
              <TabularPrice amountInr={totalInrExact} size={24} />
            </div>
          </div>

          {errorMsg && (
            <p className="ck-error" role="alert">
              {errorMsg}
            </p>
          )}

          <ChamferedButton
            size="lg"
            loading={status === "holding"}
            onClick={() => void handleReserve()}
            style={{ width: "100%" }}
          >
            <Lightning size={16} weight="fill" />
            <span>Pay {formatInrFromPaise(breakdown.totalPaise)} via UPI</span>
          </ChamferedButton>

          <Link
            href={`/checkout/${event.id}/split?tier=${tierIndex}&qty=${Math.max(2, quantity)}&name=${encodeURIComponent(name)}`}
            className="ghost-button chamfer-button"
            style={{ width: "100%", marginTop: 10 }}
          >
            <UsersThree size={16} weight="bold" style={{ marginRight: 6 }} />
            <span>Split with friends via UPI</span>
          </Link>

          <p className="muted" style={{ fontSize: 11.5, marginTop: 12, lineHeight: 1.5 }}>
            Instant UPI via PhonePe, Google Pay, Paytm, or BHIM. No card surcharges.
          </p>
        </aside>
      </div>

      {/* Mobile Bottom Thumb-Zone Dock */}
      <aside className="ck-mobile-dock show-mobile-flex" aria-label="Mobile checkout summary">
        <button
          type="button"
          onClick={() => setIsDrawerExpanded((prev) => !prev)}
          className="ck-mobile-toggle"
          aria-expanded={isDrawerExpanded}
        >
          <span className="tabular ck-hold-chip">
            {activeOrder ? `HOLD ${timer}` : "15 MIN HOLD"}
          </span>
          <span className="ck-mobile-breakdown-label">
            <span>{isDrawerExpanded ? "Hide details" : "Fee breakdown"}</span>
            {isDrawerExpanded ? <CaretDown size={13} /> : <CaretUp size={13} />}
          </span>
        </button>

        {isDrawerExpanded && (
          <div className="ck-mobile-expanded">
            <div className="ck-row">
              <span className="muted">{tier.name} × {quantity}</span>
              <span className="tabular">{formatInrFromPaise(breakdown.grossPaise)}</span>
            </div>
            {breakdown.discountPaise > 0 && (
              <div className="ck-row" style={{ color: "var(--mint)" }}>
                <span>Squad ({squadDiscountPct}%)</span>
                <span className="tabular">−{formatInrFromPaise(breakdown.discountPaise)}</span>
              </div>
            )}
            <div className="ck-row">
              <span className="muted">Fee (2.5%) + GST</span>
              <span className="tabular">
                {formatInrFromPaise(breakdown.platformFeePaise + breakdown.gstPaise)}
              </span>
            </div>
          </div>
        )}

        {errorMsg && (
          <p className="ck-error" role="alert" style={{ margin: "0 0 8px" }}>
            {errorMsg}
          </p>
        )}

        <div className="ck-mobile-actions">
          <div>
            <div className="eyebrow" style={{ fontSize: 10 }}>Total</div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 800, color: "var(--mint)" }}>
              {formatInrFromPaise(breakdown.totalPaise)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <Link
              href={`/checkout/${event.id}/split?tier=${tierIndex}&qty=${Math.max(2, quantity)}&name=${encodeURIComponent(name)}`}
              className="ghost-button touch-target"
              style={{ minHeight: 48, padding: "0 14px" }}
            >
              Split
            </Link>
            <ChamferedButton
              size="md"
              loading={status === "holding"}
              onClick={() => void handleReserve()}
            >
              <span>Pay UPI</span>
              <Lightning size={15} weight="fill" />
            </ChamferedButton>
          </div>
        </div>
      </aside>

      {activeOrder && (
        <UpiCheckoutModal
          event={event}
          tierName={tier.name}
          quantity={quantity}
          order={activeOrder}
          remainingSeconds={remaining}
          attendeeName={name.trim()}
          attendeePhone={normalizeIndianPhone(phone)}
          onClose={() => void handleCloseModal()}
        />
      )}

      <style>{`
        .ck-root { padding-bottom: 120px; }
        .ck-header { display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; margin-bottom: 24px; }
        .ck-title { font-size: clamp(1.9rem, 4vw, 2.8rem); font-weight: 800; letter-spacing: -0.03em; margin: 0 0 6px; }
        .ck-subtitle { color: var(--muted); font-size: 13.5px; margin: 0; }
        .ck-auth-banner {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding: 14px 18px; margin-bottom: 20px; border-radius: 10px;
          background: rgba(0, 255, 163, 0.06); border: 1px solid rgba(0, 255, 163, 0.25);
        }
        .ck-auth-copy { display: flex; align-items: center; gap: 12px; font-size: 13.5px; }
        .ck-grid { display: grid; grid-template-columns: minmax(0, 1.4fr) minmax(320px, 0.9fr); gap: 24px; align-items: start; }
        .ck-left { display: grid; gap: 16px; }
        .ck-card {
          background: rgba(14, 22, 36, 0.85); border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px; padding: 20px;
        }
        .ck-tier-list { display: grid; gap: 10px; }
        .ck-tier-row {
          width: 100%; text-align: left; display: flex; justify-content: space-between; align-items: center; gap: 12px;
          min-height: 60px; padding: 14px 16px; border-radius: 10px; white-space: normal;
          background: rgba(9, 13, 22, 0.65); border: 1px solid rgba(255, 255, 255, 0.08);
          transition: border-color 150ms ease, background 150ms ease;
        }
        .ck-tier-row:hover { border-color: rgba(255, 255, 255, 0.22); }
        .ck-tier-active { border-color: var(--mint); background: rgba(0, 255, 163, 0.08); }
        .ck-qty-row { display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap; }
        .ck-stepper { display: inline-flex; align-items: center; gap: 12px; }
        .ck-step-btn {
          width: 48px; height: 48px; border-radius: 8px;
          background: rgba(9, 13, 22, 0.7); border: 1px solid rgba(255, 255, 255, 0.14);
          font-size: 20px; font-weight: 700;
        }
        .ck-qty-val { min-width: 28px; text-align: center; font-size: 18px; font-weight: 700; }
        .ck-fields { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
        .ck-label { display: block; font-size: 12px; color: var(--muted); margin-bottom: 6px; }
        .ck-input {
          width: 100%; min-height: 48px; padding: 0 14px; border-radius: 8px;
          background: rgba(9, 13, 22, 0.8); border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--ink); font-size: 14px;
        }
        .ck-input:focus { outline: none; border-color: var(--mint); }
        .ck-trust-line { display: flex; align-items: center; gap: 8px; margin-top: 14px; font-size: 12.5px; color: var(--muted); }
        .ck-summary {
          position: sticky; top: 84px; padding: 22px; border-radius: 12px;
          background: rgba(14, 22, 36, 0.92); border: 1px solid rgba(255, 255, 255, 0.1);
          clip-path: var(--chamfer);
        }
        .ck-summary-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
        .ck-hold-chip {
          font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 6px;
          background: rgba(255, 184, 0, 0.12); color: var(--amber); border: 1px solid rgba(255, 184, 0, 0.3);
        }
        .ck-breakdown { display: grid; gap: 10px; padding: 14px 0; border-top: 1px dashed rgba(255, 255, 255, 0.14); border-bottom: 1px dashed rgba(255, 255, 255, 0.14); margin-bottom: 18px; }
        .ck-row { display: flex; justify-content: space-between; font-size: 13.5px; }
        .ck-total-row { display: flex; justify-content: space-between; align-items: baseline; padding-top: 10px; border-top: 1px solid rgba(255, 255, 255, 0.1); font-weight: 700; }
        .ck-error { color: var(--crimson); font-size: 12.5px; margin-bottom: 12px; }
        .ck-mobile-dock {
          position: fixed; left: 0; right: 0; bottom: 0; z-index: 90;
          flex-direction: column; padding: 10px 16px max(14px, env(safe-area-inset-bottom, 0px));
          background: rgba(9, 13, 22, 0.96); backdrop-filter: blur(16px);
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
        .ck-mobile-toggle { display: flex; justify-content: space-between; align-items: center; width: 100%; margin-bottom: 10px; }
        .ck-mobile-breakdown-label { display: inline-flex; align-items: center; gap: 4px; font-size: 12px; color: var(--muted); }
        .ck-mobile-expanded { display: grid; gap: 6px; padding: 8px 0 12px; border-top: 1px solid rgba(255, 255, 255, 0.08); }
        .ck-mobile-actions { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
        .upi-backdrop {
          position: fixed; inset: 0; z-index: 300; background: rgba(4, 7, 13, 0.78);
          backdrop-filter: blur(8px); display: flex; align-items: center; justify-content: center; padding: 16px;
        }
        .upi-panel {
          position: relative; width: 100%; max-width: 400px; max-height: 90dvh; overflow-y: auto;
          background: var(--surface-l2); border: 1px solid rgba(255, 255, 255, 0.14);
          clip-path: var(--chamfer); padding: 24px;
        }
        .upi-close {
          position: absolute; top: 12px; right: 12px; width: 44px; height: 44px;
          border-radius: 8px; display: grid; place-items: center;
          background: rgba(9, 13, 22, 0.65); border: 1px solid rgba(255, 255, 255, 0.12);
        }
        .upi-apps { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin: 14px 0; }
        .upi-app {
          min-height: 48px; display: flex; align-items: center; gap: 8px; padding: 0 12px;
          border-radius: 8px; background: rgba(9, 13, 22, 0.7); border: 1px solid rgba(255, 255, 255, 0.1);
          font-size: 13px; font-weight: 600;
        }
        @media (max-width: 900px) {
          .ck-grid { grid-template-columns: 1fr; }
          .ck-fields { grid-template-columns: 1fr; }
        }
      `}</style>
    </div>
  );
}

function UpiCheckoutModal({
  event,
  tierName,
  quantity,
  order,
  remainingSeconds,
  attendeeName,
  attendeePhone,
  onClose,
}: {
  event: DiscoveryEvent;
  tierName: string;
  quantity: number;
  order: OrderInitiateResult;
  remainingSeconds: number;
  attendeeName: string;
  attendeePhone: string;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gatewayBusy, setGatewayBusy] = useState(false);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const hasRazorpayKey = Boolean(getRazorpayPublicKey());
  const totalInr = Math.round(order.amountPaise / 100);

  const upiIntent = useMemo(
    () =>
      buildUpiIntentUri({
        amountPaise: order.amountPaise,
        gatewayOrderId: order.gatewayOrderId,
        note: `${event.title} · ${tierName} x${quantity}`,
      }),
    [order.amountPaise, order.gatewayOrderId, event.title, tierName, quantity],
  );

  useEffect(() => {
    void QRCode.toCanvas(canvasRef.current, upiIntent, {
      width: 204,
      margin: 1,
      color: { dark: "#00FFA3", light: "#090D16" },
    }).catch(() => {});
  }, [upiIntent]);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  async function launchRazorpay() {
    setGatewayBusy(true);
    setGatewayNotice(null);
    try {
      const opened = await openRazorpayCheckout({
        amount: order.amountPaise,
        name: "tick8's",
        description: `${event.title} · ${tierName} × ${quantity}`,
        order_id: order.gatewayOrderId,
        prefill: {
          name: attendeeName,
          contact: attendeePhone,
        },
        theme: { color: "#00FFA3" },
        handler: () => {
          setGatewayNotice("Payment authorized. Waiting for webhook pass minting...");
        },
      });
      if (!opened) {
        setGatewayNotice("Scan the UPI QR or tap your UPI app below to pay.");
      }
    } catch {
      setGatewayNotice("Could not open Razorpay popup. Scan the UPI QR below instead.");
    } finally {
      setGatewayBusy(false);
    }
  }

  const holdExpired = remainingSeconds <= 0;
  const mins = Math.floor(remainingSeconds / 60).toString().padStart(2, "0");
  const secs = (remainingSeconds % 60).toString().padStart(2, "0");

  return (
    <div
      className="upi-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div role="dialog" aria-modal="true" aria-label="UPI payment" className="upi-panel">
        <button
          type="button"
          className="upi-close"
          aria-label="Cancel and release hold"
          onClick={onClose}
        >
          <X size={16} weight="bold" />
        </button>

        <div style={{ textAlign: "center", marginBottom: 14 }}>
          <div className="eyebrow">Razorpay · UPI</div>
          <div className="tabular" style={{ fontSize: 32, fontWeight: 800, color: "var(--mint)", margin: "4px 0" }}>
            ₹{totalInr.toLocaleString("en-IN")}
          </div>
          <p className="muted tabular" style={{ fontSize: 12 }}>
            {tierName} × {quantity} · {attendeeName}
          </p>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 12 }}>
          <span className="muted tabular">HOLD EXPIRES</span>
          <span className="tabular" style={{ color: holdExpired ? "var(--crimson)" : "var(--amber)", fontWeight: 700 }}>
            {holdExpired ? "EXPIRED" : `${mins}:${secs}`}
          </span>
        </div>

        {hasRazorpayKey && !holdExpired && (
          <div style={{ marginBottom: 12 }}>
            <ChamferedButton
              size="md"
              loading={gatewayBusy}
              onClick={() => void launchRazorpay()}
              style={{ width: "100%" }}
            >
              <Lightning size={15} weight="fill" />
              <span>Open Razorpay UPI</span>
            </ChamferedButton>
          </div>
        )}

        <div style={{ display: "grid", placeItems: "center", padding: 12, background: "#090D16", borderRadius: 10, border: "1px solid rgba(255,255,255,0.1)" }}>
          <canvas ref={canvasRef} width={204} height={204} aria-label="UPI QR code" />
        </div>

        <div className="upi-apps">
          {UPI_APP_TARGETS.map((app) => (
            <a
              key={app.name}
              href={`${app.scheme}?${upiIntent.split("?")[1] ?? ""}`}
              className="upi-app"
            >
              <DeviceMobile size={18} weight="fill" style={{ color: "var(--mint)" }} />
              <span>{app.name}</span>
            </a>
          ))}
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "var(--muted)", marginTop: 8 }}>
          <CheckCircle size={15} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
          <span>
            {gatewayNotice ??
              "Waiting for Razorpay UPI confirmation. Your pass opens automatically."}
          </span>
        </div>
      </div>
    </div>
  );
}
