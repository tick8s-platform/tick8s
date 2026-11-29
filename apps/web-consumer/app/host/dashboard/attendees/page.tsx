"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Download,
  Search,
  TicketPlus,
  Users,
  X,
} from "lucide-react";
import type { OrganizerAttendeeItemDto } from "@tick8s/types";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import {
  Magnetic,
  Seg,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostDialog,
  HostEmptyState,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";

type AttendeeFilter = "all" | "scanned" | "valid" | "vip" | "refunded";

function formatPaymentLabel(method: string): string {
  switch (method) {
    case "online_upi":
      return "Online UPI";
    case "promoter_cash":
      return "Agent Cash";
    case "comp_vip":
      return "VIP Guestlist";
    default:
      return method;
  }
}

export default function AttendeesGuestlistPage() {
  const {
    attendees,
    attendeesTotal,
    loadingMoreAttendees,
    loadMoreAttendees,
    activeEvent,
    setCompModalOpen,
    checkInAttendee,
    refundAttendee,
    loading,
  } = useHostDashboard();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<AttendeeFilter>("all");
  const [selectedAttendee, setSelectedAttendee] =
    useState<OrganizerAttendeeItemDto | null>(null);
  const [copiedPassId, setCopiedPassId] = useState<string | null>(null);

  const counts = useMemo(() => {
    let scanned = 0;
    let valid = 0;
    let vip = 0;
    let refunded = 0;
    for (const a of attendees) {
      const isCheckedIn = a.status === "scanned";
      if (a.status === "refunded") {
        refunded++;
      } else if (isCheckedIn) {
        scanned++;
      } else {
        valid++;
      }
      if (a.paymentMethod === "comp_vip") vip++;
    }
    return {
      all: attendees.length,
      scanned,
      valid,
      vip,
      refunded,
    };
  }, [attendees]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return attendees.filter((a) => {
      const checkedIn = a.status === "scanned";
      if (filter === "scanned" && !checkedIn) return false;
      if (filter === "valid" && (checkedIn || a.status === "refunded")) return false;
      if (filter === "vip" && a.paymentMethod !== "comp_vip") return false;
      if (filter === "refunded" && a.status !== "refunded") return false;
      if (!q) return true;
      return (
        a.attendeeName.toLowerCase().includes(q) ||
        a.attendeePhone.toLowerCase().includes(q) ||
        a.serialNumber.toLowerCase().includes(q) ||
        (a.attendeeInstitution?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [attendees, query, filter]);

  const exportCsv = () => {
    const header = [
      "Ticket Serial",
      "Name",
      "Phone",
      "Tier",
      "Payment",
      "Status",
      "Gate",
    ];
    const rows = filtered.map((a) => [
      a.serialNumber,
      a.attendeeName,
      a.attendeePhone,
      a.tierName,
      formatPaymentLabel(a.paymentMethod),
      a.status,
      a.scannedGate ?? "-",
    ]);
    const csv = [header, ...rows]
      .map((cols) =>
        cols.map((c) => `"${String(c).replaceAll('"', '""')}"`).join(","),
      )
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${activeEvent?.slug ?? "event"}-attendees.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const liveSelected = selectedAttendee
    ? attendees.find((a) => a.ticketId === selectedAttendee.ticketId) ?? selectedAttendee
    : null;
  const selectedIsCheckedIn = liveSelected?.status === "scanned";
  const selectedIsRefunded = liveSelected?.status === "refunded";

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Attendees & Guestlist"
        id="host-h-attendees"
        sub={`${counts.all} total passes · ${counts.scanned} checked in · ${counts.vip} VIPs`}
      >
        <Magnetic className="host-fy-primary" onClick={() => setCompModalOpen(true)}>
          <TicketPlus size={16} aria-hidden="true" />
          Send VIP Pass
        </Magnetic>
        <Magnetic className="host-fy-ghost" onClick={exportCsv}>
          <Download size={16} aria-hidden="true" />
          Export CSV
        </Magnetic>
      </ViewHead>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 flex-1 min-w-[260px]">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              size={16}
              aria-hidden="true"
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-[var(--host-text-dim)]"
            />
            <label htmlFor="attendee-search-input" className="sr-only">
              Search attendees by name, phone, college, or ticket serial
            </label>
            <input
              id="attendee-search-input"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, phone, college, or ticket #"
              className="w-full h-11 !rounded-full pl-11 pr-10 text-[13.5px] placeholder:text-[var(--host-text-dim)]"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search query"
                className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex h-7 w-7 items-center justify-center rounded-full text-[var(--host-text-dim)] hover:bg-[var(--host-bg-hover)] hover:text-[var(--host-text-primary)]"
              >
                <X size={13} aria-hidden="true" />
              </button>
            )}
          </div>

          <Seg<AttendeeFilter>
            id="attendee-filter"
            label="Filter attendees by entry status"
            value={filter}
            onChange={setFilter}
            options={[
              { id: "all", label: `All (${counts.all})` },
              { id: "scanned", label: `Checked In (${counts.scanned})` },
              { id: "valid", label: `Yet to Arrive (${counts.valid})` },
              { id: "vip", label: `VIP (${counts.vip})` },
              { id: "refunded", label: `Refunded (${counts.refunded})` },
            ]}
          />
        </div>
      </div>

      {/* Table */}
      <section aria-label="Attendee pass roster" className="host-card rounded-xl overflow-hidden">
        {loading && attendees.length === 0 ? (
          <div className="p-5 space-y-2.5" aria-busy="true">
            <div className="h-11 rounded-lg bg-[var(--host-bg-raised)] tick8s-sk-bar" />
            <div className="h-11 rounded-lg bg-[var(--host-bg-raised)] tick8s-sk-bar" />
            <div className="h-11 rounded-lg bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-5">
            <HostEmptyState
              icon={<Users size={18} />}
              title={
                query || filter !== "all"
                  ? "No passes match this view"
                  : "No attendee passes issued yet"
              }
              description={
                query || filter !== "all"
                  ? `No passes matched${query ? ` "${query}"` : ""}. Clear filters or issue a complimentary VIP pass.`
                  : "Passes booked online, via cash promoters, or issued as VIP comps will list here."
              }
              action={
                <div className="flex flex-wrap items-center gap-2">
                  {(query || filter !== "all") && (
                    <button
                      type="button"
                      onClick={() => {
                        setQuery("");
                        setFilter("all");
                      }}
                      className="h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)]"
                    >
                      Clear filters
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setCompModalOpen(true)}
                    className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
                  >
                    Send VIP Pass
                  </button>
                </div>
              }
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-[12.5px]">
              <thead>
                <tr className="border-b border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[11px] font-medium text-[var(--host-text-dim)]">
                  <th className="py-3 pl-5 pr-3">Ticket #</th>
                  <th className="py-3 px-3">Attendee</th>
                  <th className="py-3 px-3">Tier</th>
                  <th className="py-3 px-3">Channel</th>
                  <th className="py-3 pl-3 pr-5 text-right">Entry Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--host-border-subtle)]">
                {filtered.map((att) => {
                  const checkedIn = att.status === "scanned";
                  const refunded = att.status === "refunded";
                  return (
                    <tr
                      key={att.ticketId}
                      className="transition-colors hover:bg-[var(--host-bg-raised)]"
                    >
                      <td className="py-3.5 pl-5 pr-3 font-mono font-semibold text-[var(--host-text-primary)] whitespace-nowrap">
                        {att.serialNumber}
                      </td>
                      <td className="py-3.5 px-3 max-w-[260px]">
                        <button
                          type="button"
                          onClick={() => setSelectedAttendee(att)}
                          className="text-left group focus-visible:outline-2 rounded max-w-full"
                        >
                          <div className="truncate font-semibold text-[var(--host-text-primary)] group-hover:text-[var(--host-mint)] transition-colors">
                            {att.attendeeName}
                          </div>
                          <div className="truncate font-mono text-[11.5px] text-[var(--host-text-dim)]">
                            {att.attendeePhone}
                            {att.attendeeInstitution
                              ? ` · ${att.attendeeInstitution}`
                              : ""}
                          </div>
                        </button>
                      </td>
                      <td className="py-3.5 px-3 text-[var(--host-text-secondary)] whitespace-nowrap">
                        {att.tierName}
                      </td>
                      <td className="py-3.5 px-3 text-[12px] text-[var(--host-text-muted)] whitespace-nowrap">
                        {formatPaymentLabel(att.paymentMethod)}
                      </td>
                      <td className="py-3.5 pl-3 pr-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => setSelectedAttendee(att)}
                          className="inline-flex items-center"
                          aria-label={`Inspect pass ${att.serialNumber} for ${att.attendeeName}`}
                        >
                          {refunded ? (
                            <HostStatusBadge tone="crimson">Refunded</HostStatusBadge>
                          ) : checkedIn ? (
                            <HostStatusBadge tone="mint">
                              <CheckCircle2 size={11} aria-hidden="true" />
                              <span>Checked In</span>
                            </HostStatusBadge>
                          ) : (
                            <HostStatusBadge tone="neutral">
                              Yet to Arrive
                            </HostStatusBadge>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {attendees.length < attendeesTotal && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-5 py-3.5">
          <span className="font-mono text-[12px] text-[var(--host-text-muted)]">
            Loaded {attendees.length.toLocaleString("en-IN")} of {attendeesTotal.toLocaleString("en-IN")} passes
          </span>
          <button
            type="button"
            disabled={loadingMoreAttendees}
            onClick={() => void loadMoreAttendees()}
            className="host-fy-ghost h-9 rounded-full px-4 text-[12.5px] font-semibold disabled:opacity-50"
          >
            {loadingMoreAttendees ? "Loading..." : "Load Next 50"}
          </button>
        </div>
      )}

      {/* Accessible Slide-Out Attendee Dossier Drawer */}
      <HostDialog
        open={Boolean(liveSelected)}
        onClose={() => setSelectedAttendee(null)}
        variant="drawer"
        title={liveSelected?.attendeeName ?? ""}
        subtitle={liveSelected?.serialNumber ?? ""}
        footer={
          liveSelected ? (
            <div className="space-y-2.5 w-full">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={selectedIsCheckedIn || selectedIsRefunded}
                  onClick={() => void checkInAttendee(liveSelected.ticketId)}
                  className="host-fy-primary flex-1 h-11 rounded-full font-display text-[13.5px] font-semibold disabled:opacity-40"
                >
                  {selectedIsRefunded
                    ? "Pass Refunded"
                    : selectedIsCheckedIn
                      ? "Already Checked In"
                      : "Manual Gate Check-In"}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const url = `${window.location.origin}/tickets/${liveSelected.ticketId}`;
                    void navigator.clipboard?.writeText(url);
                    setCopiedPassId(liveSelected.ticketId);
                    window.setTimeout(() => setCopiedPassId(null), 1800);
                  }}
                  className="h-11 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3.5 text-[12px] font-medium text-[var(--host-text-primary)] hover:border-[var(--host-mint-border)]"
                >
                  {copiedPassId === liveSelected.ticketId ? "Link Copied" : "Copy Pass Link"}
                </button>
              </div>
              {!selectedIsRefunded && (
                <button
                  type="button"
                  onClick={() => void refundAttendee(liveSelected.ticketId)}
                  className="w-full h-9 rounded-lg border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[12px] font-semibold text-[var(--host-crimson-text)] hover:opacity-90"
                >
                  Refund / Revoke Pass
                </button>
              )}
            </div>
          ) : undefined
        }
      >
        {liveSelected && (
          <div className="space-y-4">
            <p className="font-mono text-[13px] text-[var(--host-text-muted)]">
              {liveSelected.attendeePhone}
            </p>

            <div className="host-card rounded-xl p-4 space-y-3 text-[12.5px]">
              <div className="flex justify-between gap-4">
                <span className="text-[var(--host-text-dim)]">Ticket tier</span>
                <span className="font-medium text-[var(--host-text-primary)] text-right">
                  {liveSelected.tierName}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--host-text-dim)]">Amount paid</span>
                <span className="font-mono text-[var(--host-text-primary)] host-tabular">
                  {formatInr(liveSelected.tierPriceInr)}
                </span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-[var(--host-text-dim)]">Booking method</span>
                <span className="text-[var(--host-text-secondary)]">
                  {formatPaymentLabel(liveSelected.paymentMethod)}
                </span>
              </div>
              {liveSelected.attendeeInstitution && (
                <div className="flex justify-between gap-4">
                  <span className="text-[var(--host-text-dim)]">College / Org</span>
                  <span className="text-right text-[var(--host-text-secondary)] break-words">
                    {liveSelected.attendeeInstitution}
                    {liveSelected.attendeeRollNo
                      ? ` (${liveSelected.attendeeRollNo})`
                      : ""}
                  </span>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <span className="text-[var(--host-text-dim)]">Check-in gate</span>
                <span className="text-[var(--host-text-secondary)] text-right">
                  {liveSelected.scannedGate ?? "Not scanned yet"}
                </span>
              </div>
            </div>
          </div>
        )}
      </HostDialog>
    </motion.div>
  );
}
