"use client";

import Image from "next/image";
import Link from "next/link";
import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  BookmarkSimple,
  CalendarBlank,
  CaretDown,
  CaretLeft,
  CaretRight,
  Check,
  Clock,
  DeviceMobile,
  FileText,
  FirstAid,
  Hourglass,
  IdentificationCard,
  Images,
  Info,
  Lightning,
  MapPin,
  Minus,
  Plus,
  Question,
  ShareNetwork,
  ShieldCheck,
  Tag,
  Translate,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import "./event-pass/pass-tokens.css";
import "./event-detail-view.css";
import {
  PassHighlightCards,
  type PassHighlightItem,
} from "./event-pass/pass-highlight-cards";
import {
  PassGalleryGrid,
  type PassGalleryImage,
} from "./event-pass/pass-gallery-grid";
import { PassOrganizerCard } from "./event-pass/pass-organizer-card";
import {
  artistByName,
  getEventTiers,
  resolveArtistSlug,
  type DiscoveryEvent,
} from "../lib/demo-data";
import {
  deriveEventFacilities,
  deriveEventFaqs,
  deriveEventHighlights,
  deriveEventLanguages,
  deriveGateRules,
  deriveScheduleSteps,
  formatDurationLabel,
  formatGatesOpenLabel,
  getEventGallery,
} from "../lib/event-detail-helpers";
import { useClerkSession } from "../lib/clerk-session-context";
import { loadSavedEventIds, saveSavedEventIds } from "../lib/profile-store";
import { EventCardGrid } from "./event-card-grid";

type ActiveModal =
  | null
  | "noc"
  | "schedule"
  | "mticket"
  | "facilities"
  | "rules"
  | "faq"
  | "terms"
  | "lineup"
  | "mobile-sheet";

function DetailDialog({
  open,
  title,
  eyebrow,
  onClose,
  maxWidth = 500,
  children,
}: {
  open: boolean;
  title: string;
  eyebrow?: string;
  onClose: () => void;
  maxWidth?: number;
  children: ReactNode;
}) {
  const headingId = useId();
  if (!open) return null;

  return (
    <div
      className="ed-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="ed-modal-panel"
        style={{ maxWidth }}
      >
        <div className="ed-modal-head">
          <div>
            {eyebrow && <div className="ed-modal-eyebrow">{eyebrow}</div>}
            <h2 id={headingId} className="ed-modal-title display">
              {title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="ed-modal-close"
            aria-label={`Close ${title}`}
          >
            <X size={18} weight="bold" aria-hidden="true" />
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

export function EventDetailView({
  event,
  relatedEvents,
  organizerEventCount = 1,
  loading = false,
}: {
  event: DiscoveryEvent;
  relatedEvents: DiscoveryEvent[];
  organizerEventCount?: number;
  loading?: boolean;
}) {
  const session = useClerkSession();
  const isGuest = session.clerkEnabled && !session.isSignedIn;
  const tiers = getEventTiers(event);

  const [selectedTierIdx, setSelectedTierIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedShare, setCopiedShare] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [aboutExpanded, setAboutExpanded] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveModal>(null);
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [heroImgLoaded, setHeroImgLoaded] = useState(false);
  const [scrolledPastHero, setScrolledPastHero] = useState(false);

  const heroParallaxRef = useRef<HTMLDivElement | null>(null);
  const heroScrollScrimRef = useRef<HTMLDivElement | null>(null);

  const durationLabel = useMemo(
    () => formatDurationLabel(event.startsAt, event.endsAt),
    [event.startsAt, event.endsAt],
  );
  const gatesOpenLabel = useMemo(
    () => formatGatesOpenLabel(event.startsAt),
    [event.startsAt],
  );
  const scheduleSteps = useMemo(() => deriveScheduleSteps(event), [event]);
  const languagesLabel = useMemo(
    () =>
      event.languages && event.languages.length > 0
        ? event.languages.slice(0, 4).join(", ")
        : deriveEventLanguages(event.performers),
    [event.languages, event.performers],
  );
  const highlights = useMemo<PassHighlightItem[]>(
    () =>
      (event.highlightNotes && event.highlightNotes.length > 0
        ? event.highlightNotes.map((item, idx) => ({
            id: `hl-${idx}`,
            label: item.label,
            detail: item.detail,
          }))
        : deriveEventHighlights(event, tiers)
      ).map((item, idx) => ({
        ...item,
        tone: idx % 2 === 1 ? "warm" : "mint",
      })),
    [event, tiers],
  );
  const galleryImages = useMemo<PassGalleryImage[]>(() => {
    const urls = getEventGallery(event);
    return urls.map((src, idx) => ({
      src,
      alt: `${event.title} photo ${idx + 1}`,
    }));
  }, [event]);
  const facilities = useMemo(
    () =>
      event.facilities && event.facilities.length > 0
        ? event.facilities.map((f, idx) => ({
            id: `fac-${idx}`,
            title: f.title,
            ...(f.note ? { note: f.note } : {}),
          }))
        : deriveEventFacilities(event),
    [event],
  );
  const gateRules = useMemo(
    () =>
      event.gateRules && event.gateRules.length > 0
        ? event.gateRules
        : deriveGateRules(event),
    [event],
  );
  const faqs = useMemo(
    () =>
      event.faqs && event.faqs.length > 0
        ? event.faqs.map((f, idx) => ({
            id: `faq-${idx}`,
            question: f.question,
            answer: f.answer,
          }))
        : deriveEventFaqs(event, tiers),
    [event, tiers],
  );

  useEffect(() => {
    if (isGuest) {
      setIsSaved(false);
      return;
    }
    setIsSaved(loadSavedEventIds().includes(event.id));
  }, [event.id, isGuest]);

  // Mobile scroll-linked parallax + appbar transition (60fps via refs + rAF)
  useEffect(() => {
    if (typeof window === "undefined") return;
    let rafId = 0;
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const updateScrollEffects = () => {
      rafId = 0;
      const isMobile = window.innerWidth <= 768;
      const y = Math.max(0, window.scrollY);
      setScrolledPastHero(isMobile && y > 180);

      if (heroParallaxRef.current) {
        if (isMobile && !reducedMotion) {
          const offset = Math.max(-44, -y * 0.14);
          heroParallaxRef.current.style.transform = `translate3d(0, ${offset}px, 0) scale(1.02)`;
        } else {
          heroParallaxRef.current.style.transform = "";
        }
      }

      if (heroScrollScrimRef.current) {
        heroScrollScrimRef.current.style.opacity = isMobile
          ? String(Math.min(0.84, y / 240))
          : "0";
      }
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateScrollEffects);
      }
    };

    updateScrollEffects();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", updateScrollEffects, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", updateScrollEffects);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  const anyOverlayOpen = activeModal !== null || lightboxIndex !== null;

  useEffect(() => {
    if (!anyOverlayOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setActiveModal(null);
        setLightboxIndex(null);
      } else if (lightboxIndex !== null && galleryImages.length > 1) {
        if (e.key === "ArrowRight") {
          setLightboxIndex((prev) =>
            prev === null ? null : (prev + 1) % galleryImages.length,
          );
        } else if (e.key === "ArrowLeft") {
          setLightboxIndex((prev) =>
            prev === null
              ? null
              : (prev - 1 + galleryImages.length) % galleryImages.length,
          );
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [anyOverlayOpen, lightboxIndex, galleryImages.length]);

  const handleToggleSave = () => {
    if (isGuest) {
      session.openSignIn(`/events/${event.slug}`);
      return;
    }
    const existing = loadSavedEventIds();
    const next = existing.includes(event.id)
      ? existing.filter((id) => id !== event.id)
      : [event.id, ...existing];
    saveSavedEventIds(next);
    setIsSaved(next.includes(event.id));
  };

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
      // User dismissed native share sheet
    }
  };

  const selectedTier = tiers[selectedTierIdx] ?? tiers[0]!;
  const maxSelectableQty = Math.min(10, selectedTier.maxPerOrder ?? 10);
  const clampedQty = Math.min(quantity, maxSelectableQty);
  const squadMinQty = selectedTier.squadMinQty ?? 4;
  const squadDiscountPct = selectedTier.squadDiscountPct ?? 15;
  const rawSubtotal = selectedTier.price * clampedQty;
  const squadDiscount =
    clampedQty >= squadMinQty && squadDiscountPct > 0
      ? Math.round((rawSubtotal * squadDiscountPct) / 100)
      : 0;
  const finalSubtotal = rawSubtotal - squadDiscount;
  const checkoutHref = `/checkout/${event.id}?tier=${selectedTierIdx}&qty=${clampedQty}`;
  const mapsQuery = encodeURIComponent(
    `${event.venue}, ${event.district}, ${event.state}`,
  );
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const shouldClampDescription = event.description.length > 150;
  const primaryPoster = event.heroImage || event.cardImage;
  const activeLightboxImage =
    lightboxIndex !== null
      ? (galleryImages[lightboxIndex] ?? {
          src: primaryPoster,
          alt: event.title,
        })
      : null;

  const renderTierOptions = () => (
    <div className="ed-tiers-list" role="radiogroup" aria-label="Ticket tiers">
      {tiers.map((tier, index) => {
        const isSelected = index === selectedTierIdx;
        const isLowStock = tier.passesLeft > 0 && tier.passesLeft <= 40;
        return (
          <button
            key={tier.name}
            type="button"
            role="radio"
            aria-checked={isSelected}
            onClick={() => {
              setSelectedTierIdx(index);
              const nextMax = Math.min(10, tier.maxPerOrder ?? 10);
              if (quantity > nextMax) setQuantity(nextMax);
            }}
            className={`ed-tier-btn ${isSelected ? "ed-tier-btn--active" : ""}`}
          >
            <span className="ed-tier-radio" aria-hidden="true">
              {isSelected && <Check size={11} weight="bold" />}
            </span>

            <span className="ed-tier-info">
              <span className="ed-tier-name-row">
                <span className="ed-tier-name display">{tier.name}</span>
                {isLowStock && (
                  <span className="ed-tier-urgency tabular">
                    {tier.passesLeft} left
                  </span>
                )}
              </span>
              <span className="ed-tier-note">{tier.note}</span>
            </span>

            <span className="ed-tier-price-col">
              <span className="ed-tier-price tabular">₹{tier.price}</span>
            </span>
          </button>
        );
      })}
    </div>
  );

  const renderQuantityStepper = () => (
    <div className="ed-qty-row">
      <div>
        <div className="ed-qty-label display">Passes</div>
        <div className="ed-qty-hint">
          {squadDiscountPct > 0
            ? clampedQty >= squadMinQty
              ? `${squadDiscountPct}% squad rate applied`
              : `Add ${squadMinQty - clampedQty} more for ${squadDiscountPct}% off`
            : `Up to ${maxSelectableQty} per order`}
        </div>
      </div>

      <div className="ed-stepper">
        <button
          type="button"
          className="ed-stepper-btn"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={clampedQty <= 1}
          aria-label="Decrease pass quantity"
        >
          <Minus size={14} weight="bold" aria-hidden="true" />
        </button>
        <span className="ed-stepper-val tabular" aria-live="polite">
          {clampedQty}
        </span>
        <button
          type="button"
          className="ed-stepper-btn"
          onClick={() => setQuantity((q) => Math.min(maxSelectableQty, q + 1))}
          disabled={clampedQty >= maxSelectableQty}
          aria-label="Increase pass quantity"
        >
          <Plus size={14} weight="bold" aria-hidden="true" />
        </button>
      </div>
    </div>
  );

  const renderTotalsAndCheckout = () => (
    <>
      <div className="ed-total-box">
        <div className="ed-total-row">
          <span>
            {selectedTier.name} × {clampedQty}
          </span>
          <span className="tabular ed-total-val">₹{rawSubtotal}</span>
        </div>
        {squadDiscount > 0 && (
          <div className="ed-total-row ed-total-row--discount">
            <span>Squad discount ({squadDiscountPct}%)</span>
            <span className="tabular">−₹{squadDiscount}</span>
          </div>
        )}
        <div className="ed-grand-row">
          <span className="display">Total</span>
          <span className="ed-grand-price tabular">₹{finalSubtotal}</span>
        </div>
      </div>

      <Button
        variant="default"
        size="xl"
        className="w-full justify-between px-4"
        render={<Link href={checkoutHref} />}
      >
        <span className="flex items-center gap-2">
          <span>Proceed to Checkout</span>
          <Lightning size={16} weight="fill" aria-hidden="true" />
        </span>
        <span className="tabular">₹{finalSubtotal}</span>
      </Button>

      <p className="ed-guarantee tabular">
        UPI · GPay · PhonePe · Offline gate pass
      </p>
    </>
  );

  return (
    <Tick8sSkeleton
      name="event-detail-view"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: [
          ".ed-hero-scrim",
          ".ed-hero-scroll-scrim",
          ".ed-hero-backdrop",
          ".ed-hero-stage img",
          "[data-no-skeleton]",
        ],
      }}
    >
      <div className="ed-root">
        {/* ================= MOBILE FLOATING OVERLAY APP BAR ================= */}
        <div
          className={`ed-mobile-appbar ${
            scrolledPastHero ? "ed-mobile-appbar--scrolled" : ""
          }`}
        >
          <div className="ed-mobile-appbar-left">
            <Link
              href="/search"
              className="ed-circle-btn"
              aria-label="Back to discovery"
            >
              <ArrowLeft size={19} weight="bold" aria-hidden="true" />
            </Link>
            <span
              className="ed-mobile-appbar-title"
              style={{
                opacity: scrolledPastHero ? 1 : 0,
                transform: scrolledPastHero
                  ? "translateY(0)"
                  : "translateY(4px)",
              }}
            >
              {event.title}
            </span>
          </div>

          <div className="ed-mobile-appbar-right">
            <button
              type="button"
              onClick={handleToggleSave}
              className={`ed-circle-btn ${isSaved ? "ed-circle-btn--saved" : ""}`}
              aria-label={isSaved ? "Remove from saved events" : "Save event"}
              aria-pressed={isSaved}
            >
              <BookmarkSimple
                size={18}
                weight={isSaved ? "fill" : "bold"}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              onClick={handleShare}
              className="ed-circle-btn"
              aria-label="Share event"
            >
              {copiedShare ? (
                <Check
                  size={18}
                  weight="bold"
                  style={{ color: "var(--pass-accent)" }}
                  aria-hidden="true"
                />
              ) : (
                <ShareNetwork size={18} weight="bold" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* ================= MAIN PASS CANVAS ================= */}
        <section className="ed-main-section">
          <div className="ed-page-frame">
            {/* Desktop & Tablet Top Breadcrumb + Actions */}
            <div className="ed-desktop-topbar hide-mobile">
              <nav aria-label="Breadcrumb" className="ed-breadcrumb">
                <Link href="/" className="ed-breadcrumb-link">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <Link
                  href={`/search?category=${encodeURIComponent(event.category.toLowerCase())}`}
                  className="ed-breadcrumb-link"
                >
                  {event.category}
                </Link>
                <span aria-hidden="true">/</span>
                <span className="ed-breadcrumb-current">{event.title}</span>
              </nav>

              <div className="ed-topbar-actions">
                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handleToggleSave}
                  aria-pressed={isSaved}
                >
                  <BookmarkSimple
                    size={15}
                    weight={isSaved ? "fill" : "bold"}
                    style={isSaved ? { color: "var(--pass-accent)" } : undefined}
                    aria-hidden="true"
                  />
                  <span
                    style={isSaved ? { color: "var(--pass-accent)" } : undefined}
                  >
                    {isGuest ? "Save" : isSaved ? "Saved" : "Save"}
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="secondary"
                  size="lg"
                  onClick={handleShare}
                >
                  {copiedShare ? (
                    <>
                      <Check
                        size={15}
                        weight="bold"
                        style={{ color: "var(--pass-accent)" }}
                        aria-hidden="true"
                      />
                      <span style={{ color: "var(--pass-accent)" }}>
                        Link copied
                      </span>
                    </>
                  ) : (
                    <>
                      <ShareNetwork size={15} weight="bold" aria-hidden="true" />
                      <span>Share</span>
                    </>
                  )}
                </Button>
              </div>
            </div>

            {/* Unified Responsive Pass Grid */}
            <div className="ed-body-grid">
              {/* LEFT COLUMN: Cover Hero + Overlapping Frosted Sheet + Pass Sections */}
              <div className="ed-left-col">
                <div className="ed-hero-stage">
                  <div
                    className="ed-hero-backdrop"
                    style={{ backgroundImage: `url(${primaryPoster})` }}
                    aria-hidden="true"
                  />
                  <span
                    data-no-skeleton=""
                    aria-hidden="true"
                    className="tick8s-sk-bar tick8s-sk-bar--surface tick8s-hero-shimmer"
                    data-loaded={heroImgLoaded || undefined}
                  />
                  <div
                    ref={heroParallaxRef}
                    style={{ position: "absolute", inset: 0 }}
                  >
                    <Image
                      src={primaryPoster}
                      alt={event.title}
                      fill
                      priority
                      fetchPriority="high"
                      sizes="(max-width: 768px) 100vw, (max-width: 1024px) 92vw, 760px"
                      onLoad={() => setHeroImgLoaded(true)}
                      onError={() => setHeroImgLoaded(true)}
                      className="ed-hero-img"
                    />
                  </div>
                  <div className="ed-hero-scrim" aria-hidden="true" />
                  <div
                    ref={heroScrollScrimRef}
                    className="ed-hero-scroll-scrim"
                    aria-hidden="true"
                  />

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="ed-poster-expand"
                  >
                    <Images size={15} weight="bold" aria-hidden="true" />
                    <span>Expand poster</span>
                  </button>
                </div>

                {/* Overlapping Frosted-Glass Title Header + Graphite Pass Sheet */}
                <div className="ed-sheet-wrap">
                  <header className="pass-glass-header ed-glass-header">
                    <div className="pass-pill-row">
                      <span className="pass-pill">{event.category}</span>
                      <span className="pass-pill">{event.district}</span>
                      {event.offerLabel && (
                        <span className="pass-pill pass-pill--mint">
                          {event.offerLabel}
                        </span>
                      )}
                      {event.nocVerified && (
                        <button
                          type="button"
                          onClick={() => setActiveModal("noc")}
                          className="pass-pill pass-pill--amber pass-pill--interactive"
                        >
                          <ShieldCheck
                            size={13}
                            weight="fill"
                            aria-hidden="true"
                          />
                          <span>NOC Verified</span>
                        </button>
                      )}
                    </div>

                    <h1 className="ed-title display">{event.title}</h1>

                    <div className="ed-date-kicker">
                      <span className="tabular">{event.dateLabel}</span>
                      <span className="hide-mobile" aria-hidden="true">
                        ·
                      </span>
                      <span className="ed-date-kicker-venue hide-mobile">
                        {event.venue}
                        {typeof event.distanceKm === "number"
                          ? ` (${event.distanceKm} km away)`
                          : ""}
                      </span>
                    </div>
                  </header>

                  <div className="ed-sheet-content">
                    {/* Mobile & Tablet Quick-Action Icon-Tile Rows (Desktop puts these in sticky Right Rail) */}
                    <div className="ed-inline-specs">
                      <div className="ed-pass-rows">
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ed-pass-row"
                          aria-label={`Open ${event.venue} in Google Maps`}
                        >
                          <span className="pass-icon-tile" aria-hidden="true">
                            <MapPin size={19} weight="regular" />
                          </span>
                          <span className="ed-pass-row-text">
                            <span className="ed-pass-row-primary block">
                              {event.venue}
                            </span>
                            <span className="ed-pass-row-secondary block">
                              {event.district}, {event.state}
                              {typeof event.distanceKm === "number"
                                ? ` · ${event.distanceKm} km away`
                                : ""}
                            </span>
                          </span>
                          <ArrowUpRight
                            size={17}
                            weight="bold"
                            className="ed-pass-row-chevron"
                            aria-hidden="true"
                          />
                        </a>

                        {gatesOpenLabel && (
                          <button
                            type="button"
                            onClick={() => setActiveModal("schedule")}
                            className="ed-pass-row"
                          >
                            <span className="pass-icon-tile" aria-hidden="true">
                              <Clock size={19} weight="regular" />
                            </span>
                            <span className="ed-pass-row-text">
                              <span className="ed-pass-row-primary block">
                                Gates open at {gatesOpenLabel}
                              </span>
                              <span className="ed-pass-row-secondary block">
                                {durationLabel
                                  ? `Duration ${durationLabel} · View full timeline`
                                  : "View full schedule and timeline"}
                              </span>
                            </span>
                            <CaretRight
                              size={17}
                              weight="bold"
                              className="ed-pass-row-chevron"
                              aria-hidden="true"
                            />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => setActiveModal("mticket")}
                          className="ed-pass-row"
                        >
                          <span
                            className="pass-icon-tile pass-icon-tile--mint"
                            aria-hidden="true"
                          >
                            <DeviceMobile size={19} weight="regular" />
                          </span>
                          <span className="ed-pass-row-text">
                            <span className="ed-pass-row-primary block">
                              M-Ticket · Works offline at gate
                            </span>
                            <span className="ed-pass-row-secondary block">
                              15-min checkout hold · Dynamic QR pass
                            </span>
                          </span>
                          <Info
                            size={17}
                            weight="regular"
                            className="ed-pass-row-chevron"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>

                    {/* Contour-Ribbon Highlights Carousel / Grid */}
                    <section
                      className="ed-section"
                      aria-label="Event highlights"
                    >
                      <div className="ed-highlights-edge">
                        <PassHighlightCards items={highlights} layout="rail" />
                      </div>
                    </section>

                    {/* About the Event */}
                    <section
                      className="ed-section"
                      aria-labelledby="ed-about-heading"
                    >
                      <h2
                        id="ed-about-heading"
                        className="ed-section-heading display"
                      >
                        About the event
                      </h2>
                      <p
                        className={`ed-about-copy ${
                          shouldClampDescription && !aboutExpanded
                            ? "ed-about-copy--clamped"
                            : ""
                        }`}
                      >
                        {event.description}
                      </p>
                      {shouldClampDescription && (
                        <button
                          type="button"
                          onClick={() => setAboutExpanded((prev) => !prev)}
                          className="ed-inline-toggle"
                          aria-expanded={aboutExpanded}
                        >
                          <span>{aboutExpanded ? "Show less" : "Read more"}</span>
                          <CaretDown
                            size={14}
                            weight="bold"
                            className={aboutExpanded ? "ed-rotate-180" : undefined}
                            aria-hidden="true"
                          />
                        </button>
                      )}
                    </section>

                    {/* Lineup */}
                    {event.performers.length > 0 && (
                      <section
                        className="ed-section"
                        aria-labelledby="ed-lineup-heading"
                      >
                        <div className="ed-section-head-row">
                          <h2
                            id="ed-lineup-heading"
                            className="ed-section-heading display"
                          >
                            Lineup
                          </h2>
                          {event.performers.length > 4 ? (
                            <button
                              type="button"
                              onClick={() => setActiveModal("lineup")}
                              className="ed-text-action"
                            >
                              <span>View all ({event.performers.length})</span>
                              <CaretRight
                                size={14}
                                weight="bold"
                                aria-hidden="true"
                              />
                            </button>
                          ) : (
                            <span className="ed-section-count tabular">
                              {event.performers.length}{" "}
                              {event.performers.length === 1 ? "act" : "acts"}
                            </span>
                          )}
                        </div>

                        <div className="ed-lineup-list">
                          {event.performers
                            .slice(0, 4)
                            .map((performer, index) => {
                              const artistSlug = resolveArtistSlug(performer);
                              const artistData = artistByName(performer);
                              const roleLabel =
                                artistData?.roleTitle ??
                                (index === 0
                                  ? "Headliner"
                                  : index === 1
                                    ? "Live set"
                                    : "Special guest");
                              const initials =
                                artistData?.initials ??
                                performer
                                  .split(" ")
                                  .map((part) => part[0])
                                  .join("")
                                  .slice(0, 2)
                                  .toUpperCase();

                              return (
                                <Link
                                  key={performer}
                                  href={`/artists/${artistSlug}`}
                                  className="ed-artist-row"
                                  aria-label={`Open ${performer} artist profile`}
                                >
                                  <div className="ed-artist-avatar">
                                    {artistData?.image ? (
                                      <Image
                                        src={artistData.image}
                                        alt={performer}
                                        width={48}
                                        height={48}
                                        style={{
                                          width: "100%",
                                          height: "100%",
                                          objectFit: "cover",
                                        }}
                                      />
                                    ) : (
                                      <span
                                        className="ed-artist-initials display"
                                        aria-hidden="true"
                                      >
                                        {initials}
                                      </span>
                                    )}
                                  </div>

                                  <div className="ed-artist-info">
                                    <div className="ed-artist-name display">
                                      {performer}
                                    </div>
                                    <div className="ed-artist-role">
                                      {roleLabel}
                                      {artistData?.setDuration
                                        ? ` · ${artistData.setDuration}`
                                        : ""}
                                    </div>
                                  </div>

                                  <ArrowUpRight
                                    size={16}
                                    weight="bold"
                                    className="ed-artist-chevron"
                                    aria-hidden="true"
                                  />
                                </Link>
                              );
                            })}
                        </div>
                      </section>
                    )}

                    {/* Gallery */}
                    {galleryImages.length > 0 && (
                      <section
                        className="ed-section"
                        aria-labelledby="ed-gallery-heading"
                      >
                        <div className="ed-section-head-row">
                          <h2
                            id="ed-gallery-heading"
                            className="ed-section-heading display"
                          >
                            Gallery
                          </h2>
                          <span className="ed-section-count tabular">
                            {galleryImages.length}{" "}
                            {galleryImages.length === 1 ? "photo" : "photos"}
                          </span>
                        </div>
                        <PassGalleryGrid
                          images={galleryImages}
                          onSelectIndex={(idx) => setLightboxIndex(idx)}
                        />
                      </section>
                    )}

                    {/* Facilities & Entry Setup */}
                    <section
                      className="ed-section"
                      aria-labelledby="ed-facilities-heading"
                    >
                      <div className="ed-section-head-row">
                        <h2
                          id="ed-facilities-heading"
                          className="ed-section-heading display"
                        >
                          Facilities &amp; entry setup
                        </h2>
                        {facilities.length > 3 && (
                          <button
                            type="button"
                            onClick={() => setActiveModal("facilities")}
                            className="ed-text-action"
                          >
                            <span>View all</span>
                            <CaretRight
                              size={14}
                              weight="bold"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </div>

                      <div className="ed-hairline-list">
                        {facilities.slice(0, 4).map((facility) => (
                          <div key={facility.id} className="ed-hairline-item">
                            <span className="pass-icon-tile" aria-hidden="true">
                              {facility.id === "mticket" ? (
                                <DeviceMobile size={18} weight="regular" />
                              ) : facility.id === "id-check" ? (
                                <IdentificationCard size={18} weight="regular" />
                              ) : facility.id === "noc-compliance" ? (
                                <ShieldCheck size={18} weight="regular" />
                              ) : (
                                <FirstAid size={18} weight="regular" />
                              )}
                            </span>
                            <div>
                              <div className="ed-hairline-title">
                                {facility.title}
                              </div>
                              {facility.note && (
                                <div className="ed-hairline-note">
                                  {facility.note}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>

                    {/* Things to Know */}
                    <section
                      className="ed-section"
                      aria-labelledby="ed-rules-heading"
                    >
                      <div className="ed-section-head-row">
                        <h2
                          id="ed-rules-heading"
                          className="ed-section-heading display"
                        >
                          Things to know
                        </h2>
                        <button
                          type="button"
                          onClick={() => setActiveModal("rules")}
                          className="ed-text-action"
                        >
                          <span>View all</span>
                          <CaretRight
                            size={14}
                            weight="bold"
                            aria-hidden="true"
                          />
                        </button>
                      </div>

                      <ul className="ed-rules-list">
                        {gateRules.slice(0, 3).map((rule) => (
                          <li key={rule}>{rule}</li>
                        ))}
                      </ul>
                    </section>

                    {/* Organised By */}
                    <section
                      className="ed-section"
                      aria-labelledby="ed-org-heading"
                    >
                      <h2
                        id="ed-org-heading"
                        className="ed-section-heading display"
                      >
                        Organised by
                      </h2>
                      <PassOrganizerCard
                        mode="live"
                        name={`${event.district} Live Collective`}
                        monogram={event.district.slice(0, 2).toUpperCase()}
                        locationLabel={`${event.district}, ${event.state}`}
                        eventCount={organizerEventCount}
                        nocVerified={Boolean(event.nocVerified)}
                        onOpenNoc={() => setActiveModal("noc")}
                      />
                    </section>

                    {/* More (FAQ & Terms) */}
                    <section
                      className="ed-section"
                      aria-labelledby="ed-more-heading"
                    >
                      <h2
                        id="ed-more-heading"
                        className="ed-section-heading display"
                      >
                        More
                      </h2>
                      <div className="ed-more-box">
                        <button
                          type="button"
                          onClick={() => {
                            setOpenFaqId(faqs[0]?.id ?? null);
                            setActiveModal("faq");
                          }}
                          className="ed-more-row"
                        >
                          <span className="ed-more-left">
                            <Question
                              size={18}
                              weight="regular"
                              aria-hidden="true"
                            />
                            <span>Frequently asked questions</span>
                          </span>
                          <CaretRight
                            size={16}
                            weight="bold"
                            aria-hidden="true"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => setActiveModal("terms")}
                          className="ed-more-row"
                        >
                          <span className="ed-more-left">
                            <FileText
                              size={18}
                              weight="regular"
                              aria-hidden="true"
                            />
                            <span>Terms &amp; gate entry rules</span>
                          </span>
                          <CaretRight
                            size={16}
                            weight="bold"
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </section>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Sticky Booking Card + Icon-Tile Quick Specs (Desktop & Tablet Inline) */}
              <aside
                id="ticket-selector"
                className="ed-right-rail"
                aria-label="Booking and event details"
              >
                <div className="ed-booking-card">
                  {(event.offerLabel || squadDiscountPct > 0) && (
                    <div className="ed-booking-offer-strip">
                      <Tag size={14} weight="fill" aria-hidden="true" />
                      <span>
                        {event.offerLabel
                          ? `${event.offerLabel} · Auto-applied at checkout`
                          : `Save ${squadDiscountPct}% on ${squadMinQty}+ squad passes`}
                      </span>
                    </div>
                  )}

                  <div className="ed-booking-inner">
                    <div className="ed-booking-head">
                      <h2 className="ed-booking-title display">
                        Select passes
                      </h2>
                      <div className="ed-booking-from tabular">
                        From ₹{event.priceInr}
                      </div>
                    </div>

                    {renderTierOptions()}
                    {renderQuantityStepper()}
                    {renderTotalsAndCheckout()}
                  </div>
                </div>

                {/* Desktop Fast-Scan Specs Card using Pass Icon Tiles */}
                <div className="ed-specs-card">
                  <div className="ed-spec-row">
                    <span className="pass-icon-tile" aria-hidden="true">
                      <CalendarBlank size={18} weight="regular" />
                    </span>
                    <div className="ed-spec-content">
                      <div className="ed-spec-primary tabular">
                        {event.dateLabel}
                      </div>
                      {durationLabel && (
                        <div className="ed-spec-secondary">
                          Duration: {durationLabel}
                        </div>
                      )}
                    </div>
                  </div>

                  {gatesOpenLabel && (
                    <button
                      type="button"
                      onClick={() => setActiveModal("schedule")}
                      className="ed-spec-row ed-spec-row--interactive"
                    >
                      <span className="pass-icon-tile" aria-hidden="true">
                        <Clock size={18} weight="regular" />
                      </span>
                      <div className="ed-spec-content">
                        <div className="ed-spec-primary">
                          Gates open at {gatesOpenLabel}
                        </div>
                        <div className="ed-spec-secondary">
                          View schedule &amp; timeline
                        </div>
                      </div>
                      <CaretRight
                        size={16}
                        weight="bold"
                        className="ed-spec-chevron"
                        aria-hidden="true"
                      />
                    </button>
                  )}

                  {languagesLabel && (
                    <div className="ed-spec-row">
                      <span className="pass-icon-tile" aria-hidden="true">
                        <Translate size={18} weight="regular" />
                      </span>
                      <div className="ed-spec-content">
                        <div className="ed-spec-primary">{languagesLabel}</div>
                        <div className="ed-spec-secondary">
                          Performance languages
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="ed-spec-row">
                    <span className="pass-icon-tile" aria-hidden="true">
                      <MapPin size={18} weight="regular" />
                    </span>
                    <div className="ed-spec-content">
                      <div className="ed-spec-primary">{event.venue}</div>
                      <div className="ed-spec-secondary">
                        {event.district}, {event.state}
                        {typeof event.distanceKm === "number"
                          ? ` · ${event.distanceKm} km away`
                          : ""}
                      </div>
                    </div>
                    <Button
                      variant="secondary"
                      size="sm"
                      render={
                        <a
                          href={mapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open ${event.venue} in Google Maps`}
                        />
                      }
                    >
                      <span>Maps</span>
                      <ArrowUpRight size={12} weight="bold" aria-hidden="true" />
                    </Button>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveModal("mticket")}
                    className="ed-spec-row ed-spec-row--interactive"
                  >
                    <span
                      className="pass-icon-tile pass-icon-tile--mint"
                      aria-hidden="true"
                    >
                      <Hourglass size={18} weight="regular" />
                    </span>
                    <div className="ed-spec-content">
                      <div className="ed-spec-primary">
                        M-Ticket · Works offline at gate
                      </div>
                      <div className="ed-spec-secondary">
                        15-min checkout hold · How it works
                      </div>
                    </div>
                    <Info
                      size={16}
                      weight="regular"
                      className="ed-spec-chevron"
                      aria-hidden="true"
                    />
                  </button>

                  {event.nocVerified && (
                    <button
                      type="button"
                      onClick={() => setActiveModal("noc")}
                      className="ed-spec-row ed-spec-row--interactive"
                    >
                      <span
                        className="pass-icon-tile pass-icon-tile--mint"
                        aria-hidden="true"
                      >
                        <ShieldCheck size={18} weight="fill" />
                      </span>
                      <div className="ed-spec-content">
                        <div className="ed-spec-primary">
                          SDO &amp; Police NOC verified
                        </div>
                        <div className="ed-spec-secondary">
                          View venue clearance
                        </div>
                      </div>
                      <CaretRight
                        size={16}
                        weight="bold"
                        className="ed-spec-chevron"
                        aria-hidden="true"
                      />
                    </button>
                  )}
                </div>
              </aside>
            </div>

            {/* Related Events */}
            {relatedEvents.length > 0 && (
              <div className="ed-related-wrap">
                <EventCardGrid
                  events={relatedEvents}
                  title={`More events around ${event.district}`}
                />
              </div>
            )}
          </div>
        </section>

        {/* ================= MOBILE DETACHED FLOATING FROSTED-GLASS BOOKING PILL ================= */}
        <aside
          className="ed-mobile-dock-wrap"
          aria-label="Book event passes"
        >
          <div className="pass-float-dock ed-mobile-dock-pill">
            <button
              type="button"
              onClick={() => setActiveModal("mobile-sheet")}
              className="ed-mobile-dock-summary"
              aria-label="Change ticket tier or quantity"
            >
              <div className="ed-mobile-dock-tier">
                <span className="tabular">
                  {selectedTier.name} × {clampedQty}
                </span>
                <CaretDown size={13} weight="bold" aria-hidden="true" />
              </div>
              <div className="ed-mobile-dock-price-row">
                <span className="ed-mobile-dock-price tabular">
                  ₹{finalSubtotal}
                </span>
                {selectedTier.passesLeft <= 40 && (
                  <span className="ed-mobile-dock-urgency tabular">
                    · {selectedTier.passesLeft} left
                  </span>
                )}
              </div>
            </button>

            <Button
              variant="default"
              size="xl"
              className="shrink-0"
              render={<Link href={checkoutHref} />}
            >
              <span>Book · ₹{finalSubtotal}</span>
              <Lightning size={15} weight="fill" aria-hidden="true" />
            </Button>
          </div>
        </aside>

        {/* ================= MODALS ================= */}
        <DetailDialog
          open={activeModal === "mobile-sheet"}
          title="Select passes"
          eyebrow={`${event.title} · ${event.dateLabel}`}
          onClose={() => setActiveModal(null)}
          maxWidth={480}
        >
          <div style={{ display: "grid", gap: 14 }}>
            {renderTierOptions()}
            {renderQuantityStepper()}
            {renderTotalsAndCheckout()}
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "noc"}
          title="SDO & Local Police NOC"
          eyebrow={`Clearance verified · ${event.district}`}
          onClose={() => setActiveModal(null)}
          maxWidth={440}
        >
          <p className="ed-modal-copy">
            The organizer for <strong>{event.title}</strong> has filed venue
            capacity, fire exit, and sound compliance records with the district
            administration for <strong>{event.venue}</strong>.
          </p>
          <div className="ed-clearance-box tabular">
            <div>STATUS · APPROVED FOR ENTRY</div>
            <div>GATE CHECK · DYNAMIC 15S OFFLINE PASS</div>
            <div>VENUE · {event.venue.toUpperCase()}</div>
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "schedule"}
          title="Schedule & timeline"
          eyebrow={event.dateLabel}
          onClose={() => setActiveModal(null)}
          maxWidth={460}
        >
          <div className="ed-schedule-list">
            {scheduleSteps.map((step) => (
              <div key={step.label} className="ed-schedule-step">
                <div className="ed-schedule-time tabular">{step.time}</div>
                <div>
                  <div className="ed-schedule-label display">{step.label}</div>
                  <div className="ed-schedule-detail">{step.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "mticket"}
          title="How your M-Ticket works"
          eyebrow="Fast-track gate entry"
          onClose={() => setActiveModal(null)}
          maxWidth={460}
        >
          <div className="ed-schedule-list">
            <div className="ed-schedule-step">
              <div className="ed-schedule-time tabular">01</div>
              <div>
                <div className="ed-schedule-label display">
                  Instant Pass Vault
                </div>
                <div className="ed-schedule-detail">
                  Passes appear inside your Tick8&apos;s Pass Vault immediately
                  after UPI payment.
                </div>
              </div>
            </div>
            <div className="ed-schedule-step">
              <div className="ed-schedule-time tabular">02</div>
              <div>
                <div className="ed-schedule-label display">
                  Works without internet
                </div>
                <div className="ed-schedule-detail">
                  Open the pass once before leaving home. It scans at the gate
                  even in zero-network zones.
                </div>
              </div>
            </div>
            <div className="ed-schedule-step">
              <div className="ed-schedule-time tabular">03</div>
              <div>
                <div className="ed-schedule-label display">
                  Anti-fraud QR rotation
                </div>
                <div className="ed-schedule-detail">
                  Codes refresh every 15 seconds so screenshots cannot be reused.
                  Transfer passes safely inside the app.
                </div>
              </div>
            </div>
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "facilities"}
          title="Facilities & entry setup"
          eyebrow={event.venue}
          onClose={() => setActiveModal(null)}
          maxWidth={480}
        >
          <div className="ed-hairline-list">
            {facilities.map((facility) => (
              <div key={facility.id} className="ed-hairline-item">
                <span className="pass-icon-tile" aria-hidden="true">
                  <Check size={16} weight="bold" />
                </span>
                <div>
                  <div className="ed-hairline-title">{facility.title}</div>
                  {facility.note && (
                    <div className="ed-hairline-note">{facility.note}</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "rules" || activeModal === "terms"}
          title={
            activeModal === "terms"
              ? "Terms & gate entry rules"
              : "Things to know"
          }
          eyebrow={event.title}
          onClose={() => setActiveModal(null)}
          maxWidth={500}
        >
          <ul className="ed-rules-list" style={{ marginBottom: 14 }}>
            {gateRules.map((rule) => (
              <li key={rule}>{rule}</li>
            ))}
            <li>
              Selected passes are locked for 15 minutes during checkout. Unpaid
              holds release automatically.
            </li>
            <li>
              Platform fees and applicable GST are shown transparently before
              you confirm UPI payment.
            </li>
          </ul>
          {activeModal === "terms" && event.termsAndConditions?.trim() && (
            <div className="mt-4 border-t border-white/10 pt-3 text-xs leading-relaxed text-[#CBD5E1] whitespace-pre-line">
              {event.termsAndConditions}
            </div>
          )}
        </DetailDialog>

        <DetailDialog
          open={activeModal === "lineup"}
          title="Full lineup"
          eyebrow={`${event.performers.length} performing acts`}
          onClose={() => setActiveModal(null)}
          maxWidth={520}
        >
          <div style={{ display: "grid", gap: 10 }}>
            {event.performers.map((performer, idx) => {
              const artistSlug = resolveArtistSlug(performer);
              const artistData = artistByName(performer);
              return (
                <Link
                  key={performer}
                  href={`/artists/${artistSlug}`}
                  className="ed-artist-row"
                >
                  <div className="ed-artist-info">
                    <div className="ed-artist-name display">{performer}</div>
                    <div className="ed-artist-role">
                      {artistData?.roleTitle ??
                        (idx === 0 ? "Headliner" : "Live performer")}
                      {artistData?.setDuration
                        ? ` · ${artistData.setDuration}`
                        : ""}
                    </div>
                  </div>
                  <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
                </Link>
              );
            })}
          </div>
        </DetailDialog>

        <DetailDialog
          open={activeModal === "faq"}
          title="Frequently asked questions"
          eyebrow={event.title}
          onClose={() => setActiveModal(null)}
          maxWidth={540}
        >
          <div className="ed-faq-list">
            {faqs.map((faq) => {
              const isOpen = openFaqId === faq.id;
              return (
                <div
                  key={faq.id}
                  className="t-acc ed-faq-item"
                  data-open={isOpen ? "true" : "false"}
                >
                  <button
                    type="button"
                    className="t-acc-head ed-faq-head"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  >
                    <span>{faq.question}</span>
                    <span className="t-acc-chevron" aria-hidden="true">
                      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                        <path
                          d="M4 6.5L8 10.5L12 6.5"
                          stroke="currentColor"
                          strokeWidth="1.75"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </button>
                  <div className="t-acc-panel">
                    <div className="t-acc-panel-inner">
                      <p className="ed-faq-answer">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </DetailDialog>

        {/* Multi-Image Gallery & Poster Lightbox Modal */}
        {activeLightboxImage && (
          <div
            className="ed-lightbox-backdrop"
            onClick={(e) => {
              if (e.target === e.currentTarget) setLightboxIndex(null);
            }}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-label={`${event.title} gallery photo`}
              className="ed-lightbox-shell"
            >
              <div className="ed-lightbox-top">
                <div>
                  <span className="display ed-lightbox-title">
                    {event.title}
                  </span>
                  {galleryImages.length > 1 && lightboxIndex !== null && (
                    <span className="ed-lightbox-counter tabular">
                      {lightboxIndex + 1} / {galleryImages.length}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  className="ed-modal-close"
                  aria-label="Close photo viewer"
                >
                  <X size={18} weight="bold" aria-hidden="true" />
                </button>
              </div>
              <div className="ed-lightbox-frame">
                <Image
                  src={activeLightboxImage.src}
                  alt={activeLightboxImage.alt}
                  fill
                  sizes="90vw"
                  style={{ objectFit: "contain" }}
                />

                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      className="ed-lightbox-nav ed-lightbox-nav--prev"
                      aria-label="Previous photo"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev - 1 + galleryImages.length) %
                              galleryImages.length,
                        )
                      }
                    >
                      <CaretLeft size={20} weight="bold" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="ed-lightbox-nav ed-lightbox-nav--next"
                      aria-label="Next photo"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null
                            ? 0
                            : (prev + 1) % galleryImages.length,
                        )
                      }
                    >
                      <CaretRight size={20} weight="bold" aria-hidden="true" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </Tick8sSkeleton>
  );
}
