"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import { isBoneyardBuildMode } from "../lib/boneyard";

interface CategoryCardItem {
  name: string;
  src: string;
  slug: string;
}

const CATEGORY_CARDS: readonly CategoryCardItem[] = [
  {
    name: "Music",
    src: "/assets/host/cards/music-card.png",
    slug: "music",
  },
  {
    name: "Parties",
    src: "/assets/host/cards/parties-card.png",
    slug: "parties",
  },
  {
    name: "Comedy",
    src: "/assets/host/cards/comedy-card.png",
    slug: "comedy",
  },
  {
    name: "Workshops",
    src: "/assets/host/cards/workshops-card.png",
    slug: "workshops",
  },
  {
    name: "Activities",
    src: "/assets/host/cards/activities-card.png",
    slug: "activities",
  },
  {
    name: "Food & Drinks",
    src: "/assets/host/cards/food-drinks-final-card.png",
    slug: "food-drinks",
  },
];

export function ExploreEventsGrid({ loading = false }: { loading?: boolean }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = gridRef.current;
    if (!node) return;
    if (
      isBoneyardBuildMode() ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setRevealed(true);
        io.disconnect();
      },
      { threshold: 0.12 },
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <Tick8sSkeleton
      name="explore-events-grid"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: ["[data-no-skeleton]"],
      }}
    >
      <section
        className="section explore-events-section"
        style={{ padding: "28px 0 44px", position: "relative" }}
      >
        <div className="page-frame" style={{ position: "relative", zIndex: 1 }}>
          <div className="explore-header-row">
            <h2 className="explore-events-heading">Explore events</h2>
          </div>

          <div
            ref={gridRef}
            className={`explore-cards-grid ${revealed ? "is-revealed" : ""}`}
          >
            {CATEGORY_CARDS.map((card, index) => (
              <Link
                href={`/search?category=${card.slug}`}
                key={card.name}
                className="explore-card-link"
                aria-label={`Explore ${card.name} events`}
                style={{ ["--stagger" as string]: `${index * 55}ms` }}
              >
                <Image
                  src={card.src}
                  alt={`${card.name} events`}
                  width={700}
                  height={756}
                  className="explore-card-img"
                  sizes="(max-width: 640px) 46vw, (max-width: 1120px) 30vw, 220px"
                  priority={index < 3}
                />
              </Link>
            ))}
          </div>
        </div>

        <style>{`
          .explore-header-row {
            margin-bottom: 18px;
          }

          .explore-events-heading {
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: clamp(1.75rem, 3.2vw, 2.35rem);
            font-weight: 700;
            color: #ffffff;
            margin: 0;
            letter-spacing: -0.025em;
            line-height: 1.15;
          }

          .explore-cards-grid {
            display: grid;
            grid-template-columns: repeat(6, minmax(0, 1fr));
            gap: 14px;
            align-items: start;
          }

          .explore-card-link {
            position: relative;
            display: block;
            width: 100%;
            text-decoration: none;
            border-radius: 18px;
            touch-action: manipulation;
            opacity: 0;
            transform: translate3d(0, 12px, 0);
            transition:
              opacity 340ms cubic-bezier(0.25, 0.8, 0.25, 1) var(--stagger, 0ms),
              transform 260ms cubic-bezier(0.2, 0.8, 0.2, 1) var(--stagger, 0ms);
          }

          .explore-cards-grid.is-revealed .explore-card-link {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }

          @media (hover: hover) and (pointer: fine) {
            .explore-cards-grid.is-revealed .explore-card-link:hover {
              transform: translate3d(0, -2px, 0);
              transition-delay: 0ms;
            }
          }

          .explore-cards-grid.is-revealed .explore-card-link:active {
            transform: scale(0.96);
            transition-delay: 0ms;
          }

          .explore-card-link:focus-visible {
            outline: 2px solid var(--mint, #00ffa3);
            outline-offset: 3px;
          }

          .explore-card-img {
            width: 100%;
            height: auto;
            display: block;
            user-select: none;
            pointer-events: none;
          }

          @media (max-width: 1120px) {
            .explore-cards-grid {
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 14px;
            }
          }

          @media (max-width: 640px) {
            .explore-events-heading {
              font-size: 22px;
            }

            .explore-cards-grid {
              grid-template-columns: repeat(2, minmax(0, 1fr));
              gap: 12px 10px;
            }
          }

          @media (prefers-reduced-motion: reduce) {
            .explore-card-link {
              opacity: 1;
              transform: none;
              transition: none;
            }
          }
        `}</style>
      </section>
    </Tick8sSkeleton>
  );
}
