"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";

interface LoadMoreButtonProps {
  visibleCount: number;
  totalCount: number;
  hasMore: boolean;
  onLoadMore: () => void;
}

export function LoadMoreButton({
  visibleCount,
  totalCount,
  hasMore,
  onLoadMore,
}: LoadMoreButtonProps) {
  if (totalCount === 0) return null;

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 12,
        padding: "32px 0 24px",
      }}
    >
      <div className="tabular" style={{ fontSize: 12, color: "var(--muted)" }}>
        Showing {visibleCount} of {totalCount} events
      </div>

      {hasMore ? (
        <button
          type="button"
          onClick={onLoadMore}
          className="load-more-btn"
        >
          Load more events
        </button>
      ) : (
        <Link href="/search" className="load-more-btn">
          <span>Explore full search matrix</span>
          <ArrowRight size={14} weight="bold" />
        </Link>
      )}

      <style>{`
        .load-more-btn {
          min-height: 44px;
          padding: 0 28px;
          border-radius: 8px;
          font-size: 13.5px;
          font-weight: 600;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          background: rgba(18, 26, 43, 0.7);
          color: var(--ink);
          border: 1px solid rgba(255, 255, 255, 0.12);
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          cursor: pointer;
          text-decoration: none;
          transition: background 150ms ease, border-color 150ms ease;
        }

        .load-more-btn:hover {
          background: rgba(27, 38, 59, 0.85);
          border-color: rgba(0, 255, 163, 0.35);
        }
      `}</style>
    </div>
  );
}
