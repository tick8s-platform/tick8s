"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import QRCode from "qrcode";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import {
  CaretDown,
  CaretUp,
  CheckCircle,
  DeviceMobile,
  Lightning,
  LockKey,
  ShieldCheck,
  Tag,
  X,
} from "@phosphor-icons/react";
import { TabularPrice } from "@tick8s/ui";
import { Button } from "@/components/ui/button";
import { getEventTiers, type DiscoveryEvent } from "../lib/demo-data";
import {
  fetchDigitalPass,
  fetchOrderPasses,
  fetchOrderStatus,
  initiateOrder,
  releaseOrderHold,
  type OrderInitiateResult,
} from "../lib/api";
import { useClerkSession } from "../lib/clerk-session-context";
import {
  mapDigitalPassToOfflineRecord,
  saveOfflinePass,
  saveOfflinePasses,
} from "../lib/offline-db";
import { extractIndianMobileDigits, toIndianE164 } from "../lib/phone";
import { usePreferences } from "../lib/preferences-context";
import { loadLocalProfile } from "../lib/profile-store";
import {
  PROMO_CATALOG,
  UPI_APP_TARGETS,
  buildUpiIntentUri,
  computeClientOrderBreakdown,
  formatInrFromPaise,
  getRazorpayPublicKey,
  openRazorpayCheckout,
} from "../lib/razorpay";
import { IndianPhoneInput } from "./indian-phone-input";

export function CheckoutEngine({
  event,
  initialTierIndex = 0,
  initialQuantity = 1,
  loading = false,
}: {
  event: DiscoveryEvent;
  initialTierIndex?: number;
  initialQuantity?: number;
  loading?: boolean;
}) {
  const router = useRouter();
  const session = useClerkSession();
  const { activePromoCode, setActivePromoCode, savedUpis, socialImpact } =
    usePreferences();
  const tiers = useMemo(() => getEventTiers(event), [event]);

  const [tierIndex, setTierIndex] = useState(
    Math.max(0, Math.min(tiers.length - 1, initialTierIndex)),
  );
  const [quantity, setQuantity] = useState(
    Math.max(1, Math.min(10, initialQuantity)),
  );
  const [name, setName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [promoDraft, setPromoDraft] = useState("");
  const [status, setStatus] = useState<
    "idle" | "holding" | "error" | "confirmed"
  >("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<OrderInitiateResult | null>(
    null,
  );
  const [remaining, setRemaining] = useState(15 * 60);
  const [isDrawerExpanded, setIsDrawerExpanded] = useState(false);

  // Hydrate attendee details & any pre-applied promo code from Offers Hub
  useEffect(() => {
    const local = loadLocalProfile();
    setName((prev) => prev || session.fullName || local.fullName || "");
    const rawPhone = session.phone || local.phone || "";
    if (rawPhone) {
      setPhoneDigits((prev) => prev || extractIndianMobileDigits(rawPhone));
    }
  }, [session.fullName, session.phone]);

  useEffect(() => {
    if (activePromoCode) {
      setPromoDraft(activePromoCode);
    }
  }, [activePromoCode]);

  const tier = tiers[tierIndex] ?? tiers[0]!;
  const maxOrderQty = Math.min(10, tier.maxPerOrder ?? 10, Math.max(1, tier.passesLeft));
  const squadMinQty = tier.squadMinQty ?? 4;
  const squadDiscountPct = tier.squadDiscountPct ?? 15;

  const breakdown = computeClientOrderBreakdown({
    unitPriceInr: tier.price,
    quantity,
    squadMinQty,
    squadDiscountPct,
    promoCode: activePromoCode,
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
            const batch = await fetchOrderPasses(activeOrder.orderId, token);
            await saveOfflinePasses(
              batch.passes.map(mapDigitalPassToOfflineRecord),
            );
          } catch {
            try {
              const pass = await fetchDigitalPass(firstTicketId, token);
              await saveOfflinePass(mapDigitalPassToOfflineRecord(pass));
            } catch {
              // Pass vault page will re-fetch if Dexie pre-cache missed
            }
          }
          router.push(
            result.ticketIds.length > 1
              ? `/orders/${activeOrder.orderId}/passes`
              : `/tickets/${firstTicketId}`,
          );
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

  const checkoutRedirectUrl = `/checkout/${event.id}?tier=${tierIndex}&qty=${quantity}`;
  const isGuest = session.clerkEnabled && session.isLoaded && !session.isSignedIn;

  const handleReserve = useCallback(async () => {
    setErrorMsg(null);
    if (session.clerkEnabled && !session.isSignedIn) {
      session.openSignIn(checkoutRedirectUrl);
      return;
    }

    const trimmedName = name.trim();
    const normalizedPhone = toIndianE164(phoneDigits);

    if (trimmedName.length < 2) {
      setErrorMsg("Enter your full name as shown on your photo ID.");
      return;
    }
    if (!normalizedPhone) {
      setErrorMsg("Enter a valid 10-digit Indian WhatsApp mobile number.");
      return;
    }

    const token = await session.getToken();
    if (!token) {
      setErrorMsg(
        "Sign in with your email or Google account to lock your 15-minute ticket hold.",
      );
      if (session.clerkEnabled) session.openSignIn(checkoutRedirectUrl);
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
          ...(breakdown.appliedPromoCode
            ? { promoCode: breakdown.appliedPromoCode }
            : {}),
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
  }, [name, phoneDigits, session, event.id, tier.id, quantity, breakdown.appliedPromoCode, checkoutRedirectUrl]);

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
    <Tick8sSkeleton
      name="checkout-engine"
      loading={loading}
      select="viewport"
      snapshotConfig={{ excludeSelectors: [".ck-mobile-dock", "[data-no-skeleton]"] }}
    >
      <div className="ck-root">
      <div className="ck-header">
        <div>
          <h1 className="ck-title display">Checkout</h1>
          <p className="ck-subtitle">
            {event.title} · <span className="tabular">{event.dateLabel}</span> ·{" "}
            {event.district}
          </p>
        </div>
        <Button
          variant="secondary"
          size="lg"
          className="hide-mobile"
          render={<Link href={`/events/${event.slug}`} />}
        >
          Back to event
        </Button>
      </div>

      {isGuest && (
        <div className="ck-auth-banner">
          <div className="ck-auth-copy">
            <LockKey size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
            <div>
              <strong>Sign in to finalize booking &amp; issue M-tickets</strong>
              <p className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                Your 15-minute seat hold, WhatsApp pass alerts, offline QR vault, and GST invoice are linked to your account.
              </p>
            </div>
          </div>
          <Button
            variant="default"
            size="lg"
            onClick={() => session.openSignIn(checkoutRedirectUrl)}
          >
            Login / Register
          </Button>
        </div>
      )}

      <div className="ck-grid">
        <div className="ck-left">
          {/* 1. Tier Selector */}
          <section className="ck-card" aria-label="Ticket tier">
            <div className="display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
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
                    <div className="tabular" style={{ fontSize: 18, fontWeight: 700, color: "var(--mint)" }}>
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
            <div className="display" style={{ fontSize: 16, fontWeight: 700, marginBottom: 12 }}>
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
                <IndianPhoneInput
                  id="attendee-phone"
                  valueDigits={phoneDigits}
                  onChangeDigits={setPhoneDigits}
                  placeholder="9876543210"
                  required
                />
              </div>
            </div>

            <div className="ck-trust-line">
              <ShieldCheck size={16} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
              <span>
                {isGuest
                  ? "Sign in to link WhatsApp ticket delivery, booking alerts, and 15-second rotating QR passes to your account."
                  : "15-second rotating Ed25519 QR activates automatically after UPI confirmation."}
              </span>
            </div>
          </section>

          {/* 4. Promo Code & Impact Perks */}
          <section className="ck-card" aria-label="Offers and community impact">
            <div className="ck-promo-head">
              <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>
                4 · Promo code &amp; perks
              </div>
              <Link href="/offers" className="ck-inline-link">
                Browse offers
              </Link>
            </div>

            <form
              className="ck-promo-row"
              onSubmit={(e) => {
                e.preventDefault();
                const cleaned = promoDraft.trim().toUpperCase();
                setActivePromoCode(cleaned || null);
              }}
            >
              <input
                type="text"
                value={promoDraft}
                onChange={(e) => setPromoDraft(e.target.value.toUpperCase())}
                placeholder="Enter promo code (e.g. CAMPUS20)"
                aria-label="Promo code"
                className="ck-input tabular"
                maxLength={20}
              />
              {activePromoCode && promoDraft === activePromoCode ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="xl"
                  className="shrink-0"
                  onClick={() => {
                    setPromoDraft("");
                    setActivePromoCode(null);
                  }}
                >
                  Clear
                </Button>
              ) : (
                <Button
                  type="submit"
                  variant="default"
                  size="xl"
                  className="shrink-0"
                >
                  Apply
                </Button>
              )}
            </form>

            <div className="ck-promo-chips">
              {Object.keys(PROMO_CATALOG).map((code) => {
                const isSelected = activePromoCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      if (isSelected) {
                        setPromoDraft("");
                        setActivePromoCode(null);
                      } else {
                        setPromoDraft(code);
                        setActivePromoCode(code);
                      }
                    }}
                    className={`ck-promo-chip tabular ${isSelected ? "is-active" : ""}`}
                  >
                    {code}
                  </button>
                );
              })}
            </div>

            {breakdown.promoNotice && (
              <p className="ck-promo-note">{breakdown.promoNotice}</p>
            )}

            {socialImpact.checkoutRoundUp && (
              <div className="ck-impact-strip">
                <span>
                  Social Tick8&apos;s pledge active:{" "}
                  <strong className="tabular" style={{ color: "var(--mint)" }}>
                    +₹{socialImpact.roundUpAmountInr}
                  </strong>{" "}
                  for{" "}
                  {socialImpact.preferredCause === "children"
                    ? "children's learning kits"
                    : socialImpact.preferredCause === "animals"
                      ? "street animal care"
                      : "children & street animal care"}{" "}
                  (₹0 added at UPI gateway until micro-grant settlement opens).
                </span>
                <Link href="/social" className="ck-inline-link">
                  Edit
                </Link>
              </div>
            )}
          </section>
        </div>

        {/* Desktop Perforated Ticket Stub Summary */}
        <aside className="ck-summary hide-mobile" aria-label="Order summary">
          <div className="ck-summary-head">
            <span className="display" style={{ fontSize: 15, fontWeight: 700 }}>Order summary</span>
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
                <span>
                  {breakdown.discountSource === "promo" && breakdown.appliedPromoCode
                    ? `Promo (${breakdown.appliedPromoCode})`
                    : `Squad discount (${squadDiscountPct}%)`}
                </span>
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

          <Button
            variant="default"
            size="xl"
            className="w-full"
            loading={status === "holding"}
            onClick={() => void handleReserve()}
          >
            {isGuest ? <LockKey size={16} weight="fill" /> : <Lightning size={16} weight="fill" />}
            <span>
              {isGuest
                ? `Sign in to Pay ${formatInrFromPaise(breakdown.totalPaise)}`
                : `Pay ${formatInrFromPaise(breakdown.totalPaise)} via UPI`}
            </span>
          </Button>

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
                <span>
                  {breakdown.discountSource === "promo" && breakdown.appliedPromoCode
                    ? `Promo (${breakdown.appliedPromoCode})`
                    : `Squad (${squadDiscountPct}%)`}
                </span>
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
            <div style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)" }}>Total</div>
            <div className="tabular" style={{ fontSize: 20, fontWeight: 700, color: "var(--mint)" }}>
              {formatInrFromPaise(breakdown.totalPaise)}
            </div>
          </div>

          <div style={{ display: "flex", gap: 8 }}>
            <Button
              variant="default"
              size="lg"
              loading={status === "holding"}
              onClick={() => void handleReserve()}
            >
              <span>{isGuest ? "Sign in" : "Pay UPI"}</span>
              {isGuest ? <LockKey size={15} weight="fill" /> : <Lightning size={15} weight="fill" />}
            </Button>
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
          attendeePhone={toIndianE164(phoneDigits) || `+91${phoneDigits}`}
          savedUpis={savedUpis}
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
        .ck-input:focus {
          outline: none;
          border-color: var(--mint);
          box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.16);
        }
        .ck-trust-line { display: flex; align-items: center; gap: 8px; margin-top: 14px; font-size: 12.5px; color: var(--muted); }
        .ck-promo-head { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 12px; }
        .ck-inline-link { color: var(--mint); font-size: 12.5px; font-weight: 600; }
        .ck-promo-row { display: flex; gap: 10px; align-items: center; }
        .ck-promo-chips { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 10px; }
        .ck-promo-chip {
          min-height: 40px; padding: 0 12px; border-radius: 8px; font-size: 12px; font-weight: 600;
          background: rgba(9, 13, 22, 0.72); border: 1px solid rgba(255, 255, 255, 0.12); color: var(--secondary);
          transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
        }
        .ck-promo-chip:hover { border-color: rgba(0, 255, 163, 0.45); color: var(--ink); }
        .ck-promo-chip.is-active {
          border-color: var(--mint); color: var(--mint); background: rgba(0, 255, 163, 0.1);
        }
        .ck-promo-note { margin: 10px 0 0; font-size: 12.5px; color: var(--amber); }
        .ck-impact-strip {
          margin-top: 14px; padding-top: 12px; border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex; justify-content: space-between; align-items: center; gap: 12px;
          font-size: 12.5px; color: var(--secondary); line-height: 1.5;
        }
        .upi-saved-strip {
          display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-bottom: 12px;
          padding: 10px 12px; border-radius: 8px;
          background: rgba(0, 255, 163, 0.06); border: 1px solid rgba(0, 255, 163, 0.22);
        }
        .upi-saved-pill {
          display: inline-flex; align-items: center; gap: 6px; font-size: 11.5px; font-weight: 600;
          padding: 4px 9px; border-radius: 6px;
          background: rgba(9, 13, 22, 0.75); border: 1px solid rgba(255, 255, 255, 0.14);
          color: var(--ink);
        }
        .upi-saved-pill.is-default { border-color: var(--mint); color: var(--mint); }
        .ck-summary {
          position: sticky; top: 84px; padding: 22px; border-radius: 12px;
          background: rgba(14, 22, 36, 0.92); border: 1px solid rgba(255, 255, 255, 0.1);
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
          background: #090d16;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
        }
        .ck-mobile-toggle { display: flex; justify-content: space-between; align-items: center; width: 100%; min-height: 44px; margin-bottom: 6px; }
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
          border-radius: 12px; padding: 24px;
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
          .ck-input { font-size: 16px; }
          .ck-promo-chip, .upi-saved-pill { min-height: 44px; }
          .ck-root:has(input:focus) .ck-mobile-dock { display: none !important; }
        }
      `}</style>
      </div>
    </Tick8sSkeleton>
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
  savedUpis,
  onClose,
}: {
  event: DiscoveryEvent;
  tierName: string;
  quantity: number;
  order: OrderInitiateResult;
  remainingSeconds: number;
  attendeeName: string;
  attendeePhone: string;
  savedUpis: Array<{ id: string; upiId: string; appLabel: string; isDefault: boolean }>;
  onClose: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gatewayBusy, setGatewayBusy] = useState(false);
  const [gatewayNotice, setGatewayNotice] = useState<string | null>(null);
  const [copiedVpa, setCopiedVpa] = useState<string | null>(null);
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
          <div style={{ fontSize: 12, fontWeight: 600, color: "var(--muted)" }}>Razorpay · UPI</div>
          <div className="tabular" style={{ fontSize: 32, fontWeight: 700, color: "var(--mint)", margin: "4px 0" }}>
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

        {savedUpis.length > 0 && (
          <div className="upi-saved-strip" aria-label="Saved 1-tap UPI IDs">
            <span className="muted" style={{ fontSize: 11, width: "100%" }}>
              Saved 1-tap UPI handles (tap to copy):
            </span>
            {savedUpis.map((method) => (
              <button
                key={method.id}
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(method.upiId).catch(() => {});
                  setCopiedVpa(method.upiId);
                  window.setTimeout(() => {
                    setCopiedVpa((cur) => (cur === method.upiId ? null : cur));
                  }, 1800);
                }}
                className={`upi-saved-pill tabular ${method.isDefault ? "is-default" : ""}`}
              >
                <span>
                  {method.appLabel}: {method.upiId}
                </span>
                {copiedVpa === method.upiId && <span>Copied</span>}
              </button>
            ))}
          </div>
        )}

        {hasRazorpayKey && !holdExpired && (
          <div style={{ marginBottom: 12 }}>
            <Button
              variant="default"
              size="lg"
              className="w-full"
              loading={gatewayBusy}
              onClick={() => void launchRazorpay()}
            >
              <Lightning size={15} weight="fill" />
              <span>Open Razorpay UPI</span>
            </Button>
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
