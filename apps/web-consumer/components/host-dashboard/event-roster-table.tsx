"use client";

import Link from "next/link";
import { Activity, CalendarDays, ExternalLink, ShieldCheck, Trash2 } from "lucide-react";
import type { OrganizerEventItemDto } from "@tick8s/types";
import { useHostDashboard } from "./host-dashboard-context";
import { HostEmptyState, HostSelect, HostStatusBadge, formatInr } from "./host-ui";
import { cn } from "@/lib/utils";

export function EventRosterTable({
  events,
}: {
  events: OrganizerEventItemDto[];
}) {
  const {
    activeEventId,
    setActiveEventId,
    setNocModalOpen,
    updateEventStatus,
    deleteEvent,
  } = useHostDashboard();

  if (events.length === 0) {
    return (
      <HostEmptyState
        icon={<CalendarDays size={18} />}
        title="No events in this workspace"
        description="Launch your first event to start selling UPI passes, issuing promoter quotas, and tracking gate check-ins."
        action={
          <Link
            href="/host/quick-create"
            className="host-fy-primary inline-flex h-10 items-center rounded-full px-5 font-display text-[13px] font-semibold"
          >
            Create Event
          </Link>
        }
      />
    );
  }

  return (
    <section aria-label="Workspace event roster" className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
          Workspace Events ({events.length})
        </h2>
        <span className="text-[12px] text-[var(--host-text-dim)]">
          Select an event to switch dashboard context
        </span>
      </div>

      <div className="space-y-3">
        {events.map((ev) => {
          const isSelected = ev.id === activeEventId;
          const pct =
            ev.totalCapacity > 0
              ? Math.min(100, Math.round((ev.ticketsSold / ev.totalCapacity) * 100))
              : 0;

          const statusTone =
            ev.status === "live" || ev.status === "doors_open"
              ? "mint"
              : ev.status === "upcoming"
                ? "blue"
                : "neutral";

          return (
            <div
              key={ev.id}
              data-selected={isSelected ? "true" : undefined}
              className={cn(
                "host-card-interactive rounded-xl border p-4 sm:p-5 transition-[border-color,background-color,transform] duration-150",
                isSelected
                  ? "border-[var(--host-mint-border)] bg-[color-mix(in_srgb,var(--host-bg-card)_94%,var(--fy-soft))]"
                  : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] hover:border-[var(--host-border-strong)]",
              )}
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <HostStatusBadge
                      tone={statusTone}
                      dot={ev.status === "live" || ev.status === "doors_open"}
                      pulse={ev.status === "live" || ev.status === "doors_open"}
                    >
                      {ev.status === "live"
                        ? "Sales Open"
                        : ev.status === "doors_open"
                          ? "Doors Open"
                          : ev.status === "upcoming"
                            ? "Upcoming"
                            : ev.status}
                    </HostStatusBadge>
                    {isSelected && (
                      <span className="text-[11px] font-mono font-semibold text-[var(--host-mint)]">
                        Active
                      </span>
                    )}
                    <span className="font-mono text-[11.5px] text-[var(--host-text-dim)]">
                      {ev.category} · {ev.district}
                    </span>
                  </div>
                  <h3 className="font-display text-[16px] sm:text-[17px] font-bold text-[var(--host-text-primary)] break-words">
                    {ev.title}
                  </h3>
                  <p className="text-[12.5px] text-[var(--host-text-muted)]">
                    {ev.venueName} ·{" "}
                    {new Date(ev.startsAt).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {!isSelected && (
                    <button
                      type="button"
                      onClick={() => setActiveEventId(ev.id)}
                      className="h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12px] font-medium text-[var(--host-text-primary)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--host-mint-border)] hover:text-[var(--host-mint)] active:scale-[0.97]"
                    >
                      Select Event
                    </button>
                  )}
                  <Link
                    href="/host/dashboard/live"
                    onClick={() => setActiveEventId(ev.id)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 text-[12px] font-semibold text-[var(--host-mint)] transition-opacity hover:opacity-85"
                  >
                    <Activity size={14} aria-hidden="true" />
                    <span>Gate Security</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveEventId(ev.id);
                      setNocModalOpen(true);
                    }}
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12px] font-medium text-[var(--host-text-secondary)] transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)]"
                  >
                    <ShieldCheck size={14} aria-hidden="true" />
                    <span>NOC Letter</span>
                  </button>
                  <Link
                    href={`/events/${ev.slug}`}
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-muted)] transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)]"
                    title="Open public event page"
                    aria-label={`Open public page for ${ev.title}`}
                  >
                    <ExternalLink size={14} aria-hidden="true" />
                  </Link>
                  <HostSelect
                    size="sm"
                    className="w-36"
                    ariaLabel={`Change status for ${ev.title}`}
                    value={ev.status}
                    onChange={(val) =>
                      void updateEventStatus(
                        ev.id,
                        val as "draft" | "upcoming" | "live" | "doors_open" | "completed" | "cancelled",
                      )
                    }
                    options={[
                      { value: "draft", label: "Draft" },
                      { value: "upcoming", label: "Upcoming" },
                      { value: "live", label: "Sales Live" },
                      { value: "doors_open", label: "Doors Open" },
                      { value: "completed", label: "Completed" },
                      { value: "cancelled", label: "Cancelled" },
                    ]}
                  />
                  {ev.ticketsSold === 0 && (
                    <button
                      type="button"
                      onClick={() => void deleteEvent(ev.id)}
                      aria-label={`Delete ${ev.title}`}
                      title="Delete event with 0 sales"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                    >
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[var(--host-border-card)]">
                <div>
                  <p className="text-[11px] text-[var(--host-text-dim)]">Passes sold</p>
                  <p className="mt-0.5 font-mono text-[13.5px] font-bold text-[var(--host-text-primary)] host-tabular">
                    {ev.ticketsSold.toLocaleString("en-IN")} /{" "}
                    {ev.totalCapacity.toLocaleString("en-IN")} ({pct}%)
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--host-text-dim)]">Gross box office</p>
                  <p className="mt-0.5 font-mono text-[13.5px] font-bold text-[var(--host-mint)] host-tabular">
                    {formatInr(ev.grossRevenueInr)}
                  </p>
                </div>
                <div>
                  <p className="text-[11px] text-[var(--host-text-dim)]">Active tiers</p>
                  <p className="mt-0.5 font-mono text-[13.5px] font-bold text-[var(--host-text-primary)] host-tabular">
                    {ev.tiers.length}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] text-[var(--host-text-dim)]">Public URL slug</p>
                  <p className="mt-0.5 font-mono text-[12px] text-[var(--host-text-secondary)] truncate">
                    /{ev.slug}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
