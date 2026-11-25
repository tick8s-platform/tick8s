"use client";

import { useEffect, useRef, useState } from "react";
import { SlidersHorizontal, CaretDown, Check, X } from "@phosphor-icons/react";

export const HOME_FILTER_CHIPS = [
  "All",
  "Today",
  "Tomorrow",
  "This Weekend",
  "Under 10 km",
  "Comedy",
  "Music",
  "Fests",
] as const;

export type HomeChipFilter = (typeof HOME_FILTER_CHIPS)[number];
export type HomePriceFilter = "all" | "under-499" | "500-plus";
export type HomeSortOrder = "soonest" | "price-asc";

interface FilterChipsBarProps {
  activeChip: HomeChipFilter;
  onSelectChip: (chip: HomeChipFilter) => void;
  priceFilter: HomePriceFilter;
  onPriceChange: (price: HomePriceFilter) => void;
  districtOnly: boolean;
  onToggleDistrictOnly: () => void;
  sortOrder: HomeSortOrder;
  onSortChange: (sort: HomeSortOrder) => void;
  district: string;
  totalMatching: number;
  onResetAll: () => void;
}

export function FilterChipsBar({
  activeChip,
  onSelectChip,
  priceFilter,
  onPriceChange,
  districtOnly,
  onToggleDistrictOnly,
  sortOrder,
  onSortChange,
  district,
  totalMatching,
  onResetAll,
}: FilterChipsBarProps) {
  const [popoverOpen, setPopoverOpen] = useState(false);
  const popoverWrapRef = useRef<HTMLDivElement>(null);

  const extraFilterCount =
    (priceFilter !== "all" ? 1 : 0) +
    (districtOnly ? 1 : 0) +
    (sortOrder !== "soonest" ? 1 : 0);

  useEffect(() => {
    if (!popoverOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        popoverWrapRef.current &&
        !popoverWrapRef.current.contains(event.target as Node)
      ) {
        setPopoverOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPopoverOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleEscape);
    };
  }, [popoverOpen]);

  return (
    <div style={{ marginBottom: 20, position: "relative" }}>
      {/* Title Row */}
      <div className="filter-title-row">
        <h2 className="filter-section-heading display">
          {districtOnly ? `Live in ${district}` : `Events around ${district}`}
        </h2>
        <span className="filter-count-pill tabular">
          {totalMatching} {totalMatching === 1 ? "event" : "events"}
        </span>
      </div>

      {/* Filter Chips Ribbon + Popover Anchor */}
      <div className="filter-controls-shell" ref={popoverWrapRef}>
        <div className="filter-chips-scroll" role="toolbar" aria-label="Filter events">
          {/* Filters Popover Trigger */}
          <button
            type="button"
            className={`filter-dropdown-btn ${
              extraFilterCount > 0 ? "filter-dropdown-active" : ""
            }`}
            aria-expanded={popoverOpen}
            aria-haspopup="dialog"
            onClick={() => setPopoverOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={14} weight="bold" />
            <span>Filters</span>
            {extraFilterCount > 0 && (
              <span className="filter-badge-count tabular">{extraFilterCount}</span>
            )}
            <CaretDown
              size={12}
              weight="bold"
              style={{
                color: "var(--muted)",
                transform: popoverOpen ? "rotate(180deg)" : "none",
                transition: "transform 150ms ease",
              }}
            />
          </button>

          {/* Dynamic Filter Chips */}
          {HOME_FILTER_CHIPS.map((chip) => {
            const isActive = chip === activeChip;
            return (
              <button
                key={chip}
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelectChip(chip)}
                className={`filter-chip-btn ${isActive ? "filter-chip-active" : ""}`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Filters Popover Panel */}
        {popoverOpen && (
          <div
            role="dialog"
            aria-label="Additional event filters"
            className="filters-popover-panel"
          >
            <div className="filters-popover-head">
              <span className="display" style={{ fontSize: 14, fontWeight: 700 }}>
                Refine lineup
              </span>
              <button
                type="button"
                className="filters-popover-close"
                aria-label="Close filters"
                onClick={() => setPopoverOpen(false)}
              >
                <X size={14} weight="bold" />
              </button>
            </div>

            <div className="filters-popover-group">
              <div className="filters-group-label tabular">LOCATION</div>
              <button
                type="button"
                onClick={onToggleDistrictOnly}
                className={`filters-toggle-row ${districtOnly ? "is-selected" : ""}`}
              >
                <span>Only in {district}</span>
                {districtOnly && <Check size={14} weight="bold" style={{ color: "var(--mint)" }} />}
              </button>
            </div>

            <div className="filters-popover-group">
              <div className="filters-group-label tabular">PASS PRICE</div>
              <div className="filters-option-pills">
                {(
                  [
                    { id: "all", label: "Any price" },
                    { id: "under-499", label: "Under ₹499" },
                    { id: "500-plus", label: "₹500+" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onPriceChange(opt.id)}
                    className={`filters-pill-opt ${
                      priceFilter === opt.id ? "is-selected" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="filters-popover-group">
              <div className="filters-group-label tabular">SORT BY</div>
              <div className="filters-option-pills">
                {(
                  [
                    { id: "soonest", label: "Soonest" },
                    { id: "price-asc", label: "Lowest price" },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSortChange(opt.id)}
                    className={`filters-pill-opt ${
                      sortOrder === opt.id ? "is-selected" : ""
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {(extraFilterCount > 0 || activeChip !== "All") && (
              <div className="filters-popover-foot">
                <button
                  type="button"
                  onClick={() => {
                    onResetAll();
                    setPopoverOpen(false);
                  }}
                  className="filters-reset-link"
                >
                  Reset all filters
                </button>
                <button
                  type="button"
                  onClick={() => setPopoverOpen(false)}
                  className="filters-apply-btn"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        .filter-title-row {
          display: flex;
          align-items: baseline;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 18px;
        }

        .filter-section-heading {
          font-size: clamp(1.8rem, 3.4vw, 2.5rem);
          font-weight: 700;
          color: var(--ink);
          margin: 0;
          letter-spacing: -0.025em;
        }

        .filter-count-pill {
          font-size: 12px;
          color: var(--muted);
          flex-shrink: 0;
        }

        .filter-controls-shell {
          position: relative;
        }

        .filter-chips-scroll {
          display: flex;
          gap: 10px;
          overflow-x: auto;
          padding-bottom: 4px;
          scrollbar-width: none;
        }

        .filter-chips-scroll::-webkit-scrollbar {
          display: none;
        }

        .filter-dropdown-btn {
          min-height: 40px;
          padding: 0 14px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          background: rgba(18, 26, 43, 0.7);
          color: var(--ink);
          border: 1px solid rgba(255, 255, 255, 0.12);
          display: inline-flex;
          align-items: center;
          gap: 7px;
          cursor: pointer;
          flex-shrink: 0;
          transition: border-color 150ms ease, background 150ms ease;
        }

        .filter-dropdown-btn:hover {
          border-color: rgba(255, 255, 255, 0.28);
        }

        .filter-dropdown-active {
          border-color: rgba(0, 255, 163, 0.45);
          background: rgba(0, 255, 163, 0.1);
        }

        .filter-badge-count {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          min-width: 18px;
          height: 18px;
          padding: 0 5px;
          border-radius: 99px;
          background: var(--mint, #00FFA3);
          color: #090D16;
          font-size: 10.5px;
          font-weight: 700;
        }

        .filter-chip-btn {
          min-height: 40px;
          padding: 0 16px;
          border-radius: 8px;
          font-size: 13px;
          font-weight: 500;
          background: rgba(18, 26, 43, 0.5);
          color: var(--muted);
          border: 1px solid rgba(255, 255, 255, 0.08);
          cursor: pointer;
          transition: background 150ms ease, border-color 150ms ease, color 150ms ease;
          flex-shrink: 0;
        }

        .filter-chip-btn:hover {
          color: var(--ink);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .filter-chip-active {
          font-weight: 600;
          background: rgba(0, 255, 163, 0.12);
          color: var(--mint);
          border-color: rgba(0, 255, 163, 0.5);
        }

        .filters-popover-panel {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          z-index: 60;
          width: min(340px, 100%);
          background: var(--surface-l2, rgba(22, 33, 54, 0.96));
          border: 1px solid rgba(255, 255, 255, 0.14);
          clip-path: var(--chamfer);
          padding: 18px;
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.75);
          backdrop-filter: blur(16px);
          display: grid;
          gap: 14px;
          transform-origin: top left;
          animation: popoverOriginIn 220ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1)) both;
        }

        @keyframes popoverOriginIn {
          from {
            opacity: 0;
            transform: scale(0.96) translateY(-4px);
          }
          to {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .filters-popover-panel {
            animation: none;
          }
        }

        .filters-popover-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .filters-popover-close {
          width: 36px;
          height: 36px;
          border-radius: 6px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          color: var(--muted);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }

        .filters-popover-close:hover {
          color: #FFFFFF;
        }

        .filters-popover-group {
          display: grid;
          gap: 8px;
        }

        .filters-group-label {
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 0.08em;
          color: var(--muted);
        }

        .filters-toggle-row {
          min-height: 42px;
          padding: 0 12px;
          border-radius: 8px;
          background: rgba(9, 13, 22, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 13px;
          color: var(--ink);
        }

        .filters-option-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
        }

        .filters-pill-opt {
          min-height: 36px;
          padding: 0 12px;
          border-radius: 6px;
          font-size: 12px;
          background: rgba(9, 13, 22, 0.5);
          border: 1px solid rgba(255, 255, 255, 0.08);
          color: var(--muted);
        }

        .is-selected {
          border-color: rgba(0, 255, 163, 0.5) !important;
          background: rgba(0, 255, 163, 0.12) !important;
          color: var(--mint) !important;
          font-weight: 600;
        }

        .filters-popover-foot {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding-top: 10px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }

        .filters-reset-link {
          font-size: 12.5px;
          color: var(--muted);
        }

        .filters-reset-link:hover {
          color: #FFFFFF;
        }

        .filters-apply-btn {
          height: 34px;
          padding: 0 14px;
          border-radius: 6px;
          background: var(--mint, #00FFA3);
          color: #090D16;
          font-size: 12px;
          font-weight: 700;
        }
      `}</style>
    </div>
  );
}
