"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { CalendarBlank, MapPin, Tag, ArrowCounterClockwise } from "@phosphor-icons/react";
import type { DiscoveryEvent } from "../lib/demo-data";

function PosterImage({ src, alt }: { src: string; alt: string }) {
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
        sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 25vw"
        className="tick8s-slot-real event-poster-img"
        style={{ objectFit: "cover" }}
        onLoad={() => setLoaded(true)}
      />
    </div>
  );
}

export function EventCardGrid({
  events,
  title,
  onResetFilters,
  emptyMessage,
}: {
  events: DiscoveryEvent[];
  title?: string;
  onResetFilters?: () => void;
  emptyMessage?: string;
}) {
  return (
    <div style={{ padding: "10px 0 20px" }}>
      {title && <h2 className="grid-section-title display">{title}</h2>}

      {events.length === 0 ? (
        <div className="events-empty-state">
          <div className="eyebrow">No matching lineups</div>
          <h3 className="events-empty-title display">
            {emptyMessage ?? "No events match these filters right now."}
          </h3>
          <p className="events-empty-sub">
            Try clearing a filter chip or switching back to all districts across Bihar.
          </p>
          <div className="events-empty-actions">
            {onResetFilters && (
              <button
                type="button"
                onClick={onResetFilters}
                className="mint-button chamfer-button"
              >
                <ArrowCounterClockwise size={15} weight="bold" />
                <span>Reset filters</span>
              </button>
            )}
            <Link href="/search" className="ghost-button">
              Browse full catalog
            </Link>
          </div>
        </div>
      ) : (
        <div className="all-events-grid">
          {events.map((event, index) => (
            <Link
              key={event.id}
              href={`/events/${event.slug}`}
              className="event-chamfer-card"
              aria-label={`${event.title} in ${event.venue}`}
              style={{ animationDelay: `${Math.min(index, 7) * 50}ms` }}
            >
              {/* Poster Image Area */}
              <div className="event-poster-container">
                <PosterImage src={event.cardImage} alt={`${event.title} poster`} />

                {/* Faint Dark Scrim */}
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    background:
                      "linear-gradient(180deg, rgba(9, 13, 22, 0.12) 0%, rgba(9, 13, 22, 0.85) 100%)",
                  }}
                  aria-hidden="true"
                />

                {/* Offer Badge (Top Left) */}
                {event.offerLabel && (
                  <div className="event-card-offer-chip tabular">
                    <Tag size={10} weight="fill" />
                    <span>{event.offerLabel}</span>
                  </div>
                )}

                {/* District Chip (Top Right, Chamfered) */}
                <div className="event-card-district-chip chamfer-pill tabular">
                  <MapPin size={11} weight="fill" style={{ color: "var(--mint)" }} />
                  <span>{event.district}</span>
                </div>
              </div>

              {/* Card Content */}
              <div className="event-card-body">
                {/* Date & Time */}
                <div className="event-date-label tabular">
                  <CalendarBlank size={13} weight="bold" />
                  <span>{event.dateLabel}</span>
                </div>

                {/* Title */}
                <h3 className="event-card-title display">{event.title}</h3>

                {/* Venue */}
                <div className="event-venue">
                  <MapPin size={12} weight="fill" style={{ flexShrink: 0 }} />
                  <span>{event.venue}</span>
                </div>

                {/* Price Footer */}
                <div className="event-card-footer">
                  <div className="event-price tabular">
                    ₹{event.priceInr}{" "}
                    <span style={{ fontSize: 11, fontWeight: 500, color: "var(--muted)" }}>
                      onwards
                    </span>
                  </div>
                  <span className="event-category-tag tabular">{event.category}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <style>{`
        .grid-section-title {
          font-size: clamp(1.6rem, 3vw, 2.2rem);
          font-weight: 700;
          color: #FFFFFF;
          margin-bottom: 20px;
          letter-spacing: -0.02em;
        }

        .events-empty-state {
          background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.1);
          clip-path: var(--chamfer);
          padding: 40px 24px;
          text-align: center;
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
        }

        .events-empty-title {
          font-size: 20px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 4px 0 0;
        }

        .events-empty-sub {
          font-size: 13.5px;
          color: var(--muted);
          max-width: 420px;
          line-height: 1.5;
        }

        .events-empty-actions {
          display: flex;
          flex-wrap: wrap;
          justify-content: center;
          gap: 12px;
          margin-top: 10px;
        }

        .all-events-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 20px;
        }

        .event-chamfer-card {
          position: relative;
          background: rgba(14, 22, 36, 0.85);
          border: 1px solid rgba(255, 255, 255, 0.08);
          clip-path: polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%);
          border-radius: 10px 0 10px 10px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          content-visibility: auto;
          contain-intrinsic-size: 0 380px;
          transition: transform 220ms var(--ease-settle, ease), border-color 180ms ease, background 180ms ease, box-shadow 220ms ease;
          touch-action: manipulation;
          text-decoration: none;
          animation: eventCardIn 480ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1)) both;
        }

        @keyframes eventCardIn {
          from {
            opacity: 0;
            transform: translate3d(0, 14px, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .event-chamfer-card {
            animation: none;
          }
        }

        .event-chamfer-card:hover {
          transform: translateY(-2px);
          border-color: rgba(0, 255, 163, 0.35);
          background: rgba(20, 30, 48, 0.95);
          box-shadow: 0 18px 36px -14px rgba(0, 0, 0, 0.72);
        }

        .event-poster-img {
          transition: opacity 360ms ease 60ms, transform 380ms var(--ease-settle, ease);
        }

        .event-chamfer-card:hover .event-poster-img {
          transform: scale(1.03);
        }

        .event-chamfer-card:focus-visible {
          outline: 2px solid var(--mint);
          outline-offset: -3px;
        }

        .event-poster-container {
          position: relative;
          width: 100%;
          aspect-ratio: 4 / 3.2;
          overflow: hidden;
          background: #0D1424;
        }

        .event-card-offer-chip {
          position: absolute;
          top: 10px;
          left: 10px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 8px;
          border-radius: 4px;
          background: rgba(0, 255, 163, 0.14);
          border: 1px solid rgba(0, 255, 163, 0.45);
          color: var(--mint, #00FFA3);
          font-size: 10px;
          font-weight: 600;
          backdrop-filter: blur(8px);
        }

        .event-card-district-chip {
          position: absolute;
          top: 10px;
          right: 12px;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 4px;
          padding: 3px 10px;
          background: rgba(9, 13, 22, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #CBD5E1;
          font-size: 10.5px;
          font-weight: 500;
          backdrop-filter: blur(8px);
        }

        .event-card-body {
          padding: 16px 18px 18px;
          display: flex;
          flex-direction: column;
          flex: 1;
        }

        .event-date-label {
          color: var(--amber, #FFB800);
          font-size: 12px;
          font-weight: 600;
          margin-bottom: 6px;
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .event-card-title {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 16px;
          font-weight: 600;
          color: #FFFFFF;
          margin: 0 0 6px;
          line-height: 1.35;
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .event-venue {
          font-size: 12px;
          color: #8B9BB4;
          margin-bottom: 12px;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          display: flex;
          align-items: center;
          gap: 4px;
        }

        .event-card-footer {
          margin-top: auto;
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 8px;
        }

        .event-price {
          color: var(--mint, #00FFA3);
          font-family: var(--font-mono, monospace);
          font-size: 15px;
          font-weight: 700;
        }

        .event-category-tag {
          font-size: 10.5px;
          font-weight: 500;
          color: var(--muted);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }

        @media (max-width: 1100px) {
          .all-events-grid {
            grid-template-columns: repeat(2, 1fr);
            gap: 16px;
          }
        }

        @media (max-width: 580px) {
          .all-events-grid {
            grid-template-columns: 1fr;
            gap: 16px;
          }
          .event-poster-container {
            aspect-ratio: 16 / 9;
          }
        }
      `}</style>
    </div>
  );
}
