"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { HostButton, HostStatusBadge } from "@tick8s/ui";
import {
  PREBUILT_DEPARTMENTS,
  type CanonicalDepartmentSlug,
  type PortalTabDefinition,
} from "@tick8s/types";
import {
  ArrowRight,
  Bell,
  CheckCircle2,
  Clock,
  MapPin,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { CrossDeptPingButton } from "../../../components/core/CrossDeptPingDrawer";
import { AppShell } from "../../../components/shell/AppShell";
import {
  AccessLockoutView,
  CardHeaderRow,
  GsmCallButton,
  KpiStrip,
  PageHeader,
  PortalStateView,
  SectionCard,
} from "../../../components/ui/Primitives";
import { usePortalStore } from "../../../lib/portal-store";
import { generateQrDataUrl, generateRotatingTotp } from "../../../lib/qr-totp";

const MY_WORK_TABS: readonly PortalTabDefinition[] = [
  { id: "home", label: "My Work", icon: "users" },
  { id: "shifts", label: "Shifts", icon: "clipboard-check" },
  { id: "pings", label: "Alerts", icon: "siren" },
  { id: "depts", label: "Depts", icon: "layers" },
];

export default function MyWorkPage({
  params,
}: {
  params: Promise<{ eventSlug: string }>;
}) {
  const { eventSlug } = use(params);
  const { isLoaded, isSignedIn } = useAuth();
  const {
    state,
    hydrating,
    syncError,
    accessDenied,
    refreshFromServer,
    toggleShiftAttendance,
    acknowledgeAnnouncement,
    updateTaskStatus,
    updatePingStatus,
  } = usePortalStore();

  const [activeTab, setActiveTab] = useState("home");
  const [pingFilter, setPingFilter] = useState<"all" | "open" | "urgent">("all");
  const [totpCode, setTotpCode] = useState("------");
  const [totpSecs, setTotpSecs] = useState(15);
  const [qrUrl, setQrUrl] = useState<string>("");

  const primaryShift = state.shifts[0] ?? null;
  const unackedAnnouncements = state.announcements.filter((a) => !a.acknowledged);
  const openTasks = state.tasks.filter((t) => t.status !== "done");
  const openPings = state.pings.filter((p) => p.status !== "resolved");

  useEffect(() => {
    let active = true;
    const seedInput = `${state.eventId}:${primaryShift?.shiftId ?? eventSlug}`;
    const base32Chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    let secret = "";
    for (let i = 0; i < 16; i += 1) {
      const code = seedInput.charCodeAt(i % seedInput.length) + i * 7;
      secret += base32Chars[code % 32] ?? "A";
    }
    async function refreshTotp() {
      const next = generateRotatingTotp(
        `${eventSlug}:${primaryShift?.shiftId ?? "shift-checkin"}`,
        secret,
        15,
      );
      if (!active) return;
      setTotpCode(next.code);
      setTotpSecs(next.remainingSec);
      const url = await generateQrDataUrl(next.uri).catch(() => "");
      if (active && url) setQrUrl(url);
    }
    void refreshTotp();
    const timer = window.setInterval(() => void refreshTotp(), 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [eventSlug]);

  const filteredPings = state.pings.filter((p) => {
    if (pingFilter === "open") return p.status !== "resolved";
    if (pingFilter === "urgent") {
      return p.status !== "resolved" && (p.priority === "urgent" || p.priority === "critical");
    }
    return true;
  });

  function formatShiftWindow(startsAt: string, endsAt: string): string {
    const fmt = (iso: string) =>
      new Date(iso).toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    return `${fmt(startsAt)} - ${fmt(endsAt)} IST`;
  }

  return (
    <AppShell
      eventSlug={eventSlug}
      eventTitle={state.eventTitle}
      role={state.role}
      tabs={MY_WORK_TABS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      quickAction={
        <CrossDeptPingButton
          fromDeptSlug="medical"
          label="Quick Ping"
          compactOnMobile
        />
      }
    >
      <div className="space-y-5">
        <PageHeader
          title="My Work"
          subtitle={`${state.venueName} · ${
            state.role === "leader"
              ? "Lead overview across all event teams"
              : state.role === "co_leader"
                ? "Your team schedule, alerts, and daily tasks"
                : "Your duty spot, shift lead, alerts, and tasks"
          }`}
          badge={
            state.dataSource === "live_api_synced"
              ? "Connected"
              : "Sample Mode"
          }
          badgeTone={state.dataSource === "live_api_synced" ? "mint" : "amber"}
        />

        {syncError ? (
          <PortalStateView
            state="error"
            errorMessage={syncError}
            onRetry={() => void refreshFromServer()}
          />
        ) : null}

        {hydrating ||
        (isLoaded &&
          isSignedIn &&
          state.dataSource !== "live_api_synced" &&
          !accessDenied &&
          !syncError) ? (
          <PortalStateView state="loading" />
        ) : accessDenied && isSignedIn ? (
          <AccessLockoutView
            eventSlug={eventSlug}
            reason={accessDenied.reason}
            allowedDepartments={accessDenied.allowedDepartments}
            onRetry={() => void refreshFromServer()}
          />
        ) : (
          <>
            {activeTab === "home" && (
              <div className="space-y-5">
                {state.role !== "crew" ? (
                  <KpiStrip
                    items={[
                      {
                        label: "Tasks Left",
                        value: openTasks.length,
                        caption: "Across active teams",
                        tone: "default",
                      },
                      {
                        label: "Updates to Read",
                        value: unackedAnnouncements.length,
                        caption: "Need your confirmation",
                        tone: unackedAnnouncements.length > 0 ? "amber" : "mint",
                      },
                      {
                        label: "Open Help Requests",
                        value: openPings.length,
                        caption: "Requests from teams",
                        tone: openPings.length > 0 ? "crimson" : "mint",
                      },
                      {
                        label: "Staff Checked In",
                        value: `${state.shifts.filter((s) => Boolean(s.checkedInAt && !s.checkedOutAt)).length}/${state.shifts.length}`,
                        caption: "On duty right now",
                        tone: "mint",
                      },
                    ]}
                  />
                ) : null}

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                  {/* Question 1 & 2: Where am I & Who is my lead */}
                  <SectionCard className="lg:col-span-5">
                    {primaryShift ? (
                      <>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="flex items-center gap-2">
                              <HostStatusBadge
                                tone={
                                  primaryShift.checkedInAt && !primaryShift.checkedOutAt
                                    ? "mint"
                                    : "amber"
                                }
                              >
                                {primaryShift.checkedInAt && !primaryShift.checkedOutAt
                                  ? "On Duty"
                                  : primaryShift.checkedOutAt
                                    ? "Checked Out"
                                    : "Scheduled"}
                              </HostStatusBadge>
                              <HostStatusBadge tone="neutral">
                                {primaryShift.deptName}
                              </HostStatusBadge>
                            </div>
                            <h2 className="font-display mt-2 text-lg font-bold text-[var(--host-text-primary)]">
                              {primaryShift.zoneLabel}
                            </h2>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--host-text-muted)]">
                              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                              <code>
                                {formatShiftWindow(
                                  primaryShift.startsAt,
                                  primaryShift.endsAt,
                                )}
                              </code>
                            </p>
                          </div>
                        </div>

                        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3">
                          <div>
                            <p className="text-[11px] font-semibold text-[var(--host-text-muted)]">
                              Shift Lead
                            </p>
                            <p className="text-sm font-semibold text-[var(--host-text-primary)]">
                              {primaryShift.supervisorName}
                            </p>
                          </div>
                          <GsmCallButton
                            phone={primaryShift.supervisorPhone}
                            label="Call Lead"
                          />
                        </div>

                        <div className="mt-4 flex flex-wrap items-center gap-2">
                          <HostButton
                            variant="primary"
                            className="min-h-[44px] flex-1"
                            onClick={() =>
                              toggleShiftAttendance(primaryShift.shiftId, "manual")
                            }
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            <span>
                              {primaryShift.checkedInAt && !primaryShift.checkedOutAt
                                ? "Check Out of Shift"
                                : "Check In Now"}
                            </span>
                          </HostButton>
                          <Link
                            href={`/${eventSlug}/${primaryShift.deptSlug}`}
                            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--host-border-strong)] bg-[var(--host-bg-raised)] px-3.5 text-xs font-semibold text-[var(--host-text-primary)]"
                          >
                            <span>Portal</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </Link>
                        </div>
                      </>
                    ) : (
                      <PortalStateView
                        state="empty"
                        emptyTitle="No active shift allocated"
                        emptyDescription="Ask your department Lead to publish your shift slot."
                      />
                    )}
                  </SectionCard>

                  {/* Question 3: What changed right now (Pinned Announcements requiring Ack) */}
                  <SectionCard className="lg:col-span-7">
                    <CardHeaderRow
                      title="Important Team Updates"
                      subtitle="Messages from your team lead that need confirmation."
                      badge={
                        <HostStatusBadge
                          tone={unackedAnnouncements.length > 0 ? "crimson" : "mint"}
                        >
                          {unackedAnnouncements.length} unread
                        </HostStatusBadge>
                      }
                    />
                    {unackedAnnouncements.length === 0 ? (
                      <div className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] p-3.5 text-xs font-medium text-[var(--host-mint)]">
                        You have read and confirmed all updates for this shift.
                      </div>
                    ) : (
                      <div className="space-y-2.5">
                        {unackedAnnouncements.map((ann) => (
                          <div
                            key={ann.id}
                            className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <HostStatusBadge
                                  tone={ann.severity === "emergency" ? "crimson" : "amber"}
                                >
                                  {ann.severity.toUpperCase()}
                                </HostStatusBadge>
                                <code className="text-[11px] text-[var(--host-text-muted)]">
                                  {ann.createdAt}
                                </code>
                              </div>
                              <p className="mt-1 text-sm font-semibold text-[var(--host-text-primary)]">
                                {ann.title}
                              </p>
                              <p className="mt-0.5 text-xs text-[var(--host-text-secondary)]">
                                {ann.body}
                              </p>
                            </div>
                            <HostButton
                              variant="primary"
                              className="min-h-[44px] shrink-0"
                              onClick={() => acknowledgeAnnouncement(ann.id)}
                            >
                              Acknowledge
                            </HostButton>
                          </div>
                        ))}
                      </div>
                    )}
                  </SectionCard>
                </div>

                {/* Question 4: What are my tasks next */}
                <SectionCard>
                  <CardHeaderRow
                    title="Your Tasks"
                    subtitle="Tasks assigned to you, ordered by urgency."
                    badge={<HostStatusBadge tone="neutral">{openTasks.length} open</HostStatusBadge>}
                  />
                  {openTasks.length === 0 ? (
                    <PortalStateView
                      state="empty"
                      emptyTitle="Queue clear"
                      emptyDescription="No active assigned tasks remaining on your schedule."
                    />
                  ) : (
                    <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                      {openTasks.map((task) => (
                        <div
                          key={task.id}
                          className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                        >
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <HostStatusBadge
                                  tone={
                                    task.priority === "critical"
                                      ? "crimson"
                                      : task.priority === "high"
                                        ? "amber"
                                        : "neutral"
                                  }
                                >
                                  {task.priority.toUpperCase()}
                                </HostStatusBadge>
                                <span className="text-xs font-medium text-[var(--host-text-muted)]">
                                  {task.deptSlug}
                                </span>
                              </div>
                              <code className="text-xs text-[var(--host-text-dim)]">
                                Due {task.dueAt}
                              </code>
                            </div>

                            <p className="mt-1.5 text-sm font-semibold text-[var(--host-text-primary)]">
                              {task.title}
                            </p>
                            <p className="mt-1 flex items-center gap-1.5 text-xs text-[var(--host-text-muted)]">
                              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>{task.zoneLabel}</span>
                              <span>· Owner: {task.ownerName}</span>
                            </p>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex gap-2">
                              <HostButton
                                variant={task.status === "in_progress" ? "primary" : "secondary"}
                                className="min-h-[44px]"
                                onClick={() =>
                                  updateTaskStatus(
                                    task.id,
                                    task.status === "in_progress" ? "done" : "in_progress",
                                  )
                                }
                              >
                                {task.status === "in_progress" ? "Mark Done" : "Start Task"}
                              </HostButton>
                              <HostButton
                                variant="secondary"
                                className="min-h-[44px]"
                                onClick={() =>
                                  updateTaskStatus(
                                    task.id,
                                    task.status === "blocked" ? "todo" : "blocked",
                                  )
                                }
                              >
                                {task.status === "blocked" ? "Unblock" : "Flag Blocked"}
                              </HostButton>
                            </div>
                            <Link
                              href={`/${eventSlug}/${task.deptSlug}`}
                              className="inline-flex min-h-[44px] items-center gap-1 px-2 text-xs font-semibold text-[var(--host-mint)]"
                            >
                              <span>Open Dept</span>
                              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </SectionCard>
              </div>
            )}

            {activeTab === "shifts" && (
              <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                <SectionCard className="lg:col-span-5">
                  <CardHeaderRow
                    title="Shift Check-In QR Code"
                    subtitle="Show this code at your supervisor desk to sign in. Refreshes every 15 seconds."
                    badge={<HostStatusBadge tone="mint">Live Code</HostStatusBadge>}
                  />
                  <div className="flex flex-col items-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 text-center">
                    {qrUrl ? (
                      <img
                        src={qrUrl}
                        alt="Shift check-in QR code"
                        width={180}
                        height={180}
                        className="h-[180px] w-[180px] rounded-xl border border-[var(--host-border-card)] bg-white p-2"
                      />
                    ) : (
                      <div className="flex h-[180px] w-[180px] items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)]">
                        <QrCode className="h-8 w-8 text-[var(--host-text-muted)]" aria-hidden="true" />
                      </div>
                    )}
                    <code className="mt-3 text-2xl font-bold tracking-widest text-[var(--host-text-primary)]">
                      {totpCode}
                    </code>
                    <p className="mt-1 text-xs text-[var(--host-text-muted)]">
                      New code in <code>{totpSecs}s</code>
                    </p>
                  </div>
                </SectionCard>

                <SectionCard className="lg:col-span-7">
                  <CardHeaderRow
                    title="Shifts & Attendance"
                    subtitle="Tap Check In or Check Out when your shift starts or finishes."
                  />
                  <div className="space-y-2.5">
                    {state.shifts.map((shift) => {
                      const activeNow = Boolean(shift.checkedInAt && !shift.checkedOutAt);
                      return (
                        <div
                          key={shift.shiftId}
                          className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                        >
                          <div>
                            <div className="flex flex-wrap items-center gap-2">
                              <HostStatusBadge
                                tone={
                                  activeNow
                                    ? "mint"
                                    : shift.checkedOutAt
                                      ? "neutral"
                                      : "amber"
                                }
                              >
                                {activeNow
                                  ? "Checked In"
                                  : shift.checkedOutAt
                                    ? "Completed"
                                    : "Pending Check-In"}
                              </HostStatusBadge>
                              <span className="text-xs font-semibold text-[var(--host-text-primary)]">
                                {shift.deptName} · {shift.shiftLabel}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-medium text-[var(--host-text-secondary)]">
                              {shift.crewName} · {shift.zoneLabel}
                            </p>
                            <code className="mt-0.5 block text-[11px] text-[var(--host-text-muted)]">
                              {formatShiftWindow(shift.startsAt, shift.endsAt)}
                            </code>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            <GsmCallButton
                              phone={shift.supervisorPhone}
                              label="Supervisor"
                            />
                            <HostButton
                              variant={activeNow ? "secondary" : "primary"}
                              className="min-h-[44px]"
                              onClick={() =>
                                toggleShiftAttendance(shift.shiftId, "totp_qr")
                              }
                            >
                              {activeNow ? "Check Out" : "Verify Check-In"}
                            </HostButton>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </SectionCard>
              </div>
            )}

            {activeTab === "pings" && (
              <SectionCard>
                <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-base font-semibold">
                      Team Help Requests &amp; Alerts
                    </h2>
                    <p className="text-xs text-[var(--host-text-muted)]">
                      Shared live across all 15 event teams.
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {(["all", "open", "urgent"] as const).map((filter) => (
                      <button
                        key={filter}
                        type="button"
                        onClick={() => setPingFilter(filter)}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 text-xs font-semibold ${
                          pingFilter === filter
                            ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                            : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                        }`}
                      >
                        {filter === "all"
                          ? "All Pings"
                          : filter === "open"
                            ? "Open Only"
                            : "Urgent & Critical"}
                      </button>
                    ))}
                  </div>
                </div>

                {filteredPings.length === 0 ? (
                  <PortalStateView
                    state="empty"
                    emptyTitle="No matching alerts"
                    emptyDescription="All inter-departmental pings matching this filter are resolved."
                  />
                ) : (
                  <div className="space-y-2.5">
                    {filteredPings.map((ping) => (
                      <div
                        key={ping.id}
                        className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <HostStatusBadge
                              tone={
                                ping.priority === "critical"
                                  ? "crimson"
                                  : ping.priority === "urgent"
                                    ? "amber"
                                    : "neutral"
                              }
                            >
                              {ping.priority.toUpperCase()}
                            </HostStatusBadge>
                            <HostStatusBadge
                              tone={ping.status === "resolved" ? "mint" : "neutral"}
                            >
                              {ping.status}
                            </HostStatusBadge>
                            <code className="text-[11px] text-[var(--host-text-muted)]">
                              {ping.fromDeptSlug} -&gt; {ping.toDeptSlug} · {ping.zoneLabel} · {ping.createdAt}
                            </code>
                          </div>
                          <p className="mt-1 text-sm font-semibold text-[var(--host-text-primary)]">
                            {ping.title}
                          </p>
                          <p className="mt-0.5 text-xs text-[var(--host-text-secondary)]">
                            {ping.summary}
                          </p>
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-2">
                          {ping.status === "open" ? (
                            <HostButton
                              variant="secondary"
                              className="min-h-[44px]"
                              onClick={() => updatePingStatus(ping.id, "acknowledged")}
                            >
                              <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Acknowledge</span>
                            </HostButton>
                          ) : null}
                          {ping.status !== "resolved" ? (
                            <HostButton
                              variant="primary"
                              className="min-h-[44px]"
                              onClick={() => updatePingStatus(ping.id, "resolved")}
                            >
                              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                              <span>Resolve</span>
                            </HostButton>
                          ) : null}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </SectionCard>
            )}

            {activeTab === "depts" && (
              <SectionCard>
                <CardHeaderRow
                  title="Assigned & Available Departments"
                  subtitle={`Jump into any of the ${state.assignedDepartments.length} active department portals.`}
                />
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {PREBUILT_DEPARTMENTS.filter((d) =>
                    state.assignedDepartments.includes(
                      d.slug as CanonicalDepartmentSlug,
                    ),
                  ).map((dept) => {
                    const deptOpenTasks = state.tasks.filter(
                      (t) => t.deptSlug === dept.slug && t.status !== "done",
                    ).length;
                    const deptAlerts = state.pings.filter(
                      (p) => p.toDeptSlug === dept.slug && p.status !== "resolved",
                    ).length;

                    return (
                      <Link
                        key={dept.slug}
                        href={`/${eventSlug}/${dept.slug}`}
                        className="flex flex-col justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-4 transition-colors hover:border-[var(--host-border-strong)]"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-display text-sm font-semibold text-[var(--host-text-primary)]">
                              {dept.name}
                            </span>
                            {deptAlerts > 0 ? (
                              <HostStatusBadge tone="crimson">
                                {deptAlerts} alerts
                              </HostStatusBadge>
                            ) : (
                              <HostStatusBadge tone="mint">Ready</HostStatusBadge>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-[var(--host-text-muted)]">
                            {dept.description}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="text-[var(--host-text-secondary)]">
                            <code>{deptOpenTasks}</code> open tasks
                          </span>
                          <span className="inline-flex items-center gap-1 font-semibold text-[var(--host-mint)]">
                            <span>Open</span>
                            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </SectionCard>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
