"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Copy,
  FileText,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Unlock,
} from "lucide-react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import { useHostOsModules } from "@/components/host-dashboard/host-os-modules-context";
import {
  CountUp,
  Magnetic,
  MotionCard,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostDialog,
  HostEmptyState,
  HostSelect,
  HostStatusBadge,
} from "@/components/host-dashboard/host-ui";
import { cn } from "@/lib/utils";

function formatIncidentLabel(type: string): {
  label: string;
  bad: boolean;
} {
  switch (type) {
    case "DUPLICATE_REJECTED":
      return { label: "Duplicate Pass Blocked", bad: true };
    case "INVALID_TOKEN":
      return { label: "Invalid QR", bad: true };
    case "MANUAL_OVERRIDE":
      return { label: "Staff Override", bad: false };
    default:
      return { label: "Valid Entry", bad: false };
  }
}

export default function GateSecurityPage() {
  const {
    liveStats,
    summary,
    activeEvent,
    loading,
    setNocModalOpen,
    addGate,
    renameGate,
    removeGate,
  } = useHostDashboard();
  const {
    scannerPins,
    teamMembers,
    departments,
    addScannerPin,
    addTeamMember,
    assignDepartmentMemberWithRole,
    toggleScannerPin,
    deleteScannerPin,
  } = useHostOsModules();
  const [gatesLocked, setGatesLocked] = useState(false);
  const [confirmLockOpen, setConfirmLockOpen] = useState(false);
  const [pausedGates, setPausedGates] = useState<Record<string, boolean>>({});
  const [selectedMemberId, setSelectedMemberId] = useState<string>("__new__");
  const [newVolName, setNewVolName] = useState("");
  const [newVolContact, setNewVolContact] = useState("");
  const [newPinGate, setNewPinGate] = useState("Main Gate (North)");
  const [copiedPinId, setCopiedPinId] = useState<string | null>(null);

  // Add / Rename Gate Modal
  const [gateModalOpen, setGateModalOpen] = useState(false);
  const [editingGateId, setEditingGateId] = useState<string | null>(null);
  const [gateNameInput, setGateNameInput] = useState("");

  if (loading && !liveStats) {
    return (
      <div className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
        <div className="h-[360px] rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
      </div>
    );
  }

  if (!liveStats) {
    return (
      <div className="flex-1 p-4 lg:p-6 max-w-[1440px] w-full mx-auto">
        <HostEmptyState
          icon={<ShieldCheck className="h-5 w-5" />}
          title="No gate data for this event yet"
          description="Select an active event or publish your event first to set up entry gates and scanner PINs."
        />
      </div>
    );
  }

  const ticketsSold = summary?.ticketsSold ?? liveStats.totalCapacity;
  const yetToArrive = Math.max(0, ticketsSold - liveStats.currentInsideVenue);
  const enteredPct =
    ticketsSold > 0
      ? Math.min(
          100,
          Math.round((liveStats.currentInsideVenue / ticketsSold) * 100),
        )
      : 0;

  const generatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    const existing =
      selectedMemberId !== "__new__"
        ? teamMembers.find((m) => m.id === selectedMemberId)
        : undefined;
    const cleanName = existing ? existing.name : newVolName.trim();
    if (cleanName.length < 2) return;
    const gate = newPinGate || liveStats.gates[0]?.gateName || "Main Gate";
    await addScannerPin({
      volunteerName: cleanName,
      gateName: gate,
    });
    const contactEmail = existing
      ? existing.phoneOrEmail
      : newVolContact.trim();
    let memberId = existing?.id;
    if (!existing && !teamMembers.some((m) => m.name.toLowerCase() === cleanName.toLowerCase())) {
      const added = addTeamMember({
        name: cleanName,
        phoneOrEmail: contactEmail || `${gate} · Gate Scanner`,
        role: "Gate Supervisor",
      });
      memberId = added.id;
    }
    const gateDept =
      departments.find((d) => /gate|security/i.test(d.name)) ?? departments[0];
    if (gateDept && memberId) {
      assignDepartmentMemberWithRole(
        gateDept.id,
        memberId,
        "crew",
        contactEmail,
        "gate_scanner",
      );
    }
    setNewVolName("");
    setNewVolContact("");
    setSelectedMemberId("__new__");
  };

  const copyPin = (id: string, pinLastFour: string) => {
    void navigator.clipboard?.writeText(pinLastFour);
    setCopiedPinId(id);
    window.setTimeout(() => setCopiedPinId(null), 1800);
  };

  const handleSaveGate = (e: React.FormEvent) => {
    e.preventDefault();
    if (gateNameInput.trim().length < 2) return;
    if (editingGateId) {
      renameGate(editingGateId, gateNameInput.trim());
    } else {
      addGate(gateNameInput.trim());
    }
    setGateModalOpen(false);
    setEditingGateId(null);
    setGateNameInput("");
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Gate Security"
        id="host-h-live"
        sub="BLE offline mesh status, volunteer scanner PINs, and live gate telemetry."
      >
        <Magnetic className="host-fy-primary" onClick={() => setNocModalOpen(true)}>
          <FileText size={16} aria-hidden="true" />
          Police / SDO NOC
        </Magnetic>
      </ViewHead>

      {/* Bento Crowd Telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MotionCard as="article" lift className="host-fy-hero border-0 flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[#d8f3e3]">Entered Venue</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] host-tabular">
            <CountUp value={liveStats.currentInsideVenue} indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[#b9e6cb]">
            {enteredPct}% checked in
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Yet to Arrive</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular">
            <CountUp value={yetToArrive} indianFormat />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Pending gate scan
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">BLE Mesh Gates</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--fy-text)] host-tabular">
            <CountUp value={liveStats.gates.filter((g) => g.bleMeshHealthy).length} /> /{" "}
            {liveStats.gates.length}
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Zero-internet sync active
          </span>
        </MotionCard>

        <MotionCard as="article" lift className="flex flex-col justify-between min-h-[126px]">
          <span className="text-[13px] font-medium text-[var(--host-text-muted)]">Active Scanner PINs</span>
          <p className="mt-2 font-mono text-[32px] font-semibold leading-none tracking-[-0.03em] text-[var(--host-text-primary)] host-tabular">
            <CountUp value={scannerPins.filter((p) => p.isActive).length} />
          </p>
          <span className="mt-2 text-[12px] text-[var(--host-text-dim)]">
            Assigned to gate staff
          </span>
        </MotionCard>
      </div>

      {/* Top Crowd & Emergency Lock Strip */}
      <section
        aria-label="Live crowd telemetry"
        className="host-card p-5 flex flex-wrap items-center justify-between gap-5"
      >
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-5 flex-1 min-w-[260px]">
          <div>
            <div className="text-[12px] text-[var(--host-text-muted)]">Entered Venue</div>
            <div className="mt-1 font-mono text-[24px] font-bold text-[var(--host-mint)] host-tabular">
              {liveStats.currentInsideVenue.toLocaleString("en-IN")}
            </div>
            <div className="text-[11.5px] text-[var(--host-text-dim)] font-mono host-tabular">
              {enteredPct}% checked in
            </div>
          </div>

          <div>
            <div className="text-[12px] text-[var(--host-text-muted)]">Yet to Arrive</div>
            <div className="mt-1 font-mono text-[24px] font-bold text-[var(--host-text-primary)] host-tabular">
              {yetToArrive.toLocaleString("en-IN")}
            </div>
            <div className="text-[11.5px] text-[var(--host-text-dim)] font-mono host-tabular">
              of {ticketsSold.toLocaleString("en-IN")} sold
            </div>
          </div>

          <div>
            <div className="text-[12px] text-[var(--host-text-muted)]">Check-in Pace</div>
            <div className="mt-1 font-mono text-[24px] font-bold text-[var(--host-text-primary)] host-tabular">
              {gatesLocked ? 0 : liveStats.ingressVelocityPerMinute}/min
            </div>
            <div className="text-[11.5px] text-[var(--host-text-dim)]">
              Across {liveStats.gates.length} gates
            </div>
          </div>

          <div>
            <div className="text-[12px] text-[var(--host-text-muted)]">Venue Capacity</div>
            <div className="mt-1 font-mono text-[24px] font-bold text-[var(--host-text-primary)] host-tabular">
              {liveStats.totalCapacity.toLocaleString("en-IN")}
            </div>
            <div className="text-[11.5px] text-[var(--host-text-dim)] truncate">
              {activeEvent?.venueName ?? "Venue"}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {confirmLockOpen && !gatesLocked ? (
            <div className="flex items-center gap-2 rounded-lg border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] p-1.5">
              <span className="px-2 text-[12px] font-medium text-[var(--host-crimson-text)]">
                Pause all {liveStats.gates.length} gates?
              </span>
              <button
                type="button"
                onClick={() => {
                  setGatesLocked(true);
                  setConfirmLockOpen(false);
                }}
                className="h-8 rounded-md bg-[var(--host-crimson)] px-3 text-[12px] font-bold text-white hover:opacity-90"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmLockOpen(false)}
                className="h-8 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2.5 text-[12px] text-[var(--host-text-secondary)]"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (gatesLocked) {
                  setGatesLocked(false);
                } else {
                  setConfirmLockOpen(true);
                }
              }}
              className={cn(
                "inline-flex h-10 items-center gap-2 rounded-lg border px-4 text-[12.5px] font-semibold transition-colors",
                gatesLocked
                  ? "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]"
                  : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-primary)] hover:border-[var(--host-amber-border)] hover:text-[var(--host-amber)]",
              )}
            >
              {gatesLocked ? (
                <Lock size={14} aria-hidden="true" />
              ) : (
                <Unlock size={14} aria-hidden="true" />
              )}
              <span>
                {gatesLocked ? "Gates Paused (Reopen All)" : "Pause All Gates"}
              </span>
            </button>
          )}
        </div>
      </section>

      {/* Gate Turnstiles Grid */}
      <section aria-label="Turnstile gates">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
            Gate Counters &amp; Staff Scanners
          </h2>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11.5px] text-[var(--host-text-dim)]">
              {liveStats.gates.length} check-in lanes
            </span>
            <button
              type="button"
              onClick={() => {
                setEditingGateId(null);
                setGateNameInput("");
                setGateModalOpen(true);
              }}
              className="inline-flex h-8 items-center gap-1 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-[12px] font-medium text-[var(--host-text-primary)] hover:border-[var(--host-mint-border)]"
            >
              <Plus size={12} aria-hidden="true" />
              <span>Add Gate</span>
            </button>
          </div>
        </div>

        {liveStats.gates.length === 0 ? (
          <HostEmptyState
            icon={<ShieldCheck size={18} />}
            title="No turnstile gates configured"
            description="Gate counters appear here once staff scanner phones sync with this event."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {liveStats.gates.map((gate) => {
              const isPaused = gatesLocked || Boolean(pausedGates[gate.gateId]);
              const online = gate.bleMeshHealthy && !isPaused;
              return (
                <div
                  key={gate.gateId}
                  className="host-card rounded-xl p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-[14px] font-semibold text-[var(--host-text-primary)] truncate">
                        {gate.gateName}
                      </h3>
                      <p className="mt-0.5 text-[11.5px] text-[var(--host-text-dim)]">
                        {gate.activeBouncersCount} staff phones scanning
                      </p>
                    </div>

                    <HostStatusBadge
                      tone={online ? "mint" : isPaused ? "amber" : "crimson"}
                      dot={online}
                    >
                      {isPaused ? "Paused" : online ? "Online" : "Offline"}
                    </HostStatusBadge>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3">
                    <div>
                      <div className="text-[11px] text-[var(--host-text-dim)]">Checked In</div>
                      <div className="font-mono text-[19px] font-bold text-[var(--host-text-primary)] host-tabular">
                        {gate.totalScanned.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[var(--host-text-dim)]">Entry Speed</div>
                      <div className="font-mono text-[19px] font-bold text-[var(--host-mint)] host-tabular">
                        {isPaused ? 0 : gate.currentSpeedPerMin}/min
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11.5px] text-[var(--host-text-dim)]">
                      Offline QR mesh ready
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGateId(gate.gateId);
                          setGateNameInput(gate.gateName);
                          setGateModalOpen(true);
                        }}
                        aria-label={`Rename ${gate.gateName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                      >
                        <Pencil size={11} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeGate(gate.gateId)}
                        aria-label={`Remove ${gate.gateName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                      >
                        <Trash2 size={11} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={gatesLocked}
                        onClick={() =>
                          setPausedGates((prev) => ({
                            ...prev,
                            [gate.gateId]: !prev[gate.gateId],
                          }))
                        }
                        className="h-8 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 text-[11px] font-medium text-[var(--host-text-secondary)] hover:border-[var(--host-border-strong)] disabled:opacity-40"
                      >
                        {pausedGates[gate.gateId] ? "Resume Gate" : "Pause Gate"}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Bottom 2-Column Split: Volunteer Scanner PINs + Entry & Fraud Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section
          aria-label="Volunteer 4-digit scanner PINs"
          className="lg:col-span-5 host-card rounded-xl p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <KeyRound size={15} className="text-[var(--host-mint)]" aria-hidden="true" />
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Volunteer Scanner PINs
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[var(--host-text-dim)]">
              4-digit gate login
            </span>
          </div>

          <form onSubmit={(e) => void generatePin(e)} className="space-y-2">
            <div className="flex flex-wrap gap-2">
              <HostSelect
                id="vol-pin-member"
                size="sm"
                className="flex-1 min-w-[170px]"
                ariaLabel="Select team member or add new volunteer"
                value={selectedMemberId}
                onChange={setSelectedMemberId}
                options={[
                  { value: "__new__", label: "+ Add New Gate Staff" },
                  ...teamMembers.map((m) => ({
                    value: m.id,
                    label: m.name,
                    hint: m.role,
                  })),
                ]}
              />
              <HostSelect
                id="vol-pin-gate"
                size="sm"
                className="w-44"
                ariaLabel="Assigned gate"
                value={newPinGate}
                onChange={setNewPinGate}
                options={liveStats.gates.map((g) => ({
                  value: g.gateName,
                  label: g.gateName,
                }))}
              />
            </div>
            {selectedMemberId === "__new__" && (
              <div className="flex flex-wrap gap-2">
                <input
                  id="vol-pin-name"
                  required
                  value={newVolName}
                  onChange={(e) => setNewVolName(e.target.value)}
                  placeholder="Volunteer / bouncer name"
                  aria-label="Volunteer name"
                  className="flex-1 min-w-[130px] h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
                <input
                  id="vol-pin-contact"
                  value={newVolContact}
                  onChange={(e) => setNewVolContact(e.target.value)}
                  placeholder="Phone or email (optional)"
                  aria-label="Phone or email"
                  className="flex-1 min-w-[130px] h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
            )}
            <button
              type="submit"
              className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
            >
              <Plus size={13} aria-hidden="true" />
              <span>Assign &amp; Issue PIN</span>
            </button>
          </form>

          <div className="divide-y divide-[var(--host-border-subtle)]">
            {scannerPins.map((item) => {
              const isCopied = copiedPinId === item.id;
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium text-[var(--host-text-primary)]">
                      {item.volunteerName}
                    </div>
                    <div className="truncate text-[11.5px] text-[var(--host-text-dim)]">
                      {item.gateName} · {item.scansToday.toLocaleString("en-IN")} scans
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => copyPin(item.id, item.pinLastFour)}
                      className="inline-flex h-8 min-w-[78px] items-center justify-center gap-1.5 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 font-mono text-[12.5px] font-bold text-[var(--host-mint)] transition-colors hover:border-[var(--host-mint-border)]"
                      title="Copy 4-digit PIN"
                      aria-label={`Copy PIN ${item.pinLastFour} for ${item.volunteerName}`}
                    >
                      <span>{isCopied ? "Copied" : item.pinLastFour}</span>
                      {!isCopied && (
                        <Copy size={11} className="text-[var(--host-text-dim)]" aria-hidden="true" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => void toggleScannerPin(item.id)}
                      className={cn(
                        "h-8 rounded-md border px-2.5 text-[11px] font-medium transition-colors",
                        item.isActive
                          ? "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                          : "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]",
                      )}
                    >
                      {item.isActive ? "Revoke" : "Revoked"}
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteScannerPin(item.id)}
                      aria-label={`Delete PIN for ${item.volunteerName}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Live Entry & Duplicate Fraud Log */}
        <section
          aria-label="Recent gate security scans"
          className="lg:col-span-7 host-card rounded-xl p-5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
              Live Entry &amp; Duplicate Pass Log
            </h2>
            <span className="font-mono text-[11.5px] text-[var(--host-text-dim)]">
              Latest gate scans
            </span>
          </div>

          {liveStats.recentIncidents.length === 0 ? (
            <HostEmptyState
              icon={<ShieldCheck size={18} />}
              title="No gate scans recorded yet"
              description="As volunteers scan QR passes at the gates, valid entries and blocked duplicates stream here."
            />
          ) : (
            <div className="divide-y divide-[var(--host-border-subtle)]">
              {liveStats.recentIncidents.map((inc) => {
                const { label, bad } = formatIncidentLabel(inc.type);
                return (
                  <div
                    key={inc.id}
                    className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 py-2.5 text-[12.5px]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0 flex-1">
                      {bad ? (
                        <ShieldAlert
                          size={15}
                          aria-hidden="true"
                          className="shrink-0 text-[var(--host-crimson-text)]"
                        />
                      ) : (
                        <CheckCircle2
                          size={15}
                          aria-hidden="true"
                          className="shrink-0 text-[var(--host-mint)]"
                        />
                      )}

                      <span className="font-mono text-[11.5px] text-[var(--host-text-dim)] host-tabular shrink-0">
                        {new Date(inc.timestamp).toLocaleTimeString("en-IN", {
                          hour12: false,
                        })}
                      </span>

                      <HostStatusBadge tone={bad ? "crimson" : "mint"}>
                        {label}
                      </HostStatusBadge>

                      <span className="font-mono font-semibold text-[var(--host-text-primary)] shrink-0">
                        {inc.ticketSerialNumber}
                      </span>
                      <span className="truncate text-[var(--host-text-secondary)]">
                        {inc.attendeeName}
                      </span>
                    </div>

                    <span className="text-[11.5px] text-[var(--host-text-muted)] shrink-0">
                      {inc.gateName}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
      <HostDialog
        open={gateModalOpen}
        onClose={() => {
          setGateModalOpen(false);
          setEditingGateId(null);
        }}
        title={editingGateId ? "Rename Entry Gate" : "Add Entry Gate"}
        subtitle="Configure turnstile gate lanes for staff scanners"
      >
        <form onSubmit={handleSaveGate} className="space-y-4">
          <div>
            <label
              htmlFor="gate-name-input"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Gate name
            </label>
            <input
              id="gate-name-input"
              required
              value={gateNameInput}
              onChange={(e) => setGateNameInput(e.target.value)}
              placeholder="e.g. Gate 3 (South Parking)"
              className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
            />
          </div>
          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setGateModalOpen(false)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              {editingGateId ? "Save Name" : "Add Gate"}
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
