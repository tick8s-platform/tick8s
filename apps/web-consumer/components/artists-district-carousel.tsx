"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import { ArrowUpRight } from "@phosphor-icons/react";
import { isBoneyardBuildMode } from "../lib/boneyard";
import { artists as demoArtists } from "../lib/demo-data";
import { useDistrict } from "../lib/district-context";

export function ArtistsDistrictCarousel({ loading = false }: { loading?: boolean }) {
  const rowRef = useRef<HTMLDivElement>(null);
  const { district } = useDistrict();
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [buildMode, setBuildMode] = useState(false);

  useEffect(() => {
    if (isBoneyardBuildMode()) setBuildMode(true);
  }, []);

  const syncScrollBounds = useCallback(() => {
    const el = rowRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    syncScrollBounds();
    window.addEventListener("resize", syncScrollBounds);
    return () => window.removeEventListener("resize", syncScrollBounds);
  }, [syncScrollBounds, district]);

  // Prioritize artists performing in the active district while keeping the full roster visible.
  const orderedArtists = useMemo(() => {
    const lower = district.toLowerCase();
    return [...demoArtists].sort((a, b) => {
      const aMatch = a.district.toLowerCase() === lower ? 0 : 1;
      const bMatch = b.district.toLowerCase() === lower ? 0 : 1;
      return aMatch - bMatch;
    });
  }, [district]);

  const scrollByCards = (direction: -1 | 1) => {
    const row = rowRef.current;
    if (!row) return;
    const cardWidth = row.querySelector<HTMLElement>(".artist-item")?.offsetWidth ?? 160;
    row.scrollBy({ left: direction * (cardWidth + 20), behavior: "smooth" });
  };

  return (
    <Tick8sSkeleton
      name="artists-district-carousel"
      loading={loading}
      select="viewport"
      snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
    >
      <section className="section" style={{ padding: "32px 0 36px" }}>
      <div className="page-frame" style={{ position: "relative" }}>
        <div className="artists-header-row">
          <div>
            <h2 className="artists-section-heading display">
              Artists in your district
            </h2>
          </div>
          <Link href="/artists" className="artists-view-all">
            <span>All artists</span>
            <ArrowUpRight size={14} weight="bold" />
          </Link>
        </div>

        {/* Carousel Container */}
        <div style={{ position: "relative", width: "100%" }}>
          <button
            type="button"
            onClick={() => scrollByCards(-1)}
            disabled={!canPrev}
            className="artist-arrow-btn arrow-prev"
            aria-label="Scroll artists backward"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>

          <div
            ref={rowRef}
            onScroll={syncScrollBounds}
            className="artist-carousel-row"
            aria-label={`Artists performing around ${district}`}
          >
            {orderedArtists.map((artist, idx) => {
              const isLocal = artist.district.toLowerCase() === district.toLowerCase();
              return (
                <Link
                  key={artist.id}
                  href={`/artists/${artist.slug}`}
                  className="artist-item"
                  style={{ animationDelay: `${idx * 60}ms` }}
                  aria-label={`Open ${artist.name} artist page (${artist.genre})`}
                >
                  <div className="avatar-ring-outer">
                    <div
                      className={`avatar-ring-inner avatar-tone-${artist.tone}`}
                    >
                      {artist.image ? (
                        <Image
                          src={artist.image}
                          alt={artist.name}
                          width={88}
                          height={88}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : buildMode ? (
                        <svg
                          viewBox="0 0 88 88"
                          width="100%"
                          height="100%"
                          aria-hidden="true"
                          style={{ display: "block" }}
                        >
                          <circle cx="44" cy="44" r="44" fill="currentColor" />
                        </svg>
                      ) : (
                        <span className="artist-initials display">
                          {artist.initials}
                        </span>
                      )}
                    </div>
                  </div>

                  <h3 className="artist-name display">{artist.name}</h3>
                  <p className="artist-genre">{artist.genre}</p>
                  <span
                    className={`artist-district-tag tabular ${
                      isLocal ? "artist-district-local" : ""
                    }`}
                  >
                    {artist.district}
                  </span>
                </Link>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => scrollByCards(1)}
            disabled={!canNext}
            className="artist-arrow-btn arrow-next"
            aria-label="Scroll artists forward"
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </div>
      </div>

      <style>{`
        .artists-header-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 24px;
        }

        .artists-section-heading {
          font-size: clamp(1.8rem, 3.4vw, 2.5rem);
          font-weight: 700;
          color: var(--ink);
          letter-spacing: -0.025em;
          margin: 0;
        }

        .artists-view-all {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
          font-weight: 600;
          color: var(--mint, #00FFA3);
          min-height: 44px;
          padding: 0 4px;
          flex-shrink: 0;
          transition: opacity 150ms ease;
        }

        .artists-view-all:hover {
          opacity: 0.8;
        }

        .artist-carousel-row {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
          overflow-x: auto;
          padding: 8px 6px 20px;
          scrollbar-width: none;
          scroll-snap-type: x proximity;
        }

        .artist-carousel-row::-webkit-scrollbar {
          display: none;
        }

        .artist-item {
          min-width: 140px;
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          cursor: pointer;
          text-decoration: none;
          padding: 4px;
          border-radius: 12px;
          animation: tick8s-slot-enter 420ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1)) both;
        }

        .avatar-ring-outer {
          width: 92px;
          height: 92px;
          border-radius: 50%;
          padding: 2px;
          background: rgba(255, 255, 255, 0.14);
          border: none;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 12px;
          transition: background-color 160ms ease;
        }

        .artist-item:hover .avatar-ring-outer {
          background: var(--mint, #00FFA3);
        }

        .avatar-ring-inner {
          width: 100%;
          height: 100%;
          border-radius: 50%;
          background: #0E1626;
          border: 1px solid rgba(9, 13, 22, 0.9);
          display: flex;
          align-items: center;
          justify-content: center;
          overflow: hidden;
        }

        .avatar-tone-mint {
          background: #102422;
        }

        .avatar-tone-amber {
          background: #211b12;
        }

        .avatar-tone-blue {
          background: #101d2e;
        }

        .artist-initials {
          font-size: 22px;
          font-weight: 700;
          color: #F0F4F8;
          letter-spacing: -0.01em;
        }

        .artist-name {
          font-size: 14px;
          font-weight: 600;
          color: #FFFFFF;
          margin: 0 0 3px;
        }

        .artist-genre {
          font-size: 12px;
          color: #8B9BB4;
          margin: 0 0 6px;
        }

        .artist-district-tag {
          font-size: 10.5px;
          font-weight: 500;
          padding: 2px 8px;
          border-radius: 4px;
          background: rgba(18, 26, 43, 0.7);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--muted);
        }

        .artist-district-local {
          color: var(--mint, #00FFA3);
          border-color: rgba(0, 255, 163, 0.35);
          background: rgba(0, 255, 163, 0.08);
        }

        .artist-arrow-btn {
          position: absolute;
          top: 48px;
          width: 44px;
          height: 44px;
          border-radius: 8px;
          background: #121a2b;
          border: 1px solid rgba(255, 255, 255, 0.14);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          z-index: 10;
          transition: background-color 150ms ease, border-color 150ms ease;
        }

        .artist-arrow-btn:hover {
          background: rgba(27, 38, 59, 0.95);
          border-color: rgba(255, 255, 255, 0.28);
        }

        .arrow-prev {
          left: -18px;
        }

        .arrow-next {
          right: -18px;
        }

        @media (max-width: 900px) {
          .artists-section-heading {
            font-size: clamp(1.35rem, 4.8vw, 2rem);
          }
          .artist-arrow-btn {
            display: none !important;
          }
          .artist-carousel-row {
            justify-content: flex-start;
            gap: 16px;
            margin: 0 -16px;
            padding: 8px 16px 16px;
            scroll-padding-left: 16px;
            scroll-snap-type: x mandatory;
            overscroll-behavior-x: contain;
          }
          .artist-item {
            min-width: 112px;
            flex: 0 0 auto;
            scroll-snap-align: start;
          }
          .avatar-ring-outer {
            width: 84px;
            height: 84px;
          }
          .artist-initials {
            font-size: 21px;
          }
        }
        @media (max-width: 374px) {
          .artist-carousel-row {
            margin: 0 -12px;
            padding: 8px 12px 16px;
            scroll-padding-left: 12px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .artist-item,
          .avatar-ring-outer {
            transition: none;
          }
        }
      `}</style>
      </section>
    </Tick8sSkeleton>
  );
}
