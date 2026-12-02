"use client";

import { useEffect, useId, useRef, useState } from "react";
import ReactCrop, { type Crop, type PixelCrop } from "react-image-crop";
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { HostButton, HostSelect, HostStatusBadge, formatInr } from "@tick8s/ui";
import type { DepartmentRole } from "@tick8s/types";
import {
  AlertTriangle,
  Car,
  CheckCircle2,
  Crop as CropIcon,
  Eye,
  FileDown,
  Lock,
  Mic2,
  Music2,
  PauseCircle,
  Plus,
  Send,
  Utensils,
} from "lucide-react";
import { compressImageClientSide } from "../../lib/media-tools";
import { exportStructuredPdf } from "../../lib/pdf-export";
import { usePortalStore } from "../../lib/portal-store";
import type { StageChangeoverTask } from "../../lib/portal-types";
import { CrossDeptPingButton } from "../core/CrossDeptPingDrawer";
import { TeamTabView } from "../core/TeamTabView";
import {
  BentoModal,
  CardHeaderRow,
  FieldGroup,
  GsmCallButton,
  KpiStrip,
  SectionCard,
} from "../ui/Primitives";

function DraggableChangeoverItem({
  item,
  onMove,
}: {
  item: StageChangeoverTask;
  onMove: (col: StageChangeoverTask["column"]) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!ref.current) return;
    return draggable({
      element: ref.current,
      getInitialData: () => ({ changeoverId: item.id }),
    });
  }, [item.id]);

  return (
    <div
      ref={ref}
      className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-xs font-semibold text-[var(--host-text-primary)]">
          {item.label}
        </span>
        {item.criticalFault ? (
          <HostStatusBadge tone="crimson">Fault</HostStatusBadge>
        ) : null}
      </div>
      <p className="mt-1 text-[11px] text-[var(--host-text-muted)]">
        {item.zone} · {item.ownerName}
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {(["upcoming", "on_stage", "cleared"] as const)
          .filter((c) => c !== item.column)
          .map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => onMove(c)}
              className="min-h-[36px] cursor-pointer rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 text-[11px] font-semibold text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-hover)]"
            >
              Move: {c.replace("_", " ")}
            </button>
          ))}
      </div>
    </div>
  );
}

function ChangeoverColumn({
  column,
  title,
  items,
  onDropItem,
}: {
  column: StageChangeoverTask["column"];
  title: string;
  items: StageChangeoverTask[];
  onDropItem: (id: string, col: StageChangeoverTask["column"]) => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [over, setOver] = useState(false);

  useEffect(() => {
    if (!ref.current) return;
    return dropTargetForElements({
      element: ref.current,
      onDragEnter: () => setOver(true),
      onDragLeave: () => setOver(false),
      onDrop: ({ source }) => {
        setOver(false);
        const id = source.data.changeoverId;
        if (typeof id === "string") onDropItem(id, column);
      },
    });
  }, [column, onDropItem]);

  return (
    <div
      ref={ref}
      className={`rounded-xl border p-3 transition-colors ${
        over
          ? "border-[var(--host-mint)] bg-[var(--host-mint-soft)]"
          : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)]"
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-display text-xs font-bold">{title}</span>
        <code className="text-xs text-[var(--host-text-muted)]">{items.length}</code>
      </div>
      <div className="space-y-2.5">
        {items.map((item) => (
          <DraggableChangeoverItem
            key={item.id}
            item={item}
            onMove={(col) => onDropItem(item.id, col)}
          />
        ))}
      </div>
    </div>
  );
}

export function StagePortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    advanceStageCue,
    toggleStageHold,
    moveStageChangeover,
    addStageChangeoverFault,
    sendCrossDeptPing,
  } = usePortalStore();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [holdDialogOpen, setHoldDialogOpen] = useState(false);
  const [holdReason, setHoldReason] = useState("Monitor sound check interference / lightning watch");
  const [faultOpen, setFaultOpen] = useState(false);
  const [faultLabel, setFaultLabel] = useState("");
  const [faultOwner, setFaultOwner] = useState("Vikramaditya Joshi");
  const formId = useId();

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="stage" role={role} />;
  }

  const istClock = new Date(nowMs).toLocaleTimeString("en-IN", {
    timeZone: "Asia/Kolkata",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });

  const curfewMs = new Date(state.stageCurfewIso).getTime();
  const remSec = Math.max(0, Math.floor((curfewMs - nowMs) / 1000));
  const remH = String(Math.floor(remSec / 3600)).padStart(2, "0");
  const remM = String(Math.floor((remSec % 3600) / 60)).padStart(2, "0");
  const remS = String(remSec % 60).padStart(2, "0");
  const activeCue =
    state.stageCues.find((c) => c.status === "called") ??
    state.stageCues.find((c) => c.status === "standby") ??
    state.stageCues[0];

  return (
    <div className="space-y-4">
      {state.stageHoldActive ? (
        <SectionCard className="border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-[var(--host-crimson-text)]" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-[var(--host-crimson-text)]">
                  EMERGENCY STAGE HOLD ACTIVE
                </p>
                <p className="text-xs text-[var(--host-text-primary)]">
                  {state.stageHoldReason}
                </p>
              </div>
            </div>
            <HostButton
              variant="primary"
              className="min-h-[44px]"
              onClick={() => toggleStageHold(false, "")}
            >
              Lift Stage Hold
            </HostButton>
          </div>
        </SectionCard>
      ) : null}

      <KpiStrip
        items={[
          {
            label: "Stage Time (IST)",
            value: istClock,
            caption: "Synced stage call time",
            tone: "mint",
          },
          {
            label: "Time Left Before 10 PM",
            value: `${remH}:${remM}:${remS}`,
            caption: "Local music stop time",
            tone: remSec < 1800 ? "crimson" : "amber",
          },
          {
            label: "Cues Executed",
            value: `${state.stageCues.filter((c) => c.status === "executed").length}/${state.stageCues.length}`,
            caption: "Running order progress",
            tone: "default",
          },
          {
            label: "Stage State",
            value: state.stageHoldActive ? "HELD" : "SHOW LIVE",
            caption: "Acoustic cap 75 dB",
            tone: state.stageHoldActive ? "crimson" : "mint",
          },
        ]}
      />

      {activeTab === "show" && (
        <SectionCard>
          <CardHeaderRow
            title="Live Stage Call & Curfew Spotlight"
            subtitle="Call active running-order cues and notify Tech / Security in emergencies."
            action={
              <div className="flex flex-wrap gap-2">
                <CrossDeptPingButton fromDeptSlug="stage" label="Ping Tech" />
                <HostButton
                  variant="secondary"
                  className="min-h-[44px]"
                  onClick={() => setHoldDialogOpen(true)}
                >
                  <PauseCircle className="h-4 w-4 text-[var(--host-crimson-text)]" aria-hidden="true" />
                  <span>Emergency Stage Hold</span>
                </HostButton>
              </div>
            }
          />

          {activeCue ? (
            <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <HostStatusBadge
                    tone={activeCue.status === "called" ? "amber" : "mint"}
                  >
                    Cue #{activeCue.sequence} · {activeCue.status.toUpperCase()}
                  </HostStatusBadge>
                  <code className="text-xs text-[var(--host-text-muted)]">
                    Scheduled {activeCue.scheduledTime}
                  </code>
                </div>
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => advanceStageCue(activeCue.id)}
                >
                  <Music2 className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {activeCue.status === "standby"
                      ? "Call GO Now"
                      : activeCue.status === "called"
                        ? "Mark Executed"
                        : "Completed"}
                  </span>
                </HostButton>
              </div>
              <p className="font-display mt-2 text-lg font-bold">
                {activeCue.title}
              </p>
              <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                Lead Owner Department: {activeCue.deptOwner}
              </p>
            </div>
          ) : null}
        </SectionCard>
      )}

      {activeTab === "cues" && (
        <SectionCard>
          <CardHeaderRow
            title="Full Show Running-Order Cues"
            subtitle="Advance each cue sequentially from Standby -> Called -> Executed."
          />
          <div className="space-y-2.5">
            {state.stageCues.map((cue) => (
              <div
                key={cue.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="text-xs font-bold text-[var(--host-text-primary)]">
                      #{cue.sequence} · {cue.scheduledTime}
                    </code>
                    <HostStatusBadge
                      tone={
                        cue.status === "executed"
                          ? "mint"
                          : cue.status === "called"
                            ? "amber"
                            : "neutral"
                      }
                    >
                      {cue.status.toUpperCase()}
                    </HostStatusBadge>
                  </div>
                  <p className="mt-1 text-sm font-semibold">{cue.title}</p>
                  <p className="text-xs text-[var(--host-text-muted)]">
                    Dept: {cue.deptOwner}
                  </p>
                </div>
                {cue.status !== "executed" ? (
                  <HostButton
                    variant={cue.status === "called" ? "primary" : "secondary"}
                    className="min-h-[44px]"
                    onClick={() => advanceStageCue(cue.id)}
                  >
                    {cue.status === "standby" ? "Call Cue (GO)" : "Mark Executed"}
                  </HostButton>
                ) : (
                  <HostStatusBadge tone="mint">Done</HostStatusBadge>
                )}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "changeover" && (
        <SectionCard>
          <CardHeaderRow
            title="Stage Changeover Board (Drag or Tap-to-Move)"
            subtitle="Coordinate patch checks, risers, and acoustic clears between acts."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setFaultOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Log Stage Fault</span>
              </HostButton>
            }
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <ChangeoverColumn
              column="upcoming"
              title="Next Patch"
              items={state.stageChangeover.filter((c) => c.column === "upcoming")}
              onDropItem={moveStageChangeover}
            />
            <ChangeoverColumn
              column="on_stage"
              title="Active On Stage"
              items={state.stageChangeover.filter((c) => c.column === "on_stage")}
              onDropItem={moveStageChangeover}
            />
            <ChangeoverColumn
              column="cleared"
              title="Stage Cleared"
              items={state.stageChangeover.filter((c) => c.column === "cleared")}
              onDropItem={moveStageChangeover}
            />
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={holdDialogOpen}
        title="Confirm Emergency Stage Hold"
        alert
        onClose={() => setHoldDialogOpen(false)}
      >
        <div className="space-y-3">
          <p className="text-xs text-[var(--host-text-secondary)]">
            Triggering Stage Hold pauses running cues and dispatches a critical alert to Tech FOH and Security Crowd Control.
          </p>
          <FieldGroup htmlFor={`${formId}-hold-reason`} label="Mandatory Hold Reason">
            <input
              id={`${formId}-hold-reason`}
              type="text"
              value={holdReason}
              onChange={(e) => setHoldReason(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setHoldDialogOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton
              variant="primary"
              className="min-h-[44px]"
              onClick={() => {
                toggleStageHold(true, holdReason.trim() || "Emergency stage stop");
                sendCrossDeptPing({
                  fromDeptSlug: "stage",
                  toDeptSlug: "tech",
                  category: "Power / AV Fault",
                  priority: "critical",
                  zoneLabel: "Main Stage",
                  title: "STAGE HOLD TRIGGERED",
                  summary: holdReason.trim() || "Pause stage cue output immediately.",
                });
                setHoldDialogOpen(false);
              }}
            >
              Confirm Emergency Hold
            </HostButton>
          </div>
        </div>
      </BentoModal>

      <BentoModal
        open={faultOpen}
        title="Log Changeover Fault or Riser Action"
        onClose={() => setFaultOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!faultLabel.trim()) return;
            addStageChangeoverFault(faultLabel.trim(), faultOwner.trim() || "Stage Crew");
            setFaultLabel("");
            setFaultOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-flt-lbl`} label="Task / Fault Description">
            <input
              id={`${formId}-flt-lbl`}
              type="text"
              value={faultLabel}
              onChange={(e) => setFaultLabel(e.target.value)}
              placeholder="e.g. Replace XLR snake line 4 on Stage Left"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-flt-own`} label="Assigned Stage Technician">
            <input
              id={`${formId}-flt-own`}
              type="text"
              value={faultOwner}
              onChange={(e) => setFaultOwner(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setFaultOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Add to Board
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function ArtistMgmtPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    advanceArtistStatus,
    settleArtistMilestone,
    sendCrossDeptPing,
  } = usePortalStore();

  const [selectedArtistId, setSelectedArtistId] = useState(
    state.artists[0]?.id ?? "",
  );
  const [pingNotice, setPingNotice] = useState<string | null>(null);

  if (activeTab === "team") {
    return <TeamTabView deptSlug="artist-management" role={role} />;
  }

  const artist =
    state.artists.find((a) => a.id === selectedArtistId) ?? state.artists[0];
  const canViewFinancials = role === "leader" || role === "co_leader";

  if (!artist) return null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-2">
          {state.artists.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setSelectedArtistId(a.id)}
              className={`min-h-[44px] cursor-pointer rounded-xl border px-3.5 text-xs font-semibold ${
                a.id === artist.id
                  ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                  : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-secondary)]"
              }`}
            >
              {a.artistName}
            </button>
          ))}
        </div>

        <HostButton
          variant="primary"
          className="min-h-[44px]"
          onClick={() =>
            void exportStructuredPdf({
              fileName: `day-sheet-${artist.artistName.toLowerCase().replace(/\s+/g, "-")}`,
              title: `Artist Day Sheet · ${artist.artistName}`,
              subtitle: `${artist.stageZone} · ${artist.slotLabel}`,
              eventTitle: state.eventTitle,
              generatedBy: "Artist Management",
              sections: [
                {
                  heading: "Performance & Escort Schedule",
                  rows: [
                    { label: "Headliner / Act", value: artist.artistName },
                    { label: "Set Slot", value: artist.slotLabel },
                    { label: "Soundcheck Window", value: artist.soundcheckWindow },
                    { label: "Arrival Status", value: artist.arrivalStatus.replace("_", " ").toUpperCase() },
                    { label: "Pickup Vehicle", value: artist.pickupVehicle },
                    { label: "Escort Officer", value: `${artist.escortOfficer} (${artist.escortPhone})` },
                  ],
                },
                {
                  heading: "Rider Checklist",
                  rows: [{ label: "Requirements", value: artist.riderSummary }],
                },
              ],
            })
          }
        >
          <FileDown className="h-4 w-4" aria-hidden="true" />
          <span>Day Sheet PDF</span>
        </HostButton>
      </div>

      {pingNotice ? (
        <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3.5 py-2.5 text-xs font-semibold text-[var(--host-mint)]">
          {pingNotice}
        </p>
      ) : null}

      {activeTab === "lineup" && (
        <SectionCard>
          <CardHeaderRow
            title={artist.artistName}
            subtitle={`${artist.stageZone} · Slot ${artist.slotLabel} · Soundcheck ${artist.soundcheckWindow}`}
            badge={<HostStatusBadge tone="mint">{artist.arrivalStatus.replace("_", " ")}</HostStatusBadge>}
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => advanceArtistStatus(artist.id)}
              >
                <Mic2 className="h-4 w-4" aria-hidden="true" />
                <span>Advance Arrival State</span>
              </HostButton>
            }
          />
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5">
              <p className="text-xs font-semibold text-[var(--host-text-muted)]">
                Assigned Escort Officer
              </p>
              <p className="mt-1 text-sm font-semibold">{artist.escortOfficer}</p>
              <code className="mt-0.5 block text-xs text-[var(--host-text-secondary)]">
                Vehicle {artist.pickupVehicle}
              </code>
              <div className="mt-3">
                <GsmCallButton phone={artist.escortPhone} label="Call Escort" />
              </div>
            </div>

            <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5">
              <p className="text-xs font-semibold text-[var(--host-text-muted)]">
                Greenroom &amp; Rider Brief
              </p>
              <p className="mt-1 text-sm text-[var(--host-text-primary)]">
                {artist.riderSummary}
              </p>
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === "riders" && (
        <SectionCard>
          <CardHeaderRow
            title="Technical & Hospitality Rider Dispatch"
            subtitle="Route audio patch checks to Tech and greenroom catering to Hospitality."
          />
          <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4">
            <p className="text-sm font-semibold">{artist.riderSummary}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => {
                  sendCrossDeptPing({
                    fromDeptSlug: "artist-management",
                    toDeptSlug: "tech",
                    category: "Power / AV Fault",
                    priority: "urgent",
                    zoneLabel: artist.stageZone,
                    title: `Audio patch readiness for ${artist.artistName}`,
                    summary: `Soundcheck window starts ${artist.soundcheckWindow}. ${artist.riderSummary}`,
                  });
                  setPingNotice("Dispatched urgent Tech ping for artist soundcheck.");
                }}
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Ping Tech for Soundcheck</span>
              </HostButton>
              <HostButton
                variant="secondary"
                className="min-h-[44px]"
                onClick={() => {
                  sendCrossDeptPing({
                    fromDeptSlug: "artist-management",
                    toDeptSlug: "hospitality",
                    category: "Support Request",
                    priority: "normal",
                    zoneLabel: "Artist Greenroom",
                    title: `Greenroom refreshments for ${artist.artistName}`,
                    summary: artist.riderSummary,
                  });
                  setPingNotice("Dispatched Hospitality ping for greenroom setup.");
                }}
              >
                <Utensils className="h-4 w-4" aria-hidden="true" />
                <span>Ping Hospitality Greenroom</span>
              </HostButton>
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === "travel" && (
        <div className="space-y-4">
          <SectionCard>
            <CardHeaderRow
              title="Escort Vehicle & Pickup Schedule"
              subtitle="Live greenroom transit details for assigned team."
            />
            <div className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <Car className="mt-0.5 h-5 w-5 text-[var(--host-mint)]" aria-hidden="true" />
                <div>
                  <p className="text-sm font-semibold">
                    Vehicle <code>{artist.pickupVehicle}</code> · {artist.escortOfficer}
                  </p>
                  <p className="text-xs text-[var(--host-text-muted)]">
                    Current state: {artist.arrivalStatus.replace("_", " ")} · Target Stage: {artist.stageZone}
                  </p>
                </div>
              </div>
              <GsmCallButton phone={artist.escortPhone} label="Call Escort" />
            </div>
          </SectionCard>

          <SectionCard>
            <CardHeaderRow
              title={`Commercial Milestones & TDS u/s ${artist.tdsSection}`}
              subtitle="Contract fee and Indian Income Tax Act deduction visibility restricted from Crew."
              badge={
                <HostStatusBadge tone={canViewFinancials ? "mint" : "crimson"}>
                  {canViewFinancials ? "Finance Unlocked" : "Leader Only"}
                </HostStatusBadge>
              }
            />
            {!canViewFinancials ? (
              <div className="flex items-center gap-3 rounded-xl border border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] p-4 text-xs font-medium text-[var(--host-amber)]">
                <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Commercial payout milestones and TDS withholding data are masked for Crew accounts.
                </span>
              </div>
            ) : (
              <div className="space-y-2.5">
                {artist.milestones.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <p className="text-sm font-semibold">{m.label}</p>
                      <code className="text-xs text-[var(--host-text-muted)]">
                        {formatInr(m.amountInr)} ({m.pct}% of {formatInr(artist.feeInr)})
                      </code>
                    </div>
                    {m.status === "settled" ? (
                      <HostStatusBadge tone="mint">Settled</HostStatusBadge>
                    ) : (
                      <HostButton
                        variant="primary"
                        className="min-h-[44px]"
                        onClick={() => settleArtistMilestone(artist.id, m.id)}
                      >
                        Mark Milestone Settled
                      </HostButton>
                    )}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}
    </div>
  );
}

export function HospitalityPortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    advanceHospitalityArrival,
    revealHospitalityPhone,
    assignHospitalityRoom,
    logHospitalityRequest,
    advanceHospitalityRequest,
  } = usePortalStore();

  const [roomFilter, setRoomFilter] = useState<"all" | "proposed" | "confirmed">("all");
  const [assignModalRoomId, setAssignModalRoomId] = useState<string | null>(null);
  const [assignGuestName, setAssignGuestName] = useState("");
  const [assignState, setAssignState] = useState<"proposed" | "confirmed">("confirmed");

  const [reqOpen, setReqOpen] = useState(false);
  const [reqGuest, setReqGuest] = useState("");
  const [reqNote, setReqNote] = useState("");
  const [reqTags, setReqTags] = useState<string[]>(["Jain / Sattvic"]);
  const formId = useId();

  if (activeTab === "team") {
    return <TeamTabView deptSlug="hospitality" role={role} />;
  }

  const visibleRooms = state.hospitalityRooms.filter((r) =>
    roomFilter === "all" ? true : r.allocationState === roomFilter,
  );

  function toggleTag(tag: string) {
    setReqTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  return (
    <div className="space-y-4">
      <KpiStrip
        items={[
          {
            label: "VIP Arrivals",
            value: state.hospitalityArrivals.length,
            caption: `${state.hospitalityArrivals.filter((g) => g.status === "checked_in").length} checked in`,
            tone: "mint",
          },
          {
            label: "Confirmed Rooms",
            value: state.hospitalityRooms.filter((r) => r.allocationState === "confirmed").length,
            caption: `${state.hospitalityRooms.filter((r) => r.allocationState === "proposed").length} proposed`,
            tone: "default",
          },
          {
            label: "Open Guest Requests",
            value: state.hospitalityRequests.filter((r) => r.status !== "fulfilled").length,
            caption: "Dietary & wheelchair care",
            tone: "amber",
          },
          {
            label: "Phone Views Logged",
            value: state.hospitalityArrivals.filter((g) => Boolean(g.phoneRevealedBy)).length,
            caption: "Staff views recorded",
            tone: "default",
          },
        ]}
      />

      {activeTab === "arrivals" && (
        <SectionCard>
          <CardHeaderRow
            title="VIP Guest Arrivals"
            subtitle="Phone numbers stay hidden until you tap Show Number."
          />
          <div className="space-y-2.5">
            {state.hospitalityArrivals.map((guest) => (
              <div
                key={guest.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <HostStatusBadge
                      tone={guest.status === "checked_in" ? "mint" : "amber"}
                    >
                      {guest.status.replace("_", " ")}
                    </HostStatusBadge>
                    <HostStatusBadge tone="neutral">{guest.category}</HostStatusBadge>
                    {guest.roomCode ? (
                      <code className="text-xs text-[var(--host-text-muted)]">
                        {guest.roomCode}
                      </code>
                    ) : null}
                  </div>
                  <p className="mt-1 text-sm font-semibold">{guest.guestName}</p>
                  <p className="mt-0.5 text-xs text-[var(--host-text-secondary)]">
                    Phone:{" "}
                    <code>
                      {guest.phoneRevealedBy ? guest.fullPhone : guest.maskedPhone}
                    </code>
                    {guest.phoneRevealedBy ? ` · Audit: ${guest.phoneRevealedBy}` : ""}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {!guest.phoneRevealedBy ? (
                    <HostButton
                      variant="secondary"
                      className="min-h-[44px]"
                      onClick={() => revealHospitalityPhone(guest.id)}
                    >
                      <Eye className="h-4 w-4" aria-hidden="true" />
                      <span>Reveal Phone</span>
                    </HostButton>
                  ) : (
                    <GsmCallButton phone={guest.fullPhone} label="Call VIP" />
                  )}
                  {guest.status !== "checked_in" ? (
                    <HostButton
                      variant="primary"
                      className="min-h-[44px]"
                      onClick={() => advanceHospitalityArrival(guest.id)}
                    >
                      Advance Status
                    </HostButton>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "rooms" && (
        <SectionCard>
          <CardHeaderRow
            title="Hotel Inventory & Allocation Guard"
            subtitle="Separate Proposed vs Confirmed suites to eliminate double-allocation."
            action={
              <div className="flex gap-1.5">
                {(["all", "proposed", "confirmed"] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setRoomFilter(tab)}
                    className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold capitalize ${
                      roomFilter === tab
                        ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                        : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            }
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {visibleRooms.map((room) => (
              <div
                key={room.id}
                className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold">
                    {room.roomCode} · {room.hotelName}
                  </span>
                  <HostStatusBadge
                    tone={room.allocationState === "confirmed" ? "mint" : "amber"}
                  >
                    {room.allocationState}
                  </HostStatusBadge>
                </div>
                <p className="mt-1 text-xs font-medium text-[var(--host-text-primary)]">
                  Assigned: {room.assignedGuest}
                </p>
                <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                  {room.amenities}
                </p>
                <div className="mt-3">
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => {
                      setAssignModalRoomId(room.id);
                      setAssignGuestName(room.assignedGuest);
                      setAssignState(
                        room.allocationState === "confirmed" ? "proposed" : "confirmed",
                      );
                    }}
                  >
                    {room.allocationState === "confirmed"
                      ? "Reassign Suite"
                      : "Confirm & Lock Room"}
                  </HostButton>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      {activeTab === "requests" && (
        <SectionCard>
          <CardHeaderRow
            title="Dietary, Wheelchair & VIP Concierge Requests"
            subtitle="Track custom dietary rules and shuttle transfers from entry to room."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setReqOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>Log Guest Request</span>
              </HostButton>
            }
          />
          <div className="space-y-2.5">
            {state.hospitalityRequests.map((req) => (
              <div
                key={req.id}
                className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold">{req.guestName}</span>
                    {req.tags.map((tag) => (
                      <HostStatusBadge key={tag} tone="neutral">
                        {tag}
                      </HostStatusBadge>
                    ))}
                    <HostStatusBadge
                      tone={req.status === "fulfilled" ? "mint" : "amber"}
                    >
                      {req.status}
                    </HostStatusBadge>
                  </div>
                  <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                    {req.note}
                  </p>
                </div>
                {req.status !== "fulfilled" ? (
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => advanceHospitalityRequest(req.id)}
                  >
                    {req.status === "open" ? "Dispatch Runner" : "Mark Fulfilled"}
                  </HostButton>
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={Boolean(assignModalRoomId)}
        title="Assign & Lock Hotel Suite"
        onClose={() => setAssignModalRoomId(null)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!assignModalRoomId || !assignGuestName.trim()) return;
            assignHospitalityRoom(
              assignModalRoomId,
              assignGuestName.trim(),
              assignState,
            );
            setAssignModalRoomId(null);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-rm-guest`} label="VIP / Artist Guest Name">
            <input
              id={`${formId}-rm-guest`}
              type="text"
              value={assignGuestName}
              onChange={(e) => setAssignGuestName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-rm-state`} label="Allocation State">
            <HostSelect
              id={`${formId}-rm-state`}
              value={assignState}
              onChange={(v) => setAssignState(v as "proposed" | "confirmed")}
              options={[
                { value: "proposed", label: "Proposed Hold" },
                { value: "confirmed", label: "Confirmed Lock" },
              ]}
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setAssignModalRoomId(null)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save Allocation
            </HostButton>
          </div>
        </form>
      </BentoModal>

      <BentoModal
        open={reqOpen}
        title="Log Dietary or Access Request"
        onClose={() => setReqOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!reqGuest.trim() || !reqNote.trim()) return;
            logHospitalityRequest({
              guestName: reqGuest.trim(),
              tags: reqTags,
              note: reqNote.trim(),
            });
            setReqGuest("");
            setReqNote("");
            setReqOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-hg-name`} label="Guest / Patron Name">
            <input
              id={`${formId}-hg-name`}
              type="text"
              value={reqGuest}
              onChange={(e) => setReqGuest(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div>
            <p className="mb-1.5 text-xs font-semibold text-[var(--host-text-secondary)]">
              Requirements Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {["Jain / Sattvic", "Halal", "Vegan", "Wheelchair Ramp", "Golf Cart"].map(
                (tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => toggleTag(tag)}
                    className={`min-h-[40px] cursor-pointer rounded-xl border px-3 text-xs font-semibold ${
                      reqTags.includes(tag)
                        ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                        : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                    }`}
                  >
                    {tag}
                  </button>
                ),
              )}
            </div>
          </div>
          <FieldGroup htmlFor={`${formId}-hg-note`} label="Fulfilment Note">
            <textarea
              id={`${formId}-hg-note`}
              rows={3}
              value={reqNote}
              onChange={(e) => setReqNote(e.target.value)}
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setReqOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save Request
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}

export function CreativePortalView({
  activeTab,
  role,
}: {
  activeTab: string;
  role: DepartmentRole;
}) {
  const {
    state,
    moveCreativeBrief,
    addCreativeBrief,
    saveCreativeExportToVault,
  } = usePortalStore();

  const [briefOpen, setBriefOpen] = useState(false);
  const [briefTitle, setBriefTitle] = useState("");
  const [briefFormat, setBriefFormat] = useState("1920x1080 LED + WebP");

  // Studio crop & preflight state
  const [srcUrl, setSrcUrl] = useState<string>("");
  const [crop, setCrop] = useState<Crop>({
    unit: "%",
    width: 80,
    height: 45,
    x: 10,
    y: 10,
  });
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const [devanagariOk, setDevanagariOk] = useState(true);
  const [qrMarginOk, setQrMarginOk] = useState(true);
  const [studioTitle, setStudioTitle] = useState("Gate 1 Directional Arch");
  const [studioFormat, setStudioFormat] = useState("1920x1080 LED");
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const formId = useId();

  if (activeTab === "team") {
    return <TeamTabView deptSlug="design-creative" role={role} />;
  }

  async function handleStudioCompressAndSave() {
    if (!imgRef.current || !srcUrl) {
      setExportStatus("Select a banner image first.");
      return;
    }
    if (!devanagariOk || !qrMarginOk) {
      setExportStatus("Confirm both Hindi text check and QR white space check first.");
      return;
    }

    const image = imgRef.current;
    const canvas = document.createElement("canvas");
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const sx = completedCrop ? completedCrop.x * scaleX : 0;
    const sy = completedCrop ? completedCrop.y * scaleY : 0;
    const sw = completedCrop && completedCrop.width > 0 ? completedCrop.width * scaleX : image.naturalWidth;
    const sh = completedCrop && completedCrop.height > 0 ? completedCrop.height * scaleY : image.naturalHeight;

    canvas.width = Math.min(1920, Math.max(320, Math.round(sw)));
    canvas.height = Math.min(1080, Math.max(180, Math.round(sh)));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(image, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", 0.85),
    );
    if (!blob) return;

    const rawFile = new File([blob], "banner-crop.webp", { type: "image/webp" });
    const compressed = await compressImageClientSide(rawFile, { maxSizeMb: 0.2 });

    saveCreativeExportToVault({
      title: studioTitle.trim() || "Creative Export",
      version: `v${state.creativeVault.length + 1}.0`,
      format: `${studioFormat} (${compressed.compressedKb}KB WebP)`,
      devanagariVerified: devanagariOk,
      qrQuietZoneVerified: qrMarginOk,
      sizeKb: compressed.compressedKb,
      previewDataUrl: compressed.previewDataUrl,
    });
    setExportStatus(
      `Compressed to ${compressed.compressedKb} KB WebP and saved to Creative Vault.`,
    );
  }

  return (
    <div className="space-y-4">
      {activeTab === "board" && (
        <SectionCard>
          <CardHeaderRow
            title="Design Tasks &amp; Print Checks"
            subtitle="Move poster and banner requests through design and checking."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => setBriefOpen(true)}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                <span>New Design Task</span>
              </HostButton>
            }
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.creativeBriefs.map((brief) => {
              const stages: Array<typeof brief.stage> = [
                "brief",
                "in_progress",
                "preflight",
                "approved",
              ];
              return (
                <div
                  key={brief.id}
                  className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <HostStatusBadge
                      tone={brief.stage === "approved" ? "mint" : "amber"}
                    >
                      {brief.stage.replace("_", " ").toUpperCase()}
                    </HostStatusBadge>
                    <code className="text-[11px] text-[var(--host-text-muted)]">
                      {brief.updatedAt}
                    </code>
                  </div>
                  <p className="mt-1.5 text-sm font-semibold">{brief.title}</p>
                  <p className="text-xs text-[var(--host-text-muted)]">
                    {brief.format} · {brief.ownerName}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {stages.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => moveCreativeBrief(brief.id, st)}
                        className={`min-h-[36px] cursor-pointer rounded-lg border px-2 text-[11px] font-semibold ${
                          brief.stage === st
                            ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                            : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-secondary)]"
                        }`}
                      >
                        {st.replace("_", " ")}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </SectionCard>
      )}

      {activeTab === "studio" && (
        <SectionCard>
          <CardHeaderRow
            title="Crop &amp; Shrink Poster Tool"
            subtitle="Crop event posters directly on your device and shrink file size before uploading."
          />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <div className="space-y-3 lg:col-span-7">
              <FieldGroup
                htmlFor={`${formId}-studio-file`}
                label="Select Poster / Banner Image"
              >
                <input
                  id={`${formId}-studio-file`}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => setSrcUrl(String(reader.result ?? ""));
                    reader.readAsDataURL(file);
                  }}
                  className="block w-full text-xs text-[var(--host-text-secondary)]"
                />
              </FieldGroup>

              {srcUrl ? (
                <div className="overflow-hidden rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-2">
                  <ReactCrop
                    crop={crop}
                    onChange={(nextCrop) => setCrop(nextCrop)}
                    onComplete={(px) => setCompletedCrop(px)}
                  >
                    <img
                      ref={imgRef}
                      src={srcUrl}
                      alt="Banner studio crop canvas"
                      className="max-h-80 w-full object-contain"
                    />
                  </ReactCrop>
                </div>
              ) : (
                <div className="flex h-48 items-center justify-center rounded-xl border border-dashed border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-xs text-[var(--host-text-muted)]">
                  Upload any poster PNG or JPG to activate interactive canvas cropping.
                </div>
              )}
            </div>

            <div className="space-y-3 lg:col-span-5">
              <FieldGroup htmlFor={`${formId}-st-title`} label="Deliverable Name">
                <input
                  id={`${formId}-st-title`}
                  type="text"
                  value={studioTitle}
                  onChange={(e) => setStudioTitle(e.target.value)}
                  className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                />
              </FieldGroup>
              <FieldGroup htmlFor={`${formId}-st-fmt`} label="Target Canvas Ratio">
                <HostSelect
                  id={`${formId}-st-fmt`}
                  value={studioFormat}
                  onChange={setStudioFormat}
                  options={[
                    { value: "1920x1080 LED", label: "16:9 Stage LED Screen" },
                    { value: "1080x1350 Portrait", label: "4:5 Social Poster" },
                    { value: "A3 Gate Signage", label: "A3 Print Vinyl" },
                  ]}
                />
              </FieldGroup>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={devanagariOk}
                  onChange={(e) => setDevanagariOk(e.target.checked)}
                  className="h-5 w-5"
                />
                <span>Checked Hindi spelling &amp; letter spacing</span>
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center gap-2 text-xs font-medium">
                <input
                  type="checkbox"
                  checked={qrMarginOk}
                  onChange={(e) => setQrMarginOk(e.target.checked)}
                  className="h-5 w-5"
                />
                <span>Left enough white space around QR codes (&gt;= 4mm)</span>
              </label>

              {exportStatus ? (
                <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
                  {exportStatus}
                </p>
              ) : null}

              <HostButton
                variant="primary"
                className="min-h-[44px] w-full"
                onClick={() => void handleStudioCompressAndSave()}
              >
                <CropIcon className="h-4 w-4" aria-hidden="true" />
                <span>Shrink &amp; Save Poster</span>
              </HostButton>
            </div>
          </div>
        </SectionCard>
      )}

      {activeTab === "vault" && (
        <SectionCard>
          <CardHeaderRow
            title="Approved Print &amp; Screen Files"
            subtitle="Final approved posters ready for printers and stage LED screens."
            action={
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() =>
                  void exportStructuredPdf({
                    fileName: `creative-print-specs-${state.eventSlug}`,
                    title: "Creative Print & LED Spec Sheet",
                    subtitle: "Approved Production Manifest",
                    eventTitle: state.eventTitle,
                    generatedBy: "Design & Creative Team",
                    sections: [
                      {
                        heading: "Approved Assets",
                        rows: state.creativeVault.map((item) => ({
                          label: `${item.title} (${item.version})`,
                          value: `${item.format} · ${item.sizeKb}KB`,
                        })),
                      },
                    ],
                  })
                }
              >
                <FileDown className="h-4 w-4" aria-hidden="true" />
                <span>Print Spec PDF</span>
              </HostButton>
            }
          />

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {state.creativeVault.map((asset) => (
              <div
                key={asset.id}
                className="flex flex-col gap-2 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-display text-sm font-semibold">
                    {asset.title}
                  </span>
                  <code className="rounded-md bg-[var(--host-bg-card)] px-2 py-0.5 text-xs font-bold text-[var(--host-mint)]">
                    {asset.version}
                  </code>
                </div>
                <p className="text-xs text-[var(--host-text-muted)]">
                  {asset.format} · <code>{asset.sizeKb} KB</code>
                </p>
                <div className="flex flex-wrap gap-1.5">
                  <HostStatusBadge tone={asset.devanagariVerified ? "mint" : "amber"}>
                    <CheckCircle2 className="mr-1 h-3 w-3" aria-hidden="true" />
                    Devanagari OK
                  </HostStatusBadge>
                  <HostStatusBadge tone={asset.qrQuietZoneVerified ? "mint" : "amber"}>
                    QR Quiet-Zone OK
                  </HostStatusBadge>
                </div>
                {asset.previewDataUrl ? (
                  <img
                    src={asset.previewDataUrl}
                    alt={`${asset.title} WebP export`}
                    width={240}
                    height={135}
                    className="mt-2 h-28 w-full rounded-lg border border-[var(--host-border-card)] object-cover"
                  />
                ) : null}
              </div>
            ))}
          </div>
        </SectionCard>
      )}

      <BentoModal
        open={briefOpen}
        title="Create Design Brief"
        onClose={() => setBriefOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!briefTitle.trim()) return;
            addCreativeBrief(briefTitle.trim(), briefFormat.trim());
            setBriefTitle("");
            setBriefOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-br-title`} label="Deliverable Title">
            <input
              id={`${formId}-br-title`}
              type="text"
              value={briefTitle}
              onChange={(e) => setBriefTitle(e.target.value)}
              placeholder="e.g. Box Office QR Counter Flex 4x3"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-br-fmt`} label="Dimensions & Format">
            <input
              id={`${formId}-br-fmt`}
              type="text"
              value={briefFormat}
              onChange={(e) => setBriefFormat(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setBriefOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Add Brief
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}
