"use client";

import type { OrganizerLiveStatsDto } from "@tick8s/types";

/**
 * 21st.dev Slot 3: Radial Stadium Capacity Gauge
 */
export function LiveIngressWidget({ stats }: { stats: OrganizerLiveStatsDto }) {
  const pct =
    stats.totalCapacity > 0
      ? Math.min(100, Math.round((stats.currentInsideVenue / stats.totalCapacity) * 100))
      : 0;

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (pct / 100) * circumference;

  return (
    <div className="host-card rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-6">
      <div className="flex items-center gap-6">
        <div className="relative flex size-36 shrink-0 items-center justify-center">
          <svg className="size-full -rotate-90" viewBox="0 0 140 140">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke="var(--host-border-card)"
              strokeWidth="10"
            />
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              stroke={pct > 90 ? "var(--host-amber)" : "var(--host-mint)"}
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              className="transition-all duration-700"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="font-mono text-2xl font-extrabold text-[var(--host-text-primary)] tabular-nums">
              {pct}%
            </span>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-text-muted)]">
              Capacity
            </span>
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[var(--host-mint)]">
            <span className="size-1.5 rounded-full bg-[var(--host-mint)] animate-pulse" />
            <span>LIVE STADIUM TELEMETRY</span>
          </div>
          <p className="font-mono text-3xl sm:text-4xl font-bold text-[var(--host-text-primary)] tabular-nums">
            {stats.currentInsideVenue.toLocaleString("en-IN")}{" "}
            <span className="text-base font-normal text-[var(--host-text-muted)]">
              / {stats.totalCapacity.toLocaleString("en-IN")}
            </span>
          </p>
          <p className="text-xs text-[var(--host-text-muted)]">
            Current ingress rate:{" "}
            <span className="font-mono font-semibold text-[var(--host-amber)] tabular-nums">
              {stats.ingressVelocityPerMinute} scans/min
            </span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 w-full sm:w-auto">
        <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 py-3">
          <p className="text-[11px] text-[var(--host-text-muted)]">Active Gates</p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--host-text-primary)] tabular-nums">
            {stats.gates.length}
          </p>
        </div>
        <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 py-3">
          <p className="text-[11px] text-[var(--host-text-muted)]">BLE Mesh</p>
          <p className="mt-1 font-mono text-xl font-bold text-[var(--host-mint)]">
            {stats.gates.every((g) => g.bleMeshHealthy) ? "SYNCED" : "DEGRADED"}
          </p>
        </div>
      </div>
    </div>
  );
}
