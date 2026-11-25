"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  CalendarBlank,
  Check,
  Clock,
  Lightning,
  MapPin,
  ShareNetwork,
  ShieldCheck,
  Ticket,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import {
  getEventTiers,
  type DiscoveryEvent,
} from "../lib/demo-data";
import { EventCardGrid } from "./event-card-grid";

export function EventDetailView({
  event,
  relatedEvents,
}: {
  event: DiscoveryEvent;
  relatedEvents: DiscoveryEvent[];
}) {
  const tiers = getEventTiers(event);
  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedShare, setCopiedShare] = useState(false);
  const [nocModalOpen, setNocModalOpen] = useState(false);

  useEffect(() => {
    if (!nocModalOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setNocModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [nocModalOpen]);

  const selectedTier = tiers[selectedTierIdx] ?? tiers[0]!;
  const squadMinQty = selectedTier.squadMinQty ?? 4;
  const squadDiscountPct = selectedTier.squadDiscountPct ?? 15;
  const rawSubtotal = selectedTier.price * quantity;
  const squadDiscount =
    quantity >= squadMinQty && squadDiscountPct > 0
      ? Math.round((rawSubtotal * squadDiscountPct) / 100)
      : 0;
  const finalSubtotal = rawSubtotal - squadDiscount;

  const checkoutHref = `/checkout/${event.id}?tier=${selectedTierIdx}&qty=${quantity}`;
  const mapsQuery = encodeURIComponent(`${event.venue}, ${event.district}, ${event.state}`);

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({
          title: event.title,
          text: `${event.title} · ${event.dateLabel} at ${event.venue}`,
          url: shareUrl,
        });
        return;
      }
      if (navigator.clipboard && shareUrl) {
        await navigator.clipboard.writeText(shareUrl);
        setCopiedShare(true);
        window.setTimeout(() => setCopiedShare(false), 2200);
      }
    } catch {
      // User cancelled native share sheet
    }
  };

  const scrollToTickets = () => {
    document
      .getElementById("ticket-selector")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="event-detail-root">
      {/* ================= MOBILE HERO ARTWORK (100vw Edge-to-Edge) ================= */}
      <div className="mobile-hero-artwork show-mobile-block">
        <div className="mobile-artwork-image-wrap">
          <Image
            src={event.heroImage || event.cardImage}
            alt={event.title}
            fill
            sizes="100vw"
            priority
            style={{ objectFit: "cover", objectPosition: "center 30%" }}
          />

          <div className="mobile-artwork-scrim" aria-hidden="true" />

          <Link
            href="/search"
            className="mobile-back-floating-btn touch-target"
            aria-label="Back to discovery"
          >
            <ArrowLeft size={20} weight="bold" />
          </Link>

          <div className="mobile-hero-top-right">
            <span className="mobile-badge-accent tabular">
              {event.district} · {event.category}
            </span>
            <button
              type="button"
              onClick={handleShare}
              className="mobile-share-floating-btn touch-target"
              aria-label="Share event"
            >
              {copiedShare ? <Check size={18} weight="bold" /> : <ShareNetwork size={18} weight="bold" />}
            </button>
          </div>

          <div className="mobile-hero-overlay-text">
            <h1 className="mobile-hero-title display">{event.title}</h1>
            <div className="mobile-hero-meta-row">
              <span className="mobile-meta-item">
                <CalendarBlank size={14} weight="bold" style={{ color: "var(--amber)" }} />
                <span className="tabular">{event.dateLabel}</span>
              </span>
              <span className="mobile-meta-dot" />
              <span className="mobile-meta-item">
                <MapPin size={14} weight="fill" style={{ color: "var(--mint)" }} />
                <span>{event.venue}</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT SECTION ================= */}
      <section className="page-top section event-main-section">
        <div className="page-frame">
          {/* Desktop Breadcrumb + Share Bar */}
          <div className="desktop-top-bar hide-mobile">
            <nav aria-label="Breadcrumb" className="event-breadcrumb">
              <Link href="/" className="breadcrumb-link">Home</Link>
              <span aria-hidden="true">/</span>
              <Link
                href={`/search?category=${encodeURIComponent(event.category.toLowerCase())}`}
                className="breadcrumb-link"
              >
                {event.category}
              </Link>
              <span aria-hidden="true">/</span>
              <span className="breadcrumb-current">{event.title}</span>
            </nav>

            <button
              type="button"
              onClick={handleShare}
              className="share-event-btn"
            >
              {copiedShare ? (
                <>
                  <Check size={15} weight="bold" style={{ color: "var(--mint)" }} />
                  <span style={{ color: "var(--mint)" }}>Link copied</span>
                </>
              ) : (
                <>
                  <ShareNetwork size={15} weight="bold" />
                  <span>Share</span>
                </>
              )}
            </button>
          </div>

          {/* Desktop District / BookMyShow Split Hero Banner */}
          <div className="detail-hero-card hide-mobile">
            {/* Left: Crisp Full-Clarity Poster */}
            <div className="detail-poster-frame">
              <Image
                src={event.heroImage || event.cardImage}
                alt={`${event.title} artwork`}
                fill
                priority
                sizes="(max-width: 1200px) 50vw, 620px"
                style={{ objectFit: "cover", objectPosition: "center" }}
              />
              <div className="detail-poster-vignette" aria-hidden="true" />
              <div className="detail-poster-badges">
                <span className="detail-category-badge tabular">{event.category}</span>
                {event.offerLabel && (
                  <span className="detail-offer-badge tabular">{event.offerLabel}</span>
                )}
              </div>
            </div>

            {/* Right: Booking Summary Card */}
            <div className="detail-summary-panel">
              <div className="eyebrow" style={{ marginBottom: 8 }}>
                {event.district}, {event.state}
              </div>
              <h1 className="detail-hero-title display">{event.title}</h1>

              <div className="detail-meta-list">
                <div className="detail-meta-row">
                  <CalendarBlank size={18} weight="bold" style={{ color: "var(--amber)", flexShrink: 0 }} />
                  <div>
                    <div className="detail-meta-primary tabular">{event.dateLabel}</div>
                    <div className="detail-meta-sub">Gates open 45 mins before showtime</div>
                  </div>
                </div>

                <div className="detail-meta-row">
                  <MapPin size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
                  <div>
                    <div className="detail-meta-primary">{event.venue}</div>
                    <div className="detail-meta-sub">{event.district}, {event.state}</div>
                  </div>
                </div>

                <div className="detail-meta-row">
                  <ShieldCheck size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
                  <div>
                    <div className="detail-meta-primary">
                      {event.nocVerified ? (
                        <button
                          type="button"
                          onClick={() => setNocModalOpen(true)}
                          style={{
                            textAlign: "left",
                            textDecoration: "underline",
                            textDecorationColor: "rgba(0, 255, 163, 0.5)",
                            textUnderlineOffset: 3,
                            color: "#FFFFFF",
                            whiteSpace: "normal",
                          }}
                        >
                          SDO / Police NOC verified · View clearance
                        </button>
                      ) : (
                        "Offline-proof Ed25519 QR pass"
                      )}
                    </div>
                    <div className="detail-meta-sub">Scans at 0 kbps · Flat 2.5% transparent fee</div>
                  </div>
                </div>
              </div>

              <div className="detail-hero-cta-box">
                <div>
                  <div className="detail-price-eyebrow tabular">PASSES FROM</div>
                  <div className="detail-hero-price tabular">
                    ₹{event.priceInr}
                    <span className="detail-hero-onwards"> onwards</span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={scrollToTickets}
                  className="mint-button chamfer-button detail-book-now-btn"
                >
                  <span>Book Tickets</span>
                  <Lightning size={16} weight="fill" />
                </button>
              </div>
            </div>
          </div>

          {/* ================= 2-COLUMN BODY + STICKY TICKET SELECTOR ================= */}
          <div className="detail-body-grid">
            {/* Left Content Column */}
            <div className="detail-info-col">
              {/* About */}
              <div className="glass detail-card-block">
                <h2 className="detail-block-heading display">About the event</h2>
                <p className="detail-about-copy">{event.description}</p>
                <div className="detail-highlights-row">
                  <span className="highlight-pill">
                    <Ticket size={14} weight="fill" style={{ color: "var(--mint)" }} />
                    <span>Instant M-Ticket</span>
                  </span>
                  {squadDiscountPct > 0 && (
                    <span className="highlight-pill">
                      <UsersThree size={14} weight="fill" style={{ color: "var(--amber)" }} />
                      <span>
                        {squadDiscountPct}% Off on {squadMinQty}+ Squad Passes
                      </span>
                    </span>
                  )}
                  <span className="highlight-pill">
                    <Clock size={14} weight="bold" style={{ color: "var(--mint)" }} />
                    <span>15-Min Hold Lock</span>
                  </span>
                  {event.nocVerified && (
                    <button
                      type="button"
                      onClick={() => setNocModalOpen(true)}
                      className="highlight-pill"
                      style={{
                        borderColor: "rgba(0, 255, 163, 0.35)",
                        cursor: "pointer",
                        whiteSpace: "normal",
                      }}
                    >
                      <ShieldCheck size={14} weight="fill" style={{ color: "var(--mint)" }} />
                      <span>SDO / Police NOC Verified</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Lineup (Clickable like District!) */}
              <div className="detail-section-block">
                <div className="detail-block-header">
                  <h2 className="detail-block-heading display">Artist lineup</h2>
                  <span className="eyebrow">{event.performers.length} acts</span>
                </div>
                <div className="lineup-grid">
                  {event.performers.map((performer, index) => (
                    <Link
                      key={performer}
                      href={`/search?q=${encodeURIComponent(performer)}`}
                      className="glass lineup-card"
                    >
                      <div className="lineup-left">
                        <div className="lineup-avatar tabular">0{index + 1}</div>
                        <div>
                          <div className="display" style={{ fontSize: 15.5, fontWeight: 600 }}>
                            {performer}
                          </div>
                          <div className="muted" style={{ fontSize: 12, marginTop: 2 }}>
                            {index === 0 ? "Headliner" : index === 1 ? "Live set" : "Special guest"}
                          </div>
                        </div>
                      </div>
                      <ArrowUpRight size={16} weight="bold" style={{ color: "var(--muted)" }} />
                    </Link>
                  ))}
                </div>
              </div>

              {/* Venue & Entry Guidelines */}
              <div className="glass detail-card-block">
                <div className="detail-block-header" style={{ marginBottom: 12 }}>
                  <h2 className="detail-block-heading display">Venue &amp; gate guide</h2>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${mapsQuery}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="venue-maps-link"
                  >
                    <span>Open in Maps</span>
                    <ArrowUpRight size={13} weight="bold" />
                  </a>
                </div>
                <p style={{ fontSize: 14, color: "var(--ink)", fontWeight: 600, marginBottom: 4 }}>
                  {event.venue}
                </p>
                <p style={{ fontSize: 13, color: "var(--muted)", marginBottom: 14 }}>
                  {event.district}, {event.state}
                </p>
                <ul className="guidelines-list">
                  <li>Carry a valid photo ID matching the pass holder name for fast entry.</li>
                  <li>Passes rotate dynamically every 15 seconds — screenshots are rejected at the gate.</li>
                  <li>Works at 0 kbps once opened in your pass wallet before arriving at the venue.</li>
                </ul>
              </div>
            </div>

            {/* Right Column: Interactive Sticky Ticket Selector */}
            <aside id="ticket-selector" className="ticket-selector-aside" aria-label="Choose passes">
              <div className="ticket-selector-card">
                <div className="selector-head">
                  <h2 className="detail-block-heading display">
                    Select passes
                  </h2>
                </div>

                {/* Tier Radio Options */}
                <div className="selector-tiers-list" role="radiogroup" aria-label="Ticket tiers">
                  {tiers.map((tier, index) => {
                    const isSelected = index === selectedTierIdx;
                    return (
                      <button
                        key={tier.name}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        onClick={() => setSelectedTierIdx(index)}
                        className={`selector-tier-btn ${isSelected ? "selector-tier-active" : ""}`}
                      >
                        <div className="selector-tier-info">
                          <div className="selector-tier-name-row">
                            <span className="display" style={{ fontSize: 15.5, fontWeight: 700, color: "#FFFFFF" }}>
                              {tier.name}
                            </span>
                          </div>
                          <div className="selector-tier-note">{tier.note}</div>
                          <div className="selector-tier-seats tabular">{tier.seats}</div>
                        </div>

                        <div className="selector-tier-price-col">
                          <span className="tabular selector-tier-price">₹{tier.price}</span>
                          <span className="selector-tier-per">per pass</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Quantity Stepper */}
                <div className="selector-qty-row">
                  <div>
                    <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                      Number of passes
                    </div>
                    <div className="muted" style={{ fontSize: 11.5, marginTop: 2 }}>
                      {quantity >= squadMinQty
                        ? `Squad ${squadDiscountPct}% discount applied`
                        : `Add ${squadMinQty - quantity} more for ${squadDiscountPct}% squad rate`}
                    </div>
                  </div>

                  <div className="selector-stepper">
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease pass quantity"
                    >
                      −
                    </button>
                    <span className="stepper-val tabular" aria-live="polite">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      className="stepper-btn"
                      onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                      disabled={quantity >= 10}
                      aria-label="Increase pass quantity"
                    >
                      +
                    </button>
                  </div>
                </div>

                {/* Total & Primary CTA */}
                <div className="selector-total-box">
                  <div className="selector-total-row">
                    <span className="muted" style={{ fontSize: 13 }}>
                      {selectedTier.name} × {quantity}
                    </span>
                    <span className="tabular" style={{ fontSize: 13.5, color: "#FFFFFF" }}>
                      ₹{rawSubtotal}
                    </span>
                  </div>
                  {squadDiscount > 0 && (
                    <div className="selector-total-row">
                      <span style={{ fontSize: 12.5, color: "var(--mint)" }}>
                        Squad discount ({squadDiscountPct}%)
                      </span>
                      <span className="tabular" style={{ fontSize: 13, color: "var(--mint)" }}>
                        −₹{squadDiscount}
                      </span>
                    </div>
                  )}
                  <div className="selector-grand-row">
                    <span className="display" style={{ fontSize: 15, fontWeight: 700 }}>
                      Subtotal
                    </span>
                    <span className="tabular" style={{ fontSize: 20, fontWeight: 800, color: "var(--mint)" }}>
                      ₹{finalSubtotal}
                    </span>
                  </div>
                </div>

                <Link
                  href={checkoutHref}
                  className="mint-button chamfer-button selector-checkout-cta"
                >
                  <span>Proceed to Checkout · ₹{finalSubtotal}</span>
                  <Lightning size={16} weight="fill" />
                </Link>

                <p className="selector-guarantee tabular">
                  UPI · GPay · PhonePe · Paytm · Instant offline QR
                </p>
              </div>
            </aside>
          </div>

          {/* More from district */}
          {relatedEvents.length > 0 && (
            <div style={{ marginTop: 56 }}>
              <EventCardGrid
                events={relatedEvents}
                title={`More events around ${event.district}`}
              />
            </div>
          )}
        </div>
      </section>

      {/* ================= MOBILE STICKY BOTTOM ACTION DOCK ================= */}
      <aside className="mobile-bottom-action-dock" aria-label="Book pass dock">
        <div className="dock-left-meta">
          <div className="dock-price-row">
            <span className="dock-price-label tabular">{selectedTier.name.toUpperCase()} × {quantity}</span>
            <span className="dock-price-value tabular">₹{finalSubtotal}</span>
          </div>
          <div className="dock-availability-pill tabular">
            <span className="dock-pulse-indicator" aria-hidden="true" />
            <span className="dock-tier-title">{selectedTier.seats}</span>
          </div>
        </div>

        <Link
          href={checkoutHref}
          className="dock-book-cta-btn touch-target"
          aria-label={`Proceed to checkout for ${event.title}`}
        >
          <span>Book now</span>
          <Lightning size={16} weight="fill" />
        </Link>
      </aside>

      {nocModalOpen && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 300,
            background: "rgba(4, 7, 13, 0.78)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setNocModalOpen(false);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-label="SDO and Police NOC verification"
            style={{
              position: "relative",
              width: "100%",
              maxWidth: 440,
              padding: 24,
              background: "var(--surface-l2)",
              border: "1px solid rgba(0, 255, 163, 0.28)",
              clipPath: "var(--chamfer)",
            }}
          >
            <button
              type="button"
              onClick={() => setNocModalOpen(false)}
              aria-label="Close clearance dialog"
              style={{
                position: "absolute",
                top: 12,
                right: 12,
                width: 44,
                height: 44,
                display: "grid",
                placeItems: "center",
                borderRadius: 8,
                background: "rgba(9, 13, 22, 0.65)",
                border: "1px solid rgba(255, 255, 255, 0.12)",
              }}
            >
              <X size={16} weight="bold" />
            </button>

            <div className="eyebrow" style={{ marginBottom: 8 }}>
              Clearance verified · {event.district}
            </div>
            <h2 className="display" style={{ fontSize: 20, fontWeight: 700, margin: "0 0 10px" }}>
              SDO &amp; Local Police NOC
            </h2>
            <p className="muted" style={{ fontSize: 13.5, lineHeight: 1.6, marginBottom: 16 }}>
              The organizer for <strong>{event.title}</strong> has filed venue capacity, fire exit, and sound compliance records with the district administration for{" "}
              <strong>{event.venue}</strong>.
            </p>
            <div
              className="tabular"
              style={{
                display: "grid",
                gap: 8,
                padding: 14,
                borderRadius: 8,
                background: "rgba(9, 13, 22, 0.72)",
                border: "1px solid rgba(255, 255, 255, 0.08)",
                fontSize: 12,
                color: "var(--secondary)",
              }}
            >
              <div>STATUS · APPROVED FOR ENTRY</div>
              <div>GATE PROTOCOL · OFFLINE ED25519 TOTP</div>
              <div>VENUE · {event.venue.toUpperCase()}</div>
            </div>
          </div>
        </div>
      )}

      <style>{`
        .event-detail-root {
          width: 100%;
          overflow-x: clip;
        }

        .desktop-top-bar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 18px;
        }

        .event-breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 13px;
          color: var(--muted);
          min-width: 0;
        }

        .breadcrumb-link {
          color: var(--muted);
          transition: color 150ms ease;
          white-space: nowrap;
        }

        .breadcrumb-link:hover {
          color: var(--mint);
        }

        .breadcrumb-current {
          color: var(--ink);
          font-weight: 500;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .share-event-btn {
          min-height: 38px;
          padding: 0 14px;
          border-radius: 8px;
          background: rgba(18, 26, 43, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--ink);
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 13px;
          font-weight: 500;
          flex-shrink: 0;
        }

        .share-event-btn:hover {
          border-color: rgba(255, 255, 255, 0.28);
        }

        /* BookMyShow + District Split Hero Card */
        .detail-hero-card {
          display: grid;
          grid-template-columns: 1.25fr 0.95fr;
          gap: 28px;
          background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.1);
          clip-path: polygon(0 0, calc(100% - 18px) 0, 100% 18px, 100% 100%, 0 100%);
          border-radius: 14px 0 14px 14px;
          padding: 20px;
          align-items: stretch;
        }

        .detail-poster-frame {
          position: relative;
          width: 100%;
          min-height: 340px;
          aspect-ratio: 16 / 10;
          border-radius: 10px;
          overflow: hidden;
          background: #0D1424;
        }

        .detail-poster-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(9, 13, 22, 0.25) 0%, rgba(9, 13, 22, 0) 45%, rgba(9, 13, 22, 0.45) 100%);
        }

        .detail-poster-badges {
          position: absolute;
          top: 14px;
          left: 14px;
          z-index: 2;
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .detail-category-badge {
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(9, 13, 22, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          font-size: 11px;
          font-weight: 600;
          backdrop-filter: blur(8px);
        }

        .detail-offer-badge {
          padding: 4px 10px;
          border-radius: 6px;
          background: rgba(0, 255, 163, 0.16);
          border: 1px solid rgba(0, 255, 163, 0.45);
          color: var(--mint);
          font-size: 11px;
          font-weight: 700;
          backdrop-filter: blur(8px);
        }

        .detail-summary-panel {
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 8px 6px;
        }

        .detail-hero-title {
          font-size: clamp(1.9rem, 3.2vw, 2.75rem);
          font-weight: 800;
          line-height: 1.08;
          letter-spacing: -0.03em;
          color: #FFFFFF;
          margin: 0 0 20px;
        }

        .detail-meta-list {
          display: grid;
          gap: 14px;
          margin-bottom: 24px;
        }

        .detail-meta-row {
          display: flex;
          align-items: flex-start;
          gap: 12px;
        }

        .detail-meta-primary {
          font-size: 14px;
          font-weight: 600;
          color: var(--ink);
        }

        .detail-meta-sub {
          font-size: 12px;
          color: var(--muted);
          margin-top: 2px;
        }

        .detail-hero-cta-box {
          margin-top: auto;
          padding-top: 18px;
          border-top: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
        }

        .detail-price-eyebrow {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: var(--muted);
        }

        .detail-hero-price {
          font-size: 24px;
          font-weight: 800;
          color: var(--mint);
        }

        .detail-hero-onwards {
          font-size: 12px;
          font-weight: 500;
          color: var(--muted);
        }

        .detail-book-now-btn {
          min-height: 48px;
          padding: 0 24px;
          font-size: 14px;
          font-weight: 700;
        }

        /* 2-Column Body + Sticky Ticket Selector */
        .detail-body-grid {
          display: grid;
          grid-template-columns: 1.15fr 0.85fr;
          gap: 32px;
          margin-top: 32px;
          align-items: start;
        }

        .detail-info-col {
          display: grid;
          gap: 24px;
        }

        .detail-card-block {
          padding: 22px 24px;
        }

        .detail-section-block {
          display: grid;
          gap: 14px;
        }

        .detail-block-header {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
        }

        .detail-block-heading {
          font-size: 20px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 0;
          letter-spacing: -0.02em;
        }

        .detail-about-copy {
          margin-top: 10px;
          color: var(--secondary);
          font-size: 14.5px;
          line-height: 1.65;
        }

        .detail-highlights-row {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          margin-top: 16px;
        }

        .highlight-pill {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border-radius: 6px;
          background: rgba(9, 13, 22, 0.6);
          border: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 12px;
          color: var(--ink);
        }

        .lineup-grid {
          display: grid;
          gap: 10px;
        }

        .lineup-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px 18px;
          min-height: 58px;
          transition: border-color 150ms ease, transform 150ms ease;
        }

        .lineup-card:hover {
          border-color: rgba(0, 255, 163, 0.4);
          transform: translateX(2px);
        }

        .lineup-left {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .lineup-avatar {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.35);
          color: var(--mint);
          display: grid;
          place-items: center;
          font-size: 12px;
          font-weight: 700;
          flex-shrink: 0;
        }

        .venue-maps-link {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 12.5px;
          font-weight: 600;
          color: var(--mint);
        }

        .guidelines-list {
          padding-left: 18px;
          display: grid;
          gap: 8px;
          font-size: 13px;
          color: var(--muted);
          line-height: 1.55;
        }

        /* Sticky Ticket Selector */
        .ticket-selector-aside {
          position: sticky;
          top: 128px;
        }

        .ticket-selector-card {
          background: rgba(14, 22, 36, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.12);
          clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);
          border-radius: 12px 0 12px 12px;
          padding: 22px;
          display: grid;
          gap: 16px;
        }

        .selector-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 12px;
        }

        .selector-live-badge {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 4px 8px;
          border-radius: 4px;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.35);
          color: var(--mint);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 0.06em;
        }

        .selector-tiers-list {
          display: grid;
          gap: 10px;
        }

        .selector-tier-btn {
          width: 100%;
          text-align: left;
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(9, 13, 22, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          white-space: normal;
          transition: border-color 150ms ease, background 150ms ease;
        }

        .selector-tier-btn:hover {
          border-color: rgba(255, 255, 255, 0.24);
        }

        .selector-tier-active {
          border-color: rgba(0, 255, 163, 0.65) !important;
          background: rgba(0, 255, 163, 0.09) !important;
        }

        .selector-tier-info {
          min-width: 0;
        }

        .selector-tier-name-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }

        .selector-best-tag {
          font-size: 9.5px;
          font-weight: 700;
          padding: 2px 6px;
          border-radius: 4px;
          background: rgba(255, 184, 0, 0.14);
          color: var(--amber);
          letter-spacing: 0.05em;
        }

        .selector-tier-note {
          font-size: 12px;
          color: var(--muted);
          margin-top: 3px;
        }

        .selector-tier-seats {
          font-size: 11px;
          color: var(--amber);
          margin-top: 4px;
          font-weight: 500;
        }

        .selector-tier-price-col {
          text-align: right;
          flex-shrink: 0;
        }

        .selector-tier-price {
          display: block;
          font-size: 18px;
          font-weight: 800;
          color: var(--mint);
        }

        .selector-tier-per {
          font-size: 10.5px;
          color: var(--muted);
        }

        .selector-qty-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 12px 14px;
          border-radius: 10px;
          background: rgba(9, 13, 22, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .selector-stepper {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .stepper-btn {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          background: rgba(18, 26, 43, 0.9);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #FFFFFF;
          font-size: 18px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .stepper-val {
          min-width: 24px;
          text-align: center;
          font-size: 15px;
          font-weight: 700;
          color: #FFFFFF;
        }

        .selector-total-box {
          display: grid;
          gap: 6px;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .selector-total-row,
        .selector-grand-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
        }

        .selector-grand-row {
          padding-top: 6px;
          margin-top: 2px;
          border-top: 1px dashed rgba(255, 255, 255, 0.12);
        }

        .selector-checkout-cta {
          width: 100%;
          min-height: 48px;
          font-size: 14px;
          font-weight: 700;
        }

        .selector-guarantee {
          text-align: center;
          font-size: 10.5px;
          color: var(--muted);
          letter-spacing: 0.04em;
        }

        /* Mobile Hero Artwork */
        .mobile-hero-artwork {
          width: 100%;
          position: relative;
        }

        .mobile-artwork-image-wrap {
          position: relative;
          width: 100%;
          height: 300px;
          overflow: hidden;
        }

        .mobile-artwork-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(9, 13, 22, 0.2) 0%, rgba(9, 13, 22, 0.45) 42%, #090D16 100%);
          z-index: 1;
        }

        .mobile-back-floating-btn,
        .mobile-share-floating-btn {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(9, 13, 22, 0.8);
          border: 1px solid rgba(255, 255, 255, 0.18);
          backdrop-filter: blur(12px);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          touch-action: manipulation;
          box-shadow: 0 4px 14px rgba(0, 0, 0, 0.6);
        }

        .mobile-back-floating-btn {
          position: absolute;
          top: 14px;
          left: 14px;
          z-index: 10;
        }

        .mobile-hero-top-right {
          position: absolute;
          top: 14px;
          right: 14px;
          z-index: 10;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .mobile-badge-accent {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 4px;
          background: rgba(9, 13, 22, 0.85);
          border: 1px solid rgba(0, 255, 163, 0.4);
          color: #00FFA3;
          font-family: var(--font-mono, monospace);
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.06em;
          backdrop-filter: blur(8px);
        }

        .mobile-hero-overlay-text {
          position: absolute;
          bottom: 12px;
          left: 16px;
          right: 16px;
          z-index: 2;
        }

        .mobile-hero-title {
          font-size: clamp(1.75rem, 6.2vw, 2.4rem);
          font-weight: 800;
          color: #FFFFFF;
          line-height: 1.05;
          letter-spacing: -0.04em;
          margin: 0 0 8px;
          text-shadow: 0 2px 12px rgba(0, 0, 0, 0.8);
        }

        .mobile-hero-meta-row {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
          font-size: 12px;
          color: #CBD5E1;
        }

        .mobile-meta-item {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-weight: 600;
        }

        .mobile-meta-dot {
          width: 3px;
          height: 3px;
          border-radius: 50%;
          background: #8B9BB4;
        }

        /* Mobile Sticky Bottom Dock */
        .mobile-bottom-action-dock {
          display: none;
        }

        @media (max-width: 900px) {
          .detail-body-grid {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .ticket-selector-aside {
            position: static;
          }
        }

        @media (max-width: 768px) {
          .event-main-section {
            padding-top: 12px !important;
            padding-bottom: 96px !important;
          }

          .mobile-bottom-action-dock {
            display: flex !important;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 95;
            background: rgba(9, 13, 22, 0.96);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border-top: 1px solid rgba(255, 255, 255, 0.12);
            padding: 10px 16px max(14px, env(safe-area-inset-bottom, 0px));
            align-items: center;
            justify-content: space-between;
            gap: 16px;
            box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.7);
          }

          .dock-left-meta {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-width: 0;
          }

          .dock-price-row {
            display: flex;
            align-items: baseline;
            gap: 6px;
          }

          .dock-price-label {
            font-family: var(--font-mono, monospace);
            font-size: 9.5px;
            font-weight: 700;
            letter-spacing: 0.06em;
            color: #8B9BB4;
          }

          .dock-price-value {
            color: var(--mint, #00FFA3);
            font-size: 20px;
            font-weight: 800;
            letter-spacing: -0.02em;
          }

          .dock-availability-pill {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 11px;
            color: #FFB800;
            font-weight: 500;
          }

          .dock-pulse-indicator {
            width: 5px;
            height: 5px;
            border-radius: 50%;
            background: #FFB800;
          }

          .dock-tier-title {
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .dock-book-cta-btn {
            min-height: 46px;
            padding: 0 22px;
            background: var(--mint, #00FFA3);
            color: #090D16;
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: 13.5px;
            font-weight: 700;
            clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            flex-shrink: 0;
            touch-action: manipulation;
          }
        }
      `}</style>
    </div>
  );
}
