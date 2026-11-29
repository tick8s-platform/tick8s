"use client";

import type { CSSProperties } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";

interface SkeletonBarProps {
  width?: string | number;
  height: number;
  radius?: number;
  tone?: "default" | "amber" | "mint" | "surface";
  style?: CSSProperties;
}

export function SkeletonBar({
  width = "100%",
  height,
  radius = 4,
  tone = "default",
  style,
}: SkeletonBarProps) {
  const toneClass =
    tone === "amber"
      ? "tick8s-sk-bar--amber"
      : tone === "mint"
        ? "tick8s-sk-bar--mint"
        : tone === "surface"
          ? "tick8s-sk-bar--surface"
          : "";

  return (
    <span
      aria-hidden="true"
      className={`tick8s-sk-bar ${toneClass}`.trim()}
      style={{
        display: "block",
        width,
        height,
        borderRadius: radius,
        flexShrink: 0,
        ...style,
      }}
    />
  );
}

const TITLE_WIDTHS = [
  ["88%", "64%"],
  ["78%", "52%"],
  ["92%", "48%"],
  ["82%", "60%"],
] as const;

const VENUE_WIDTHS = ["64%", "54%", "70%", "58%"] as const;

export function EventCardSkeleton({ index = 0 }: { index?: number }) {
  const titlePair = TITLE_WIDTHS[index % TITLE_WIDTHS.length]!;
  const venueW = VENUE_WIDTHS[index % VENUE_WIDTHS.length]!;

  return (
    <div
      className="sk-event-card"
      style={{ animationDelay: `${Math.min(index, 7) * 70}ms` }}
    >
      <div className="sk-event-poster">
        <SkeletonBar
          width="100%"
          height={200}
          radius={0}
          tone="surface"
          style={{ height: "100%" }}
        />
        <div className="sk-event-top-chips">
          <SkeletonBar width={74} height={20} radius={4} tone="mint" />
          <SkeletonBar width={66} height={20} radius={4} />
        </div>
      </div>

      <div className="sk-event-body">
        <SkeletonBar width={104} height={12} radius={4} tone="amber" />
        <div style={{ display: "grid", gap: 6, marginTop: 8 }}>
          <SkeletonBar width={titlePair[0]} height={14} radius={4} />
          <SkeletonBar width={titlePair[1]} height={14} radius={4} />
        </div>
        <div style={{ marginTop: 10 }}>
          <SkeletonBar width={venueW} height={11} radius={4} />
        </div>
        <div className="sk-event-footer">
          <SkeletonBar width={68} height={15} radius={4} tone="mint" />
          <SkeletonBar width={48} height={11} radius={4} />
        </div>
      </div>
    </div>
  );
}

function HeroBannerFallback() {
  return (
    <div className="sk-hero-wrap">
      <div className="page-frame sk-hero-stage">
        <div className="sk-hero-wing sk-hero-wing--left hide-mobile" />
        <div className="sk-hero-center">
          <SkeletonBar
            width="100%"
            height={340}
            radius={12}
            tone="surface"
            style={{ height: "100%" }}
          />
          <div className="sk-hero-overlay">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                width: "100%",
              }}
            >
              <SkeletonBar width={112} height={24} radius={6} tone="amber" />
              <SkeletonBar width={88} height={24} radius={6} tone="mint" />
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-end",
                width: "100%",
                gap: 16,
              }}
            >
              <div style={{ display: "grid", gap: 8, flex: 1 }}>
                <SkeletonBar width="62%" height={24} radius={6} />
                <SkeletonBar width="42%" height={13} radius={4} />
              </div>
              <SkeletonBar width={126} height={42} radius={8} tone="mint" />
            </div>
          </div>
        </div>
        <div className="sk-hero-wing sk-hero-wing--right hide-mobile" />
      </div>
      <div className="sk-hero-dots">
        {[32, 8, 8, 8, 8].map((w, i) => (
          <SkeletonBar
            key={i}
            width={w}
            height={6}
            radius={99}
            tone={i === 0 ? "mint" : "default"}
          />
        ))}
      </div>
    </div>
  );
}

export function HeroBannerSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading featured hero banners">
      <Tick8sSkeleton
        name="hero-3d-coverflow"
        loading={true}
        select="viewport"
        fallback={<HeroBannerFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function TrendingRailFallback() {
  return (
    <div className="page-frame" style={{ padding: "24px 0 28px" }}>
      <div className="sk-section-head">
        <div style={{ display: "grid", gap: 6 }}>
          <SkeletonBar width={132} height={12} radius={4} />
          <div className="sk-real-heading display">Trending near you</div>
        </div>
        <SkeletonBar width={64} height={16} radius={4} tone="mint" />
      </div>
      <div className="sk-grid-4">
        {[0, 1, 2, 3].map((idx) => (
          <EventCardSkeleton key={idx} index={idx} />
        ))}
      </div>
    </div>
  );
}

function ExploreEventsFallback() {
  return (
    <div className="page-frame" style={{ padding: "28px 0 44px" }}>
      <div className="sk-section-head">
        <div className="sk-real-heading display">Explore events</div>
      </div>
      <div className="sk-bento-cat">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div
            key={idx}
            className="sk-bento-tile"
            style={{ animationDelay: `${idx * 55}ms` }}
          >
            <SkeletonBar
              width={82}
              height={16}
              radius={4}
              style={{ alignSelf: "center" }}
            />
            <SkeletonBar
              width={76}
              height={76}
              radius={16}
              tone="mint"
              style={{ marginTop: "auto", alignSelf: "center" }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}

function ArtistsCarouselFallback() {
  return (
    <div className="page-frame" style={{ padding: "32px 0 36px" }}>
      <div className="sk-section-head">
        <div className="sk-real-heading display">Artists in your district</div>
        <SkeletonBar width={76} height={16} radius={4} tone="mint" />
      </div>
      <div className="sk-artists-row">
        {[0, 1, 2, 3, 4, 5].map((idx) => (
          <div key={idx} className="sk-artist-pill">
            <SkeletonBar width={88} height={88} radius={999} tone="mint" />
            <SkeletonBar width={96} height={14} radius={4} />
            <SkeletonBar width={68} height={11} radius={4} />
          </div>
        ))}
      </div>
    </div>
  );
}

function HomeEventsFallback() {
  return (
    <div className="page-frame" style={{ padding: "20px 0 64px" }}>
      <div className="sk-section-head">
        <div className="sk-real-heading display">Events around you</div>
        <SkeletonBar width={76} height={14} radius={4} />
      </div>
      <div className="sk-chips-row">
        {[82, 54, 72, 90, 108, 94, 78, 70].map((w, i) => (
          <SkeletonBar
            key={i}
            width={w}
            height={40}
            radius={8}
            tone={i === 1 ? "mint" : "surface"}
          />
        ))}
      </div>
      <div className="sk-grid-4">
        {[0, 1, 2, 3].map((idx) => (
          <EventCardSkeleton key={idx} index={idx} />
        ))}
      </div>
    </div>
  );
}

function HostBannerFallback() {
  return (
    <div className="page-frame" style={{ padding: "20px 0 8px" }}>
      <div className="sk-host-banner">
        <div style={{ display: "flex", gap: 16, flex: 1, minWidth: 0 }}>
          <SkeletonBar width={46} height={46} radius={10} tone="mint" />
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBar width="64%" height={20} radius={5} />
            <SkeletonBar width="84%" height={13} radius={4} />
            <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
              <SkeletonBar width={88} height={22} radius={6} tone="mint" />
              <SkeletonBar width={104} height={22} radius={6} tone="mint" />
              <SkeletonBar width={78} height={22} radius={6} tone="mint" />
            </div>
          </div>
        </div>
        <SkeletonBar width={156} height={46} radius={8} tone="mint" />
      </div>
    </div>
  );
}

export function HomeLoadingSkeleton() {
  return (
    <div
      className="sk-home-root"
      aria-busy="true"
      aria-label="Loading district events"
    >
      <Tick8sSkeleton
        name="hero-3d-coverflow"
        loading={true}
        select="viewport"
        fallback={<HeroBannerFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <Tick8sSkeleton
        name="trending-spotlight-rail"
        loading={true}
        select="viewport"
        fallback={<TrendingRailFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <Tick8sSkeleton
        name="explore-events-grid"
        loading={true}
        select="viewport"
        fallback={<ExploreEventsFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <Tick8sSkeleton
        name="artists-district-carousel"
        loading={true}
        select="viewport"
        fallback={<ArtistsCarouselFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <Tick8sSkeleton
        name="home-events-section"
        loading={true}
        select="viewport"
        fallback={<HomeEventsFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <Tick8sSkeleton
        name="host-banner-strip"
        loading={true}
        select="viewport"
        fallback={<HostBannerFallback />}
      >
        <div />
      </Tick8sSkeleton>

      <SkeletonStyles />
    </div>
  );
}

function SearchMatrixFallback() {
  return (
    <div className="sk-search-root">
      <div style={{ marginBottom: 24 }}>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 12,
            marginBottom: 12,
          }}
        >
          <SkeletonBar width={280} height={36} radius={8} />
          <SkeletonBar width={118} height={28} radius={99} tone="mint" />
          <SkeletonBar width={76} height={22} radius={6} />
        </div>
        <SkeletonBar
          width="54%"
          height={15}
          radius={4}
          style={{ maxWidth: 460 }}
        />
      </div>

      <div className="sk-search-capsule">
        <SkeletonBar width={20} height={20} radius={10} tone="mint" />
        <SkeletonBar width="48%" height={16} radius={4} />
        <SkeletonBar
          width={42}
          height={24}
          radius={6}
          style={{ marginLeft: "auto" }}
        />
      </div>

      <div className="sk-chips-row" style={{ marginBottom: 14 }}>
        {[68, 74, 88, 80, 78, 110, 114, 70, 76].map((w, i) => (
          <SkeletonBar
            key={i}
            width={w}
            height={38}
            radius={99}
            tone={i === 0 ? "mint" : "surface"}
          />
        ))}
      </div>
      <div className="sk-chips-row" style={{ marginBottom: 28 }}>
        {[82, 68, 86, 108, 94, 98].map((w, i) => (
          <SkeletonBar key={i} width={w} height={32} radius={8} />
        ))}
      </div>

      <div className="sk-grid-4">
        {[0, 1, 2, 3, 4, 5, 6, 7].map((idx) => (
          <EventCardSkeleton key={idx} index={idx} />
        ))}
      </div>
    </div>
  );
}

export function SearchMatrixSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading search matrix">
      <Tick8sSkeleton
        name="search-matrix"
        loading={true}
        select="viewport"
        fallback={<SearchMatrixFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function EventDetailFallback() {
  return (
    <div style={{ background: "#111318", minHeight: "100dvh" }}>
      {/* Mobile Full-Bleed Pass Hero + Overlapping Sheet Fallback */}
      <div className="show-mobile-block">
        <div style={{ position: "relative", aspectRatio: "3 / 4", maxHeight: "min(122vw, 490px)", background: "#1B1D24" }}>
          <SkeletonBar width="100%" height={420} radius={0} tone="surface" style={{ height: "100%" }} />
          <div
            style={{
              position: "absolute",
              top: 14,
              left: 14,
              right: 14,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            <SkeletonBar width={44} height={44} radius={22} />
            <div style={{ display: "flex", gap: 8 }}>
              <SkeletonBar width={44} height={44} radius={22} />
              <SkeletonBar width={44} height={44} radius={22} />
            </div>
          </div>
        </div>
        <div
          style={{
            position: "relative",
            marginTop: -54,
            borderRadius: "20px 20px 0 0",
            background: "rgba(17, 19, 24, 0.92)",
            borderTop: "1px solid rgba(235, 244, 250, 0.14)",
            padding: "18px 16px 24px",
            display: "grid",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", gap: 8 }}>
            <SkeletonBar width={74} height={24} radius={6} />
            <SkeletonBar width={82} height={24} radius={6} />
          </div>
          <SkeletonBar width="84%" height={28} radius={6} />
          <SkeletonBar width="62%" height={14} radius={4} tone="mint" />
        </div>
      </div>

      <div style={{ paddingTop: 24, paddingBottom: 72 }}>
        <div className="page-frame">
          <div
            className="hide-mobile"
            style={{
              display: "flex",
              justifyContent: "space-between",
              marginBottom: 18,
            }}
          >
            <SkeletonBar width={260} height={16} radius={4} />
            <div style={{ display: "flex", gap: 8 }}>
              <SkeletonBar width={88} height={36} radius={8} />
              <SkeletonBar width={88} height={36} radius={8} />
            </div>
          </div>

          <div className="sk-detail-grid">
            <div style={{ display: "grid", gap: 22 }}>
              <div className="hide-mobile" style={{ position: "relative" }}>
                <SkeletonBar
                  width="100%"
                  height={380}
                  radius={20}
                  tone="surface"
                />
                <div
                  style={{
                    marginTop: -56,
                    position: "relative",
                    borderRadius: "20px 20px 0 0",
                    background: "rgba(17, 19, 24, 0.92)",
                    borderTop: "1px solid rgba(235, 244, 250, 0.14)",
                    padding: "20px 24px 16px",
                    display: "grid",
                    gap: 10,
                  }}
                >
                  <div style={{ display: "flex", gap: 8 }}>
                    <SkeletonBar width={76} height={24} radius={6} />
                    <SkeletonBar width={88} height={24} radius={6} />
                  </div>
                  <SkeletonBar width="78%" height={34} radius={6} />
                  <SkeletonBar width="52%" height={16} radius={4} tone="mint" />
                </div>
              </div>

              <div className="sk-tier-box" style={{ padding: 20, borderRadius: 20 }}>
                <SkeletonBar width={160} height={20} radius={4} />
                <SkeletonBar width="96%" height={14} radius={4} />
                <SkeletonBar width="84%" height={14} radius={4} />
              </div>
            </div>

            <div className="sk-detail-sidebar hide-mobile" style={{ borderRadius: 20 }}>
              <SkeletonBar width={132} height={18} radius={4} />
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="sk-tier-box"
                  style={{ animationDelay: `${i * 70}ms`, borderRadius: 12 }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <SkeletonBar width={110} height={16} radius={4} />
                    <SkeletonBar width={68} height={18} radius={4} tone="mint" />
                  </div>
                  <SkeletonBar width="74%" height={12} radius={4} />
                </div>
              ))}
              <SkeletonBar width="100%" height={48} radius={8} tone="mint" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function EventDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading event details">
      <Tick8sSkeleton
        name="event-detail-view"
        loading={true}
        select="viewport"
        fallback={<EventDetailFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function CheckoutFallback() {
  return (
    <div style={{ paddingBottom: 96 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          marginBottom: 24,
        }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          <SkeletonBar width={170} height={36} radius={6} />
          <SkeletonBar width={280} height={14} radius={4} />
        </div>
        <SkeletonBar width={118} height={40} radius={8} />
      </div>

      <div className="sk-detail-grid">
        <div style={{ display: "grid", gap: 16 }}>
          <div className="sk-detail-sidebar">
            <SkeletonBar width={110} height={12} radius={4} />
            {[0, 1, 2].map((i) => (
              <div key={i} className="sk-tier-box">
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <SkeletonBar width={130 + i * 16} height={14} radius={4} />
                  <SkeletonBar width={64} height={18} radius={4} tone="mint" />
                </div>
                <SkeletonBar width="68%" height={12} radius={4} />
              </div>
            ))}
          </div>
          <div className="sk-detail-sidebar">
            <SkeletonBar width={140} height={12} radius={4} />
            <SkeletonBar width="100%" height={48} radius={8} tone="surface" />
            <SkeletonBar width="100%" height={48} radius={8} tone="surface" />
          </div>
        </div>

        <div className="sk-detail-sidebar">
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <SkeletonBar width={112} height={12} radius={4} />
            <SkeletonBar width={88} height={22} radius={6} tone="amber" />
          </div>
          <SkeletonBar width="100%" height={14} radius={4} />
          <SkeletonBar width="100%" height={14} radius={4} />
          <SkeletonBar width="100%" height={48} radius={8} tone="mint" />
          <SkeletonBar width="100%" height={44} radius={8} />
        </div>
      </div>
    </div>
  );
}

export function CheckoutSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading checkout">
      <Tick8sSkeleton
        name="checkout-engine"
        loading={true}
        select="viewport"
        fallback={<CheckoutFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

export function PassVaultFallback() {
  return (
    <div style={{ maxWidth: 820, margin: "0 auto", paddingBottom: 100 }}>
      <SkeletonBar width={110} height={14} radius={4} style={{ marginBottom: 16 }} />
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
          gap: 16,
        }}
      >
        <div style={{ display: "grid", gap: 8 }}>
          <SkeletonBar width={190} height={36} radius={6} />
          <SkeletonBar width={180} height={28} radius={6} tone="mint" />
        </div>
        <SkeletonBar width={146} height={44} radius={8} />
      </div>

      <div className="sk-pass-card">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBar width="68%" height={24} radius={6} />
            <SkeletonBar width="52%" height={14} radius={4} />
          </div>
          <SkeletonBar width={86} height={28} radius={4} />
        </div>
        <div style={{ borderTop: "1px dashed rgba(255,255,255,0.16)", margin: "20px 0" }} />
        <div style={{ display: "grid", placeItems: "center", padding: "12px 0" }}>
          <SkeletonBar width={200} height={200} radius={12} tone="surface" />
        </div>
        <SkeletonBar width="100%" height={8} radius={99} tone="mint" style={{ marginTop: 14 }} />
      </div>
    </div>
  );
}

export function PassVaultSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading offline pass vault">
      <Tick8sSkeleton
        name="pass-vault-view"
        loading={true}
        select="viewport"
        fallback={<PassVaultFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

export function ProfilePassesFallback() {
  return (
    <div style={{ display: "grid", gap: 12 }}>
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="sk-ticket-row"
          style={{ animationDelay: `${i * 70}ms` }}
        >
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBar width={118} height={12} radius={4} tone="mint" />
            <SkeletonBar width="62%" height={18} radius={4} />
            <SkeletonBar width="44%" height={13} radius={4} />
          </div>
          <SkeletonBar width={104} height={44} radius={8} tone="mint" />
        </div>
      ))}
      <SkeletonStyles />
    </div>
  );
}

export function ProfilePassesSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading passes and orders">
      <Tick8sSkeleton
        name="profile-passes-list"
        loading={true}
        select="viewport"
        fallback={<ProfilePassesFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function ProfileLedgerFallback() {
  return (
    <div className="sk-profile-wrap">
      <div className="sk-profile-identity">
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "grid", gap: 8, flex: 1, minWidth: 200 }}>
            <SkeletonBar width={150} height={13} radius={4} />
            <SkeletonBar width={190} height={24} radius={5} />
            <SkeletonBar width="60%" height={13} radius={4} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <SkeletonBar width={132} height={42} radius={8} />
          </div>
        </div>
      </div>

      <div className="sk-chips-row">
        {[128, 146].map((w, i) => (
          <SkeletonBar
            key={i}
            width={w}
            height={44}
            radius={8}
            tone={i === 0 ? "mint" : "surface"}
          />
        ))}
      </div>

      <ProfilePassesFallback />
    </div>
  );
}

export function ProfileLedgerSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading profile and ticket vault">
      <Tick8sSkeleton
        name="profile-ledger"
        loading={true}
        select="viewport"
        fallback={<ProfileLedgerFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function AuthShellFallback() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#090D16",
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        padding: 28,
      }}
    >
      <div style={{ maxWidth: 420, width: "100%", margin: "auto", display: "grid", gap: 16 }}>
        <SkeletonBar width={140} height={44} radius={8} tone="mint" />
        <SkeletonBar width="78%" height={30} radius={6} />
        <SkeletonBar width="100%" height={48} radius={8} tone="surface" />
        <SkeletonBar width="100%" height={48} radius={8} tone="surface" />
        <SkeletonBar width="100%" height={48} radius={8} tone="mint" />
      </div>
    </div>
  );
}

export function AuthShellSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading authentication">
      <Tick8sSkeleton
        name="auth-shell"
        loading={true}
        select="viewport"
        fallback={<AuthShellFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function ArtistProfileFallback() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#090D16",
        padding: "80px 24px 64px",
        maxWidth: 1200,
        margin: "0 auto",
      }}
    >
      {/* Back bar */}
      <SkeletonBar width={96} height={36} radius={8} />
      <div style={{ height: 32 }} />
      {/* Hero split */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: 32, alignItems: "start" }}>
        <SkeletonBar width={180} height={180} radius={90} tone="mint" />
        <div style={{ display: "grid", gap: 12 }}>
          <SkeletonBar width={80} height={12} radius={4} tone="mint" />
          <SkeletonBar width="60%" height={40} radius={6} />
          <SkeletonBar width="38%" height={14} radius={4} />
          <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
            {[0, 1, 2, 3, 4].map((i) => (
              <SkeletonBar key={i} width={28} height={28} radius={6} />
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <SkeletonBar width={120} height={44} radius={8} tone="mint" />
            <SkeletonBar width={100} height={44} radius={8} />
          </div>
        </div>
      </div>
      <div style={{ height: 40 }} />
      {/* Bio */}
      <div style={{ display: "grid", gap: 8 }}>
        <SkeletonBar width="90%" height={14} radius={4} />
        <SkeletonBar width="78%" height={14} radius={4} />
        <SkeletonBar width="55%" height={14} radius={4} />
      </div>
      <div style={{ height: 40 }} />
      {/* Upcoming events */}
      <SkeletonBar width={180} height={22} radius={4} />
      <div style={{ height: 16 }} />
      {[0, 1].map((i) => (
        <div
          key={i}
          style={{
            padding: "18px 20px",
            borderRadius: 12,
            background: "rgba(14, 22, 36, 0.88)",
            border: "1px solid rgba(255,255,255,0.08)",
            marginBottom: 10,
            display: "flex",
            gap: 16,
          }}
        >
          <div style={{ display: "grid", gap: 8, flex: 1 }}>
            <SkeletonBar width={120} height={12} radius={4} tone="mint" />
            <SkeletonBar width="58%" height={18} radius={4} />
            <SkeletonBar width="38%" height={12} radius={4} />
          </div>
          <SkeletonBar width={80} height={44} radius={8} tone="mint" />
        </div>
      ))}
    </div>
  );
}

export function ArtistProfileSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading artist profile">
      <Tick8sSkeleton
        name="artist-profile-view"
        loading={true}
        select="viewport"
        fallback={<ArtistProfileFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function ArtistsDirectoryFallback() {
  return (
    <div
      style={{
        minHeight: "100dvh",
        background: "#090D16",
        padding: "80px 24px 64px",
        maxWidth: 1200,
        margin: "0 auto",
      }}
    >
      <SkeletonBar width={220} height={36} radius={6} />
      <div style={{ height: 8 }} />
      <SkeletonBar width={360} height={14} radius={4} />
      <div style={{ height: 24 }} />
      {/* Search */}
      <SkeletonBar width="100%" height={48} radius={8} tone="surface" />
      <div style={{ height: 16 }} />
      {/* Filter pills */}
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        {[80, 100, 72, 90, 110].map((w, i) => (
          <SkeletonBar key={i} width={w} height={34} radius={20} />
        ))}
      </div>
      <div style={{ height: 28 }} />
      {/* Artist cards grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
          gap: 16,
        }}
      >
        {Array.from({ length: 9 }).map((_, i) => (
          <div
            key={i}
            style={{
              borderRadius: 12,
              background: "rgba(14, 22, 36, 0.88)",
              border: "1px solid rgba(255,255,255,0.08)",
              padding: "20px 16px",
              display: "grid",
              gap: 12,
              alignItems: "center",
              justifyItems: "center",
            }}
          >
            <SkeletonBar width={80} height={80} radius={40} tone="mint" />
            <SkeletonBar width={130} height={16} radius={4} />
            <SkeletonBar width={90} height={12} radius={4} />
            <SkeletonBar width={100} height={32} radius={6} />
          </div>
        ))}
      </div>
    </div>
  );
}

export function ArtistsDirectorySkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading artists directory">
      <Tick8sSkeleton
        name="artists-directory-view"
        loading={true}
        select="viewport"
        fallback={<ArtistsDirectoryFallback />}
      >
        <div />
      </Tick8sSkeleton>
      <SkeletonStyles />
    </div>
  );
}

function SkeletonStyles() {
  return (
    <style>{`
      .sk-home-root {
        padding: 20px 0 64px;
      }

      .sk-hero-wrap {
        margin-bottom: 36px;
      }

      .sk-hero-stage {
        position: relative;
        height: 380px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 18px;
      }

      .sk-hero-center {
        position: relative;
        width: clamp(480px, 48vw, 680px);
        aspect-ratio: 2.39 / 1;
        transform: scale(1.12);
        border-radius: 12px;
        border: 1px solid rgba(0, 255, 163, 0.28);
        overflow: hidden;
        background: rgba(14, 22, 36, 0.85);
      }

      .sk-hero-overlay {
        position: absolute;
        inset: 16px 20px 20px;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        pointer-events: none;
      }

      .sk-hero-wing {
        width: 210px;
        height: 210px;
        border-radius: 12px;
        background: rgba(14, 22, 36, 0.55);
        border: 1px solid rgba(255, 255, 255, 0.06);
        opacity: 0.55;
      }

      .sk-hero-dots {
        display: flex;
        justify-content: center;
        align-items: center;
        gap: 8px;
        margin-top: 14px;
      }

      .sk-section-head {
        display: flex;
        align-items: flex-end;
        justify-content: space-between;
        gap: 12px;
        margin-bottom: 18px;
      }

      .sk-real-heading {
        font-size: clamp(1.55rem, 3vw, 2.2rem);
        font-weight: 700;
        color: #FFFFFF;
        letter-spacing: -0.025em;
        line-height: 1.15;
      }

      .sk-grid-4 {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 18px;
      }

      .sk-event-card {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        animation: tick8s-slot-enter 380ms var(--ease-settle, ease) both;
      }

      .sk-event-poster {
        position: relative;
        width: 100%;
        aspect-ratio: 4 / 3.2;
        background: #0D1424;
      }

      .sk-event-top-chips {
        position: absolute;
        top: 10px;
        left: 10px;
        right: 12px;
        display: flex;
        justify-content: space-between;
      }

      .sk-event-body {
        padding: 16px 18px 18px;
        display: flex;
        flex-direction: column;
        flex: 1;
      }

      .sk-event-footer {
        margin-top: 16px;
        display: flex;
        align-items: center;
        justify-content: space-between;
      }

      .sk-bento-cat {
        display: grid;
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 14px;
      }

      .sk-bento-tile {
        position: relative;
        height: 184px;
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 16px 12px 14px;
        display: flex;
        flex-direction: column;
        animation: tick8s-slot-enter 380ms var(--ease-settle, ease) both;
      }

      .sk-artists-row {
        display: flex;
        gap: 20px;
        overflow: hidden;
      }

      .sk-artist-pill {
        min-width: 140px;
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
      }

      .sk-host-banner {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(0, 255, 163, 0.18);
        border-radius: 12px;
        padding: 24px 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
      }

      .sk-chips-row {
        display: flex;
        gap: 10px;
        overflow: hidden;
        margin-bottom: 20px;
      }

      .sk-search-capsule {
        height: 54px;
        border-radius: 12px;
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.12);
        margin-bottom: 18px;
        padding: 0 18px;
        display: flex;
        align-items: center;
        gap: 12px;
      }

      .sk-detail-hero {
        display: grid;
        grid-template-columns: 1.25fr 0.95fr;
        gap: 28px;
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 14px;
        padding: 20px;
      }

      .sk-detail-grid {
        display: grid;
        grid-template-columns: 1.35fr 0.9fr;
        gap: 28px;
      }

      .sk-detail-poster {
        width: 100%;
        min-height: 340px;
        aspect-ratio: 16 / 10;
        border-radius: 10px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }

      .sk-detail-sidebar {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 20px;
        display: grid;
        gap: 12px;
        align-content: start;
      }

      .sk-tier-box {
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 10px;
        padding: 14px;
        display: grid;
        gap: 8px;
        background: rgba(9, 13, 22, 0.55);
      }

      .sk-pass-card {
        background: rgba(14, 22, 36, 0.9);
        border: 1px solid rgba(0, 255, 163, 0.2);
        border-radius: 12px;
        padding: 24px;
      }

      .sk-profile-wrap {
        display: grid;
        gap: 18px;
      }

      .sk-profile-identity {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 12px;
        padding: 22px;
        display: grid;
        gap: 18px;
      }

      .sk-ticket-row {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 12px;
        padding: 16px;
        display: flex;
        align-items: center;
        gap: 16px;
        animation: tick8s-slot-enter 380ms var(--ease-settle, ease) both;
      }

      @media (max-width: 1120px) {
        .sk-grid-4 {
          grid-template-columns: repeat(2, 1fr);
        }
        .sk-bento-cat {
          grid-template-columns: repeat(3, 1fr);
        }
        .sk-bento-tile {
          height: 176px;
        }
        .sk-detail-grid,
        .sk-detail-hero {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 768px) {
        .sk-hero-stage {
          height: 230px;
        }
        .sk-hero-center {
          width: calc(100% - 12px);
          transform: none;
          aspect-ratio: 16 / 9;
          height: auto;
        }
        .sk-host-banner {
          flex-direction: column;
          align-items: stretch;
          padding: 20px 18px;
        }
      }

      @media (max-width: 640px) {
        .sk-grid-4 {
          grid-template-columns: 1fr;
        }
        .sk-bento-cat {
          grid-template-columns: repeat(2, 1fr);
          gap: 10px;
        }
        .sk-bento-tile {
          height: 142px;
        }
        .sk-ticket-row {
          flex-wrap: wrap;
        }
      }

      @media (prefers-reduced-motion: reduce) {
        .sk-event-card,
        .sk-bento-tile,
        .sk-ticket-row {
          animation: none;
        }
      }
    `}</style>
  );
}
