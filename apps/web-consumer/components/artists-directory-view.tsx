"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import "../lib/boneyard";
import {
  ArrowUpRight,
  BellRinging,
  MagnifyingGlass,
  MapPin,
  Star,
  X,
} from "@phosphor-icons/react";
import type { DistrictArtist, DiscoveryEvent } from "../lib/demo-data";
import { Button } from "@/components/ui/button";
import { DISTRICTS, useDistrict } from "../lib/district-context";
import {
  ARTIST_UPDATED_EVENT,
  readLocalArtistStore,
} from "../lib/artist-interactions";

export function ArtistsDirectoryView({
  artists,
  events,
  loading = false,
}: {
  artists: DistrictArtist[];
  events: DiscoveryEvent[];
  loading?: boolean;
}) {
  const { district } = useDistrict();
  const [query, setQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>("All");
  const [followingOnly, setFollowingOnly] = useState(false);
  const [localStars, setLocalStars] = useState<Record<string, number>>({});
  const [followedSlugs, setFollowedSlugs] = useState<string[]>([]);

  useEffect(() => {
    const sync = () => {
      const store = readLocalArtistStore();
      setLocalStars(store.stars);
      setFollowedSlugs(store.follows);
    };
    sync();
    window.addEventListener(ARTIST_UPDATED_EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(ARTIST_UPDATED_EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  const upcomingCounts = useMemo(() => {
    const map = new Map<string, number>();
    const nowMs = Date.now();
    for (const event of events) {
      const endsMs = Date.parse(event.endsAt);
      if (
        event.status === "completed" ||
        event.status === "cancelled" ||
        (!Number.isNaN(endsMs) && endsMs < nowMs)
      ) {
        continue;
      }
      for (const performer of event.performers) {
        const key = performer.trim().toLowerCase();
        map.set(key, (map.get(key) ?? 0) + 1);
      }
    }
    return map;
  }, [events]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const followedSet = new Set(followedSlugs);
    const activeDistrictLower = district.toLowerCase();

    return [...artists]
      .filter((artist) => {
        if (
          selectedDistrict !== "All" &&
          artist.district.toLowerCase() !== selectedDistrict.toLowerCase()
        ) {
          return false;
        }
        if (followingOnly && !followedSet.has(artist.slug)) {
          return false;
        }
        if (!q) return true;
        const haystack = [
          artist.name,
          artist.roleTitle,
          artist.genre,
          artist.district,
          artist.languages.join(" "),
        ]
          .join(" ")
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => {
        const aLocal = a.district.toLowerCase() === activeDistrictLower ? 0 : 1;
        const bLocal = b.district.toLowerCase() === activeDistrictLower ? 0 : 1;
        if (aLocal !== bLocal) return aLocal - bLocal;
        const aShows = upcomingCounts.get(a.name.toLowerCase()) ?? 0;
        const bShows = upcomingCounts.get(b.name.toLowerCase()) ?? 0;
        if (aShows !== bShows) return bShows - aShows;
        return a.name.localeCompare(b.name);
      });
  }, [artists, district, followedSlugs, followingOnly, query, selectedDistrict, upcomingCounts]);

  const resetFilters = () => {
    setQuery("");
    setSelectedDistrict("All");
    setFollowingOnly(false);
  };

  return (
    <Tick8sSkeleton
      name="artists-directory-view"
      loading={loading}
      select="viewport"
      snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
    >
      <section className="page-top section ad-section">
        <div className="page-frame">
          <div className="ad-top-row">
            <div>
              <nav aria-label="Breadcrumb" className="ad-breadcrumb">
                <Link href="/" className="ad-crumb-link">
                  Home
                </Link>
                <span aria-hidden="true">/</span>
                <span className="ad-crumb-current">Artists</span>
              </nav>
              <h1 className="ad-heading display">Artists across Bihar</h1>
              <p className="ad-sub">
                Bands, folk ensembles, stand-up comics, DJs, and stage collectives performing across {district} and neighboring districts.
              </p>
            </div>

            <span className="ad-count-pill tabular">
              {filtered.length} {filtered.length === 1 ? "artist" : "artists"}
            </span>
          </div>

          {/* Search & District Filters */}
          <div className="ad-controls">
            <div className="ad-search-box">
              <MagnifyingGlass
                size={18}
                weight="bold"
                style={{ color: "var(--muted)", flexShrink: 0 }}
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search artist, genre, or language"
                aria-label="Search artists by name, genre, or district"
                className="ad-search-input"
              />
              {query.length > 0 && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear artist search"
                  className="ad-clear-btn"
                >
                  <X size={15} weight="bold" />
                </button>
              )}
            </div>

            <div className="ad-pills-row" role="group" aria-label="Filter artists by district">
              <button
                type="button"
                onClick={() => setSelectedDistrict("All")}
                className={`ad-filter-pill ${selectedDistrict === "All" ? "ad-pill-active" : ""}`}
              >
                All Bihar
              </button>
              {DISTRICTS.map((item) => {
                const active =
                  selectedDistrict.toLowerCase() === item.name.toLowerCase();
                return (
                  <button
                    key={item.name}
                    type="button"
                    onClick={() =>
                      setSelectedDistrict(active ? "All" : item.name)
                    }
                    className={`ad-filter-pill ${active ? "ad-pill-active" : ""}`}
                  >
                    {item.name}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setFollowingOnly((prev) => !prev)}
                aria-pressed={followingOnly}
                className={`ad-filter-pill ${followingOnly ? "ad-pill-active" : ""}`}
              >
                <BellRinging size={13} weight={followingOnly ? "fill" : "bold"} aria-hidden="true" />
                <span>Following ({followedSlugs.length})</span>
              </button>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="ad-empty">
              <h2 className="display" style={{ fontSize: 20, margin: "0 0 8px" }}>
                No artists match these filters
              </h2>
              <p className="muted" style={{ fontSize: 14, margin: "0 0 18px" }}>
                {followingOnly && followedSlugs.length === 0
                  ? "You have not followed any artists yet. Open an artist profile to follow them."
                  : "Try clearing the district filter or searching a different genre."}
              </p>
              <Button type="button" variant="default" size="lg" onClick={resetFilters}>
                Reset filters
              </Button>
            </div>
          ) : (
            <div className="ad-grid">
              {filtered.map((artist) => {
                const upcomingCount =
                  upcomingCounts.get(artist.name.toLowerCase()) ?? 0;
                const isFollowed = followedSlugs.includes(artist.slug);
                const myStars = localStars[artist.slug];

                return (
                  <Link
                    key={artist.id}
                    href={`/artists/${artist.slug}`}
                    className="ad-card"
                    aria-label={`Open ${artist.name} (${artist.roleTitle})`}
                  >
                    <div className="ad-card-top">
                      <div className="ad-avatar-ring">
                        <div className={`ad-avatar-inner ad-tone-${artist.tone}`}>
                          {artist.image ? (
                            <Image
                              src={artist.image}
                              alt={artist.name}
                              width={68}
                              height={68}
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <span className="ad-initials display" aria-hidden="true">
                              {artist.initials}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="ad-card-titles">
                        <h2 className="ad-card-name display">{artist.name}</h2>
                        <p className="ad-card-role">{artist.roleTitle}</p>
                        <div className="ad-card-location">
                          <MapPin
                            size={12}
                            weight="fill"
                            style={{ color: "var(--mint)", flexShrink: 0 }}
                            aria-hidden="true"
                          />
                          <span>{artist.district}</span>
                          {myStars && (
                            <span className="ad-user-stars tabular">
                              <Star size={11} weight="fill" aria-hidden="true" />
                              <span>{myStars}/5</span>
                            </span>
                          )}
                          {isFollowed && (
                            <span className="ad-follow-chip">Following</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <p className="ad-card-bio">{artist.bio}</p>

                    <div className="ad-card-footer">
                      <span className="ad-card-shows tabular">
                        {upcomingCount > 0
                          ? `${upcomingCount} upcoming ${upcomingCount === 1 ? "show" : "shows"}`
                          : "No upcoming dates"}
                      </span>
                      <span className="ad-card-link">
                        <span>View profile</span>
                        <ArrowUpRight size={14} weight="bold" aria-hidden="true" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <style>{`
          .ad-section {
            padding-bottom: 64px;
          }

          .ad-top-row {
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 16px;
            flex-wrap: wrap;
            margin-bottom: 22px;
          }

          .ad-breadcrumb {
            display: flex;
            align-items: center;
            gap: 8px;
            font-size: 13px;
            color: var(--muted);
            margin-bottom: 10px;
          }

          .ad-crumb-link:hover {
            color: var(--mint);
          }

          .ad-crumb-current {
            color: var(--ink);
            font-weight: 500;
          }

          .ad-heading {
            font-size: clamp(1.9rem, 3.6vw, 2.8rem);
            font-weight: 800;
            line-height: 1.08;
            letter-spacing: -0.03em;
            color: #ffffff;
            margin: 0 0 8px;
          }

          .ad-sub {
            font-size: 14.5px;
            color: var(--secondary);
            max-width: 60ch;
            line-height: 1.55;
            margin: 0;
          }

          .ad-count-pill {
            padding: 6px 12px;
            border-radius: 8px;
            background: rgba(14, 22, 36, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.1);
            font-size: 13px;
            font-weight: 600;
            color: var(--mint);
          }

          .ad-controls {
            display: grid;
            gap: 12px;
            margin-bottom: 24px;
          }

          .ad-search-box {
            display: flex;
            align-items: center;
            gap: 10px;
            min-height: 48px;
            padding: 0 14px;
            border-radius: 10px;
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.12);
          }

          .ad-search-box:focus-within {
            border-color: rgba(0, 255, 163, 0.45);
          }

          .ad-search-input {
            width: 100%;
            min-height: 44px;
            border: 0;
            outline: none;
            background: transparent;
            color: var(--ink);
            font-size: 14.5px;
          }

          .ad-search-input:focus-visible {
            outline: none !important;
          }

          .ad-clear-btn {
            width: 44px;
            height: 44px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: var(--muted);
          }

          .ad-pills-row {
            display: flex;
            flex-wrap: wrap;
            gap: 8px;
          }

          .ad-filter-pill {
            min-height: 44px;
            padding: 0 14px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            font-size: 13px;
            font-weight: 600;
            background: rgba(14, 22, 36, 0.78);
            border: 1px solid rgba(255, 255, 255, 0.1);
            color: var(--secondary);
            transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
          }

          .ad-filter-pill:hover {
            border-color: rgba(255, 255, 255, 0.25);
          }

          .ad-pill-active {
            border-color: rgba(0, 255, 163, 0.45);
            background: rgba(0, 255, 163, 0.12);
            color: var(--mint);
          }

          .ad-empty {
            padding: 44px 24px;
            border-radius: 12px;
            background: rgba(14, 22, 36, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.08);
            text-align: center;
          }

          .ad-grid {
            display: grid;
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 18px;
          }

          .ad-card {
            background: rgba(14, 22, 36, 0.88);
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 12px;
            padding: 20px;
            display: flex;
            flex-direction: column;
            gap: 14px;
            text-decoration: none;
            transition: border-color 160ms ease, background 160ms ease;
          }

          .ad-card:hover {
            border-color: rgba(0, 255, 163, 0.35);
            background: #121a2b;
          }

          .ad-card-top {
            display: flex;
            align-items: center;
            gap: 14px;
          }

          .ad-avatar-ring {
            width: 68px;
            height: 68px;
            border-radius: 50%;
            padding: 2.5px;
            border: 1.5px solid rgba(0, 255, 163, 0.52);
            background: #090d16;
            flex-shrink: 0;
            display: flex;
            align-items: center;
            justify-content: center;
          }

          .ad-avatar-inner {
            width: 100%;
            height: 100%;
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: hidden;
          }

          .ad-tone-mint {
            background: #0d231e;
          }

          .ad-tone-amber {
            background: #231b0e;
          }

          .ad-tone-blue {
            background: #0d1c2e;
          }

          .ad-initials {
            font-size: 18px;
            font-weight: 700;
            color: #f0f4f8;
          }

          .ad-card-titles {
            min-width: 0;
          }

          .ad-card-name {
            font-size: 17px;
            font-weight: 700;
            color: #ffffff;
            margin: 0 0 2px;
          }

          .ad-card-role {
            font-size: 13px;
            color: var(--muted);
            margin: 0 0 6px;
          }

          .ad-card-location {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-wrap: wrap;
            font-size: 12px;
            color: var(--secondary);
          }

          .ad-user-stars {
            display: inline-flex;
            align-items: center;
            gap: 3px;
            color: var(--amber);
            font-weight: 600;
          }

          .ad-follow-chip {
            padding: 1px 7px;
            border-radius: 4px;
            background: rgba(0, 255, 163, 0.12);
            border: 1px solid rgba(0, 255, 163, 0.3);
            color: var(--mint);
            font-size: 11px;
            font-weight: 600;
          }

          .ad-card-bio {
            font-size: 13.5px;
            line-height: 1.55;
            color: var(--secondary);
            margin: 0;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .ad-card-footer {
            margin-top: auto;
            padding-top: 8px;
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
          }

          .ad-card-shows {
            font-size: 12px;
            color: var(--muted);
          }

          .ad-card-link {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            font-size: 13px;
            font-weight: 600;
            color: var(--mint);
          }

          @media (max-width: 1024px) {
            .ad-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
            }
          }

          @media (max-width: 640px) {
            .ad-grid {
              grid-template-columns: 1fr;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .ad-card,
            .ad-filter-pill {
              transition: none;
              transform: none;
            }
          }
        `}</style>
      </section>
    </Tick8sSkeleton>
  );
}
