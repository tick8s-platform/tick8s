"use client";

import Link from "next/link";
import { Users } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";

function formatTimeShort(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "--:--:--";
  return date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export function LiveGateRail() {
  const {
    liveStats,
    promoters,
    activeEvent,
    setCompModalOpen,
    setNocModalOpen,
    setOtpModalPromoter,
  } = useHostDashboard();

  const incidents = liveStats?.recentIncidents ?? [];
  const totalScanners =
    liveStats?.gates.reduce((sum, g) => sum + g.activeBouncersCount, 0) ?? 0;
  const pendingPromoter = promoters.find((p) => p.currentFloatInr > 0) ?? promoters[0] ?? null;

  const whatsappShareUrl = activeEvent
    ? `https://wa.me/?text=${encodeURIComponent(
        `🎟️ ${activeEvent.title} is LIVE on Tick8's! Grab instant UPI passes now: https://tick8s.in/events/${activeEvent.slug}`,
      )}`
    : "https://wa.me/";

  return (
    <aside
      aria-label="Live gate feed and quick actions"
      className="flex flex-col justify-between gap-6 border-t xl:border-t-0 xl:border-l border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-4 sm:p-5 xl:w-[290px] shrink-0"
    >
      {/* Top: Live Gate Feed */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-sm font-semibold text-[var(--host-text-primary)]">
            Live Gate Feed
          </h2>
          <Link
            href="/host/dashboard/live"
            className="font-mono text-[11px] text-[var(--host-mint)] hover:underline"
          >
            Odometer →
          </Link>
        </div>

        {incidents.length === 0 ? (
          <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3 text-xs text-[var(--host-text-muted)]">
            Gates have not started scanning yet. Offline manifest sync is standing by.
          </div>
        ) : (
          <ul className="space-y-2.5 text-xs">
            {incidents.slice(0, 6).map((inc) => {
              const isRejected = inc.type === "DUPLICATE_REJECTED" || inc.type === "INVALID_TOKEN";
              return (
                <li
                  key={inc.id}
                  className="flex items-start gap-2 text-[var(--host-text-secondary)] leading-snug"
                >
                  <span
                    className={`mt-1.5 size-1.5 rounded-full shrink-0 ${
                      isRejected ? "bg-[var(--host-crimson)]" : "bg-[var(--host-mint)]"
                    }`}
                  />
                  <span className="font-mono text-[11px] text-[var(--host-text-muted)] tabular-nums shrink-0">
                    {formatTimeShort(inc.timestamp)}
                  </span>
                  <span className="truncate">
                    — {inc.attendeeName} —{" "}
                    <span className={isRejected ? "text-[var(--host-crimson-text)] font-medium" : "text-[var(--host-text-muted)]"}>
                      {isRejected ? "Duplicate" : inc.gateName.replace(" Gate", "")}
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
        )}

        <div className="pt-2 space-y-2.5">
          <p className="font-mono text-[11px] text-[var(--host-text-muted)]">
            Offline sync active · {totalScanners} scanners
          </p>

          <Link
            href="/host/dashboard/attendees"
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 py-2 text-xs font-medium text-[var(--host-text-primary)] transition hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-hover)]"
          >
            <Users size={15} />
            <span>View all attendees</span>
          </Link>
        </div>
      </div>

      {/* Bottom: Quick Actions */}
      <div className="space-y-2.5 pt-4 border-t border-[var(--host-border-card)]">
        <h3 className="font-display text-xs font-semibold uppercase tracking-wider text-[var(--host-text-muted)]">
          Quick Actions
        </h3>

        <button
          type="button"
          onClick={() => setCompModalOpen(true)}
          className="host-fy-primary w-full rounded-full px-4 py-2.5 font-display text-xs font-semibold"
        >
          Issue comp pass
        </button>

        <a
          href={whatsappShareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block w-full rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 py-2 text-center text-xs font-medium text-[var(--host-text-primary)] transition hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-hover)]"
        >
          WhatsApp broadcast
        </a>

        <button
          type="button"
          onClick={() => setNocModalOpen(true)}
          className="w-full rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 py-2 text-xs font-medium text-[var(--host-text-primary)] transition hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-hover)]"
        >
          Compliance PDF (NOC)
        </button>

        <button
          type="button"
          onClick={() => {
            if (pendingPromoter) setOtpModalPromoter(pendingPromoter);
          }}
          disabled={!pendingPromoter}
          className="w-full rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 py-2 text-xs font-medium text-[var(--host-text-primary)] transition hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-hover)] disabled:opacity-45"
        >
          Settlement audit
        </button>
      </div>
    </aside>
  );
}
