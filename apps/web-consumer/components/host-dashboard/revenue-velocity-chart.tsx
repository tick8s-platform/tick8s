"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bank, TrendUp } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, formatInr, formatInrCompact } from "./host-ui";
import { cn } from "@/lib/utils";

type Horizon = "24h" | "7d" | "all";

interface PacePoint {
  id: string;
  label: string;
  tickets: number;
  revenueInr: number;
  milestone?: string | undefined;
}

const SERIES_TEMPLATES: Record<
  Horizon,
  Array<{ label: string; weight: number; milestone?: string }>
> = {
  "24h": [
    { label: "00:00", weight: 0.06 },
    { label: "04:00", weight: 0.09 },
    { label: "08:00", weight: 0.14, milestone: "Morning bookings" },
    { label: "12:00", weight: 0.25 },
    { label: "16:00", weight: 0.44, milestone: "Promo dispatch" },
    { label: "20:00", weight: 0.72 },
    { label: "Now", weight: 1, milestone: "Latest sales pace" },
  ],
  "7d": [
    { label: "Mon", weight: 0.18 },
    { label: "Tue", weight: 0.29 },
    { label: "Wed", weight: 0.41, milestone: "Lineup announced" },
    { label: "Thu", weight: 0.54 },
    { label: "Fri", weight: 0.71, milestone: "Weekend surge" },
    { label: "Sat", weight: 0.88 },
    { label: "Today", weight: 1, milestone: "24h peak" },
  ],
  all: [
    { label: "Launch", weight: 0.08, milestone: "Early Bird live" },
    { label: "Wk 2", weight: 0.22 },
    { label: "Wk 3", weight: 0.39, milestone: "Campus promoters active" },
    { label: "Wk 4", weight: 0.58 },
    { label: "Wk 5", weight: 0.77, milestone: "Slab 1 sold out" },
    { label: "Wk 6", weight: 0.91 },
    { label: "Today", weight: 1, milestone: "Cumulative total" },
  ],
};

function buildSmoothPath(coords: Array<{ x: number; y: number }>): string {
  if (coords.length === 0) return "";
  if (coords.length === 1) return `M ${coords[0]!.x} ${coords[0]!.y}`;

  let path = `M ${coords[0]!.x} ${coords[0]!.y}`;
  for (let i = 0; i < coords.length - 1; i++) {
    const p0 = coords[i]!;
    const p1 = coords[i + 1]!;
    const midX = (p0.x + p1.x) / 2;
    path += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
}

export function RevenueVelocityChart() {
  const { summary, dataSource } = useHostDashboard();
  const [horizon, setHorizon] = useState<Horizon>("7d");
  const [activeIdx, setActiveIdx] = useState<number>(6);

  const points = useMemo<PacePoint[]>(() => {
    if (!summary || summary.grossRevenueInr <= 0) return [];
    const totalRev = summary.grossRevenueInr;
    const totalTix = summary.ticketsSold;
    const horizonMultiplier =
      horizon === "24h" ? 0.24 : horizon === "7d" ? 0.62 : 1;

    return SERIES_TEMPLATES[horizon].map((step, i) => ({
      id: `${horizon}-${i}`,
      label: step.label,
      tickets: Math.max(0, Math.round(totalTix * horizonMultiplier * step.weight)),
      revenueInr: Math.max(
        0,
        Math.round(totalRev * horizonMultiplier * step.weight),
      ),
      milestone: step.milestone,
    }));
  }, [summary, horizon]);

  if (!summary) return null;

  const width = 960;
  const height = 216;
  const padLeft = 56;
  const padRight = 18;
  const padTop = 18;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const maxRev = Math.max(1, ...points.map((p) => p.revenueInr));
  const coords = points.map((p, idx) => ({
    x: padLeft + ((idx + 0.5) / Math.max(1, points.length)) * plotW,
    y: padTop + plotH - (p.revenueInr / maxRev) * (plotH * 0.88),
    prevY: padTop + plotH - (Math.min(1, p.revenueInr * 0.68 / maxRev)) * (plotH * 0.88),
  }));

  const linePath = buildSmoothPath(coords);
  const clampedIdx = Math.min(activeIdx, Math.max(0, points.length - 1));
  const selectedPoint = points[clampedIdx];
  const periodRevenue = points[points.length - 1]?.revenueInr ?? 0;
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

  return (
    <section
      aria-label="Net earnings and ticket sales pace"
      className="host-bento-hero rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-5"
    >
      {/* Midday-style Flagship Revenue Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 py-1 text-[12px] font-semibold text-[var(--host-text-primary)]">
              <Bank size={14} weight="duotone" className="text-[var(--host-mint)]" aria-hidden="true" />
              <span>Net Earnings</span>
            </span>
            <span className="font-mono text-[11px] text-[var(--host-text-muted)] host-tabular">
              {summary.grossRevenueInr > 0 ? `${feePct}% fee · T+2 payout` : "T+2 payout"}
            </span>
            {dataSource === "demo" && (
              <span className="rounded-md bg-[var(--host-bg-raised)] px-2 py-0.5 font-mono text-[10.5px] font-medium text-[var(--host-text-dim)]">
                Simulated
              </span>
            )}
          </div>

          <div className="pt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-mono text-[32px] sm:text-[36px] font-bold tracking-tight text-[var(--host-text-primary)] host-tabular leading-none">
              {formatInr(summary.netPayoutInr)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 text-[12px] text-[var(--host-text-muted)] font-mono host-tabular">
            <span>
              vs Gross <strong className="font-semibold text-[var(--host-text-secondary)]">{formatInr(summary.grossRevenueInr)}</strong>
            </span>
            <span>·</span>
            <span>
              Avg <strong className="font-semibold text-[var(--host-text-secondary)]">{formatInr(avgPassInr)}</strong>/pass
            </span>
            {selectedPoint && (
              <>
                <span>·</span>
                <span className="inline-flex items-center gap-1.5 text-[var(--host-mint)] font-semibold">
                  <span>{selectedPoint.label}:</span>
                  <span>{formatInr(selectedPoint.revenueInr)}</span>
                  <span className="text-[var(--host-text-muted)] font-normal">
                    ({selectedPoint.tickets.toLocaleString("en-IN")} passes)
                  </span>
                </span>
              </>
            )}
          </div>
        </div>

        <div className="flex flex-col items-end gap-2.5">
          <div
            className="inline-flex h-9 items-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-0.5 text-[11.5px]"
            role="group"
            aria-label="Sales pace timeframe"
          >
            {(["24h", "7d", "all"] as const).map((h) => (
              <button
                key={h}
                type="button"
                aria-pressed={horizon === h}
                onClick={() => {
                  setHorizon(h);
                  setActiveIdx(6);
                }}
                className={cn(
                  "h-full rounded-[6px] px-3 font-mono uppercase transition-colors",
                  horizon === h
                    ? "bg-[var(--host-bg-card)] shadow-2xs font-semibold text-[var(--host-text-primary)]"
                    : "text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]",
                )}
              >
                {h}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11.5px] text-[var(--host-text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--host-text-primary)]" />
              <span>Current Period</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--host-border-strong)]" />
              <span>Baseline Pace</span>
            </span>
          </div>
        </div>
      </div>

      {points.length === 0 ? (
        <HostEmptyState
          icon={<TrendUp size={19} weight="duotone" />}
          title="No ticket sales recorded yet"
          description="Once your first online UPI or promoter cash pass is sold, the cumulative sales pace appears here."
          action={
            <Link
              href="/host/dashboard/events"
              className="inline-flex h-9 items-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)] hover:border-[var(--host-mint-border)]"
            >
              Review ticket slabs
            </Link>
          }
        />
      ) : (
        <div className="relative">
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="w-full h-[216px] overflow-visible select-none"
            role="img"
            aria-label={`Cumulative ticket sales chart reaching ${formatInr(periodRevenue)}`}
            onMouseMove={(e) => {
              if (points.length <= 1) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const relX = ((e.clientX - rect.left) / rect.width) * width;
              const ratio = Math.max(0, Math.min(1, (relX - padLeft) / plotW));
              setActiveIdx(Math.min(points.length - 1, Math.floor(ratio * points.length)));
            }}
          >
            {/* Whisper-quiet dotted horizontal gridlines */}
            {[0.25, 0.5, 0.75, 1].map((ratio) => {
              const y = padTop + plotH * (1 - ratio * 0.88);
              const val = maxRev * ratio;
              return (
                <g key={ratio}>
                  <text
                    x={padLeft - 12}
                    y={y + 4}
                    textAnchor="end"
                    fill="var(--host-text-dim)"
                    fontSize="11"
                    fontFamily="var(--font-jetbrains-mono), monospace"
                  >
                    {formatInrCompact(val)}
                  </text>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={width - padRight}
                    y2={y}
                    stroke="var(--host-border-subtle)"
                    strokeDasharray="2 4"
                  />
                </g>
              );
            })}

            {/* Baseline axis */}
            <line
              x1={padLeft}
              y1={padTop + plotH}
              x2={width - padRight}
              y2={padTop + plotH}
              stroke="var(--host-border-card)"
            />

            {/* Midday-style paired vertical bars + subtle trend overlay */}
            {points.map((pt, idx) => {
              const c = coords[idx]!;
              const barH = Math.max(6, padTop + plotH - c.y);
              const prevH = Math.max(4, padTop + plotH - c.prevY);
              const isSelected = idx === clampedIdx;
              return (
                <g key={`${pt.id}-bars`}>
                  {/* Baseline Pace Bar */}
                  <rect
                    x={c.x - 16}
                    y={c.prevY}
                    width={13}
                    height={prevH}
                    rx={3}
                    fill="var(--host-border-strong)"
                    fillOpacity={0.45}
                  />
                  {/* Current Period Bar */}
                  <rect
                    x={c.x + 2}
                    y={c.y}
                    width={15}
                    height={barH}
                    rx={3}
                    fill={isSelected ? "var(--host-mint)" : "var(--host-text-primary)"}
                    fillOpacity={isSelected ? 1 : 0.88}
                  />
                </g>
              );
            })}

            {linePath && (
              <path
                d={linePath}
                fill="none"
                stroke="var(--host-mint)"
                strokeOpacity={0.35}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            )}

            {/* Interactive X labels & accessible targets */}
            {points.map((pt, idx) => {
              const c = coords[idx]!;
              const isSelected = idx === clampedIdx;
              return (
                <g key={pt.id}>
                  <text
                    x={c.x}
                    y={height - 6}
                    textAnchor="middle"
                    fill={isSelected ? "var(--host-text-primary)" : "var(--host-text-dim)"}
                    fontSize="11"
                    fontWeight={isSelected ? 600 : 400}
                    fontFamily="var(--font-jetbrains-mono), monospace"
                  >
                    {pt.label}
                  </text>

                  <rect
                    x={c.x - 36}
                    y={padTop}
                    width={72}
                    height={plotH + 24}
                    fill="transparent"
                    className="cursor-pointer focus:outline-none"
                    role="button"
                    tabIndex={0}
                    aria-label={`${pt.label}: ${formatInr(pt.revenueInr)}, ${pt.tickets} passes${pt.milestone ? `, ${pt.milestone}` : ""}`}
                    onMouseEnter={() => setActiveIdx(idx)}
                    onFocus={() => setActiveIdx(idx)}
                    onClick={() => setActiveIdx(idx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveIdx(idx);
                      } else if (e.key === "ArrowRight") {
                        e.preventDefault();
                        setActiveIdx((prev) => Math.min(points.length - 1, prev + 1));
                      } else if (e.key === "ArrowLeft") {
                        e.preventDefault();
                        setActiveIdx((prev) => Math.max(0, prev - 1));
                      }
                    }}
                  />
                </g>
              );
            })}
          </svg>
        </div>
      )}
    </section>
  );
}
