"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Check, Copy, Crown, LockSimple } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import type { DiscoveryEvent } from "../lib/demo-data";
import { buildSignInUrl, useClerkSession } from "../lib/clerk-session-context";
import { usePreferences } from "../lib/preferences-context";
import { loadLocalOrders, loadLocalProfile } from "../lib/profile-store";
import { GuestLockGate } from "./guest-lock-gate";

interface OfferCoupon {
  code: string;
  title: string;
  discountLabel: string;
  description: string;
  category: "Student" | "UPI Cashback" | "Squad";
  eligibility: string;
  minSpendInr: number;
}

const ACTIVE_OFFERS: readonly OfferCoupon[] = [
  {
    code: "CAMPUS20",
    title: "Verified college and coaching discount",
    discountLabel: "20% off",
    description:
      "Valid across college fests, comedy nights, and open-air concerts in Sasaram, Dehri-on-Sone, Gaya, and Patna.",
    category: "Student",
    eligibility: "Verified student roll ID",
    minSpendInr: 199,
  },
  {
    code: "UPI50",
    title: "Instant UPI route cashback",
    discountLabel: "₹50 back",
    description:
      "Flat ₹50 cashback when checking out through saved 1-tap UPI handles via Razorpay Route.",
    category: "UPI Cashback",
    eligibility: "First 2 UPI checkouts monthly",
    minSpendInr: 399,
  },
  {
    code: "SQUAD4",
    title: "Squad group pass bonus",
    discountLabel: "15% off",
    description:
      "Book 4 or more passes together in a single UPI checkout for automatic 15% squad savings.",
    category: "Squad",
    eligibility: "4 or more passes in one order",
    minSpendInr: 799,
  },
  {
    code: "SASARAM10",
    title: "Home ground district promo",
    discountLabel: "10% off",
    description:
      "Hyperlocal discount for Rohtas and Magadh cultural evenings, dandiya nights, and stadium shows.",
    category: "UPI Cashback",
    eligibility: "Sasaram & neighbouring districts",
    minSpendInr: 149,
  },
];

export function OffersHubView({ events }: { events: DiscoveryEvent[] }) {
  const session = useClerkSession();
  const { activePromoCode, setActivePromoCode } = usePreferences();
  const [filter, setFilter] = useState<"All" | OfferCoupon["category"]>("All");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [studentVerified, setStudentVerified] = useState(false);
  const [paidBookingsCount, setPaidBookingsCount] = useState(0);

  const isGuest = session.clerkEnabled && !session.isSignedIn;

  useEffect(() => {
    if (isGuest) {
      setStudentVerified(false);
      setPaidBookingsCount(0);
      return;
    }
    const profile = loadLocalProfile();
    setStudentVerified(profile.studentVerificationStatus === "verified");
    const orders = loadLocalOrders();
    setPaidBookingsCount(orders.filter((o) => o.status === "Paid").length);
  }, [isGuest]);

  const filteredOffers =
    filter === "All"
      ? ACTIVE_OFFERS
      : ACTIVE_OFFERS.filter((offer) => offer.category === filter);

  const offerEvents = events.filter((event) => Boolean(event.offerLabel)).slice(0, 4);

  async function handleCopy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      // Clipboard blocked in restricted browser contexts
    }
    setCopiedCode(code);
    window.setTimeout(() => {
      setCopiedCode((cur) => (cur === code ? null : cur));
    }, 2200);
  }

  return (
    <div className="off-root">
      <header className="off-header">
        <div>
          <h1 className="display off-h1">Offers and coupons</h1>
          <p className="muted off-lead">
            Student discounts, UPI cashback, and squad promos that stack directly on top of our 6–7% platform split.
          </p>
        </div>

        <div className="off-student-line">
          <span className="muted">Student &amp; Member Perks</span>
          {isGuest ? (
            <>
              <span className="tabular" style={{ color: "var(--muted)", display: "inline-flex", alignItems: "center", gap: 5 }}>
                <LockSimple size={13} weight="bold" aria-hidden="true" />
                <span>Sign in required</span>
              </span>
              <Link
                href={buildSignInUrl("/profile?tab=rewards")}
                className="off-inline-link"
              >
                Login / Register
              </Link>
            </>
          ) : (
            <>
              <span className="tabular" style={{ color: studentVerified ? "var(--mint)" : "var(--ink)" }}>
                {studentVerified ? "Verified (CAMPUS20 active)" : "Unverified"}
              </span>
              <Link href="/profile?tab=rewards" className="off-inline-link">
                {studentVerified ? "Manage perks" : "Verify roll ID"}
              </Link>
            </>
          )}
        </div>
      </header>

      {/* Underline Filter Tabs */}
      <div className="off-tabs-bar">
        <div className="off-tabs" role="tablist" aria-label="Filter offers">
          {(["All", "Student", "UPI Cashback", "Squad"] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={filter === cat}
              onClick={() => setFilter(cat)}
              className={`off-tab ${filter === cat ? "is-active" : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {activePromoCode && (
          <div className="off-applied-note tabular">
            <span>Active checkout code: {activePromoCode}</span>
            <button
              type="button"
              onClick={() => setActivePromoCode(null)}
              className="off-clear-btn"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Ruled Coupon Ledger */}
      <div className="off-ledger">
        {filteredOffers.map((offer) => {
          const isApplied = activePromoCode === offer.code;
          const isCopied = copiedCode === offer.code;
          return (
            <article key={offer.code} className="off-row">
              <div className="off-row-discount">
                <div className="tabular off-discount-num">{offer.discountLabel}</div>
                <div className="muted off-min-spend tabular">Min ₹{offer.minSpendInr}</div>
              </div>

              <div className="off-row-body">
                <div className="off-row-title-line">
                  <h2 className="display off-row-title">{offer.title}</h2>
                  <span className="muted off-row-cat">{offer.category}</span>
                </div>
                <p className="muted off-row-desc">{offer.description}</p>
                <div className="muted off-row-elig">{offer.eligibility}</div>
              </div>

              <div className="off-row-actions">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={() => void handleCopy(offer.code)}
                  className="tabular"
                  aria-label={`Copy promo code ${offer.code}`}
                >
                  <span>{offer.code}</span>
                  {isCopied ? (
                    <Check size={14} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                  ) : (
                    <Copy size={14} weight="regular" aria-hidden="true" />
                  )}
                </Button>

                <Button
                  size="lg"
                  variant={isApplied ? "secondary" : "default"}
                  onClick={() => setActivePromoCode(isApplied ? null : offer.code)}
                >
                  {isApplied ? "Applied" : "Apply"}
                </Button>
              </div>
            </article>
          );
        })}
      </div>

      {/* Personal Rewards & Member Status (Account-Locked for Guests) */}
      <section id="rewards" aria-label="Personal Rewards and Member Status" style={{ scrollMarginTop: 88 }}>
        {isGuest ? (
          <GuestLockGate
            compact
            title="Sign in to view your Personal Rewards & Member Perks"
            description="General promo codes above can be browsed freely, while Member loyalty milestones, Student ID verification (CAMPUS20), and account-linked vouchers require signing in."
            redirectPath="/profile?tab=rewards"
          />
        ) : (
          <div className="off-rewards-card">
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Crown size={22} weight="fill" style={{ color: "var(--amber)", flexShrink: 0 }} aria-hidden="true" />
              <div>
                <div className="display" style={{ fontSize: 16, fontWeight: 700 }}>
                  Tick8&apos;s {paidBookingsCount >= 5 ? "Regular" : paidBookingsCount >= 2 ? "Priority" : "Member"} Status
                </div>
                <div className="muted tabular" style={{ fontSize: 12.5, marginTop: 2 }}>
                  {paidBookingsCount} completed booking{paidBookingsCount === 1 ? "" : "s"} ·{" "}
                  {studentVerified ? "CAMPUS20 student tier active" : "Verify Student ID for 20% off campus drops"}
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              size="lg"
              render={<Link href="/profile?tab=rewards" />}
            >
              Open Rewards Hub
            </Button>
          </div>
        )}
      </section>

      {/* Eligible Events */}
      {offerEvents.length > 0 && (
        <section className="off-events-section" aria-label="Events with active offers">
          <div className="off-events-head">
            <h2 className="display off-h2">Eligible events</h2>
            <Link href="/search?offers=true" className="off-inline-link">
              View all discounted shows
            </Link>
          </div>

          <div className="off-events-list">
            {offerEvents.map((event) => (
              <Link key={event.id} href={`/events/${event.slug}`} className="off-event-row">
                <Image
                  src={event.cardImage}
                  width={64}
                  height={64}
                  alt={event.title}
                  className="off-event-thumb"
                />
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div className="display off-event-title">{event.title}</div>
                  <div className="muted off-event-meta">
                    {event.venueName}, {event.district}
                  </div>
                </div>
                <div className="off-event-right tabular">
                  <span style={{ color: "var(--mint)" }}>{event.offerLabel}</span>
                  <span className="muted">₹{event.priceInr}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <style>{`
        .off-root {
          display: grid;
          gap: 32px;
        }
        .off-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 24px;
          flex-wrap: wrap;
        }
        .off-h1 {
          font-size: clamp(1.85rem, 3.8vw, 2.65rem);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.025em;
          margin: 0 0 12px;
        }
        .off-lead {
          font-size: 15px;
          line-height: 1.6;
          max-width: 560px;
          margin: 0;
        }
        .off-student-line {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          padding: 12px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 13px;
        }
        .off-inline-link {
          color: var(--mint);
          font-weight: 600;
          font-size: 13px;
          min-height: 44px;
          padding: 0 6px;
          display: inline-flex;
          align-items: center;
        }
        .off-tabs-bar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 16px;
          flex-wrap: wrap;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .off-tabs {
          display: flex;
          gap: 16px;
          overflow-x: auto;
        }
        .off-tab {
          min-width: 44px;
          min-height: 44px;
          padding: 0 6px;
          font-size: 14px;
          font-weight: 500;
          color: var(--muted);
          border-bottom: 2px solid transparent;
          margin-bottom: -1px;
        }
        .off-tab.is-active {
          color: var(--ink);
          font-weight: 600;
          border-bottom-color: var(--mint);
        }
        .off-applied-note {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          font-size: 12.5px;
          color: var(--mint);
          padding-bottom: 8px;
        }
        .off-clear-btn {
          min-height: 44px;
          padding: 0 8px;
          display: inline-flex;
          align-items: center;
          color: var(--muted);
          font-size: 12.5px;
          text-decoration: underline;
        }
        .off-ledger {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .off-row {
          display: grid;
          grid-template-columns: 124px 1fr auto;
          align-items: center;
          gap: 24px;
          padding: 20px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .off-discount-num {
          font-size: 20px;
          font-weight: 700;
          color: var(--mint);
        }
        .off-min-spend {
          font-size: 12px;
          margin-top: 4px;
        }
        .off-row-body {
          display: grid;
          gap: 4px;
        }
        .off-row-title-line {
          display: flex;
          align-items: baseline;
          gap: 12px;
          flex-wrap: wrap;
        }
        .off-row-title {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
        }
        .off-row-cat {
          font-size: 12px;
        }
        .off-row-desc {
          font-size: 13.5px;
          line-height: 1.55;
          margin: 0;
        }
        .off-row-elig {
          font-size: 12px;
        }
        .off-row-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .off-code-copy {
          min-height: 44px;
          padding: 0 12px;
          border-radius: 6px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          background: rgba(255, 255, 255, 0.03);
          color: var(--ink);
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .off-code-copy:hover {
          border-color: rgba(255, 255, 255, 0.28);
        }
        .off-rewards-card {
          padding: 20px;
          border-radius: 10px;
          background: rgba(18, 26, 43, 0.75);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          flex-wrap: wrap;
        }
        .off-events-section {
          display: grid;
          gap: 16px;
          padding-top: 8px;
        }
        .off-events-head {
          display: flex;
          justify-content: space-between;
          align-items: baseline;
          gap: 12px;
          flex-wrap: wrap;
        }
        .off-h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0;
        }
        .off-events-list {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .off-event-row {
          display: flex;
          align-items: center;
          gap: 16px;
          padding: 14px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .off-event-row:hover .off-event-title {
          color: var(--mint);
        }
        .off-event-thumb {
          width: 64px;
          height: 64px;
          object-fit: cover;
          border-radius: 6px;
          flex-shrink: 0;
        }
        .off-event-title {
          font-size: 15px;
          font-weight: 600;
        }
        .off-event-meta {
          font-size: 13px;
          margin-top: 2px;
        }
        .off-event-right {
          display: flex;
          flex-direction: column;
          align-items: flex-end;
          gap: 2px;
          font-size: 12.5px;
          flex-shrink: 0;
        }
        @media (max-width: 720px) {
          .off-row {
            grid-template-columns: 1fr;
            gap: 12px;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
