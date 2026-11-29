"use client";

import Link from "next/link";
import { Ticket } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, formatInr } from "./host-ui";

export function TierCapacityCard() {
  const { summary } = useHostDashboard();

  if (!summary) return null;

  const tiers = summary.tiers;

  return (
    <section
      aria-label="Ticket tiers and pricing"
      className="host-card rounded-2xl p-5 flex flex-col justify-between gap-4 h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
            Ticket Tiers &amp; Capacity
          </h2>
          <Link
            href="/host/dashboard/events"
            className="text-[12px] font-medium text-[var(--host-text-secondary)] hover:text-[var(--host-text-primary)] hover:underline"
          >
            Manage tickets
          </Link>
        </div>

        {tiers.length === 0 ? (
          <div className="mt-4">
            <HostEmptyState
              icon={<Ticket size={18} />}
              title="No ticket types active"
              description="Create at least one ticket type so buyers and promoters can issue passes."
              action={
                <Link
                  href="/host/dashboard/events"
                  className="host-fy-primary inline-flex h-9 items-center rounded-full px-4 text-[12.5px] font-semibold"
                >
                  Open Tickets &amp; Offers
                </Link>
              }
            />
          </div>
        ) : (
          <div className="mt-5 space-y-2">
            {tiers.map((tier, idx) => {
              const pct =
                tier.totalCapacity > 0
                  ? Math.min(
                      100,
                      Math.round((tier.seatsSold / tier.totalCapacity) * 100),
                    )
                  : 0;
              const soldOut =
                tier.totalCapacity > 0 && tier.seatsSold >= tier.totalCapacity;
              const nearCap = !soldOut && pct >= 75;

              const swatchColors = [
                "var(--host-mint)",
                "var(--host-amber)",
                "var(--host-blue)",
                "var(--host-text-secondary)",
              ];
              const swatchColor = soldOut
                ? "var(--host-crimson)"
                : swatchColors[idx % swatchColors.length]!;

              return (
                <div key={tier.id} className="host-row-interactive grid grid-cols-[minmax(0,1fr)_96px_42px] items-center gap-3 rounded-xl px-2 py-1.5 -mx-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                      style={{ backgroundColor: swatchColor }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--host-text-primary)]">
                        {tier.name}
                      </div>
                      <div className="font-mono text-[11px] text-[var(--host-text-dim)] host-tabular">
                        {formatInr(tier.priceInr)} · {tier.seatsSold.toLocaleString("en-IN")}/{tier.totalCapacity.toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>

                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)]">
                    <div
                      className="h-full rounded-full transition-[width] duration-300"
                      style={{
                        width: `${pct}%`,
                        backgroundColor: soldOut
                          ? "var(--host-crimson)"
                          : nearCap
                            ? "var(--host-amber)"
                            : "var(--host-text-primary)",
                      }}
                    />
                  </div>

                  <span
                    className="text-right font-mono text-[12px] font-semibold host-tabular"
                    style={{
                      color: soldOut
                        ? "var(--host-crimson-text)"
                        : nearCap
                          ? "var(--host-amber)"
                          : "var(--host-text-secondary)",
                    }}
                  >
                    {pct}%
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-3 flex items-center justify-between gap-2 text-[12px] text-[var(--host-text-muted)]">
        <span>Total tier capacity</span>
        <span className="font-mono font-semibold text-[var(--host-text-primary)] host-tabular">
          {summary.totalCapacity.toLocaleString("en-IN")} passes
        </span>
      </div>
    </section>
  );
}
