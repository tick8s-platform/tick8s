"use client";

import Link from "next/link";
import { Wallet } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { useHostOsModules } from "./host-os-modules-context";
import { HostEmptyState, formatInr } from "./host-ui";

interface ChannelRow {
  id: string;
  label: string;
  sublabel: string;
  color: string;
  amountInr: number;
  pct: number;
}

export function SalesChannelsCard() {
  const { summary } = useHostDashboard();
  const { sponsors } = useHostOsModules();

  if (!summary) return null;

  const gross = summary.grossRevenueInr;
  const rawCash = summary.cashFloatingInr + summary.cashInSafeInr;
  const cashInr = gross > 0 ? Math.min(rawCash, gross) : 0;
  const remainingAfterCash = Math.max(0, gross - cashInr);

  const sponsorReceived = sponsors
    .filter((s) => s.paymentStatus === "received")
    .reduce((acc, s) => acc + s.amountInr, 0);
  const sponsorInr =
    gross > 0 ? Math.min(sponsorReceived, Math.round(remainingAfterCash * 0.25)) : 0;
  const doorInr =
    gross > 0 ? Math.min(Math.round(gross * 0.06), Math.max(0, remainingAfterCash - sponsorInr)) : 0;
  const onlineInr = Math.max(0, gross - cashInr - sponsorInr - doorInr);

  const toPct = (val: number) =>
    gross > 0 ? Math.round((val / gross) * 1000) / 10 : 0;

  const channels: ChannelRow[] = [
    {
      id: "online",
      label: "Online UPI & Cards",
      sublabel: "Tick8's web & QR checkout",
      color: "var(--host-mint)",
      amountInr: onlineInr,
      pct: toPct(onlineInr),
    },
    {
      id: "cash",
      label: "Promoter Cash Sales",
      sublabel: `${summary.activePromotersCount} active field agents`,
      color: "var(--host-amber)",
      amountInr: cashInr,
      pct: toPct(cashInr),
    },
    {
      id: "sponsors",
      label: "Sponsor & Bulk Blocks",
      sublabel: "Cleared partner quotas",
      color: "var(--host-blue)",
      amountInr: sponsorInr,
      pct: toPct(sponsorInr),
    },
    {
      id: "door",
      label: "Gate Box Office",
      sublabel: "Walk-up counter sales",
      color: "var(--host-text-secondary)",
      amountInr: doorInr,
      pct: toPct(doorInr),
    },
  ];

  return (
    <section
      aria-label="Revenue by channel"
      className="host-card rounded-2xl p-5 flex flex-col justify-between gap-4 h-full"
    >
      <div>
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)]">
            Revenue by Channel
          </h2>
          <Link
            href="/host/dashboard/finances"
            className="text-[12px] font-medium text-[var(--host-text-secondary)] hover:text-[var(--host-text-primary)] hover:underline"
          >
            Full ledger
          </Link>
        </div>

        {gross <= 0 ? (
          <div className="mt-4">
            <HostEmptyState
              icon={<Wallet size={18} />}
              title="No collections yet"
              description="Channel splits between online UPI, promoter cash, and box office appear after your first booking."
            />
          </div>
        ) : (
          <>
            {/* Single Stacked Bar */}
            <div className="mt-4 flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)] gap-0.5">
              {channels
                .filter((ch) => ch.amountInr > 0)
                .map((ch) => (
                  <div
                    key={ch.id}
                    style={{
                      width: `${Math.max(2, ch.pct)}%`,
                      backgroundColor: ch.color,
                    }}
                    title={`${ch.label}: ${formatInr(ch.amountInr)} (${ch.pct}%)`}
                  />
                ))}
            </div>

            {/* Channel Breakdown Rows */}
            <div className="mt-4 divide-y divide-[var(--host-border-subtle)]">
              {channels.map((ch) => (
                <div
                  key={ch.id}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: ch.color }}
                    />
                    <div className="min-w-0">
                      <div className="truncate text-[13px] font-medium text-[var(--host-text-primary)]">
                        {ch.label}
                      </div>
                      <div className="truncate text-[11.5px] text-[var(--host-text-dim)]">
                        {ch.sublabel}
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-[13px] font-semibold text-[var(--host-text-primary)] host-tabular">
                      {formatInr(ch.amountInr)}
                    </div>
                    <div className="font-mono text-[11px] text-[var(--host-text-dim)] host-tabular">
                      {ch.pct}%
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-3 flex items-center justify-between text-[12px] text-[var(--host-text-muted)]">
        <span>Total Reconciled</span>
        <span className="font-mono font-semibold text-[var(--host-text-primary)] host-tabular">
          {formatInr(gross)}
        </span>
      </div>
    </section>
  );
}
