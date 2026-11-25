"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, CalendarBlank, Fire, MapPin } from "@phosphor-icons/react";
import type { DiscoveryEvent } from "../lib/demo-data";
import { useDistrict } from "../lib/district-context";

function TrendingPoster({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <div
      className="tick8s-slot"
      data-ready={loaded || undefined}
      style={{ position: "absolute", inset: 0 }}
    >
      <div
        className="tick8s-sk-bar tick8s-sk-bar--surface tick8s-slot-sk"
        style={{ width: "100%", height: "100%" }}
        aria-hidden="true"
      />
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 640px) 72vw, (max-width: 1024px) 44vw, 25vw"
        className="tick8s-slot-real bms-poster-img"
        style={{ objectFit: "cover" }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

export function TrendingSpotlightRail({ events }: { events: DiscoveryEvent[] }) {
  const { district } = useDistrict();

  // Prioritize events in the active district first, then top featured picks across Bihar.
  const trending = useMemo(() => {
    const lower = district.toLowerCase();
    return [...events]
      .sort((a, b) => {
        const aLocal = a.district.toLowerCase() === lower ? 0 : 1;
        const bLocal = b.district.toLowerCase() === lower ? 0 : 1;
        if (aLocal !== bLocal) return aLocal - bLocal;
        const aFeat = a.featured ? 0 : 1;
        const bFeat = b.featured ? 0 : 1;
        return aFeat - bFeat;
      })
      .slice(0, 4);
  }, [events, district]);

  if (trending.length === 0) return null;

  return (
    <section className="section trending-rail-section" aria-label={`Trending in ${district}`}>
      <div className="page-frame">
        <div className="trending-header-row">
          <div>
            <div className="eyebrow" style={{ marginBottom: 4 }}>
              Curated for {district}
            </div>
            <h2 className="trending-heading display">
              Trending near you
            </h2>
          </div>

          <Link
            href={`/search?district=${encodeURIComponent(district)}`}
            className="trending-see-all"
          >
            <span>See all</span>
            <ArrowRight size={14} weight="bold" />
          </Link>
        </div>

        <div className="trending-cards-rail">
          {trending.map((event, idx) => (
            <Link
              key={event.id}
              href={`/events/${event.slug}`}
              className="bms-poster-card"
              aria-label={`${event.title} at ${event.venue}`}
              style={{ animationDelay: `${idx * 70}ms` }}
            >
              <div className="bms-poster-media">
                <TrendingPoster src={event.cardImage} alt={`${event.title} poster`} />
                <div className="bms-poster-scrim" aria-hidden="true" />

                {/* Top status pill (Fast Filling / Offer) */}
                <div className="bms-status-pill tabular">
                  <Fire size={11} weight="fill" style={{ color: idx === 0 ? "var(--amber)" : "var(--mint)" }} />
                  <span>{event.offerLabel ?? (idx === 0 ? "Fast filling" : event.category)}</span>
                </div>

                {/* BookMyShow-style integrated bottom date bar */}
                <div className="bms-date-strip tabular">
                  <span className="bms-date-text">
                    <CalendarBlank size={12} weight="bold" style={{ color: "var(--amber)" }} />
                    <span>{event.dateLabel}</span>
                  </span>
                  <span className="bms-district-mini">{event.district}</span>
                </div>
              </div>

              <div className="bms-card-meta">
                <h3 className="bms-card-title display">{event.title}</h3>
                <div className="bms-card-venue">
                  <MapPin size={12} weight="fill" style={{ flexShrink: 0, color: "var(--muted)" }} />
                  <span>{event.venue}</span>
                </div>
                <div className="bms-card-price-row">
                  <span className="bms-card-price tabular">₹{event.priceInr}</span>
                  <span className="bms-card-onwards">onwards</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      <style>{`
        .trending-rail-section {
          padding: 24px 0 28px;
        }

        .trending-header-row {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .trending-heading {
          font-size: clamp(1.6rem, 3vw, 2.25rem);
          font-weight: 700;
          color: #FFFFFF;
          letter-spacing: -0.025em;
          margin: 0;
        }

        .trending-see-all {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 13px;
          font-weight: 600;
          color: var(--mint, #00FFA3);
          min-height: 44px;
          padding: 0 4px;
          flex-shrink: 0;
          transition: opacity 150ms ease;
        }

        .trending-see-all:hover {
          opacity: 0.8;
        }

        .trending-cards-rail {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 18px;
        }

        .bms-poster-card {
          display: flex;
          flex-direction: column;
          background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
          clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
          border-radius: 10px 0 10px 10px;
          overflow: hidden;
          text-decoration: none;
          transition: transform 220ms var(--ease-settle, ease), border-color 180ms ease, background 180ms ease, box-shadow 220ms ease;
          touch-action: manipulation;
          animation: tick8s-slot-enter 480ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1)) both;
        }

        .bms-poster-card:hover {
          transform: translateY(-3px);
          border-color: rgba(0, 255, 163, 0.4);
          background: rgba(20, 30, 48, 0.96);
          box-shadow: 0 20px 40px -14px rgba(0, 0, 0, 0.75);
        }

        .bms-poster-img {
          transition: opacity 360ms ease 60ms, transform 380ms var(--ease-settle, ease);
        }

        .bms-poster-card:hover .bms-poster-img {
          transform: scale(1.035);
        }

        @media (prefers-reduced-motion: reduce) {
          .bms-poster-card {
            animation: none;
          }
          .bms-poster-card:hover .bms-poster-img {
            transform: none;
          }
        }

        .bms-poster-media {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3.4;
          background: #0D1424;
          overflow: hidden;
        }

        .bms-poster-scrim {
          position: absolute;
          inset: 0;
          background: linear-gradient(180deg, rgba(9, 13, 22, 0.1) 0%, rgba(9, 13, 22, 0.65) 100%);
        }

        .bms-status-pill {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 4px;
          background: rgba(9, 13, 22, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #F0F4F8;
          font-size: 10px;
          font-weight: 600;
          backdrop-filter: blur(8px);
        }

        .bms-date-strip {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          z-index: 2;
          padding: 7px 12px;
          background: rgba(6, 10, 18, 0.92);
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          font-size: 11px;
          font-weight: 600;
          color: #F0F4F8;
        }

        .bms-date-text {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .bms-district-mini {
          color: var(--mint, #00FFA3);
          font-size: 10px;
          font-weight: 600;
          text-transform: uppercase;
        }

        .bms-card-meta {
          padding: 14px 16px 16px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .bms-card-title {
          font-size: 15.5px;
          font-weight: 600;
          color: #FFFFFF;
          line-height: 1.3;
          margin: 0 0 6px;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .bms-card-venue {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 12px;
          color: var(--muted);
          margin-bottom: 10px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .bms-card-price-row {
          margin-top: auto;
          display: flex;
          align-items: baseline;
          gap: 5px;
        }

        .bms-card-price {
          font-size: 15px;
          font-weight: 700;
          color: var(--mint, #00FFA3);
        }

        .bms-card-onwards {
          font-size: 11px;
          color: var(--muted);
        }

        @media (max-width: 1024px) {
          .trending-cards-rail {
            display: flex;
            overflow-x: auto;
            gap: 14px;
            padding-bottom: 6px;
            scrollbar-width: none;
            scroll-snap-type: x mandatory;
          }
          .trending-cards-rail::-webkit-scrollbar {
            display: none;
          }
          .bms-poster-card {
            min-width: 260px;
            width: 72vw;
            max-width: 310px;
            flex-shrink: 0;
            scroll-snap-align: start;
          }
        }
      `}</style>
    </section>
  );
}
