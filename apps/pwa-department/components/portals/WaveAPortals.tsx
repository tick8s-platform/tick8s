"use client";

import { useEffect, useId, useState } from "react";
import { HostButton, HostSelect, HostStatusBadge } from "@tick8s/ui";
import type { DepartmentRole } from "@tick8s/types";
import {
  Ban,
  Camera,
  FileDown,
  Lock,
  Plus,
  Search,
  ShieldAlert,
  Siren,
  Sparkles,
  Truck,
  Wrench,
} from "lucide-react";
import { compressImageClientSide } from "../../lib/media-tools";
import { buildOramaIndex, queryOramaIndex } from "../../lib/orama-search";
import { exportStructuredPdf } from "../../lib/pdf-export";
import { usePortalStore } from "../../lib/portal-store";
import { CrossDeptPingButton } from "../core/CrossDeptPingDrawer";
import { TeamTabView } from "../core/TeamTabView";
import {
  BentoModal,
  CardHeaderRow,
  FieldGroup,
  GsmCallButton,
  KpiStrip,
  PortalStateView,
  SectionCard,
} from "../ui/Primitives";

function formatElapsedMmSs(openedAtMs: number, nowMs: number): string {
  const diffSec = Math.max(0, Math.floor((nowMs - openedAtMs) / 1000));
  const mins = String(Math.floor(diffSec / 60)).padStart(2, "0");
  const secs = String(diffSec % 60).padStart(2, "0");
  return `${mins}:${secs}`;
}

export function MedicalPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    logMedicalIncident,
    updateMedicalIncidentStatus,
    requestMedicalRestock,
    sendCrossDeptPing,
  } = usePortalStore();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [logOpen, setLogOpen] = useState(false);
  const [severity, setSeverity] = useState<"P1" | "P2" | "P3">("P2");
  const [zone, setZone] = useState("Gate 2 Main Tent");
  const [summary, setSummary] = useState("");
  const [ambulanceNeeded, setAmbulanceNeeded] = useState(false);
  const [stationFilter, setStationFilter] = useState("all");
  const [dispatchNotice, setDispatchNotice] = useState<string | null>(null);
  const formId = useId();

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="medical" role={role} />;
  }

  const activeIncidents = state.medicalIncidents.filter((i) => i.status === "active");
  const lowStockCount = state.medicalStock.filter(
    (s) => s.qty <= s.minThreshold,
  ).length;
  const visibleStock = state.medicalStock.filter((s) =>
    stationFilter === "all" ? true : s.station === stationFilter,
  );

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Active Triage",
            value: activeIncidents.length,
            caption: "Under observation",
            tone: activeIncidents.length > 0 ? "crimson" : "mint",
          },
          {
            label: "Ambulance Unit",
            value: "AMB-01 Ready",
            caption: "Parked Gate 2 Exit",
            tone: "mint",
          },
          {
            label: "Low Stock Alerts",
            value: lowStockCount,
            caption: "Below station minimum",
            tone: lowStockCount > 0 ? "amber" : "mint",
          },
          {
            label: "Total Cases",
            value: state.medicalIncidents.length,
            caption: "Logged this event",
            tone: "default",
          },
        ]}
      />

      {activeTab === "triage" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-8">
            <CardHeaderRow
              title="Medical Cases &amp; Response Timers"
              subtitle="Track wait times and mark patients treated or sent to hospital."
              action={
                <div className="flex flex-wrap gap-2">
                  <CrossDeptPingButton fromDeptSlug="medical" label="Ask Security" />
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => setLogOpen(true)}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Log Case</span>
                  </HostButton>
                </div>
              }
            />

            <div className="space-y-2.5">
              {state.medicalIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <HostStatusBadge
                        tone={
                          inc.severity === "P1"
                            ? "crimson"
                            : inc.severity === "P2"
                              ? "amber"
                              : "neutral"
                        }
                      >
                        {inc.severity}
                      </HostStatusBadge>
                      <HostStatusBadge
                        tone={inc.status === "stabilized" ? "mint" : "neutral"}
                      >
                        {inc.status === "stabilized"
                          ? "Treated"
                          : inc.status === "hospital_referred"
                            ? "Sent to Hospital"
                            : "Needs Care"}
                      </HostStatusBadge>
                      <code className="text-xs font-bold text-[var(--host-text-primary)]">
                        {formatElapsedMmSs(inc.openedAtMs, nowMs)} elapsed
                      </code>
                      {inc.ambulanceDispatched ? (
                        <HostStatusBadge tone="crimson">Ambulance</HostStatusBadge>
                      ) : null}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[var(--host-text-primary)]">
                      {inc.zone} · {inc.responderName}
                    </p>
                    <p className="mt-0.5 text-[13px] text-[var(--host-text-secondary)]">
                      {inc.summary}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2">
                    {inc.status === "active" ? (
                      <>
                        <HostButton
                          variant="primary"
                          className="min-h-[44px]"
                          onClick={() =>
                            updateMedicalIncidentStatus(inc.id, "stabilized")
                          }
                        >
                          Patient Okay
                        </HostButton>
                        <HostButton
                          variant="secondary"
                          className="min-h-[44px]"
                          onClick={() =>
                            updateMedicalIncidentStatus(inc.id, "hospital_referred")
                          }
                        >
                          Send to Hospital
                        </HostButton>
                      </>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          </SectionCard>

          <div className="space-y-4 lg:col-span-4">
            <SectionCard>
              <CardHeaderRow
                title="Ambulance Standby"
                subtitle="Direct hospital corridor access."
                badge={<HostStatusBadge tone="mint">Clear</HostStatusBadge>}
              />
              <p className="text-sm font-semibold">AMB-01 · Gate 2 Exit</p>
              <p className="mt-0.5 text-[13px] text-[var(--host-text-muted)]">
                Driver Raju Kumar · Sadar Hospital 8 min ETA
              </p>
              <div className="mt-3">
                <GsmCallButton phone="+919800441122" label="Call AMB-01 Driver" />
              </div>
            </SectionCard>

            <SectionCard>
              <CardHeaderRow
                title="Low Stock Watch"
                subtitle="Supplies under minimum threshold."
                badge={<HostStatusBadge tone={lowStockCount > 0 ? "amber" : "mint"}>{lowStockCount} low</HostStatusBadge>}
              />
              <div className="space-y-2">
                {state.medicalStock
                  .filter((s) => s.qty <= s.minThreshold)
                  .map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3"
                    >
                      <p className="text-xs font-semibold text-[var(--host-text-primary)]">
                        {item.itemName}
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                        {item.station} · <code>{item.qty}/{item.minThreshold}</code>
                      </p>
                      <div className="mt-2">
                        <HostButton
                          variant="secondary"
                          className="min-h-[40px] w-full"
                          disabled={item.restockRequested}
                          onClick={() => requestMedicalRestock(item.id)}
                        >
                          {item.restockRequested ? "Logistics Pinged" : "Request Restock"}
                        </HostButton>
                      </div>
                    </div>
                  ))}
              </div>
            </SectionCard>
          </div>
        </div>
      )}

      {activeTab === "dispatch" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="Ambulance & Stretcher Standby"
              subtitle="Verified ambulance road lane and direct driver GSM contact."
              badge={<HostStatusBadge tone="mint">Lane Clear</HostStatusBadge>}
            />
            <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <code className="text-xs font-bold text-[var(--host-mint)]">
                    AMB-01 · ALS Van
                  </code>
                  <p className="mt-1 text-sm font-semibold">
                    Raju Kumar · Sadar Hospital Corridor (8 min ETA)
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                    Standby Gate 2 Service Road (Engine facing main exit)
                  </p>
                </div>
                <GsmCallButton phone="+919800441122" label="Call Driver" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => {
                    sendCrossDeptPing({
                      fromDeptSlug: "medical",
                      toDeptSlug: "security",
                      category: "Ambulance / Medical",
                      priority: "critical",
                      zoneLabel: "Gate 2 Corridor",
                      title: "Clear Gate 2 ambulance corridor immediately",
                      summary: "AMB-01 mobilizing for urgent patient transfer.",
                    });
                    setDispatchNotice(
                      "Critical Gate 2 clearance ping sent to Security Command.",
                    );
                  }}
                >
                  <Siren className="h-4 w-4" aria-hidden="true" />
                  <span>Request Gate 2 Road Clear</span>
                </HostButton>
              </div>
              {dispatchNotice ? (
                <p className="mt-3 rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
                  {dispatchNotice}
                </p>
              ) : null}
            </div>
          </SectionCard>

          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="Security Escalation Requests"
              subtitle="Notify Security or Gate teams for stretcher corridor assistance."
            />
            <div className="space-y-3">
              <p className="text-xs text-[var(--host-text-secondary)]">
                Use Cross-Department Ping above or click below to send a priority crowd-lane clearance ping to Security and Logistics simultaneously.
              </p>
              <CrossDeptPingButton fromDeptSlug="medical" label="Send Custom Medical Ping" />
            </div>
          </SectionCard>
        </div>
      )}

      {activeTab === "stock" && (
        <SectionCard>
          <CardHeaderRow
            title="Station First-Aid & Oxygen Stock"
            subtitle="Requesting restock dispatches an urgent ping to Logistics."
            action={
              <HostSelect
                value={stationFilter}
                onChange={setStationFilter}
                options={[
                  { value: "all", label: "All Stations" },
                  { value: "Gate 1 First Aid", label: "Gate 1 First Aid" },
                  { value: "Main Medical Tent", label: "Main Medical Tent" },
                ]}
              />
            }
          />
          <div className="space-y-2.5">
            {visibleStock.map((item) => {
              const low = item.qty <= item.minThreshold;
              return (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <HostStatusBadge tone={low ? "amber" : "mint"}>
                        {low ? "Low Stock" : "Adequate"}
                      </HostStatusBadge>
                      <span className="text-xs font-medium text-[var(--host-text-muted)]">
                        {item.station}
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[var(--host-text-primary)]">
                      {item.itemName}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      On hand: <code>{item.qty}</code> (min <code>{item.minThreshold}</code>)
                    </p>
                  </div>

                  <HostButton
                    variant={item.restockRequested ? "secondary" : "primary"}
                    className="min-h-[44px]"
                    disabled={item.restockRequested}
                    onClick={() => requestMedicalRestock(item.id)}
                  >
                    {item.restockRequested ? "Logistics Ping Sent" : "Request Restock"}
                  </HostButton>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={logOpen}
        title="Log Medical Incident"
        onClose={() => setLogOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!summary.trim()) return;
            logMedicalIncident({
              severity,
              zone: zone.trim() || "Main Tent",
              summary: summary.trim(),
              ambulanceDispatched: ambulanceNeeded,
            });
            setSummary("");
            setAmbulanceNeeded(false);
            setLogOpen(false);
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-sev`} label="Triage Priority">
              <HostSelect
                id={`${formId}-sev`}
                value={severity}
                onChange={(v) => setSeverity(v as "P1" | "P2" | "P3")}
                options={[
                  { value: "P1", label: "P1 Critical Emergency" },
                  { value: "P2", label: "P2 Moderate Aid" },
                  { value: "P3", label: "P3 Minor First Aid" },
                ]}
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-zone`} label="Location Zone">
              <input
                id={`${formId}-zone`}
                type="text"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
          </div>

          <FieldGroup htmlFor={`${formId}-sum`} label="Condition & Treatment Notes">
            <textarea
              id={`${formId}-sum`}
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Patient symptoms, vitals, or care given..."
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>

          <label className="flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm font-medium">
            <input
              type="checkbox"
              checked={ambulanceNeeded}
              onChange={(e) => setAmbulanceNeeded(e.target.checked)}
              className="h-5 w-5"
            />
            <span>Mobilize AMB-01 Ambulance Van</span>
          </label>

          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setLogOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save Incident
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function SecurityPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    logSecurityIncident,
    cycleSecurityIncident,
    addSecuritySensitiveCase,
    banAttendeeTicket,
    adjustSecurityZone,
  } = usePortalStore();

  const [incModalOpen, setIncModalOpen] = useState(false);
  const [incCategory, setIncCategory] = useState("Crowd Surge");
  const [incZone, setIncZone] = useState("Gate 1 Barricade");
  const [incSummary, setIncSummary] = useState("");

  const [caseModalOpen, setCaseModalOpen] = useState(false);
  const [caseCategory, setCaseCategory] = useState("Minor / Distress Escort");
  const [caseZone, setCaseZone] = useState("West Stand");
  const [caseSummary, setCaseSummary] = useState("");

  const [banTicketCode, setBanTicketCode] = useState("");
  const [banReason, setBanReason] = useState("");
  const [banMsg, setBanMsg] = useState<string | null>(null);
  const formId = useId();

  if (activeTab === "team") {
    return <TeamTabView deptSlug="security" role={role} />;
  }

  const canAccessSensitive = role === "leader" || role === "co_leader";

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Open Area Reports",
            value: state.securityIncidents.filter((i) => i.status !== "resolved").length,
            caption: "Active area checks",
            tone: "amber",
          },
          {
            label: "Watched Gates & Areas",
            value: state.securityZones.length,
            caption: "Live crowd counts",
            tone: "mint",
          },
          {
            label: "Blocked Tickets",
            value: state.securityBans.length,
            caption: "Synced to gate phones",
            tone: "crimson",
          },
          {
            label: "Private Cases",
            value: canAccessSensitive ? state.securitySensitiveCases.length : "Locked",
            caption: canAccessSensitive ? "Team leads only" : "Hidden for crew",
            tone: "default",
          },
        ]}
      />

      {activeTab === "zones" && (
        <SectionCard>
          <CardHeaderRow
            title="Live Crowd Counts &amp; Gate Holds"
            subtitle="Update crowd size estimates or pause entry for any area."
            action={<CrossDeptPingButton fromDeptSlug="security" label="Alert Medical" />}
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.securityZones.map((zone) => {
              const pct = Math.min(
                100,
                Math.round((zone.headcount / zone.capacity) * 100),
              );
              return (
                <div
                  key={zone.id}
                  className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-display text-sm font-bold">
                      {zone.zone}
                    </span>
                    <HostStatusBadge
                      tone={
                        zone.status === "evacuate"
                          ? "crimson"
                          : zone.status === "hold_entry"
                            ? "amber"
                            : "mint"
                      }
                    >
                      {zone.status.replace("_", " ")}
                    </HostStatusBadge>
                  </div>
                  <p className="mt-1.5 text-xs text-[var(--host-text-secondary)]">
                    Estimated crowd: <code>{zone.headcount}</code> /{" "}
                    <code>{zone.capacity}</code> (<code>{pct}%</code>)
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <HostButton
                      variant="secondary"
                      className="min-h-[44px]"
                      onClick={() => adjustSecurityZone(zone.id, -25)}
                    >
                      -25 Crowd
                    </HostButton>
                    <HostButton
                      variant="secondary"
                      className="min-h-[44px]"
                      onClick={() => adjustSecurityZone(zone.id, 25)}
                    >
                      +25 Crowd
                    </HostButton>
                    <HostButton
                      variant={zone.status === "hold_entry" ? "primary" : "secondary"}
                      className="min-h-[44px]"
                      onClick={() =>
                        adjustSecurityZone(
                          zone.id,
                          0,
                          zone.status === "normal" ? "hold_entry" : "normal",
                        )
                      }
                    >
                      {zone.status === "hold_entry" ? "Resume Entry" : "Hold Entry"}
                    </HostButton>
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {activeTab === "incidents" && (
        <div className="space-y-4">
          <SectionCard>
            <CardHeaderRow
              title="Security Dispatch Log (EN / हिन्दी Tags)"
              subtitle="Tap quick tags to pre-fill bilingual field incident reports."
              action={
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => setIncModalOpen(true)}
                >
                  <ShieldAlert className="h-4 w-4" aria-hidden="true" />
                  <span>Report Incident (EN / हिन्दी)</span>
                </HostButton>
              }
            />

            <div className="mb-3 flex flex-wrap gap-2">
              {[
                { en: "Crowd Surge", label: "भीड़ नियंत्रण / Crowd Surge" },
                { en: "Lost Child", label: "खोया हुआ बच्चा / Lost Child" },
                { en: "Unauthorized Access", label: "अवैध प्रवेश / Intrusion" },
                { en: "Stage Fence Breach", label: "मंच बैरिकेड / Fence" },
              ].map((tag) => (
                <button
                  key={tag.en}
                  type="button"
                  onClick={() => {
                    setIncCategory(tag.en);
                    setIncModalOpen(true);
                  }}
                  className="min-h-[44px] cursor-pointer rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-xs font-semibold text-[var(--host-text-primary)] hover:bg-[var(--host-bg-hover)]"
                >
                  + {tag.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {state.securityIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="text-xs font-bold text-[var(--host-amber)]">
                        {inc.code}
                      </code>
                      <HostStatusBadge
                        tone={inc.status === "resolved" ? "mint" : "amber"}
                      >
                        {inc.status}
                      </HostStatusBadge>
                      <span className="text-xs text-[var(--host-text-muted)]">
                        {inc.zone} · <code>{inc.createdAt}</code>
                      </span>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{inc.category}</p>
                    <p className="text-xs text-[var(--host-text-secondary)]">
                      {inc.summary}
                    </p>
                  </div>
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px] shrink-0"
                    onClick={() => cycleSecurityIncident(inc.id)}
                  >
                    Advance Status
                  </HostButton>
                </div>
              ))}
            </div>
          </SectionCard>

          <SectionCard>
            <CardHeaderRow
              title="Private Welfare &amp; Safety Cases"
              subtitle="Only visible to Team Leads and Co-Leads."
              badge={
                <HostStatusBadge tone={canAccessSensitive ? "mint" : "crimson"}>
                  {canAccessSensitive ? "Unlocked" : "Leads Only"}
                </HostStatusBadge>
              }
              action={
                canAccessSensitive ? (
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => setCaseModalOpen(true)}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Log Sensitive Case</span>
                  </HostButton>
                ) : null
              }
            />

            {!canAccessSensitive ? (
              <div className="flex items-center gap-3 rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-4 text-xs font-medium text-[var(--host-amber)]">
                <Lock className="h-5 w-5 shrink-0" aria-hidden="true" />
                <span>
                  Welfare, harassment, and medical-distress case files are masked for Crew accounts to protect privacy.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {state.securitySensitiveCases.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <code className="text-xs font-bold text-[var(--host-crimson-text)]">
                        {c.code} · {c.category}
                      </code>
                      <code className="text-[11px] text-[var(--host-text-muted)]">
                        {c.zone} · {c.openedAt}
                      </code>
                    </div>
                    <p className="mt-1 text-xs text-[var(--host-text-primary)]">
                      {c.actionSummary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {activeTab === "bans" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-5">
            <CardHeaderRow
              title="Block a Ticket Across All Gates"
              subtitle="Blocked tickets sync instantly to every gate scanner phone."
            />
            {role === "crew" ? (
              <div className="rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-3.5 text-xs font-medium text-[var(--host-amber)]">
                Only Team Leads or Co-Leads can block tickets. Send the ticket code in Chat or Ask Security.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!banTicketCode.trim() || !banReason.trim()) return;
                  banAttendeeTicket(banTicketCode.trim(), banReason.trim());
                  setBanMsg(
                    `Ticket ${banTicketCode.trim().toUpperCase()} blocked across all gate scanners.`,
                  );
                  setBanTicketCode("");
                  setBanReason("");
                }}
                className="space-y-3"
              >
                <FieldGroup htmlFor={`${formId}-ban-code`} label="Ticket Pass Code">
                  <input
                    id={`${formId}-ban-code`}
                    type="text"
                    value={banTicketCode}
                    onChange={(e) => setBanTicketCode(e.target.value)}
                    placeholder="e.g. T8-4102"
                    className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                  />
                </FieldGroup>
                <FieldGroup htmlFor={`${formId}-ban-reason`} label="Reason">
                  <input
                    id={`${formId}-ban-reason`}
                    type="text"
                    value={banReason}
                    onChange={(e) => setBanReason(e.target.value)}
                    placeholder="Wall climb attempt, fight, fake ticket..."
                    className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                  />
                </FieldGroup>
                {banMsg ? (
                  <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] p-2.5 text-xs font-semibold text-[var(--host-mint)]">
                    {banMsg}
                  </p>
                ) : null}
                <HostButton type="submit" variant="primary" className="min-h-[44px] w-full">
                  <Ban className="h-4 w-4" aria-hidden="true" />
                  <span>Block Ticket at All Gates</span>
                </HostButton>
              </form>
            )}
          </SectionCard>

          <SectionCard className="lg:col-span-7">
            <CardHeaderRow
              title="Active Gate Blacklist Log"
              subtitle="Live list replicated into offline scanner verification."
            />
            <div className="space-y-2.5">
              {state.securityBans.map((b) => (
                <div
                  key={b.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-bold text-[var(--host-crimson-text)]">
                        {b.ticketCode}
                      </code>
                      <HostStatusBadge tone="crimson">Revoked</HostStatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                      {b.reason}
                    </p>
                  </div>
                  <code className="text-[11px] text-[var(--host-text-muted)]">
                    {b.createdAt}
                  </code>
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      <BentoModal
        open={incModalOpen}
        title="Report Security Incident"
        onClose={() => setIncModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!incSummary.trim()) return;
            logSecurityIncident({
              category: incCategory,
              zone: incZone.trim() || "Main Ground",
              summary: incSummary.trim(),
            });
            setIncSummary("");
            setIncModalOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-inc-cat`} label="Incident Category">
            <input
              id={`${formId}-inc-cat`}
              type="text"
              value={incCategory}
              onChange={(e) => setIncCategory(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-inc-zone`} label="Zone / Gate">
            <input
              id={`${formId}-inc-zone`}
              type="text"
              value={incZone}
              onChange={(e) => setIncZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-inc-sum`} label="Observation">
            <textarea
              id={`${formId}-inc-sum`}
              rows={3}
              value={incSummary}
              onChange={(e) => setIncSummary(e.target.value)}
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setIncModalOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Dispatch Security Alert
            </HostButton>
          </div>
        </form>
      </BentoModal>

      <BentoModal
        open={caseModalOpen}
        title="Log Sensitive Welfare Case"
        onClose={() => setCaseModalOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!caseSummary.trim()) return;
            addSecuritySensitiveCase({
              category: caseCategory,
              zone: caseZone.trim() || "Command Post",
              actionSummary: caseSummary.trim(),
            });
            setCaseSummary("");
            setCaseModalOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-sc-cat`} label="Case Type">
            <HostSelect
              id={`${formId}-sc-cat`}
              value={caseCategory}
              onChange={setCaseCategory}
              options={[
                { value: "Minor / Distress Escort", label: "Minor / Distress Escort" },
                { value: "Safety / Harassment Report", label: "Safety / Harassment Report" },
                { value: "VIP Protective Hold", label: "VIP Protective Hold" },
              ]}
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-sc-zone`} label="Location">
            <input
              id={`${formId}-sc-zone`}
              type="text"
              value={caseZone}
              onChange={(e) => setCaseZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-sc-sum`} label="Verified Resolution Summary">
            <textarea
              id={`${formId}-sc-sum`}
              rows={3}
              value={caseSummary}
              onChange={(e) => setCaseSummary(e.target.value)}
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setCaseModalOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Seal Case File
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function TechPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    logTechIssue,
    claimTechAsset,
    toggleTechChecklist,
    transferTechCustody,
  } = usePortalStore();

  const [issueOpen, setIssueOpen] = useState(false);
  const [serial, setSerial] = useState("");
  const [title, setTitle] = useState("");
  const [zone, setZone] = useState("FOH Console");
  const [priority, setPriority] = useState<"P0" | "P1" | "P2" | "P3">("P1");
  const [assetSubTab, setAssetSubTab] = useState<"custody" | "test_plans">("custody");
  const [transferId, setTransferId] = useState<string | null>(null);
  const [holderName, setHolderName] = useState("");
  const [holderZone, setHolderZone] = useState("Gate 1");
  const formId = useId();

  if (activeTab === "team") {
    return <TeamTabView deptSlug="tech" role={role} />;
  }

  const onlineAssets = state.techAssets.filter((a) => a.status === "online").length;
  const openFaults = state.techAssets.filter((a) => a.status !== "online").length;
  const verifiedChecks = state.techChecklist.filter((c) => c.verified).length;

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Main Generator",
            value: "125kVA Main",
            caption: "Backup starts in 18s",
            tone: "mint",
          },
          {
            label: "Backup Internet",
            value: "99.4% Up",
            caption: "Dual-SIM Jio & Airtel",
            tone: "mint",
          },
          {
            label: "Working Gear",
            value: `${onlineAssets}/${state.techAssets.length}`,
            caption: "Mics, power & sound desks",
            tone: openFaults > 0 ? "amber" : "mint",
          },
          {
            label: "Safety Checks",
            value: `${verifiedChecks}/${state.techChecklist.length}`,
            caption: "Pre-show backups tested",
            tone: "default",
          },
        ]}
      />

      {activeTab === "health" && (
        <SectionCard>
          <CardHeaderRow
            title="Power &amp; Internet Backup Checks"
            subtitle="Tap each safety check after testing it."
            action={<CrossDeptPingButton fromDeptSlug="tech" label="Ask Stage" />}
          />
          <div className="space-y-2.5">
            {state.techChecklist.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => toggleTechChecklist(item.id)}
                className="flex min-h-[52px] w-full cursor-pointer items-center justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 py-3 text-left transition-colors hover:bg-[var(--host-bg-hover)]"
              >
                <div>
                  <p className="text-sm font-semibold text-[var(--host-text-primary)]">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                    Lead: {item.owner}
                  </p>
                </div>
                <HostStatusBadge tone={item.verified ? "mint" : "amber"}>
                  {item.verified ? "Verified" : "Pending Test"}
                </HostStatusBadge>
              </button>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "issues" && (
        <SectionCard>
          <CardHeaderRow
            title="Tech Hardware & RF Alerts"
            subtitle="Claim hardware faults or log a new P0-P3 field escalation."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setIssueOpen(true)}
              >
                <Wrench className="h-4 w-4" aria-hidden="true" />
                <span>Log Tech Issue (P0-P3)</span>
              </HostButton>
            }
          />
          <div className="space-y-2.5">
            {state.techAssets.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-amber)]">
                      {asset.priority} · {asset.serial}
                    </code>
                    <HostStatusBadge
                      tone={asset.status === "online" ? "mint" : "crimson"}
                    >
                      {asset.status}
                    </HostStatusBadge>
                    <code className="text-xs text-[var(--host-text-muted)]">
                      Battery {asset.batteryPct}%
                    </code>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{asset.title}</p>
                  <p className="text-xs text-[var(--host-text-muted)]">
                    {asset.zone}
                    {asset.ownerName ? ` · ${asset.ownerName}` : ""}
                  </p>
                </div>

                <HostButton
                  variant={asset.status === "online" ? "secondary" : "primary"}
                  className="min-h-[44px]"
                  onClick={() => claimTechAsset(asset.id)}
                >
                  {asset.status === "online" ? "Investigate" : "Mark Restored"}
                </HostButton>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "assets" && (
        <SectionCard>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-base font-semibold">
              Radios &amp; Equipment Out
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setAssetSubTab("custody")}
                className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold ${
                  assetSubTab === "custody"
                    ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                    : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                }`}
              >
                Who Has Gear
              </button>
              <button
                type="button"
                onClick={() => setAssetSubTab("test_plans")}
                className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold ${
                  assetSubTab === "test_plans"
                    ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                    : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                }`}
              >
                Backup Checks
              </button>
            </div>
          </div>

          {assetSubTab === "custody" ? (
            <div className="space-y-2.5">
              {state.techCustody.map((c) => (
                <div
                  key={c.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <code className="text-xs font-bold text-[var(--host-mint)]">
                        {c.assetCode}
                      </code>
                      <HostStatusBadge tone="mint">{c.status}</HostStatusBadge>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{c.deviceName}</p>
                    <p className="text-xs text-[var(--host-text-muted)]">
                      Holder: {c.holderName} · {c.zone}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <GsmCallButton phone={c.holderPhone} label="Call" />
                    <HostButton
                      variant="secondary"
                      className="min-h-[44px]"
                      onClick={() => {
                        setTransferId(c.id);
                        setHolderName(c.holderName);
                        setHolderZone(c.zone);
                      }}
                    >
                      Reassign Custody
                    </HostButton>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2.5">
              {state.techChecklist.map((c) => (
                <div
                  key={c.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                >
                  <span className="text-sm font-medium">{c.label}</span>
                  <HostStatusBadge tone={c.verified ? "mint" : "amber"}>
                    {c.verified ? "Passed" : "Scheduled"}
                  </HostStatusBadge>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      <BentoModal
        open={issueOpen}
        title="Log Tech Asset Fault"
        onClose={() => setIssueOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!title.trim()) return;
            logTechIssue({
              serial: serial.trim() || `NODE-${Math.floor(10 + Math.random() * 89)}`,
              title: title.trim(),
              zone: zone.trim() || "Main Stage",
              priority,
            });
            setSerial("");
            setTitle("");
            setIssueOpen(false);
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-tech-prio`} label="Severity">
              <HostSelect
                id={`${formId}-tech-prio`}
                value={priority}
                onChange={(v) => setPriority(v as "P0" | "P1" | "P2" | "P3")}
                options={[
                  { value: "P0", label: "P0 Show-Stopping" },
                  { value: "P1", label: "P1 Urgent" },
                  { value: "P2", label: "P2 Normal" },
                  { value: "P3", label: "P3 Minor" },
                ]}
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-tech-serial`} label="Serial / Tag">
              <input
                id={`${formId}-tech-serial`}
                type="text"
                value={serial}
                onChange={(e) => setSerial(e.target.value)}
                placeholder="e.g. TX-202"
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
          </div>
          <FieldGroup htmlFor={`${formId}-tech-zone`} label="Zone">
            <input
              id={`${formId}-tech-zone`}
              type="text"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-tech-title`} label="Fault Summary">
            <input
              id={`${formId}-tech-title`}
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Gate 1 scanner router signal drops below -82 dBm"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setIssueOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Log Fault
            </HostButton>
          </div>
        </form>
      </BentoModal>

      <BentoModal
        open={Boolean(transferId)}
        title="Reassign Walkie / Device Custody"
        onClose={() => setTransferId(null)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!transferId || !holderName.trim()) return;
            transferTechCustody(transferId, holderName.trim(), holderZone.trim());
            setTransferId(null);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-cust-name`} label="New Holder Name">
            <input
              id={`${formId}-cust-name`}
              type="text"
              value={holderName}
              onChange={(e) => setHolderName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-cust-zone`} label="Operating Zone">
            <input
              id={`${formId}-cust-zone`}
              type="text"
              value={holderZone}
              onChange={(e) => setHolderZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setTransferId(null)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Confirm Handover
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function LogisticsPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    createLogisticsDispatch,
    advanceLogisticsDispatch,
    reserveLogisticsStock,
    verifyFleetPod,
  } = usePortalStore();

  const [newDispatchOpen, setNewDispatchOpen] = useState(false);
  const [fromZone, setFromZone] = useState("Central Store");
  const [toZone, setToZone] = useState("Gate 1 First Aid");
  const [itemSummary, setItemSummary] = useState("");

  const [stockSearch, setStockSearch] = useState("");
  const [matchedIds, setMatchedIds] = useState<string[] | null>(null);

  const [podModalTripId, setPodModalTripId] = useState<string | null>(null);
  const [podOtp, setPodOtp] = useState("");
  const [podPhoto, setPodPhoto] = useState<string | null>(null);
  const [podError, setPodError] = useState<string | null>(null);
  const formId = useId();

  useEffect(() => {
    let active = true;
    async function runSearch() {
      if (!stockSearch.trim()) {
        setMatchedIds(null);
        return;
      }
      const db = await buildOramaIndex(
        state.logisticsStock.map((s) => ({
          id: s.id,
          sku: s.sku,
          name: s.name,
          zone: s.zone,
        })),
        { id: "string", sku: "string", name: "string", zone: "string" },
      );
      const hits = await queryOramaIndex<{ id: string }>(db, stockSearch, 20);
      if (active) setMatchedIds(hits.map((h) => h.id));
    }
    void runSearch();
    return () => {
      active = false;
    };
  }, [state.logisticsStock, stockSearch]);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="logistics" role={role} />;
  }

  const visibleStock = state.logisticsStock.filter((s) =>
    matchedIds === null ? true : matchedIds.includes(s.id),
  );

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Active Dispatches",
            value: state.logisticsDispatches.filter((d) => d.status !== "delivered").length,
            caption: "Runners in transit",
            tone: "amber",
          },
          {
            label: "Items Tracked",
            value: state.logisticsStock.length,
            caption: "Search works offline",
            tone: "mint",
          },
          {
            label: "Low Stock Alerts",
            value: state.logisticsStock.filter((s) => s.status === "low").length,
            caption: "Replenishment watch",
            tone: "amber",
          },
          {
            label: "Fleet POD Verified",
            value: `${state.logisticsFleet.filter((f) => f.podVerified).length}/${state.logisticsFleet.length}`,
            caption: "OTP & photo locked",
            tone: "mint",
          },
        ]}
      />

      {activeTab === "requests" && (
        <SectionCard>
          <CardHeaderRow
            title="Inter-Zone Dispatch Requests"
            subtitle="Approve requests, assign ground runners, and export delivery challans."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setNewDispatchOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New Dispatch</span>
              </HostButton>
            }
          />

          <div className="space-y-2.5">
            {state.logisticsDispatches.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-amber)]">
                      {req.code}
                    </code>
                    <HostStatusBadge
                      tone={
                        req.status === "delivered"
                          ? "mint"
                          : req.status === "dispatched"
                            ? "blue"
                            : "amber"
                      }
                    >
                      {req.status}
                    </HostStatusBadge>
                    <span className="text-xs text-[var(--host-text-muted)]">
                      {req.fromZone} -&gt; {req.toZone}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{req.itemSummary}</p>
                  {req.runnerName ? (
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      Runner: {req.runnerName}
                    </p>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() =>
                      void exportStructuredPdf({
                        fileName: `challan-${req.code}`,
                        title: `Delivery Challan · ${req.code}`,
                        subtitle: `${req.fromZone} to ${req.toZone}`,
                        eventTitle: state.eventTitle,
                        generatedBy: "Logistics Command",
                        sections: [
                          {
                            heading: "Dispatch Manifest",
                            rows: [
                              { label: "Request Code", value: req.code },
                              { label: "Items", value: req.itemSummary },
                              { label: "Origin -> Destination", value: `${req.fromZone} -> ${req.toZone}` },
                              { label: "Assigned Runner", value: req.runnerName ?? "Pending Assignment" },
                              { label: "Status", value: req.status.toUpperCase() },
                            ],
                          },
                        ],
                      })
                    }
                  >
                    <FileDown className="h-4 w-4" aria-hidden="true" />
                    <span>Challan PDF</span>
                  </HostButton>
                  {req.status !== "delivered" ? (
                    <HostButton
                      variant="primary"
                      className="min-h-[44px]"
                      onClick={() =>
                        advanceLogisticsDispatch(req.id, "Runner Vikas")
                      }
                    >
                      {req.status === "requested"
                        ? "Approve & Assign"
                        : "Mark Delivered"}
                    </HostButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "stock" && (
        <SectionCard>
          <CardHeaderRow
            title="Store Supplies"
            subtitle="Fast search across items and zones, even without internet."
          />

          <div className="mb-3">
            <label htmlFor={`${formId}-sku-search`} className="sr-only">
              Search inventory SKU or zone
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--host-text-muted)]"
                aria-hidden="true"
              />
              <input
                id={`${formId}-sku-search`}
                type="search"
                value={stockSearch}
                onChange={(e) => setStockSearch(e.target.value)}
                placeholder="Search SKU, ORS, water, barricades..."
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] pl-9 pr-3 text-sm"
              />
            </div>
          </div>

          {visibleStock.length === 0 ? (
            <PortalStateView
              state="empty"
              emptyTitle="No SKU matched search"
              emptyDescription="Clear the filter to see all store inventory items."
              emptyActionLabel="Clear filter"
              onEmptyAction={() => setStockSearch("")}
            />
          ) : (
            <div className="space-y-2.5">
              {visibleStock.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <code className="text-xs font-semibold text-[var(--host-text-muted)]">
                        {item.sku}
                      </code>
                      <HostStatusBadge
                        tone={item.status === "low" ? "amber" : "mint"}
                      >
                        {item.status === "low" ? "Low Stock" : "Available"}
                      </HostStatusBadge>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{item.name}</p>
                    <p className="text-xs text-[var(--host-text-muted)]">
                      {item.zone} · Remaining: <code>{item.qtyAvailable}</code> {item.unit}
                    </p>
                  </div>

                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    disabled={item.qtyAvailable === 0}
                    onClick={() => reserveLogisticsStock(item.id)}
                  >
                    Reserve -1
                  </HostButton>
                </div>
              ))}
            </div>
          )}
        </SectionCard>
      )}

      {activeTab === "fleet" && (
        <SectionCard>
          <CardHeaderRow
            title="Fleet Manifest & Phone-OTP Proof of Delivery"
            subtitle="Confirm vehicle arrival via 4-digit receiver PIN and optional compressed cargo photo."
          />
          <div className="space-y-3">
            {state.logisticsFleet.map((trip) => (
              <div
                key={trip.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-sm font-bold text-[var(--host-text-primary)]">
                      {trip.vehicleNumber}
                    </code>
                    <HostStatusBadge tone={trip.podVerified ? "mint" : "amber"}>
                      {trip.podVerified ? "POD Signed Off" : `OTP Required (demo: ${trip.podOtpRequired})`}
                    </HostStatusBadge>
                  </div>
                  <p className="mt-1 text-xs font-medium text-[var(--host-text-secondary)]">
                    {trip.driverName} · {trip.routeLabel}
                  </p>
                  {trip.podPhotoPreview ? (
                    <img
                      src={trip.podPhotoPreview}
                      alt={`POD proof for ${trip.vehicleNumber}`}
                      width={160}
                      height={90}
                      className="mt-2 h-20 w-36 rounded-lg border border-[var(--host-border-card)] object-cover"
                    />
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-2">
                  <GsmCallButton phone={trip.driverPhone} label="Call Driver" />
                  {!trip.podVerified ? (
                    <HostButton
                      variant="primary"
                      className="min-h-[44px]"
                      onClick={() => {
                        setPodModalTripId(trip.id);
                        setPodError(null);
                        setPodOtp("");
                      }}
                    >
                      <Truck className="h-4 w-4" aria-hidden="true" />
                      <span>Confirm Phone-OTP POD</span>
                    </HostButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={newDispatchOpen}
        title="New Supply Dispatch"
        onClose={() => setNewDispatchOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!itemSummary.trim()) return;
            createLogisticsDispatch({
              fromZone: fromZone.trim() || "Central Store",
              toZone: toZone.trim() || "Gate 1",
              itemSummary: itemSummary.trim(),
            });
            setItemSummary("");
            setNewDispatchOpen(false);
          }}
          className="space-y-3"
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-from`} label="From Store">
              <input
                id={`${formId}-from`}
                type="text"
                value={fromZone}
                onChange={(e) => setFromZone(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-to`} label="Destination Zone">
              <input
                id={`${formId}-to`}
                type="text"
                value={toZone}
                onChange={(e) => setToZone(e.target.value)}
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
          </div>
          <FieldGroup htmlFor={`${formId}-items`} label="Items & Quantity">
            <input
              id={`${formId}-items`}
              type="text"
              value={itemSummary}
              onChange={(e) => setItemSummary(e.target.value)}
              placeholder="e.g. 6x Walkie Batteries + 10 Water Cases"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setNewDispatchOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Create Request
            </HostButton>
          </div>
        </form>
      </BentoModal>

      <BentoModal
        open={Boolean(podModalTripId)}
        title="Verify POD 4-Digit Receiver OTP"
        onClose={() => setPodModalTripId(null)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!podModalTripId) return;
            const ok = verifyFleetPod(podModalTripId, podOtp, podPhoto);
            if (!ok) {
              setPodError("OTP did not match driver manifest (hint shown on trip card).");
              return;
            }
            setPodModalTripId(null);
            setPodPhoto(null);
          }}
          className="space-y-3"
        >
          <FieldGroup
            htmlFor={`${formId}-pod-otp`}
            label="4-Digit Receiver PIN"
            error={podError ?? undefined}
          >
            <input
              id={`${formId}-pod-otp`}
              type="text"
              inputMode="numeric"
              maxLength={4}
              value={podOtp}
              onChange={(e) => setPodOtp(e.target.value)}
              placeholder="e.g. 4821"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>

          <FieldGroup htmlFor={`${formId}-pod-file`} label="Optional Cargo Arrival Photo (Compressed <= 200KB WebP)">
            <input
              id={`${formId}-pod-file`}
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const compressed = await compressImageClientSide(file, {
                  maxSizeMb: 0.2,
                });
                setPodPhoto(compressed.previewDataUrl);
              }}
              className="block w-full text-xs text-[var(--host-text-secondary)]"
            />
          </FieldGroup>

          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setPodModalTripId(null)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Confirm POD Handover
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function SanitationPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    logSanitationRound,
    dispatchSanitationHauler,
    toggleSanitationStrikeCheck,
    markSanitationDepositExported,
  } = usePortalStore();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [roundZoneId, setRoundZoneId] = useState<string | null>(null);
  const [roundPhoto, setRoundPhoto] = useState<string | null>(null);
  const formId = useId();

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="sanitation-post-event" role={role} />;
  }

  const strikeReady =
    state.sanitationStrike.siteWalkPassed &&
    state.sanitationStrike.biohazardCleared;

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "Active Zones",
            value: state.sanitationZones.length,
            caption: "45m cleaning checks",
            tone: "mint",
          },
          {
            label: "Health Alerts",
            value: state.sanitationZones.filter((z) => z.biohazardAlert).length,
            caption: "Urgent spill cleanups",
            tone: state.sanitationZones.some((z) => z.biohazardAlert) ? "crimson" : "mint",
          },
          {
            label: "Bins > 75% Full",
            value: state.sanitationBins.filter((b) => b.fillPct >= 75).length,
            caption: "Need truck pickup",
            tone: "amber",
          },
          {
            label: "Deposit Refund",
            value: strikeReady ? "Ready" : "2 Checks Left",
            caption: "Final venue sign-off",
            tone: strikeReady ? "mint" : "amber",
          },
        ]}
      />

      {activeTab === "rounds" && (
        <SectionCard>
          <CardHeaderRow
            title="Washroom & Food-Court Hygiene Rounds"
            subtitle="Record verified cleaning rounds with optional client-compressed photo proof."
            action={<CrossDeptPingButton fromDeptSlug="sanitation-post-event" label="Ping Medical" />}
          />
          <div className="space-y-3">
            {state.sanitationZones.map((zone) => {
              const elapsedMins = Math.max(
                0,
                Math.floor((nowMs - zone.lastCleanAtMs) / 60000),
              );
              const dueIn = zone.intervalMins - elapsedMins;
              return (
                <div
                  key={zone.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <HostStatusBadge
                        tone={
                          zone.biohazardAlert
                            ? "crimson"
                            : dueIn <= 10
                              ? "amber"
                              : "mint"
                        }
                      >
                        {zone.biohazardAlert
                          ? "Biohazard Watch"
                          : dueIn <= 0
                            ? "Overdue"
                            : `Due in ${dueIn}m`}
                      </HostStatusBadge>
                      <code className="text-xs text-[var(--host-text-muted)]">
                        Last cleaned {elapsedMins}m ago
                      </code>
                    </div>
                    <p className="mt-1 text-sm font-semibold">{zone.zone}</p>
                    {zone.lastPhotoPreview ? (
                      <img
                        src={zone.lastPhotoPreview}
                        alt={`Cleaning proof for ${zone.zone}`}
                        width={140}
                        height={80}
                        className="mt-2 h-16 w-28 rounded-lg border border-[var(--host-border-card)] object-cover"
                      />
                    ) : null}
                  </div>

                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => {
                      setRoundZoneId(zone.id);
                      setRoundPhoto(null);
                    }}
                  >
                    <Camera className="h-4 w-4" aria-hidden="true" />
                    <span>Log Round Photo</span>
                  </HostButton>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {activeTab === "waste" && (
        <SectionCard>
          <CardHeaderRow
            title="Waste Bins &amp; Pickup"
            subtitle="Call a pickup truck for wet, dry, e-waste, or medical waste bins."
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.sanitationBins.map((bin) => (
              <div
                key={bin.id}
                className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold">
                    {bin.label}
                  </span>
                  <HostStatusBadge tone={bin.fillPct >= 75 ? "amber" : "mint"}>
                    <code>{bin.fillPct}%</code> full
                  </HostStatusBadge>
                </div>
                <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-[var(--host-bg-card)]">
                  <div
                    className="h-full rounded-full bg-[var(--host-mint)] transition-[width] duration-200"
                    style={{ width: `${bin.fillPct}%` }}
                  />
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="text-xs text-[var(--host-text-muted)]">
                    {bin.haulerDispatched ? "Hauler cleared" : "Active bin stream"}
                  </span>
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => dispatchSanitationHauler(bin.id)}
                  >
                    Dispatch Hauler
                  </HostButton>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "strike" && (
        <SectionCard>
          <CardHeaderRow
            title="Safety-Gated Venue Strike & Deposit Handover PDF"
            subtitle="Complete both municipal & venue inspections to enable Deposit Return PDF export."
          />
          <div className="space-y-3">
            <button
              type="button"
              onClick={() => toggleSanitationStrikeCheck("siteWalkPassed")}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 py-3 text-left"
            >
              <div>
                <p className="text-sm font-semibold">1. Venue Lawn &amp; Turf Debris Walk-Through</p>
                <p className="text-xs text-[var(--host-text-muted)]">
                  Zero glass, cable ties, or plastic bottles remaining on grounds.
                </p>
              </div>
              <HostStatusBadge tone={state.sanitationStrike.siteWalkPassed ? "mint" : "amber"}>
                {state.sanitationStrike.siteWalkPassed ? "Passed" : "Tap to Verify"}
              </HostStatusBadge>
            </button>

            <button
              type="button"
              onClick={() => toggleSanitationStrikeCheck("biohazardCleared")}
              className="flex min-h-[52px] w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 py-3 text-left"
            >
              <div>
                <p className="text-sm font-semibold">2. Bio-Medical &amp; Grease Bay Seal Sign-Off</p>
                <p className="text-xs text-[var(--host-text-muted)]">
                  Sanitary &amp; medical bags manifested to licensed municipal hauler.
                </p>
              </div>
              <HostStatusBadge tone={state.sanitationStrike.biohazardCleared ? "mint" : "amber"}>
                {state.sanitationStrike.biohazardCleared ? "Cleared" : "Tap to Verify"}
              </HostStatusBadge>
            </button>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <span className="text-xs text-[var(--host-text-muted)]">
                {state.sanitationStrike.depositHandoverExportedAt
                  ? `Last PDF exported at ${state.sanitationStrike.depositHandoverExportedAt}`
                  : "Export enables after both checks pass."}
              </span>
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                disabled={!strikeReady}
                onClick={async () => {
                  await exportStructuredPdf({
                    fileName: `sanitation-deposit-${state.eventSlug}`,
                    title: "Venue Sanitation & Security Deposit Release",
                    subtitle: state.venueName,
                    eventTitle: state.eventTitle,
                    generatedBy: "Sanitation & Hygiene Command",
                    sections: [
                      {
                        heading: "SWM Rules 2016 Stream Summary",
                        rows: state.sanitationBins.map((b) => ({
                          label: b.label,
                          value: `${b.fillPct}% fill · ${b.haulerDispatched ? "Cleared" : "Active"}`,
                        })),
                      },
                      {
                        heading: "Final Safety Clearance",
                        rows: [
                          { label: "Venue Ground Inspection", value: "PASSED" },
                          { label: "Bio-Medical Hauler Seal", value: "VERIFIED" },
                        ],
                      },
                    ],
                  });
                  markSanitationDepositExported();
                }}
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Export Handover PDF</span>
              </HostButton>
            </div>
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={Boolean(roundZoneId)}
        title="Log Cleaning Round & Photo Proof"
        onClose={() => setRoundZoneId(null)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!roundZoneId) return;
            logSanitationRound(roundZoneId, roundPhoto);
            setRoundZoneId(null);
            setRoundPhoto(null);
          }}
          className="space-y-3"
        >
          <FieldGroup
            htmlFor={`${formId}-san-file`}
            label="Washroom / Zone Photo (Compressed Client-Side <= 200KB WebP)"
          >
            <input
              id={`${formId}-san-file`}
              type="file"
              accept="image/*"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const compressed = await compressImageClientSide(file, {
                  maxSizeMb: 0.2,
                });
                setRoundPhoto(compressed.previewDataUrl);
              }}
              className="block w-full text-xs text-[var(--host-text-secondary)]"
            />
          </FieldGroup>
          {roundPhoto ? (
            <img
              src={roundPhoto}
              alt="Compressed WebP round preview"
              width={220}
              height={120}
              className="h-28 w-44 rounded-xl border border-[var(--host-border-card)] object-cover"
            />
          ) : null}
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setRoundZoneId(null)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Stamp Clean Check</span>
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}
