"use client";

import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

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
        <Button type="button" variant="secondary" size="lg" onClick={onLoadMore}>
          Load more events
        </Button>
      ) : (
        <Button variant="secondary" size="lg" render={<Link href="/search" />}>
          <span>Explore full search matrix</span>
          <ArrowRight size={14} weight="bold" />
        </Button>
      )}
    </div>
  );
}
