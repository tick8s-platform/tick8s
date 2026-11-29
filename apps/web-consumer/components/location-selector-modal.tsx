"use client";

import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Check,
  Crosshair,
  MagnifyingGlass,
  X,
} from "@phosphor-icons/react";
import {
  DISTRICTS,
  findNearestDistrict,
} from "../lib/district-context";
import { Button } from "@/components/ui/button";

interface LocationSelectorModalProps {
  open: boolean;
  activeDistrict: string;
  onSelectDistrict: (name: string) => void;
  onClose: () => void;
}

export function LocationSelectorModal({
  open,
  activeDistrict,
  onSelectDistrict,
  onClose,
}: LocationSelectorModalProps) {
  const [cityQuery, setCityQuery] = useState("");
  const [locating, setLocating] = useState(false);
  const [locationHint, setLocationHint] = useState<string | null>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setCityQuery("");
      setLocationHint(null);
      window.requestAnimationFrame(() => {
        searchInputRef.current?.focus();
      });
    }
  }, [open]);

  const normalizedQuery = cityQuery.trim().toLowerCase();

  const matchingCities = useMemo(() => {
    if (!normalizedQuery) return DISTRICTS;
    return DISTRICTS.filter(
      (c) =>
        c.name.toLowerCase().includes(normalizedQuery) ||
        c.note.toLowerCase().includes(normalizedQuery)
    );
  }, [normalizedQuery]);

  if (!open || typeof document === "undefined") return null;

  const handleUseCurrentLocation = () => {
    if (!("geolocation" in navigator)) {
      setLocationHint("Location services are unavailable in this browser. Pick a city below.");
      return;
    }

    setLocating(true);
    setLocationHint(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const nearest = findNearestDistrict(
          pos.coords.latitude,
          pos.coords.longitude
        );
        setLocating(false);
        setLocationHint(`Detected nearest city: ${nearest}`);
        onSelectDistrict(nearest);
      },
      () => {
        setLocating(false);
        setLocationHint("Location access blocked. Pick one of our 5 cities below.");
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 }
    );
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && matchingCities.length > 0) {
      e.preventDefault();
      onSelectDistrict(matchingCities[0]!.name);
    }
  };

  return createPortal(
    <div
      className="loc-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="loc-modal-heading"
        tabIndex={-1}
        className="loc-modal-panel"
      >
        {/* Header */}
        <div className="loc-modal-header">
          <div>
            <h2 id="loc-modal-heading" className="loc-modal-title display">
              Select Location
            </h2>
            <p className="loc-modal-subtitle">
              Choose from 5 active cities across Bihar
            </p>
          </div>
          <button
            type="button"
            className="loc-modal-close"
            aria-label="Close location modal"
            onClick={onClose}
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="loc-modal-body">
          {/* Unified Search Capsule */}
          <div
            className="loc-search-box"
            onClick={() => searchInputRef.current?.focus()}
          >
            <MagnifyingGlass
              size={17}
              weight="bold"
              className="loc-search-icon"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              placeholder="Search city, area or locality"
              aria-label="Search city, area or locality"
              className="loc-search-input"
              autoComplete="off"
            />
            {cityQuery && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setCityQuery("");
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear city search"
                className="loc-search-clear"
              >
                <X size={13} weight="bold" />
              </button>
            )}
          </div>

          {/* Matte GPS Detection Bar (restrained accent discipline) */}
          <div className="loc-gps-card">
            <div className="loc-gps-left">
              <div className="loc-gps-icon-wrap" aria-hidden="true">
                <Crosshair size={18} weight="bold" style={{ color: "var(--mint)" }} />
              </div>
              <div className="loc-gps-copy">
                <div className="loc-gps-title display">Use Current Location</div>
                <div className="loc-gps-sub">
                  {locationHint ?? "Automatically match the nearest active city"}
                </div>
              </div>
            </div>

            <Button
              type="button"
              variant="default"
              size="lg"
              onClick={handleUseCurrentLocation}
              loading={locating}
              className="shrink-0"
            >
              Enable
            </Button>
          </div>

          {/* Active Cities (5 Custom Architectural City Cards) */}
          <div className="loc-section">
            <div className="loc-section-head">
              <h3 className="loc-section-title display">Active Cities</h3>
              <span className="loc-section-badge tabular">
                {matchingCities.length} of 5 cities
              </span>
            </div>

            {matchingCities.length > 0 ? (
              <div className="loc-popular-grid" role="listbox" aria-label="Active Cities">
                {matchingCities.map((city) => {
                  const isActive = city.name.toLowerCase() === activeDistrict.toLowerCase();
                  return (
                    <button
                      key={city.name}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      aria-label={`Select ${city.name}`}
                      onClick={() => onSelectDistrict(city.name)}
                      className={`loc-city-card ${isActive ? "loc-city-card-active" : ""}`}
                    >
                      <Image
                        src={city.icon}
                        alt={city.name}
                        fill
                        sizes="(max-width: 640px) 32vw, 150px"
                        style={{ objectFit: "cover", objectPosition: "center" }}
                      />
                      {isActive && (
                        <span className="loc-city-active-check" aria-hidden="true">
                          <Check size={12} weight="bold" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="loc-empty-note">
                <div>
                  No city matched &ldquo;{cityQuery.trim()}&rdquo; in our current 5-city rollout.
                </div>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setCityQuery("");
                    searchInputRef.current?.focus();
                  }}
                >
                  Show all 5 cities
                </Button>
              </div>
            )}
          </div>

          {/* Clean Single-Row Footer Caption */}
          <div className="loc-modal-footer-note">
            <span>More Bihar &amp; Jharkhand districts launching soon</span>
            <span className="tabular" style={{ color: "var(--muted)" }}>
              Direct organizer payouts · Offline QR
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .loc-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 300;
          background: rgba(4, 7, 13, 0.78);
          backdrop-filter: blur(10px);
          -webkit-backdrop-filter: blur(10px);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          animation: locFadeIn 160ms ease-out;
        }

        .loc-modal-panel {
          position: relative;
          width: 100%;
          max-width: 740px;
          max-height: min(90dvh, 720px);
          display: flex;
          flex-direction: column;
          background: #0D1422;
          border: 1px solid rgba(255, 255, 255, 0.14);
          border-radius: 16px;
          color: var(--ink);
          outline: none;
          box-shadow: 0 32px 90px rgba(0, 0, 0, 0.78);
          overflow: hidden;
          animation: locPanelIn 180ms cubic-bezier(0.2, 0.8, 0.2, 1);
        }

        @keyframes locFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @keyframes locPanelIn {
          from {
            opacity: 0;
            transform: translateY(8px) scale(0.985);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .loc-modal-backdrop,
          .loc-modal-panel {
            animation: none;
          }
        }

        .loc-modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 20px 24px 14px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          flex-shrink: 0;
        }

        .loc-modal-title {
          font-size: 20px;
          font-weight: 700;
          letter-spacing: -0.02em;
          margin: 0;
          color: #FFFFFF;
        }

        .loc-modal-subtitle {
          font-size: 12.5px;
          color: var(--muted);
          margin: 3px 0 0;
        }

        .loc-modal-close {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.06);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: var(--ink);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          flex-shrink: 0;
          transition:
            background-color 150ms cubic-bezier(0.2, 0, 0, 1),
            border-color 150ms cubic-bezier(0.2, 0, 0, 1),
            transform 120ms cubic-bezier(0.2, 0, 0, 1);
        }

        @media (hover: hover) and (pointer: fine) {
          .loc-modal-close:hover {
            background: rgba(255, 255, 255, 0.12);
            border-color: rgba(255, 255, 255, 0.28);
          }
        }

        .loc-modal-close:active {
          transform: scale(0.96);
        }

        .loc-modal-body {
          padding: 18px 24px 22px;
          overflow-y: auto;
          overscroll-behavior: contain;
          display: grid;
          gap: 16px;
        }

        .loc-search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          height: 48px;
          padding: 0 14px;
          border-radius: 10px;
          background: #090D16;
          border: 1px solid rgba(255, 255, 255, 0.14);
          cursor: text;
          transition:
            border-color 150ms cubic-bezier(0.2, 0, 0, 1),
            box-shadow 150ms cubic-bezier(0.2, 0, 0, 1);
        }

        @media (hover: hover) and (pointer: fine) {
          .loc-search-box:hover {
            border-color: rgba(255, 255, 255, 0.26);
          }
        }

        .loc-search-box:focus-within {
          border-color: var(--mint);
          box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.14);
        }

        .loc-search-icon {
          color: var(--muted);
          flex-shrink: 0;
          transition: color 150ms ease;
        }

        .loc-search-box:focus-within .loc-search-icon {
          color: var(--mint);
        }

        .loc-search-input,
        .loc-search-input:focus,
        .loc-search-input:focus-visible {
          flex: 1;
          min-width: 0;
          height: 100%;
          background: transparent;
          border: 0 !important;
          outline: none !important;
          box-shadow: none !important;
          font-size: 16px;
          color: #FFFFFF;
        }

        .loc-search-input::placeholder {
          color: var(--muted);
          opacity: 1;
        }

        .loc-search-clear {
          width: 44px;
          height: 44px;
          margin-right: -10px;
          border-radius: 8px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--muted);
          background: transparent;
          flex-shrink: 0;
        }

        .loc-search-clear:hover {
          color: #FFFFFF;
          background: rgba(255, 255, 255, 0.16);
        }

        .loc-gps-card {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          padding: 13px 16px;
          border-radius: 12px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .loc-gps-left {
          display: flex;
          align-items: center;
          gap: 12px;
          min-width: 0;
        }

        .loc-gps-icon-wrap {
          width: 38px;
          height: 38px;
          border-radius: 50%;
          background: rgba(0, 255, 163, 0.1);
          border: 1px solid rgba(0, 255, 163, 0.25);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .loc-gps-title {
          font-size: 14px;
          font-weight: 700;
          color: #FFFFFF;
        }

        .loc-gps-sub {
          font-size: 12px;
          color: var(--muted);
          margin-top: 2px;
        }

        .loc-gps-enable-btn {
          min-height: 44px;
          padding: 0 18px;
          border-radius: 8px;
          background: #141f33;
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #F0F4F8;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 600;
          flex-shrink: 0;
          transition: background-color 150ms ease, border-color 150ms ease, color 150ms ease;
        }

        .loc-gps-enable-btn:hover {
          background: var(--mint);
          border-color: var(--mint);
          color: #090D16;
        }

        .loc-section-head {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 12px;
        }

        .loc-section-title {
          font-size: 15px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 0;
        }

        .loc-section-badge {
          font-size: 12px;
          font-weight: 500;
          color: var(--muted);
        }

        .loc-popular-grid {
          display: grid;
          grid-template-columns: repeat(5, minmax(0, 1fr));
          gap: 12px;
        }

        .loc-city-card {
          position: relative;
          width: 100%;
          aspect-ratio: 9 / 14;
          border-radius: 12px;
          overflow: hidden;
          background: #101926;
          border: 1.5px solid rgba(255, 255, 255, 0.1);
          outline: 1px solid oklch(1 0 0 / 0.1);
          outline-offset: -1px;
          cursor: pointer;
          transition:
            border-color 150ms cubic-bezier(0.2, 0, 0, 1),
            transform 120ms cubic-bezier(0.2, 0, 0, 1);
        }

        @media (hover: hover) and (pointer: fine) {
          .loc-city-card:hover {
            border-color: rgba(255, 255, 255, 0.34);
          }
        }

        .loc-city-card:active {
          transform: scale(0.96);
        }

        .loc-city-card-active {
          border-color: var(--mint) !important;
        }

        .loc-city-active-check {
          position: absolute;
          top: 8px;
          right: 8px;
          z-index: 2;
          width: 22px;
          height: 22px;
          border-radius: 50%;
          background: var(--mint);
          color: #090D16;
          display: grid;
          place-items: center;
          box-shadow: 0 2px 8px rgba(0, 0, 0, 0.55);
        }

        .loc-empty-note {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
          font-size: 13px;
          color: var(--muted);
          padding: 14px 16px;
          border-radius: 10px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .loc-empty-reset {
          font-size: 12.5px;
          font-weight: 600;
          color: var(--mint);
          padding: 4px 8px;
        }

        .loc-modal-footer-note {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding-top: 12px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          font-size: 11.5px;
          color: var(--muted);
        }

        @media (max-width: 680px) {
          .loc-modal-backdrop {
            padding: 0;
            align-items: flex-end;
          }
          .loc-modal-panel {
            max-width: 100%;
            max-height: 90dvh;
            clip-path: none;
            border-radius: 16px 16px 0 0;
          }
          .loc-modal-header {
            padding: 16px 16px 12px;
          }
          .loc-modal-body {
            padding: 14px 16px max(20px, env(safe-area-inset-bottom, 0px));
          }
          .loc-search-input,
          .loc-search-input:focus,
          .loc-search-input:focus-visible {
            font-size: 16px;
          }
          .loc-popular-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
            gap: 10px;
          }
          .loc-gps-card {
            flex-direction: column;
            align-items: flex-start;
          }
          .loc-gps-enable-btn {
            width: 100%;
            min-height: 44px;
          }
          .loc-modal-footer-note {
            flex-direction: column;
            align-items: flex-start;
            gap: 4px;
          }
        }
      `}</style>
    </div>,
    document.body
  );
}
