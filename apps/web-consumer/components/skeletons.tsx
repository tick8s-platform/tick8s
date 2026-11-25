import type { CSSProperties } from "react";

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
        <SkeletonBar width="100%" height={200} radius={0} tone="surface" style={{ height: "100%" }} />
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

export function HomeLoadingSkeleton() {
  return (
    <div className="sk-home-root" aria-busy="true" aria-label="Loading district events">
      {/* Hero 3D Stage Skeleton */}
      <div className="sk-hero-wrap">
        <div className="page-frame sk-hero-stage">
          <div className="sk-hero-wing sk-hero-wing--left hide-mobile" />
          <div className="sk-hero-center">
            <SkeletonBar width="100%" height={340} radius={12} tone="surface" style={{ height: "100%" }} />
            <div className="sk-hero-overlay">
              <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
                <SkeletonBar width={112} height={24} radius={6} tone="amber" />
                <SkeletonBar width={88} height={24} radius={6} tone="mint" />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", width: "100%", gap: 16 }}>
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
            <SkeletonBar key={i} width={w} height={6} radius={99} tone={i === 0 ? "mint" : "default"} />
          ))}
        </div>
      </div>

      {/* Trending Near You */}
      <div className="page-frame" style={{ marginBottom: 42 }}>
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

      {/* Explore Events Category Strip */}
      <div className="page-frame" style={{ marginBottom: 44 }}>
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
              <SkeletonBar width={82} height={16} radius={4} style={{ alignSelf: "center" }} />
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

      {/* All Events Grid */}
      <div className="page-frame">
        <div className="sk-section-head">
          <div className="sk-real-heading display">All events</div>
          <SkeletonBar width={76} height={14} radius={4} />
        </div>
        <div className="sk-chips-row">
          {[82, 54, 72, 90, 108, 94, 78, 70].map((w, i) => (
            <SkeletonBar key={i} width={w} height={40} radius={8} tone={i === 1 ? "mint" : "surface"} />
          ))}
        </div>
        <div className="sk-grid-4">
          {[0, 1, 2, 3].map((idx) => (
            <EventCardSkeleton key={idx} index={idx} />
          ))}
        </div>
      </div>

      <SkeletonStyles />
    </div>
  );
}

export function SearchMatrixSkeleton() {
  return (
    <div className="sk-search-root" aria-busy="true" aria-label="Loading search matrix">
      <div style={{ marginBottom: 24 }}>
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 12, marginBottom: 12 }}>
          <SkeletonBar width={280} height={36} radius={8} />
          <SkeletonBar width={118} height={28} radius={99} tone="mint" />
          <SkeletonBar width={76} height={22} radius={6} />
        </div>
        <SkeletonBar width="54%" height={15} radius={4} style={{ maxWidth: 460 }} />
      </div>

      {/* Search Input Capsule */}
      <div className="sk-search-capsule">
        <SkeletonBar width={20} height={20} radius={10} tone="mint" />
        <SkeletonBar width="48%" height={16} radius={4} />
        <SkeletonBar width={42} height={24} radius={6} style={{ marginLeft: "auto" }} />
      </div>

      {/* Category & Sub-filter Ribbons */}
      <div className="sk-chips-row" style={{ marginBottom: 14 }}>
        {[68, 74, 88, 80, 78, 110, 114, 70, 76].map((w, i) => (
          <SkeletonBar key={i} width={w} height={38} radius={99} tone={i === 0 ? "mint" : "surface"} />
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

      <SkeletonStyles />
    </div>
  );
}

export function EventDetailSkeleton() {
  return (
    <div className="page-top section" aria-busy="true" aria-label="Loading event details">
      <div className="page-frame">
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
          <SkeletonBar width={260} height={16} radius={4} />
          <SkeletonBar width={88} height={34} radius={8} />
        </div>

        <div className="sk-detail-grid">
          <div style={{ display: "grid", gap: 18 }}>
            <div className="sk-detail-poster">
              <SkeletonBar width="100%" height={360} radius={12} tone="surface" style={{ height: "100%" }} />
            </div>
            <SkeletonBar width="78%" height={32} radius={6} />
            <div style={{ display: "flex", gap: 12 }}>
              <SkeletonBar width={130} height={20} radius={4} tone="amber" />
              <SkeletonBar width={180} height={20} radius={4} tone="mint" />
            </div>
            <div style={{ display: "grid", gap: 8, marginTop: 6 }}>
              <SkeletonBar width="96%" height={14} radius={4} />
              <SkeletonBar width="88%" height={14} radius={4} />
              <SkeletonBar width="64%" height={14} radius={4} />
            </div>
          </div>

          <div className="sk-detail-sidebar">
            <SkeletonBar width={132} height={16} radius={4} />
            {[0, 1, 2].map((i) => (
              <div key={i} className="sk-tier-box" style={{ animationDelay: `${i * 70}ms` }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <SkeletonBar width={110} height={16} radius={4} />
                  <SkeletonBar width={68} height={18} radius={4} tone="mint" />
                </div>
                <SkeletonBar width="74%" height={12} radius={4} />
                <SkeletonBar width={96} height={11} radius={4} tone="amber" />
              </div>
            ))}
            <SkeletonBar width="100%" height={48} radius={8} tone="mint" />
          </div>
        </div>
      </div>
      <SkeletonStyles />
    </div>
  );
}

export function PassVaultSkeleton() {
  return (
    <div className="page-top section" aria-busy="true" aria-label="Loading offline pass vault">
      <div className="page-frame" style={{ maxWidth: 680 }}>
        <SkeletonBar width={140} height={16} radius={4} style={{ marginBottom: 18 }} />
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ display: "grid", gap: 8 }}>
            <div className="sk-real-heading display">Ready at the gate</div>
            <SkeletonBar width={230} height={13} radius={4} />
          </div>
          <SkeletonBar width={136} height={42} radius={8} />
        </div>

        <SkeletonBar width="100%" height={44} radius={10} tone="mint" style={{ marginBottom: 20 }} />

        <div className="sk-pass-card">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 18 }}>
            <SkeletonBar width={110} height={22} radius={6} tone="mint" />
            <SkeletonBar width={86} height={18} radius={4} />
          </div>
          <SkeletonBar width="72%" height={24} radius={6} style={{ marginBottom: 8 }} />
          <SkeletonBar width="54%" height={14} radius={4} style={{ marginBottom: 24 }} />
          <div style={{ display: "grid", placeItems: "center", padding: "18px 0" }}>
            <SkeletonBar width={196} height={196} radius={12} tone="surface" />
          </div>
          <SkeletonBar width="100%" height={8} radius={99} tone="mint" style={{ marginTop: 14 }} />
        </div>
      </div>
      <SkeletonStyles />
    </div>
  );
}

export function ProfileLedgerSkeleton() {
  return (
    <div className="sk-profile-wrap" aria-busy="true" aria-label="Loading profile and ticket vault">
      <div className="sk-profile-identity">
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
          <SkeletonBar width={72} height={72} radius={36} tone="mint" />
          <div style={{ display: "grid", gap: 8, flex: 1, minWidth: 200 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <SkeletonBar width={170} height={22} radius={5} />
              <SkeletonBar width={118} height={22} radius={4} tone="mint" />
            </div>
            <SkeletonBar width="68%" height={13} radius={4} />
            <SkeletonBar width="52%" height={13} radius={4} />
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <SkeletonBar width={96} height={38} radius={8} />
            <SkeletonBar width={96} height={38} radius={8} />
          </div>
        </div>
        <div className="sk-profile-summary">
          {[0, 1, 2].map((i) => (
            <div key={i} className="sk-summary-cell">
              <SkeletonBar width={78} height={11} radius={4} />
              <SkeletonBar width={36} height={20} radius={4} tone={i === 0 ? "mint" : "default"} />
            </div>
          ))}
        </div>
      </div>

      <div className="sk-chips-row">
        {[124, 132, 116].map((w, i) => (
          <SkeletonBar key={i} width={w} height={40} radius={8} tone={i === 0 ? "mint" : "surface"} />
        ))}
      </div>

      <div style={{ display: "grid", gap: 14 }}>
        {[0, 1, 2].map((i) => (
          <div key={i} className="sk-ticket-row" style={{ animationDelay: `${i * 70}ms` }}>
            <SkeletonBar width={86} height={86} radius={8} tone="surface" />
            <div style={{ display: "grid", gap: 8, flex: 1 }}>
              <SkeletonBar width={104} height={12} radius={4} tone="amber" />
              <SkeletonBar width="62%" height={17} radius={4} />
              <SkeletonBar width="44%" height={12} radius={4} />
            </div>
            <div style={{ display: "grid", gap: 8, justifyItems: "end" }}>
              <SkeletonBar width={72} height={22} radius={99} tone="mint" />
              <SkeletonBar width={96} height={34} radius={8} />
            </div>
          </div>
        ))}
      </div>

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
        height: 360px;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 18px;
      }

      .sk-hero-center {
        position: relative;
        width: clamp(320px, 56vw, 680px);
        height: 320px;
        border-radius: 12px;
        border: 1px solid rgba(255, 255, 255, 0.1);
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
        width: 190px;
        height: 240px;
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
        clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
        border-radius: 10px 0 10px 10px;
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
        clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
        border-radius: 12px 0 12px 12px;
        padding: 16px 12px 14px;
        display: flex;
        flex-direction: column;
        animation: tick8s-slot-enter 380ms var(--ease-settle, ease) both;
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

      .sk-detail-grid {
        display: grid;
        grid-template-columns: 1.35fr 0.9fr;
        gap: 28px;
      }

      .sk-detail-poster {
        width: 100%;
        aspect-ratio: 16 / 9;
        border-radius: 12px;
        overflow: hidden;
        border: 1px solid rgba(255, 255, 255, 0.08);
      }

      .sk-detail-sidebar {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        clip-path: var(--chamfer);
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
        clip-path: var(--chamfer);
        padding: 24px;
      }

      .sk-profile-wrap {
        display: grid;
        gap: 18px;
      }

      .sk-profile-identity {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.1);
        clip-path: var(--chamfer);
        padding: 22px;
        display: grid;
        gap: 18px;
      }

      .sk-profile-summary {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
        padding-top: 14px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }

      .sk-summary-cell {
        display: grid;
        gap: 6px;
      }

      .sk-ticket-row {
        background: rgba(14, 22, 36, 0.85);
        border: 1px solid rgba(255, 255, 255, 0.08);
        clip-path: var(--chamfer);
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
        .sk-detail-grid {
          grid-template-columns: 1fr;
        }
      }

      @media (max-width: 640px) {
        .sk-hero-stage {
          height: 250px;
        }
        .sk-hero-center {
          height: 220px;
        }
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
