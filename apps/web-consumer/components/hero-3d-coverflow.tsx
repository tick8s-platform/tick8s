"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, useEffect, useLayoutEffect, useCallback, useRef, useMemo } from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import {
  CalendarBlank,
  Lightning,
  MapPin,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { isBoneyardBuildMode } from "../lib/boneyard";
import { demoEvents, type DiscoveryEvent } from "../lib/demo-data";

export interface HeroSlide {
  id: string;
  image: string;
  slug: string;
  title: string;
  venue: string;
  district: string;
  alt: string;
  dateBadge: string;
  priceLabel: string;
}

function toHeroSlides(events?: DiscoveryEvent[]): HeroSlide[] {
  const source = events && events.length > 0 ? events : demoEvents;
  const featured = source.filter((e) => e.featured);
  const picked = (featured.length >= 4 ? featured : source).slice(0, 6);

  return picked.map((ev) => ({
    id: ev.id,
    image: ev.heroImage || ev.cardImage,
    slug: ev.slug,
    title: ev.title,
    venue: ev.venue,
    district: ev.district,
    alt: `${ev.title} at ${ev.venue}`,
    dateBadge: ev.dateLabel.toUpperCase(),
    priceLabel: `₹${ev.priceInr}+`,
  }));
}

export function Hero3DCoverflow({
  events,
  loading = false,
}: {
  events?: DiscoveryEvent[];
  loading?: boolean;
}) {
  const slides = useMemo(() => toHeroSlides(events), [events]);
  const total = slides.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [mobileIndex, setMobileIndex] = useState(1); // 1-based index for extended [last, ...slides, first]
  const [isTransitioning, setIsTransitioning] = useState(true);
  const [loadedSlides, setLoadedSlides] = useState<Record<string, boolean>>({});
  const [boneyardCapture, setBoneyardCapture] = useState(false);

  useLayoutEffect(() => {
    if (isBoneyardBuildMode()) {
      setBoneyardCapture(true);
    }
  }, []);

  const markSlideLoaded = useCallback((id: string) => {
    setLoadedSlides((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  }, []);

  // Dynamic responsive dimensions calculated in JS (avoiding buggy mobile calc() multiplication)
  const [cardWidth, setCardWidth] = useState(346);
  const [peekOffset, setPeekOffset] = useState(22);

  // Cloned slides array for infinite seamless looping
  const extendedSlides: HeroSlide[] = useMemo(() => {
    if (slides.length === 0) return [];
    const first = slides[0]!;
    const last = slides[slides.length - 1]!;
    return [last, ...slides, first];
  }, [slides]);

  const stageRef = useRef<HTMLElement>(null);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const resumeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loopResetTimerRef = useRef<NodeJS.Timeout | null>(null);

  // DOM Refs for high-performance direct transform manipulation
  const mobileViewportRef = useRef<HTMLDivElement>(null);
  const mobileTrackRef = useRef<HTMLDivElement>(null);

  // Touch tracking refs
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);
  const isSwiping = useRef<boolean>(false);
  const isHorizontalSwipe = useRef<boolean | null>(null);

  // Desktop Pointer drag tracking refs
  const pointerStartX = useRef<number | null>(null);
  const pointerDeltaX = useRef<number>(0);
  const isPointerDragging = useRef<boolean>(false);

  // Measure container and screen metrics for pixel-perfect centering
  useEffect(() => {
    const updateMetrics = () => {
      const screenW = window.innerWidth;
      const w = Math.min(screenW - 44, 420);
      const peek = Math.max(0, (screenW - w) / 2);
      setCardWidth(w);
      setPeekOffset(peek);
    };

    updateMetrics();
    window.addEventListener("resize", updateMetrics);
    window.addEventListener("orientationchange", updateMetrics);
    return () => {
      window.removeEventListener("resize", updateMetrics);
      window.removeEventListener("orientationchange", updateMetrics);
    };
  }, []);

  // Base translation helper
  const getBaseTranslateX = useCallback(
    (index: number) => Math.round(peekOffset - index * (cardWidth + 12)),
    [peekOffset, cardWidth]
  );

  // Fail-safe loop reset (ensures track never overshoots or gets stuck if onTransitionEnd drops)
  useEffect(() => {
    if (total === 0) return;
    if (mobileIndex !== total + 1 && mobileIndex !== 0) return;

    if (loopResetTimerRef.current) {
      clearTimeout(loopResetTimerRef.current);
    }

    loopResetTimerRef.current = setTimeout(() => {
      setIsTransitioning(false);
      setMobileIndex(mobileIndex === total + 1 ? 1 : total);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setIsTransitioning(true);
        });
      });
    }, 390);

    return () => {
      if (loopResetTimerRef.current) {
        clearTimeout(loopResetTimerRef.current);
        loopResetTimerRef.current = null;
      }
    };
  }, [mobileIndex, total]);

  // Slide navigation
  const goToSlide = useCallback(
    (targetIndex: number) => {
      if (total === 0) return;
      const safeIndex = ((targetIndex % total) + total) % total;
      setActiveIndex(safeIndex);
      setIsTransitioning(true);
      setMobileIndex(safeIndex + 1);
    },
    [total]
  );

  const nextSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev + 1) % total);
    setIsTransitioning(true);
    setMobileIndex((prev) => prev + 1);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total <= 1) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
    setIsTransitioning(true);
    setMobileIndex((prev) => prev - 1);
  }, [total]);

  // Transition end handler for infinite loop wrapping
  const handleTransitionEnd = useCallback(
    (e: React.TransitionEvent<HTMLDivElement>) => {
      if (e.target !== e.currentTarget || e.propertyName !== "transform") return;
      if (loopResetTimerRef.current) {
        clearTimeout(loopResetTimerRef.current);
        loopResetTimerRef.current = null;
      }

      if (mobileIndex === total + 1) {
        setIsTransitioning(false);
        setMobileIndex(1);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsTransitioning(true);
          });
        });
      } else if (mobileIndex === 0) {
        setIsTransitioning(false);
        setMobileIndex(total);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            setIsTransitioning(true);
          });
        });
      }
    },
    [mobileIndex, total]
  );

  // Autoplay management (cycles banners one by one; paused only during active interaction or hidden tab)
  const pauseAutoPlay = useCallback(() => {
    if (autoPlayTimerRef.current) {
      clearInterval(autoPlayTimerRef.current);
      autoPlayTimerRef.current = null;
    }
    if (resumeTimerRef.current) {
      clearTimeout(resumeTimerRef.current);
      resumeTimerRef.current = null;
    }
  }, []);

  const startAutoPlay = useCallback(() => {
    pauseAutoPlay();
    if (isBoneyardBuildMode() || total <= 1) return;
    autoPlayTimerRef.current = setInterval(() => {
      nextSlide();
    }, 4200);
  }, [nextSlide, pauseAutoPlay, total]);

  const resumeAutoPlayAfterDelay = useCallback(
    (delayMs = 3800) => {
      pauseAutoPlay();
      if (isBoneyardBuildMode()) return;
      resumeTimerRef.current = setTimeout(() => {
        startAutoPlay();
      }, delayMs);
    },
    [pauseAutoPlay, startAutoPlay]
  );

  // Initialize autoplay on mount
  useEffect(() => {
    startAutoPlay();
    return () => {
      pauseAutoPlay();
      if (loopResetTimerRef.current) clearTimeout(loopResetTimerRef.current);
    };
  }, [startAutoPlay, pauseAutoPlay]);

  // Pause on tab visibility change
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden) {
        pauseAutoPlay();
      } else {
        startAutoPlay();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [pauseAutoPlay, startAutoPlay]);

  // Scoped keyboard navigation (only when focus is inside the carousel region)
  const handleCarouselKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    const target = e.target as HTMLElement | null;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target?.isContentEditable
    ) {
      return;
    }
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      resumeAutoPlayAfterDelay(4000);
      prevSlide();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      resumeAutoPlayAfterDelay(4000);
      nextSlide();
    }
  };

  // ----------------- High-Performance Mobile Touch Handlers (Direct GPU Transform) -----------------
  useEffect(() => {
    const el = mobileViewportRef.current;
    if (!el) return;

    let baseTranslate = 0;

    const onTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!touch) return;

      touchStartX.current = touch.clientX;
      touchStartY.current = touch.clientY;
      touchDeltaX.current = 0;
      isSwiping.current = true;
      isHorizontalSwipe.current = null;
      baseTranslate = getBaseTranslateX(mobileIndex);
      pauseAutoPlay();
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!isSwiping.current || touchStartX.current === null || touchStartY.current === null) return;
      const touch = e.touches[0];
      if (!touch) return;

      const diffX = touch.clientX - touchStartX.current;
      const diffY = touch.clientY - touchStartY.current;
      touchDeltaX.current = diffX;

      if (isHorizontalSwipe.current === null) {
        const absX = Math.abs(diffX);
        const absY = Math.abs(diffY);
        if (absX > 7 && absX > absY) {
          isHorizontalSwipe.current = true;
        } else if (absY > 12 && absY > absX) {
          isHorizontalSwipe.current = false;
        }
      }

      if (isHorizontalSwipe.current === true) {
        if (e.cancelable) {
          e.preventDefault();
        }
        if (mobileTrackRef.current) {
          mobileTrackRef.current.style.transition = "none";
          mobileTrackRef.current.style.transform = `translate3d(${baseTranslate + diffX}px, 0, 0)`;
        }
      }
    };

    const onTouchEnd = () => {
      if (!isSwiping.current) return;
      isSwiping.current = false;

      const deltaX = touchDeltaX.current;
      const threshold = 35;

      if (isHorizontalSwipe.current === true && Math.abs(deltaX) > threshold) {
        if (deltaX < 0) {
          nextSlide();
        } else {
          prevSlide();
        }
      } else if (isHorizontalSwipe.current === true) {
        if (mobileTrackRef.current) {
          mobileTrackRef.current.style.transition = "transform 320ms cubic-bezier(0.25, 1, 0.5, 1)";
          mobileTrackRef.current.style.transform = `translate3d(${baseTranslate}px, 0, 0)`;
        }
      }

      touchStartX.current = null;
      touchStartY.current = null;
      touchDeltaX.current = 0;
      isHorizontalSwipe.current = null;
      resumeAutoPlayAfterDelay(3500);
    };

    el.addEventListener("touchstart", onTouchStart, { passive: true });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd, { passive: true });
    el.addEventListener("touchcancel", onTouchEnd, { passive: true });

    return () => {
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
  }, [mobileIndex, getBaseTranslateX, nextSlide, prevSlide, pauseAutoPlay, resumeAutoPlayAfterDelay]);

  // ----------------- Desktop Pointer Drag Handlers -----------------
  const handlePointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    pointerStartX.current = e.clientX;
    pointerDeltaX.current = 0;
    isPointerDragging.current = true;
    pauseAutoPlay();
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isPointerDragging.current || pointerStartX.current === null) return;
    pointerDeltaX.current = e.clientX - pointerStartX.current;
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (e.pointerType === "touch" || !isPointerDragging.current) return;
    isPointerDragging.current = false;

    if (Math.abs(pointerDeltaX.current) > 45) {
      if (pointerDeltaX.current > 0) {
        prevSlide();
      } else {
        nextSlide();
      }
    }
    pointerStartX.current = null;
    pointerDeltaX.current = 0;
    resumeAutoPlayAfterDelay(3500);
  };

  const handleMouseEnter = () => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      pauseAutoPlay();
    }
  };

  const handleMouseLeave = () => {
    if (typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      resumeAutoPlayAfterDelay(1800);
    }
  };

  const currentTranslateX = getBaseTranslateX(mobileIndex);

  return (
    <Tick8sSkeleton
      name="hero-3d-coverflow"
      loading={loading}
      select="viewport"
      snapshotConfig={{
        excludeSelectors: [
          ".hero-ambient-glow",
          ".stage-nav-arrow",
          ".slide-scrim",
          ".mobile-scrim-gradient",
          ".slide-far-left",
          ".slide-far-right",
          ".slide-center img",
          ".hero-slide-card:not(.slide-center) .desktop-slide-top-chips",
          ".hero-slide-card:not(.slide-center) .card-action-overlay",
          ".mobile-carousel-card.card-active img",
          ".mobile-carousel-card:not(.card-active) .mobile-date-badge",
          ".mobile-carousel-card:not(.card-active) .mobile-card-bottom-row",
          ".mobile-carousel-card:nth-child(n+4)",
          "[data-no-skeleton]",
        ],
      }}
    >
      <section
        ref={stageRef}
        className="hero-stage-section"
        data-boneyard-capture={boneyardCapture ? "true" : undefined}
        suppressHydrationWarning
        aria-label="Featured Events Carousel"
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
      >
      <div className="hero-stage-container">
        {/* ================= DESKTOP 3D COVERFLOW (>= 769px) ================= */}
        <div
          className="hero-slider-track desktop-stage-track"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ cursor: isPointerDragging.current ? "grabbing" : "grab" }}
        >
          {slides.map((slide, index) => {
            let offset = index - activeIndex;
            if (offset > total / 2) offset -= total;
            if (offset < -total / 2) offset += total;

            const isCenter = offset === 0;
            const isLeft = offset === -1;
            const isRight = offset === 1;
            const isFarLeft = offset === -2;
            const isVisible = Math.abs(offset) <= 2;

            if (!isVisible) return null;

            return (
              <div
                key={slide.id}
                className={`hero-slide-card ${
                  isCenter
                    ? "slide-center"
                    : isLeft
                    ? "slide-left"
                    : isRight
                    ? "slide-right"
                    : isFarLeft
                    ? "slide-far-left"
                    : "slide-far-right"
                }`}
                onClick={() => {
                  resumeAutoPlayAfterDelay(4000);
                  if (!isCenter) goToSlide(index);
                }}
              >
                <div className="slide-image-wrapper">
                  <span
                    data-no-skeleton=""
                    aria-hidden="true"
                    className="tick8s-sk-bar tick8s-sk-bar--surface tick8s-hero-shimmer"
                    data-loaded={loadedSlides[slide.id] || undefined}
                  />
                  <Image
                    src={slide.image}
                    alt={slide.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 860px"
                    priority={isCenter}
                    fetchPriority={isCenter ? "high" : undefined}
                    onLoad={() => markSlideLoaded(slide.id)}
                    onError={() => markSlideLoaded(slide.id)}
                    style={{
                      objectFit: "cover",
                      objectPosition: "center",
                    }}
                  />

                  {/* Dark scrim for non-center cards & bottom caption legibility */}
                  <div
                    className={`slide-scrim ${
                      isCenter ? "scrim-active" : "scrim-inactive"
                    }`}
                    aria-hidden="true"
                  />

                  {/* Top Date + District Chips */}
                  <div
                    className="desktop-slide-top-chips"
                    style={{ opacity: isCenter ? 1 : 0.72 }}
                  >
                    <div className="desktop-slide-date-chip tabular">
                      <CalendarBlank size={12} weight="bold" style={{ color: "var(--amber)" }} />
                      <span>{slide.dateBadge}</span>
                    </div>
                    <div className="desktop-slide-district-chip tabular">
                      <MapPin size={11} weight="fill" style={{ color: "var(--mint)" }} />
                      <span>{slide.district}</span>
                    </div>
                  </div>

                  {/* Bottom Meta + Book Tickets CTA on Center Card */}
                  <div
                    className="card-action-overlay"
                    style={{
                      opacity: isCenter ? 1 : 0,
                      pointerEvents: isCenter ? "auto" : "none",
                    }}
                  >
                    <div className="desktop-slide-caption">
                      <h2 className="desktop-slide-title display">{slide.title}</h2>
                      <div className="desktop-slide-meta">
                        <span>{slide.venue}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular desktop-slide-price">{slide.priceLabel}</span>
                      </div>
                    </div>

                    <Button
                      variant="default"
                      size="lg"
                      className="pointer-events-auto shrink-0"
                      onMouseEnter={handleMouseEnter}
                      onMouseLeave={handleMouseLeave}
                      render={
                        <Link
                          href={`/events/${slide.slug}`}
                          onClick={(e) => {
                            if (!isCenter) {
                              e.preventDefault();
                              goToSlide(index);
                            } else {
                              e.stopPropagation();
                            }
                          }}
                        />
                      }
                    >
                      <span>Book tickets</span>
                      <Lightning size={13} weight="fill" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Stage Left Arrow Button */}
        <button
          type="button"
          className="stage-nav-arrow stage-arrow-left"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={() => {
            resumeAutoPlayAfterDelay(4000);
            prevSlide();
          }}
          aria-label="Previous banner"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>

        {/* Stage Right Arrow Button */}
        <button
          type="button"
          className="stage-nav-arrow stage-arrow-right"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          onClick={() => {
            resumeAutoPlayAfterDelay(4000);
            nextSlide();
          }}
          aria-label="Next banner"
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* ================= MOBILE SLIDER (< 769px: Hardware Accelerated translate3d) ================= */}
        <div
          ref={mobileViewportRef}
          className="mobile-carousel-viewport"
          role="region"
          aria-label="Mobile Featured Events Carousel"
        >
          <div
            ref={mobileTrackRef}
            className="mobile-carousel-track"
            onTransitionEnd={handleTransitionEnd}
            style={{
              transform: `translate3d(${currentTranslateX}px, 0, 0)`,
              transition: isTransitioning
                ? "transform 380ms cubic-bezier(0.25, 1, 0.5, 1)"
                : "none",
            }}
          >
            {extendedSlides.map((slide, idx) => {
              const realIdx = idx === 0 ? total - 1 : idx === total + 1 ? 0 : idx - 1;
              const isCenter = realIdx === activeIndex;

              return (
                <div
                  key={`${slide.id}-${idx}`}
                  className={`mobile-carousel-card ${isCenter ? "card-active" : ""}`}
                  style={{
                    width: cardWidth,
                    flexShrink: 0,
                  }}
                  onClick={() => {
                    if (Math.abs(touchDeltaX.current) < 10 && !isCenter) {
                      goToSlide(realIdx);
                    }
                  }}
                >
                  <div className="mobile-card-image-wrap" style={{ position: "relative" }}>
                    <span
                      data-no-skeleton=""
                      aria-hidden="true"
                      className="tick8s-sk-bar tick8s-sk-bar--surface tick8s-hero-shimmer"
                      data-loaded={loadedSlides[slide.id] || undefined}
                    />
                    <Image
                      src={slide.image}
                      alt={slide.alt}
                      fill
                      sizes="(max-width: 768px) 88vw, 420px"
                      priority={idx === 1}
                      fetchPriority={idx === 1 ? "high" : undefined}
                      onLoad={() => markSlideLoaded(slide.id)}
                      onError={() => markSlideLoaded(slide.id)}
                      style={{
                        objectFit: "cover",
                        objectPosition: "center",
                      }}
                      draggable={false}
                      className="gpu-accelerate"
                    />

                    {/* Progressive Dark Bottom Scrim */}
                    <div className="mobile-scrim-gradient" aria-hidden="true" />

                    {/* Top Amber Date Badge */}
                    <div className="mobile-date-badge tabular">
                      <CalendarBlank size={12} weight="bold" style={{ color: "var(--amber)" }} />
                      <span>{slide.dateBadge}</span>
                    </div>

                    {/* Bottom Meta & Direct Book CTA */}
                    <div className="mobile-card-bottom-row">
                      <div className="mobile-title-col">
                        <h3 className="mobile-slide-title display">{slide.title}</h3>
                        <span className="mobile-price-chip tabular">{slide.priceLabel} · {slide.district}</span>
                      </div>

                      <Button
                        variant="default"
                        size="lg"
                        className="shrink-0"
                        aria-label={`Book passes for ${slide.title}`}
                        render={
                          <Link
                            href={`/events/${slide.slug}`}
                            onClick={(e) => {
                              if (Math.abs(touchDeltaX.current) > 10) {
                                e.preventDefault();
                              }
                              e.stopPropagation();
                            }}
                          />
                        }
                      >
                        <span>Book</span>
                        <Lightning size={14} weight="fill" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Pagination Indicators */}
        <div
          className="hero-pagination-bar"
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
        >
          {slides.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => {
                resumeAutoPlayAfterDelay(4000);
                goToSlide(idx);
              }}
              aria-label={`Jump to ${slide.title}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className="pagination-hit-area"
            >
              <span
                className={idx === activeIndex ? "active-pill" : "inactive-dot"}
                aria-hidden="true"
              />
            </button>
          ))}
        </div>
      </div>

      <style>{`
        .hero-stage-section {
          position: relative;
          padding: 20px 0 28px;
          overflow: hidden;
          width: 100%;
          background: #090D16;
          user-select: none;
          outline: none;
        }

        .hero-stage-container {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 1440px;
          margin: 0 auto;
        }

        /* Desktop 3D Track */
        .desktop-stage-track {
          position: relative;
          height: 380px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          touch-action: pan-y;
        }

        .hero-slide-card {
          position: absolute;
          width: clamp(480px, 48vw, 680px);
          aspect-ratio: 2.39 / 1;
          height: auto;
          border-radius: 12px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          overflow: hidden;
          box-shadow: 0 20px 48px rgba(0, 0, 0, 0.9);
          transition: transform 420ms cubic-bezier(0.25, 1, 0.5, 1),
                      opacity 420ms ease,
                      filter 420ms ease,
                      border-color 420ms ease,
                      box-shadow 420ms ease;
          user-select: none;
        }

        .slide-image-wrapper {
          position: relative;
          width: 100%;
          height: 100%;
          aspect-ratio: 2.39 / 1;
        }

        .desktop-slide-top-chips {
          position: absolute;
          top: 14px;
          left: 16px;
          right: 16px;
          z-index: 10;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 8px;
          pointer-events: none;
        }

        .desktop-slide-date-chip,
        .desktop-slide-district-chip {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 4px 10px;
          background: rgba(9, 13, 22, 0.92);
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 6px;
          color: #F0F4F8;
          font-family: var(--font-mono, monospace);
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.02em;
        }

        .slide-center {
          transform: translate3d(0, 0, 0) scale(1.2);
          z-index: 10;
          opacity: 1;
          filter: none;
          cursor: pointer;
          border-color: rgba(0, 255, 163, 0.35);
          box-shadow: 0 28px 70px rgba(0, 0, 0, 0.95);
        }

        .slide-left {
          transform: translate3d(-64%, 0, 0) scale(0.86);
          z-index: 5;
          opacity: 0.72;
          filter: brightness(0.65);
          cursor: pointer;
        }

        .slide-right {
          transform: translate3d(64%, 0, 0) scale(0.86);
          z-index: 5;
          opacity: 0.72;
          filter: brightness(0.65);
          cursor: pointer;
        }

        .slide-far-left {
          transform: translate3d(-112%, 0, 0) scale(0.72);
          z-index: 2;
          opacity: 0.4;
          filter: brightness(0.4);
          cursor: pointer;
        }

        .slide-far-right {
          transform: translate3d(112%, 0, 0) scale(0.72);
          z-index: 2;
          opacity: 0.4;
          filter: brightness(0.4);
          cursor: pointer;
        }

        .hero-stage-section[data-boneyard-capture="true"] .hero-slide-card {
          transition: none !important;
          background: rgba(14, 22, 36, 0.92);
        }

        .hero-stage-section[data-boneyard-capture="true"] .hero-slide-card.slide-center {
          border: 1px solid rgba(0, 255, 163, 0.25);
        }

        .hero-stage-section[data-boneyard-capture="true"] .hero-slide-card.slide-left {
          transform: translate3d(-106%, 0, 0) scale(0.84);
          opacity: 0.9;
          filter: none;
        }

        .hero-stage-section[data-boneyard-capture="true"] .hero-slide-card.slide-right {
          transform: translate3d(106%, 0, 0) scale(0.84);
          opacity: 0.9;
          filter: none;
        }

        .hero-stage-section[data-boneyard-capture="true"] .mobile-carousel-card.card-active .mobile-card-image-wrap {
          background: rgba(14, 22, 36, 0.92);
          border: 1px solid rgba(0, 255, 163, 0.25);
        }

        .hero-stage-section[data-boneyard-capture="true"] .hero-pagination-bar {
          gap: 7px;
          margin-top: 18px;
          margin-bottom: 10px;
        }

        .hero-stage-section[data-boneyard-capture="true"] .pagination-hit-area {
          min-width: 0;
          min-height: 0;
          width: 7px;
          height: 7px;
          padding: 0;
          border-radius: 99px;
        }

        .hero-stage-section[data-boneyard-capture="true"] .pagination-hit-area:first-child {
          width: 24px;
        }

        .slide-scrim {
          position: absolute;
          inset: 0;
          transition: background 300ms ease;
        }

        .scrim-active {
          background: linear-gradient(180deg, rgba(9, 13, 22, 0.08) 35%, rgba(9, 13, 22, 0.86) 100%);
        }

        .scrim-inactive {
          background: rgba(9, 13, 22, 0.65);
        }

        .card-action-overlay {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 16px 20px;
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          z-index: 12;
          transition: opacity 280ms ease;
        }

        .desktop-slide-caption {
          min-width: 0;
          text-align: left;
        }

        .desktop-slide-title {
          margin: 0 0 3px;
          font-size: 18px;
          font-weight: 700;
          color: #FFFFFF;
          line-height: 1.2;
          letter-spacing: -0.02em;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .desktop-slide-meta {
          display: flex;
          align-items: center;
          gap: 6px;
          font-size: 12px;
          color: #CBD5E1;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .desktop-slide-price {
          color: var(--mint, #00FFA3);
          font-weight: 700;
        }

        .hero-book-tickets-btn {
          pointer-events: auto;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 44px;
          padding: 0 20px;
          background: var(--mint, #00FFA3);
          color: #090D16;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 700;
          clip-path: var(--chamfer);
          transition: background-color 150ms ease, opacity 150ms ease;
          text-decoration: none;
          flex-shrink: 0;
        }

        .hero-book-tickets-btn:hover {
          background: #1affad;
        }

        .stage-nav-arrow {
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
          width: 44px;
          height: 44px;
          border-radius: 8px;
          background: #121a2b;
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #FFFFFF;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 150ms ease, background-color 150ms ease;
          z-index: 30;
          touch-action: manipulation;
        }

        .stage-nav-arrow:hover {
          background: #1b263b;
          border-color: rgba(255, 255, 255, 0.32);
          color: #FFFFFF;
        }

        .stage-arrow-left {
          left: 20px;
        }

        .stage-arrow-right {
          right: 20px;
        }

        /* Mobile Viewport & Sliding Track (< 769px) */
        .mobile-carousel-viewport {
          display: none;
        }

        @media (max-width: 768px) {
          .hero-stage-section {
            padding: 12px 0 16px;
          }

          .desktop-stage-track {
            display: none !important;
          }

          .stage-nav-arrow {
            display: none !important;
          }

          .mobile-carousel-viewport {
            display: block !important;
            width: 100%;
            overflow: hidden;
            position: relative;
            padding: 4px 0 10px;
            touch-action: pan-y pinch-zoom;
            user-select: none;
            -webkit-user-select: none;
          }

          .mobile-carousel-track {
            display: flex;
            align-items: center;
            gap: 12px;
            will-change: transform;
            width: max-content;
            touch-action: pan-y pinch-zoom;
          }

          .mobile-carousel-card {
            aspect-ratio: 16 / 9.5;
            position: relative;
            background: #0D1424;
            border-radius: 12px;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 10px 24px rgba(0, 0, 0, 0.7);
            user-select: none;
            cursor: pointer;
            transition: border-color 220ms ease, box-shadow 220ms ease;
            touch-action: pan-y pinch-zoom;
          }

          @media (max-width: 420px) {
            .mobile-carousel-card {
              aspect-ratio: 16 / 10;
            }
          }

          .mobile-carousel-card img {
            pointer-events: none !important;
            -webkit-user-drag: none !important;
            user-select: none !important;
          }

          .mobile-carousel-card.card-active {
            border-color: rgba(0, 255, 163, 0.35);
            box-shadow: 0 12px 28px rgba(0, 0, 0, 0.85);
          }

          .mobile-card-image-wrap {
            position: relative;
            width: 100%;
            height: 100%;
          }

          .mobile-scrim-gradient {
            position: absolute;
            inset: 0;
            background: linear-gradient(180deg, rgba(9, 13, 22, 0.15) 0%, rgba(9, 13, 22, 0.88) 100%);
            z-index: 1;
            pointer-events: none;
          }

          .mobile-date-badge {
            position: absolute;
            top: 10px;
            left: 10px;
            z-index: 2;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            padding: 3px 8px;
            background: rgba(9, 13, 22, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.14);
            border-radius: 4px;
            color: #F0F4F8;
            font-family: var(--font-mono, monospace);
            font-size: 10.5px;
            font-weight: 500;
            letter-spacing: 0.02em;
          }

          .mobile-card-bottom-row {
            position: absolute;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 2;
            padding: 12px 14px;
            display: flex;
            align-items: flex-end;
            justify-content: space-between;
            gap: 12px;
          }

          .mobile-title-col {
            display: flex;
            flex-direction: column;
            gap: 2px;
            min-width: 0;
          }

          .mobile-slide-title {
            color: #FFFFFF;
            font-size: 15.5px;
            font-weight: 700;
            line-height: 1.15;
            letter-spacing: -0.01em;
            margin: 0;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .mobile-price-chip {
            color: var(--mint, #00FFA3);
            font-family: var(--font-mono, monospace);
            font-size: 12.5px;
            font-weight: 600;
          }

          .mobile-direct-book-btn {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            min-height: 44px;
            padding: 0 16px;
            background: var(--mint, #00FFA3);
            color: #090D16;
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: 13px;
            font-weight: 700;
            clip-path: var(--chamfer);
            flex-shrink: 0;
            touch-action: manipulation;
            text-decoration: none;
          }
        }

        /* Pagination Indicators */
        .hero-pagination-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 2px;
          margin-top: 8px;
        }

        .pagination-hit-area {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 36px;
          min-height: 44px;
          padding: 0 4px;
          border: 0;
          background: transparent;
          cursor: pointer;
          touch-action: manipulation;
        }

        .active-pill {
          width: 20px;
          height: 4px;
          border-radius: 2px;
          background: var(--mint, #00FFA3);
          transition: width 200ms ease;
        }

        .inactive-dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.24);
        }
      `}</style>
      </section>
    </Tick8sSkeleton>
  );
}
