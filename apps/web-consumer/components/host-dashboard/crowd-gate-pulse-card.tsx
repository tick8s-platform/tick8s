"use client";

import Link from "next/link";
import { ShieldCheck, Ticket } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, HostStatusBadge } from "./host-ui";
import { cn } from "@/lib/utils";

export function CrowdGatePulseCard() {
  const { summary, liveStats } = useHostDashboard();

  if (!summary) return null;

  const soldPct =
    summary.totalCapacity > 0
      ? Math.min(
          100,
          Math.round((summary.ticketsSold / summary.totalCapacity) * 1000) / 10,
        )
      : 0;

  const entered = liveStats?.currentInsideVenue ?? summary.scannedCount;
  const yetToArrive = Math.max(0, summary.ticketsSold - entered);
  const enteredPct =
    summary.ticketsSold > 0
      ? Math.min(100, Math.round((entered / summary.ticketsSold) * 100))
      : 0;

  const gates = liveStats?.gates ?? [];
  const onlineCount = gates.filter((g) => g.bleMeshHealthy).length;

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (enteredPct / 100) * circumference;

  return (
    <section
      aria-label="Live sales and gate ingress"
      className="host-card rounded-2xl p-5 flex flex-col justify-between gap-4"
    >
      {/* Tickets Sold Capacity Strip */}
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[var(--host-text-muted)]">
            <Ticket size={15} weight="regular" className="text-[var(--host-text-dim)]" aria-hidden="true" />
            <span>Tickets Sold</span>
          </span>
          <HostStatusBadge tone={soldPct >= 80 ? "amber" : "neutral"}>
            <span className="font-mono host-tabular">{soldPct}%</span>
          </HostStatusBadge>
        </div>
        <div className="flex items-baseline justify-between gap-2 font-mono host-tabular">
          <span className="text-[22px] font-bold tracking-tight text-[var(--host-text-primary)]">
            {summary.ticketsSold.toLocaleString("en-IN")}
          </span>
          <span className="text-[12px] font-medium text-[var(--host-text-dim)]">
            of {summary.totalCapacity.toLocaleString("en-IN")} capacity
          </span>
        </div>
        <div
          className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-raised)]"
          role="progressbar"
          aria-valuenow={Math.round(soldPct)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tickets sold capacity"
        >
          <div
            className="h-full rounded-full bg-[var(--host-text-primary)] transition-[width] duration-300"
            style={{ width: `${soldPct}%` }}
          />
        </div>
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <h2 className="font-display text-[15px] font-bold text-[var(--host-text-primary)] whitespace-nowrap">
              Crowd &amp; Gates
            </h2>
            {gates.length > 0 && (
              <HostStatusBadge
                tone={onlineCount === gates.length ? "mint" : "amber"}
                dot={onlineCount === gates.length}
              >
                {onlineCount}/{gates.length} online
              </HostStatusBadge>
            )}
          </div>
          <Link
            href="/host/dashboard/live"
            className="shrink-0 text-[12px] font-medium text-[var(--host-text-secondary)] hover:text-[var(--host-text-primary)] hover:underline"
          >
            Gate controls
          </Link>
        </div>

        {/* Visual Occupancy Ring + Entered vs Yet to Arrive */}
        <div className="mt-3.5 flex items-center gap-4 rounded-xl bg-[var(--host-bg-raised)] p-3.5">
          <div className="relative h-20 w-20 shrink-0 flex items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="var(--host-border-card)"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="var(--host-mint)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-mono text-[15px] font-bold text-[var(--host-text-primary)] host-tabular">
                {enteredPct}%
              </span>
              <span className="text-[9.5px] font-medium text-[var(--host-text-dim)] uppercase">
                Inside
              </span>
            </div>
          </div>

          <div className="flex-1 min-w-0 grid grid-cols-2 gap-3">
            <div>
              <div className="text-[11px] text-[var(--host-text-muted)]">Entered</div>
              <div className="mt-0.5 font-mono text-[20px] font-bold text-[var(--host-text-primary)] host-tabular">
                {entered.toLocaleString("en-IN")}
              </div>
            </div>
            <div>
              <div className="text-[11px] text-[var(--host-text-muted)]">Pending</div>
              <div className="mt-0.5 font-mono text-[20px] font-bold text-[var(--host-text-primary)] host-tabular">
                {yetToArrive.toLocaleString("en-IN")}
              </div>
            </div>
            <div className="col-span-2 text-[11px] font-mono text-[var(--host-text-dim)] host-tabular">
              {liveStats?.ingressVelocityPerMinute ?? 0} entries / min
            </div>
          </div>
        </div>

        {/* Per-Gate Lines */}
        <div className="mt-3.5">
          {gates.length === 0 ? (
            <HostEmptyState
              icon={<ShieldCheck size={18} weight="duotone" />}
              title="No gates assigned yet"
              description="Configure turnstile gates and volunteer 4-digit scanner PINs before doors open."
              className="py-6"
            />
          ) : (
            <div className="divide-y divide-[var(--host-border-subtle)]">
              {gates.map((gate) => (
                <div
                  key={gate.gateId}
                  className="flex items-center justify-between gap-3 py-2.5 first:pt-1 last:pb-1"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1.5 w-1.5 rounded-full shrink-0",
                          gate.bleMeshHealthy
                            ? "bg-[var(--host-mint)]"
                            : "bg-[var(--host-crimson)]",
                        )}
                      />
                      <span className="truncate text-[13px] font-medium text-[var(--host-text-primary)]">
                        {gate.gateName}
                      </span>
                    </div>
                    <div className="pl-3.5 text-[11.5px] text-[var(--host-text-dim)]">
                      {gate.activeBouncersCount} staff · {gate.currentSpeedPerMin}/min
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="font-mono text-[13px] font-semibold text-[var(--host-text-primary)] host-tabular">
                      {gate.totalScanned.toLocaleString("en-IN")}
                    </div>
                    <div
                      className={cn(
                        "text-[11px] font-medium",
                        gate.bleMeshHealthy
                          ? "text-[var(--host-mint)]"
                          : "text-[var(--host-crimson-text)]",
                      )}
                    >
                      {gate.bleMeshHealthy ? "Online" : "Check phone"}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="border-t border-[var(--host-border-subtle)] pt-3 flex items-center justify-between text-[12px] text-[var(--host-text-muted)]">
        <span>Offline mesh verification</span>
        <span className="font-mono font-semibold text-[var(--host-text-primary)] host-tabular">
          {summary.activeBouncersCount} staff assigned
        </span>
      </div>
    </section>
  );
}
