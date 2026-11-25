"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

interface CategoryItem {
  name: string;
  lines?: [string, string];
  icon: string;
  slug: string;
  scaleClass: string;
}

const categories: CategoryItem[] = [
  {
    name: "Music",
    icon: "/assets/icons/speaker.png",
    slug: "music",
    scaleClass: "cat-art-music",
  },
  {
    name: "Nightlife",
    icon: "/assets/icons/disco-ball.png",
    slug: "nightlife",
    scaleClass: "cat-art-nightlife",
  },
  {
    name: "Comedy",
    icon: "/assets/icons/mic.png",
    slug: "comedy",
    scaleClass: "cat-art-comedy",
  },
  {
    name: "Theatre",
    icon: "/assets/icons/drama-masks.png",
    slug: "theatre",
    scaleClass: "cat-art-theatre",
  },
  {
    name: "Food & Drinks",
    lines: ["Food &", "Drinks"],
    icon: "/assets/icons/food-cloche.png",
    slug: "food-drinks",
    scaleClass: "cat-art-food",
  },
  {
    name: "Social Mixers",
    lines: ["Social", "Mixers"],
    icon: "/assets/icons/cocktail-glasses.png",
    slug: "social-mixers",
    scaleClass: "cat-art-social",
  },
];

export function ExploreEventsGrid() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const node = gridRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setRevealed(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setRevealed(true);
        io.disconnect();
      },
      { threshold: 0.12 }
    );
    io.observe(node);
    return () => io.disconnect();
  }, []);

  const handlePointerMove = (e: React.PointerEvent<HTMLAnchorElement>) => {
    if (e.pointerType !== "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - rect.top}px`);
  };

  return (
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
          {categories.map((cat, index) => (
            <Link
              href={`/search?category=${cat.slug}`}
              key={cat.name}
              className="category-card"
              aria-label={`Explore ${cat.name} events`}
              style={{ ["--stagger" as string]: `${index * 55}ms` }}
              onPointerMove={handlePointerMove}
            >
              <div className="category-pointer-glow" aria-hidden="true" />

              <div className="category-title-container">
                <h3 className="category-title">
                  {cat.lines ? (
                    <>
                      {cat.lines[0]}
                      <br />
                      {cat.lines[1]}
                    </>
                  ) : (
                    cat.name
                  )}
                </h3>
              </div>

              <div className="category-icon-container">
                <div className="category-aura" aria-hidden="true" />
                <div className={`icon-wrapper ${cat.scaleClass}`}>
                  <Image
                    src={cat.icon}
                    alt={cat.name}
                    fill
                    sizes="(max-width: 640px) 44vw, (max-width: 1180px) 30vw, 180px"
                    style={{
                      objectFit: "contain",
                      objectPosition: "center center",
                    }}
                    className="icon-img"
                  />
                </div>
              </div>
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
        }

        .category-card {
          position: relative;
          overflow: hidden;
          background:
            radial-gradient(85% 75% at 50% 88%, rgba(0, 255, 163, 0.06), transparent 68%),
            rgba(14, 22, 36, 0.88);
          border: 1px solid rgba(255, 255, 255, 0.08);
          clip-path: polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%);
          border-radius: 12px 0 12px 12px;
          height: clamp(168px, 14vw, 192px);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
          padding: 16px 12px 14px;
          text-decoration: none;
          box-sizing: border-box;
          touch-action: manipulation;
          opacity: 0;
          transform: translate3d(0, 12px, 0);
          transition:
            opacity 400ms cubic-bezier(0.25, 0.8, 0.25, 1) var(--stagger, 0ms),
            transform 460ms cubic-bezier(0.25, 0.8, 0.25, 1) var(--stagger, 0ms),
            border-color 180ms ease,
            background 180ms ease;
        }

        .explore-cards-grid.is-revealed .category-card {
          opacity: 1;
          transform: translate3d(0, 0, 0);
        }

        .category-pointer-glow {
          position: absolute;
          inset: 0;
          pointer-events: none;
          opacity: 0;
          background: radial-gradient(
            180px circle at var(--mx, 50%) var(--my, 50%),
            rgba(0, 255, 163, 0.12),
            transparent 70%
          );
          transition: opacity 180ms ease;
        }

        .category-card:hover .category-pointer-glow {
          opacity: 1;
        }

        .category-card:hover {
          border-color: rgba(0, 255, 163, 0.4);
          background:
            radial-gradient(85% 75% at 50% 88%, rgba(0, 255, 163, 0.11), transparent 68%),
            rgba(20, 30, 48, 0.96);
        }

        .explore-cards-grid.is-revealed .category-card:hover {
          transform: translate3d(0, -3px, 0);
          transition-delay: 0ms;
        }

        .category-card:focus-visible {
          outline: 2px solid var(--mint);
          outline-offset: -3px;
        }

        .category-title-container {
          position: relative;
          z-index: 2;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          width: 100%;
          margin-bottom: 4px;
        }

        .category-title {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 16px;
          font-weight: 700;
          color: #ffffff;
          line-height: 1.18;
          letter-spacing: -0.015em;
          margin: 0;
          text-align: center;
        }

        .category-icon-container {
          position: relative;
          z-index: 1;
          flex: 1;
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 4px;
          box-sizing: border-box;
        }

        .category-aura {
          position: absolute;
          width: 76px;
          height: 76px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0, 255, 163, 0.14) 0%, transparent 72%);
          opacity: 0.65;
          transition: opacity 220ms ease, transform 240ms ease;
          pointer-events: none;
        }

        .category-card:hover .category-aura {
          opacity: 1;
          transform: scale(1.15);
        }

        .icon-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .cat-art-music { transform: scale(0.92); }
        .cat-art-nightlife { transform: scale(0.84); }
        .cat-art-comedy { transform: scale(0.86); }
        .cat-art-theatre { transform: scale(0.96); }
        .cat-art-food { transform: scale(1); }
        .cat-art-social { transform: scale(0.9); }

        .icon-img {
          filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.45));
          transition: transform 240ms cubic-bezier(0.25, 0.8, 0.25, 1);
        }

        .category-card:hover .icon-img {
          transform: scale(1.07) translateY(-2px);
        }

        @media (max-width: 1120px) {
          .explore-cards-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 14px;
          }
          .category-card {
            height: 176px;
          }
        }

        @media (max-width: 640px) {
          .explore-events-heading {
            font-size: 22px;
          }

          .explore-cards-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .category-card {
            min-height: 134px;
            height: auto;
            aspect-ratio: 4 / 3.4;
            padding: 14px 10px 10px;
          }

          .category-title-container {
            height: 32px;
            margin-bottom: 0;
          }

          .category-title {
            font-size: 14px;
            line-height: 1.15;
          }

          .category-icon-container {
            padding: 2px 4px 4px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .category-card {
            opacity: 1;
            transform: none;
            transition: none;
          }
          .icon-img,
          .category-aura {
            transition: none;
          }
        }
      `}</style>
    </section>
  );
}
