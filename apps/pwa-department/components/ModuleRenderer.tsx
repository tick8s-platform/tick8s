"use client";

import { useEffect, useState } from "react";
import { AlertTriangle, CheckCircle2, Layers, Plus, ShieldBan } from "lucide-react";
import type { DepartmentRole, EnabledModules, OptionalModuleKey } from "@tick8s/types";
import { HostButton, HostEmptyState, HostStatusBadge } from "@tick8s/ui";
import { apiRequest } from "@/lib/api";

interface ModuleRecord {
  id: string;
  moduleKey: OptionalModuleKey;
  status: string;
  payload: Record<string, string>;
  createdAt: string;
}

const MODULE_META: Record<
  OptionalModuleKey,
  { title: string; primaryLabel: string; secondaryLabel: string; placeholderA: string; placeholderB: string }
> = {
  sos_security_ban: {
    title: "Security SOS & Attendee Ban",
    primaryLabel: "Zone / Gate",
    secondaryLabel: "Incident / Action",
    placeholderA: "e.g. Main Stage Left",
    placeholderB: "e.g. Crowd surge / Ejected attendee",
  },
  inventory_tracker: {
    title: "Equipment & Radio Inventory",
    primaryLabel: "Item / Asset",
    secondaryLabel: "Assigned To / Qty",
    placeholderA: "e.g. Walkie-Talkie Set #4",
    placeholderB: "e.g. Gate 2 Lead (6 units)",
  },
  run_of_show: {
    title: "Live Run-of-Show Cue Sheet",
    primaryLabel: "Cue Time & Slot",
    secondaryLabel: "Stage / Audio Note",
    placeholderA: "e.g. 20:30 — Headliner Intro",
    placeholderB: "e.g. Wireless Mic 1 & 2 ready",
  },
  duty_roster: {
    title: "Shift & Duty Roster Log",
    primaryLabel: "Shift Window",
    secondaryLabel: "Zone / Checkpoint",
    placeholderA: "e.g. 16:00 – 22:00",
    placeholderB: "e.g. VIP Entry Gate",
  },
  hospitality_travel: {
    title: "Travel, Rooms & Meal Counts",
    primaryLabel: "Guest / Artist",
    secondaryLabel: "Pickup / Room / Meal Status",
    placeholderA: "e.g. DJ Aarav + 3 Crew",
    placeholderB: "e.g. Room 304 • Airport Pickup 15:15",
  },
  media_shot_list: {
    title: "Shot-List & Raw Footage Log",
    primaryLabel: "Shot / Cue",
    secondaryLabel: "Card / Drive Link",
    placeholderA: "e.g. Crowd Drone Reveal",
    placeholderB: "e.g. SD Card B2 — Uploaded",
  },
  press_pr_slots: {
    title: "Press Check-in & Interview Slots",
    primaryLabel: "Media House / Creator",
    secondaryLabel: "Slot & Pass Status",
    placeholderA: "e.g. Rolling Stone India",
    placeholderB: "e.g. 19:15 Green Room — Checked In",
  },
  noc_compliance: {
    title: "NOC Vault & Sound Cutoff",
    primaryLabel: "Authority / Permit",
    secondaryLabel: "Status / Cutoff Note",
    placeholderA: "e.g. Fire & Police NOC",
    placeholderB: "e.g. Approved • 10:00 PM Sound Cutoff",
  },
  sponsor_deliverables: {
    title: "Sponsor Deliverables & Booths",
    primaryLabel: "Sponsor Brand",
    secondaryLabel: "Deliverable Status",
    placeholderA: "e.g. RedBull Zone",
    placeholderB: "e.g. Booth power + 6 VIP passes issued",
  },
  box_office_ticketing: {
    title: "Box Office & Wristband Issues",
    primaryLabel: "Order / Tier",
    secondaryLabel: "Resolution Note",
    placeholderA: "e.g. VIP Tier • #ORD-882",
    placeholderB: "e.g. Wristband re-issued at Counter 1",
  },
  sanitation_handover: {
    title: "Hourly Cleaning & Handover",
    primaryLabel: "Zone / Restroom",
    secondaryLabel: "Check Status",
    placeholderA: "e.g. Food Court West",
    placeholderB: "e.g. Cleaned 18:00 • Bins cleared",
  },
  tech_device_health: {
    title: "Venue Network & Scanner Health",
    primaryLabel: "Node / Gate Device",
    secondaryLabel: "Signal / Battery",
    placeholderA: "e.g. Gate 1 Router + 3 Scanners",
    placeholderB: "e.g. 94% Battery • Mesh Synced",
  },
  artist_timeline: {
    title: "Artist Arrival & Rider Status",
    primaryLabel: "Artist & Runner",
    secondaryLabel: "Stage / Rider Status",
    placeholderA: "e.g. Ritviz (Runner: Kabir)",
    placeholderB: "e.g. In Green Room • Soundcheck Done",
  },
  creative_assets: {
    title: "Signage & LED Visuals Vault",
    primaryLabel: "Asset / Placement",
    secondaryLabel: "Print / LED Status",
    placeholderA: "e.g. Main LED Sponsor Loop",
    placeholderB: "e.g. Loaded on Stage Media Server",
  },
  gate_scanner_hud: {
    title: "Gate Scanner Ingress & Escalation",
    primaryLabel: "Gate Name",
    secondaryLabel: "Ingress Count / Alert",
    placeholderA: "e.g. Gate A (Main)",
    placeholderB: "e.g. 412 Admitted • Mesh Active",
  },
};

export function ModuleRenderer({
  workstreamId,
  deptSlug,
  role,
  enabledModules,
  getToken,
}: {
  workstreamId: string;
  deptSlug: string;
  role: DepartmentRole;
  enabledModules: EnabledModules;
  getToken: () => Promise<string | null>;
}) {
  const activeKeys = (Object.keys(MODULE_META) as OptionalModuleKey[]).filter(
    (k) => Boolean(enabledModules[k]),
  );
  const [selectedKey, setSelectedKey] = useState<OptionalModuleKey>(
    activeKeys[0] ?? "duty_roster",
  );
  const [records, setRecords] = useState<ModuleRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [fieldA, setFieldA] = useState("");
  const [fieldB, setFieldB] = useState("");

  // Security Instant Ban state
  const [banTicketId, setBanTicketId] = useState("");
  const [banReason, setBanReason] = useState("");
  const [banNotice, setBanNotice] = useState<string | null>(null);

  const loadRecords = async (key: OptionalModuleKey) => {
    setLoading(true);
    try {
      const token = await getToken();
      if (!token) return;
      const rows = await apiRequest<ModuleRecord[]>(
        `/api/v1/dept/${encodeURIComponent(workstreamId)}/modules/${key}`,
        token,
      );
      setRecords(rows);
    } catch {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (activeKeys.length > 0 && !activeKeys.includes(selectedKey)) {
      setSelectedKey(activeKeys[0]!);
    }
  }, [enabledModules]);

  useEffect(() => {
    if (activeKeys.includes(selectedKey)) {
      void loadRecords(selectedKey);
    }
  }, [selectedKey, workstreamId]);

  const handleAddRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fieldA.trim() || !fieldB.trim()) return;
    const token = await getToken();
    if (!token) return;
    await apiRequest(
      `/api/v1/dept/${encodeURIComponent(workstreamId)}/modules/${selectedKey}`,
      token,
      {
        method: "POST",
        queueIfOffline: true,
        body: {
          status: "active",
          payload: { primary: fieldA.trim(), secondary: fieldB.trim() },
        },
      },
    ).catch(() => null);
    setFieldA("");
    setFieldB("");
    await loadRecords(selectedKey);
  };

  const handleBanAttendee = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanNotice(null);
    if (!banTicketId.trim() || banReason.trim().length < 3) return;
    const token = await getToken();
    if (!token) return;
    try {
      await apiRequest(
        `/api/v1/dept/${encodeURIComponent(workstreamId)}/security/ban-ticket`,
        token,
        {
          method: "POST",
          body: { ticketId: banTicketId.trim(), reason: banReason.trim() },
        },
      );
      setBanNotice("Ticket suspended & blocked across all Gate Scanners.");
      setBanTicketId("");
      setBanReason("");
    } catch (err) {
      setBanNotice(err instanceof Error ? err.message : "Failed to ban ticket.");
    }
  };

  if (activeKeys.length === 0) {
    return (
      <HostEmptyState
        icon={<Layers className="h-5 w-5" />}
        title="No optional modules enabled"
        description={
          role === "leader"
            ? "Enable department modules from the Host Dashboard settings."
            : "Your organizer has not enabled extra modules for this department."
        }
      />
    );
  }

  const meta = MODULE_META[selectedKey];

  return (
    <div className="space-y-4">
      {activeKeys.length > 1 && (
        <div className="flex flex-wrap gap-2">
          {activeKeys.map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={selectedKey === key}
              onClick={() => setSelectedKey(key)}
              className="host-fy-chip rounded-full px-3.5 py-1.5 font-display text-[12px] font-semibold cursor-pointer"
            >
              {MODULE_META[key].title.split(" ")[0]}
            </button>
          ))}
        </div>
      )}

      {(deptSlug === "security" || selectedKey === "sos_security_ban") && (
        <form
          onSubmit={handleBanAttendee}
          className="host-card border-[var(--host-crimson-border)] p-4 sm:p-5 space-y-3.5"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--host-crimson-text)]">
              <ShieldBan className="h-4.5 w-4.5" />
              <h3 className="font-display font-bold text-[15px] text-[var(--host-text-primary)]">
                Instant Attendee Suspend / Ban
              </h3>
            </div>
            <HostStatusBadge tone="crimson" dot>
              GATE SYNC
            </HostStatusBadge>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <input
              value={banTicketId}
              onChange={(e) => setBanTicketId(e.target.value)}
              placeholder="Ticket UUID (from QR scan)"
              aria-label="Ticket UUID"
              className="h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] font-mono text-[var(--host-text-primary)] outline-none focus:border-[var(--host-crimson)]"
            />
            <input
              value={banReason}
              onChange={(e) => setBanReason(e.target.value)}
              placeholder="Reason (e.g. Misbehavior at Gate 2)"
              aria-label="Ban reason"
              className="h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-crimson)]"
            />
          </div>
          <HostButton type="submit" variant="danger" size="md">
            <ShieldBan className="h-4 w-4" />
            <span>Suspend &amp; Block Re-Entry</span>
          </HostButton>
          {banNotice && (
            <p className="text-[12px] font-mono text-[var(--host-mint)] flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
              <span>{banNotice}</span>
            </p>
          )}
        </form>
      )}

      <div className="host-card p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display font-bold text-[16px] text-[var(--host-text-primary)]">
            {meta.title}
          </h3>
          <HostStatusBadge tone="neutral">{records.length} ENTRIES</HostStatusBadge>
        </div>

        <form onSubmit={handleAddRecord} className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <input
            value={fieldA}
            onChange={(e) => setFieldA(e.target.value)}
            placeholder={meta.placeholderA}
            aria-label={meta.primaryLabel}
            className="h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
          />
          <input
            value={fieldB}
            onChange={(e) => setFieldB(e.target.value)}
            placeholder={meta.placeholderB}
            aria-label={meta.secondaryLabel}
            className="h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
          />
          <HostButton type="submit" variant="primary" size="md" className="h-11">
            <Plus className="h-4 w-4" />
            <span>Log Entry</span>
          </HostButton>
        </form>

        {loading ? (
          <div className="space-y-2" aria-busy="true">
            <div className="h-12 rounded-xl bg-[var(--host-bg-raised)] tick8s-sk-bar" />
            <div className="h-12 rounded-xl bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          </div>
        ) : records.length === 0 ? (
          <HostEmptyState
            icon={<Layers className="h-5 w-5" />}
            title="No entries logged yet"
            description={`Log the first ${meta.title.toLowerCase()} record above.`}
          />
        ) : (
          <div className="space-y-2">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="host-card-raised host-row-interactive rounded-xl flex items-center justify-between gap-3 px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="text-[13.5px] font-semibold text-[var(--host-text-primary)] truncate">
                    {String(rec.payload.primary ?? "")}
                  </p>
                  <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                    {String(rec.payload.secondary ?? "")}
                  </p>
                </div>
                <HostStatusBadge tone="mint">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>{rec.status.toUpperCase()}</span>
                </HostStatusBadge>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
