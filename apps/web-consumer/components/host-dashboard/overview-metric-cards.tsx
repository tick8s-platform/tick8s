"use client";

import { ArrowUpRight, Banknote, ShieldCheck, Ticket, Wallet } from "lucide-react";
import { useRouter } from "next/navigation";
import { useHostDashboard } from "./host-dashboard-context";
import { HostStatusBadge, formatInr } from "./host-ui";

export function OverviewMetricCards() {
  const router = useRouter();
  const { summary, promoters, setOtpModalPromoter } = useHostDashboard();

  if (!summary) return null;

  const soldPct =
    summary.totalCapacity > 0
      ? Math.min(
          100,
          Math.round((summary.ticketsSold / summary.totalCapacity) * 1000) / 10,
        )
      : 0;

  const avgPassInr =
    summary.ticketsSold > 0
      ? Math.round(summary.grossRevenueInr / summary.ticketsSold)
      : 0;

  const feeEstimateInr = Math.max(
    0,
    summary.grossRevenueInr - summary.netPayoutInr,
  );
  const feePct =
    summary.grossRevenueInr > 0
      ? ((feeEstimateInr / summary.grossRevenueInr) * 100).toFixed(1)
      : "0.0";

  const holdersCount = promoters.filter((p) => p.currentFloatInr > 0).length;
  const topCashPromoter = [...promoters].sort(
    (a, b) => b.currentFloatInr - a.currentFloatInr,
  )[0];

  const handleCollectCash = () => {
    if (topCashPromoter && topCashPromoter.currentFloatInr > 0) {
      setOtpModalPromoter(topCashPromoter);
      return;
    }
    router.push("/host/dashboard/promoters");
  };

  return (
    <section
      aria-label="Event key numbers"
      className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5"
    >
      {/* Bento KPI 1: Net Earnings (Hero Focal Card) */}
      <div className="host-bento-hero rounded-2xl p-4 lg:p-5 flex flex-col justify-between gap-3 min-w-0 relative overflow-hidden">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--host-text-secondary)]">
            <Banknote size={14} className="text-[var(--host-mint)]" aria-hidden="true" />
            <span>Your Net Earnings</span>
          </span>
          <span className="inline-flex items-center rounded-full bg-[var(--fy-soft)] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[var(--fy-text)] host-tabular">
            {summary.grossRevenueInr > 0 ? `${feePct}% FEE` : "2-DAY PAYOUT"}
          </span>
        </div>
        <div className="font-mono text-[25px] xl:text-[27px] font-bold tracking-tight text-[var(--host-mint)] host-tabular truncate">
          {formatInr(summary.netPayoutInr)}
        </div>
        <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--host-text-muted)]">
          <span className="truncate">After platform fee &amp; taxes</span>
          <span className="shrink-0 font-mono text-[11px] text-[var(--host-text-secondary)]">
            Bank in 2 days
          </span>
        </div>
      </div>

      {/* Bento KPI 2: Gross Ticket Sales */}
      <div className="host-card rounded-2xl p-4 lg:p-5 flex flex-col justify-between gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--host-text-muted)]">
            <ShieldCheck size={14} className="text-[var(--host-blue)]" aria-hidden="true" />
            <span>Gross Ticket Sales</span>
          </span>
          <span className="font-mono text-[11px] text-[var(--host-text-dim)] host-tabular">
            {summary.ticketsSold > 0
              ? `Avg ${formatInr(avgPassInr)}`
              : "No sales yet"}
          </span>
        </div>
        <div className="font-mono text-[24px] xl:text-[26px] font-bold tracking-tight text-[var(--host-text-primary)] host-tabular truncate">
          {formatInr(summary.grossRevenueInr)}
        </div>
        <div className="text-[11.5px] text-[var(--host-text-muted)] truncate">
          UPI, cards, sponsors &amp; promoter cash
        </div>
      </div>

      {/* Bento KPI 3: Tickets Sold */}
      <div className="host-card rounded-2xl p-4 lg:p-5 flex flex-col justify-between gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--host-text-muted)]">
            <Ticket size={14} className="text-[var(--host-blue)]" aria-hidden="true" />
            <span>Tickets Sold</span>
          </span>
          <HostStatusBadge tone={soldPct >= 80 ? "amber" : "blue"}>
            <span className="font-mono host-tabular">{soldPct}%</span>
          </HostStatusBadge>
        </div>
        <div className="flex items-baseline gap-1.5 font-mono host-tabular min-w-0">
          <span className="text-[24px] xl:text-[26px] font-bold tracking-tight text-[var(--host-text-primary)]">
            {summary.ticketsSold.toLocaleString("en-IN")}
          </span>
          <span className="text-[13px] font-medium text-[var(--host-text-dim)] truncate">
            / {summary.totalCapacity.toLocaleString("en-IN")}
          </span>
        </div>
        <div
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)]"
          role="progressbar"
          aria-valuenow={Math.round(soldPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tickets sold capacity"
        >
          <div
            className="h-full rounded-full bg-[var(--host-blue)] transition-[width] duration-300"
            style={{ width: `${soldPct}%` }}
          />
        </div>
      </div>

      {/* Bento KPI 4: Cash With Promoters */}
      <div className="host-card rounded-2xl p-4 lg:p-5 flex flex-col justify-between gap-3 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--host-text-muted)]">
            <Wallet size={14} className="text-[var(--host-amber)]" aria-hidden="true" />
            <span>Cash with Promoters</span>
          </span>
          {holdersCount > 0 ? (
            <HostStatusBadge tone="amber">{holdersCount} pending</HostStatusBadge>
          ) : (
            <HostStatusBadge tone="mint">All Collected</HostStatusBadge>
          )}
        </div>
        <div
          className="font-mono text-[24px] xl:text-[26px] font-bold tracking-tight host-tabular truncate"
          style={{
            color:
              summary.cashFloatingInr > 0
                ? "var(--host-amber)"
                : "var(--host-mint)",
          }}
        >
          {formatInr(summary.cashFloatingInr)}
        </div>
        <div className="flex items-center justify-between gap-2 text-[11.5px]">
          <span className="text-[var(--host-text-dim)] font-mono host-tabular truncate">
            Collected: {formatInr(summary.cashInSafeInr)}
          </span>
          <button
            type="button"
            onClick={handleCollectCash}
            className="inline-flex min-h-[28px] shrink-0 items-center gap-0.5 font-semibold text-[var(--host-mint)] transition-colors hover:underline"
          >
            <span>{summary.cashFloatingInr > 0 ? "Collect" : "View"}</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
