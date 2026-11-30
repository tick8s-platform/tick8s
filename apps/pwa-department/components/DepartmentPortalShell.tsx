"use client";

import { useEffect, useState } from "react";
import { UserButton, useAuth } from "@clerk/nextjs";
import {
  Bell,
  Check,
  CheckCircle2,
  ClipboardList,
  Layers,
  MessageSquare,
  Plus,
  Send,
  ShieldAlert,
  Trash2,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import type {
  CrossDeptNotificationRecord,
  DepartmentMessageRecord,
  DepartmentRole,
  EnabledModules,
  NotificationPriority,
} from "@tick8s/types";
import {
  HostButton,
  HostEmptyState,
  HostErrorBanner,
  HostFloatingDock,
  HostMetricCard,
  HostPortalShell,
  HostSelect,
  HostStatusBadge,
  HostThemeSwitch,
  HostViewHead,
} from "@tick8s/ui";
import { API_URL, apiRequest } from "@/lib/api";
import { flushOfflineMutations } from "@/lib/offline-db";
import { ModuleRenderer } from "./ModuleRenderer";

interface RosterMember {
  id: string;
  email: string;
  userId: string | null;
  role: DepartmentRole;
  shiftLabel: string;
  fullName: string;
}

interface DeptTask {
  id: string;
  title: string;
  status: "pending" | "in_progress" | "overdue" | "blocked" | "completed";
  severity: "low" | "medium" | "high" | "critical";
  assigneeId: string | null;
}

interface BootstrapResponse {
  currentUserId: string;
  role: DepartmentRole;
  department: {
    id: string;
    name: string;
    slug: string;
    icon: string;
    accentColor: string;
    enabledModules: EnabledModules;
    eventTitle: string;
    eventSlug: string;
  };
  roster: RosterMember[];
  tasks: DeptTask[];
  notifications: CrossDeptNotificationRecord[];
  otherDepartments: Array<{ id: string; name: string; slug: string; icon: string }>;
}

type PortalTab = "tasks" | "chat" | "alerts" | "module";

export function DepartmentPortalShell({
  workstreamId,
  deptSlug,
  demoMode = false,
}: {
  workstreamId: string;
  deptSlug: string;
  demoMode?: boolean;
}) {
  const { getToken } = useAuth();
  const [tab, setTab] = useState<PortalTab>("tasks");
  const [online, setOnline] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<BootstrapResponse | null>(null);

  // Task assignment state (Leader / Co-Leader)
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskAssignee, setNewTaskAssignee] = useState("");

  // Chat state
  const [messages, setMessages] = useState<DepartmentMessageRecord[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [dmTargetId, setDmTargetId] = useState<string | null>(null);

  // Cross-Dept Notify state
  const [targetDeptId, setTargetDeptId] = useState("");
  const [notifPriority, setNotifPriority] = useState<NotificationPriority>("action_needed");
  const [notifTitle, setNotifTitle] = useState("");
  const [notifBody, setNotifBody] = useState("");

  // Invite state (Leader / Co-Leader)
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<"co_leader" | "crew">("crew");
  const [inviteShift, setInviteShift] = useState("");

  const loadBootstrap = async () => {
    setLoading(true);
    setError(null);
    if (demoMode) {
      const deptLabel = deptSlug.charAt(0).toUpperCase() + deptSlug.slice(1);
      setData({
        currentUserId: "demo-lead-1",
        role: "leader",
        department: {
          id: workstreamId,
          name: `${deptLabel} & Gate Ops`,
          slug: deptSlug,
          icon: "shield",
          accentColor: "#00FFA3",
          enabledModules: {
            chat: true,
            tasks: true,
            sos_security_ban: true,
            duty_roster: true,
            gate_scanner_hud: true,
          },
          eventTitle: "Genesis Fest (Demo)",
          eventSlug: "genesis-fest",
        },
        roster: [
          {
            id: "r-1",
            email: "rohit@tick8s.in",
            userId: "demo-lead-1",
            role: "leader",
            shiftLabel: "16:00 – 23:30",
            fullName: "Rohit Verma",
          },
          {
            id: "r-2",
            email: "kavya@tick8s.in",
            userId: "demo-colead-1",
            role: "co_leader",
            shiftLabel: "17:00 – 23:30",
            fullName: "Kavya Nair",
          },
          {
            id: "r-3",
            email: "arjun@tick8s.in",
            userId: "demo-crew-1",
            role: "crew",
            shiftLabel: "18:00 – 23:00",
            fullName: "Arjun Singh",
          },
        ],
        tasks: [
          {
            id: "dt-1",
            title: "Brief 8 Gate Staff & verify BLE Mesh sync",
            status: "in_progress",
            severity: "high",
            assigneeId: "demo-lead-1",
          },
          {
            id: "dt-2",
            title: "Set up VIP Lane barricade & stanchions",
            status: "pending",
            severity: "medium",
            assigneeId: "demo-crew-1",
          },
          {
            id: "dt-3",
            title: "Confirm Fire & Police NOC copy at Gate A",
            status: "completed",
            severity: "critical",
            assigneeId: "demo-colead-1",
          },
        ],
        notifications: [
          {
            id: "notif-1",
            eventId: "demo-event",
            fromWorkstreamId: "ws-production",
            fromDeptName: "Production",
            toWorkstreamId: workstreamId,
            toDeptName: deptLabel,
            priority: "action_needed",
            status: "open",
            title: "VIP Artist Shuttle arriving at Gate 2",
            body: "Clear backstage lane 10 minutes before arrival.",
            senderId: "demo-prod",
            senderName: "Vikram Sound",
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          },
        ],
        otherDepartments: [
          { id: "ws-production", name: "Production", slug: "production", icon: "wrench" },
          { id: "ws-artists", name: "Artists & Stage", slug: "artists", icon: "mic" },
          { id: "ws-boxoffice", name: "Box Office", slug: "box-office", icon: "ticket" },
        ],
      });
      setTargetDeptId("ws-production");
      setMessages([
        {
          id: "m-1",
          eventId: "demo-event",
          workstreamId,
          senderId: "demo-colead-1",
          senderName: "Kavya Nair",
          recipientId: null,
          body: "Main Gate A scanners are online with 4 BLE mesh peers.",
          attachmentUrl: null,
          createdAt: new Date().toISOString(),
        },
      ]);
      setLoading(false);
      return;
    }
    try {
      const token = await getToken();
      if (!token) {
        setError("Authentication token unavailable.");
        return;
      }
      const res = await apiRequest<BootstrapResponse>(
        `/api/v1/dept/${encodeURIComponent(workstreamId)}/bootstrap`,
        token,
      );
      setData(res);
      if (res.otherDepartments[0] && !targetDeptId) {
        setTargetDeptId(res.otherDepartments[0].id);
      }
      const msgs = await apiRequest<DepartmentMessageRecord[]>(
        `/api/v1/dept/${encodeURIComponent(workstreamId)}/messages`,
        token,
      );
      setMessages(msgs);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load department portal.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    setOnline(navigator.onLine);
    const onOnline = async () => {
      setOnline(true);
      const token = await getToken();
      if (token) await flushOfflineMutations(token, API_URL);
      void loadBootstrap();
    };
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch(() => undefined);
    }
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  useEffect(() => {
    if (workstreamId) void loadBootstrap();
  }, [workstreamId]);

  if (loading) {
    return (
      <HostPortalShell className="p-2.5 sm:p-[14px]">
        <div className="max-w-5xl mx-auto space-y-3.5" aria-busy="true" aria-label="Loading department workspace">
          <div className="h-16 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div className="h-28 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
            <div className="h-28 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
            <div className="h-28 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
          </div>
          <div className="h-56 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
        </div>
      </HostPortalShell>
    );
  }

  if (error || !data) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="host-card w-full max-w-md p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-[var(--host-crimson-text)]">
              <ShieldAlert className="h-5 w-5" />
              <h1 className="font-display font-bold text-lg text-[var(--host-text-primary)]">
                Access Restricted
              </h1>
            </div>
            <HostThemeSwitch />
          </div>
          <HostErrorBanner
            title="Could not load department portal"
            message={error ?? "You do not have permission to view this department portal."}
            onRetry={loadBootstrap}
          />
        </div>
      </HostPortalShell>
    );
  }

  const isLeader = data.role === "leader";
  const isCommand = data.role === "leader" || data.role === "co_leader";
  const roleTone = isLeader ? "mint" : data.role === "co_leader" ? "amber" : "neutral";

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCommand || newTaskTitle.trim().length < 2) return;
    if (demoMode) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              tasks: [
                {
                  id: `dt-${Date.now()}`,
                  title: newTaskTitle.trim(),
                  status: "pending",
                  severity: "medium",
                  assigneeId: newTaskAssignee || null,
                },
                ...prev.tasks,
              ],
            }
          : prev,
      );
      setNewTaskTitle("");
      return;
    }
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/tasks`, token, {
      method: "POST",
      queueIfOffline: true,
      body: {
        title: newTaskTitle.trim(),
        severity: "medium",
        assigneeId: newTaskAssignee || null,
      },
    }).catch(() => null);
    setNewTaskTitle("");
    void loadBootstrap();
  };

  const handleMoveTask = async (taskId: string, status: DeptTask["status"]) => {
    const token = await getToken();
    if (!token) return;
    setData((prev) =>
      prev
        ? { ...prev, tasks: prev.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)) }
        : prev,
    );
    await apiRequest(`/api/v1/dept/${workstreamId}/tasks/${taskId}/status`, token, {
      method: "PATCH",
      queueIfOffline: true,
      body: { status },
    }).catch(() => null);
  };

  const handleDeleteTask = async (taskId: string) => {
    if (!isLeader) return;
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/tasks/${taskId}`, token, {
      method: "DELETE",
    });
    void loadBootstrap();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (demoMode) {
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          eventId: "demo-event",
          workstreamId,
          senderId: data?.currentUserId ?? "demo-lead-1",
          senderName: "You (Demo Lead)",
          recipientId: dmTargetId,
          body: chatInput.trim(),
          attachmentUrl: null,
          createdAt: new Date().toISOString(),
        },
      ]);
      setChatInput("");
      return;
    }
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/messages`, token, {
      method: "POST",
      queueIfOffline: true,
      body: { body: chatInput.trim(), recipientId: dmTargetId },
    }).catch(() => null);
    setChatInput("");
    const msgs = await apiRequest<DepartmentMessageRecord[]>(
      `/api/v1/dept/${workstreamId}/messages`,
      token,
    ).catch(() => messages);
    setMessages(msgs);
  };

  const handleSendCrossNotify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDeptId || notifTitle.trim().length < 2 || notifBody.trim().length < 2) return;
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/notifications`, token, {
      method: "POST",
      queueIfOffline: true,
      body: {
        toWorkstreamId: targetDeptId,
        priority: notifPriority,
        title: notifTitle.trim(),
        body: notifBody.trim(),
      },
    }).catch(() => null);
    setNotifTitle("");
    setNotifBody("");
    void loadBootstrap();
  };

  const handleAckNotification = async (notifId: string, status: "acknowledged" | "resolved") => {
    if (!isCommand) return;
    if (demoMode) {
      setData((prev) =>
        prev
          ? {
              ...prev,
              notifications: prev.notifications.map((n) =>
                n.id === notifId ? { ...n, status } : n,
              ),
            }
          : prev,
      );
      return;
    }
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/notifications/${notifId}`, token, {
      method: "PATCH",
      body: { status },
    });
    void loadBootstrap();
  };

  const handleInviteMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCommand || !inviteEmail.includes("@")) return;
    const token = await getToken();
    if (!token) return;
    await apiRequest(`/api/v1/dept/${workstreamId}/invites`, token, {
      method: "POST",
      body: {
        email: inviteEmail.trim().toLowerCase(),
        role: isLeader ? inviteRole : "crew",
        shiftLabel: inviteShift.trim(),
      },
    });
    setInviteEmail("");
    setInviteShift("");
    void loadBootstrap();
  };

  const openAlerts = data.notifications.filter(
    (n) => n.toWorkstreamId === workstreamId && n.status !== "resolved",
  );
  const completedCount = data.tasks.filter((t) => t.status === "completed").length;
  const completionPct =
    data.tasks.length > 0 ? Math.round((completedCount / data.tasks.length) * 100) : 100;

  const assigneeOptions = [
    { value: "", label: "Any Squad Member" },
    ...data.roster
      .filter((m) => m.userId)
      .map((m) => ({
        value: m.userId!,
        label: m.fullName,
        hint: m.role.replace("_", "-").toUpperCase(),
      })),
  ];

  const dmOptions = [
    { value: "", label: "#general (Whole Department)" },
    ...data.roster
      .filter((m) => m.userId && m.userId !== data.currentUserId)
      .map((m) => ({
        value: m.userId!,
        label: `DM: ${m.fullName}`,
      })),
  ];

  const deptTargetOptions = data.otherDepartments.map((d) => ({
    value: d.id,
    label: `To: ${d.name}`,
  }));

  const priorityOptions = [
    { value: "normal", label: "Priority: Normal" },
    { value: "action_needed", label: "Priority: Action Needed" },
    { value: "urgent", label: "Priority: Urgent" },
  ];

  return (
    <HostPortalShell>
      <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-3 p-2.5 pb-24 sm:gap-[14px] sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden lg:pb-[14px]">
        {/* Desktop Floating Host OS Sidebar */}
        <aside
          aria-label="Department navigation"
          className="hidden lg:flex w-[252px] shrink-0 flex-col justify-between rounded-[24px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-3.5 shadow-[var(--fy-shadow)]"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 px-2 pt-1">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Layers className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--host-mint)]">
                  TICK8&apos;S OPS
                </p>
                <p className="font-display text-[13.5px] font-bold text-[var(--host-text-primary)] truncate">
                  {data.department.eventTitle}
                </p>
              </div>
            </div>

            <div className="host-card-raised rounded-2xl p-3 space-y-1.5">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-text-dim)]">
                ACTIVE WORKSTREAM
              </p>
              <p className="font-display text-[14px] font-bold text-[var(--host-text-primary)] truncate">
                {data.department.name}
              </p>
              <HostStatusBadge tone={roleTone}>
                {data.role.replace("_", "-").toUpperCase()}
              </HostStatusBadge>
            </div>

            <nav className="space-y-1" aria-label="Portal sections">
              <p className="px-2.5 pb-1 font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--host-text-dim)]">
                Workspace
              </p>
              {(
                [
                  { id: "tasks", label: "Task Board", icon: ClipboardList, count: data.tasks.length },
                  { id: "chat", label: "Team Comms", icon: MessageSquare, count: messages.length },
                  { id: "alerts", label: "Notify & Roster", icon: Bell, count: openAlerts.length },
                  { id: "module", label: "Dept Modules", icon: Layers, count: null },
                ] as const
              ).map((item) => {
                const Icon = item.icon;
                const active = tab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setTab(item.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-[13px] font-display cursor-pointer transition-colors ${
                      active
                        ? "bg-[var(--fy-soft)] font-semibold text-[var(--host-text-primary)] shadow-[inset_2px_0_0_var(--fy-mark)]"
                        : "font-medium text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${active ? "text-[var(--fy-mark)]" : "text-[var(--host-text-muted)]"}`}
                      />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.count !== null && item.count > 0 && (
                      <span className="font-mono text-[11px] text-[var(--host-text-muted)] host-tabular">
                        {item.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="host-card-raised rounded-2xl p-3 flex items-center justify-between gap-2">
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase text-[var(--host-text-dim)]">SYNC STATUS</p>
              <p className="text-[12px] font-medium text-[var(--host-text-primary)] truncate">
                {online ? "Connected" : "Offline Queue"}
              </p>
            </div>
            <HostStatusBadge tone={online ? "mint" : "amber"} dot pulse={online}>
              {online ? "LIVE" : "OFF"}
            </HostStatusBadge>
          </div>
        </aside>

        {/* Right Column: Floating Header + Rounded Canvas */}
        <div className="flex min-w-0 flex-1 flex-col gap-2.5 sm:gap-[14px] lg:min-h-0">
          <header className="flex h-[58px] sm:h-[64px] shrink-0 items-center justify-between gap-3 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 sm:px-5 shadow-[var(--fy-shadow)]">
            <div className="min-w-0 flex items-center gap-2.5">
              <div className="min-w-0">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[var(--host-text-muted)] truncate lg:hidden">
                  {data.department.eventTitle}
                </p>
                <div className="flex items-center gap-2">
                  <h1 className="font-display font-bold text-[16px] sm:text-[18px] tracking-tight text-[var(--host-text-primary)] truncate">
                    {data.department.name}
                  </h1>
                  <HostStatusBadge tone={roleTone} className="lg:hidden">
                    {data.role.replace("_", "-").toUpperCase()}
                  </HostStatusBadge>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <HostStatusBadge tone={online ? "mint" : "amber"} dot pulse={online} className="hidden sm:inline-flex">
                {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
                <span>{online ? "LIVE" : "OFFLINE"}</span>
              </HostStatusBadge>
              <HostThemeSwitch />
              <UserButton />
            </div>
          </header>

          <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-[22px] sm:rounded-[26px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] lg:min-h-0">
            <main className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-3.5 py-5 sm:px-6 sm:py-6 space-y-5">
              <HostViewHead
                title={
                  tab === "tasks"
                    ? isCommand
                      ? "Department Task Board"
                      : "My Assigned Tasks"
                    : tab === "chat"
                      ? "Team Communication"
                      : tab === "alerts"
                        ? "Cross-Dept Dispatch & Roster"
                        : "Department Modules"
                }
                sub={`${data.department.eventTitle} • ${data.roster.length} verified squad members`}
              />

              {/* Mobile-First Bento KPI Strip: Hero full-width + 2 side-by-side on mobile, 3-col on tablet+ */}
              <section
                aria-label="Department summary"
                className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 sm:gap-3.5"
              >
                <HostMetricCard
                  hero
                  className="col-span-2 sm:col-span-1"
                  label="Task Completion"
                  value={`${completionPct}%`}
                  subtext={`${completedCount} of ${data.tasks.length} tasks done`}
                  icon={<ClipboardList className="h-4 w-4" />}
                  badge={
                    <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[10.5px] font-semibold text-white">
                      ACTIVE
                    </span>
                  }
                />
                <HostMetricCard
                  label="Open Alerts"
                  value={String(openAlerts.length)}
                  subtext={openAlerts.length > 0 ? "Action requested" : "All clear"}
                  icon={<Bell className="h-4 w-4 text-[var(--host-amber)]" />}
                  badge={
                    <HostStatusBadge
                      tone={openAlerts.length > 0 ? "amber" : "neutral"}
                      dot={openAlerts.length > 0}
                      pulse={openAlerts.length > 0}
                    >
                      {openAlerts.length > 0 ? "PENDING" : "CLEAR"}
                    </HostStatusBadge>
                  }
                />
                <HostMetricCard
                  label="Squad On-Shift"
                  value={String(data.roster.length)}
                  subtext="Verified crew"
                  icon={<Users className="h-4 w-4 text-[var(--host-blue)]" />}
                  badge={<HostStatusBadge tone="blue">ROSTER</HostStatusBadge>}
                />
              </section>

          {/* Pinned Incoming Cross-Dept Alert Banner */}
          {openAlerts.length > 0 && (
            <section className="host-card border-[var(--host-amber-border)] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <HostStatusBadge tone="amber" dot pulse>
                  INCOMING CROSS-DEPT ALERTS ({openAlerts.length})
                </HostStatusBadge>
              </div>
              <div className="space-y-2">
                {openAlerts.slice(0, 2).map((alert) => (
                  <div
                    key={alert.id}
                    className="host-card-raised rounded-xl flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5"
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-semibold text-[var(--host-text-primary)]">
                        <span className="font-mono text-[11px] text-[var(--host-amber)] mr-1.5">
                          [{alert.fromDeptName ?? "ORG"}]
                        </span>
                        {alert.title}
                      </p>
                      <p className="text-[12px] text-[var(--host-text-muted)]">{alert.body}</p>
                    </div>
                    {isCommand && (
                      <HostButton
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          void handleAckNotification(
                            alert.id,
                            alert.status === "open" ? "acknowledged" : "resolved",
                          )
                        }
                      >
                        {alert.status === "open" ? "Acknowledge" : "Mark Done"}
                      </HostButton>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Tablet Pill Switcher (mobile uses bottom nav, desktop uses sidebar) */}
          <div className="hidden sm:flex lg:hidden items-center gap-2" role="tablist" aria-label="Department sections">
            {(
              [
                { id: "tasks", label: "Tasks", icon: ClipboardList },
                { id: "chat", label: "Comms", icon: MessageSquare },
                { id: "alerts", label: "Notify & Roster", icon: Bell },
                { id: "module", label: "Modules", icon: Layers },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className="host-fy-chip inline-flex items-center gap-2 rounded-full px-4 py-2 text-[13px] font-display font-semibold cursor-pointer"
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* TAB 1: TASKS */}
          {tab === "tasks" && (
            <section className="space-y-4">
              {isCommand && (
                <form
                  onSubmit={handleCreateTask}
                  className="host-card p-4 grid grid-cols-1 sm:grid-cols-4 gap-2.5 items-center"
                >
                  <input
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Assign new task to squad..."
                    aria-label="New task title"
                    className="sm:col-span-2 h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                  />
                  <HostSelect
                    value={newTaskAssignee}
                    onChange={setNewTaskAssignee}
                    options={assigneeOptions}
                    ariaLabel="Assign squad member"
                  />
                  <HostButton type="submit" variant="primary" size="md" className="w-full h-11">
                    <Plus className="h-4 w-4" />
                    <span>Assign Task</span>
                  </HostButton>
                </form>
              )}

              <div className="space-y-2.5">
                <div className="flex items-center justify-between px-1">
                  <h2 className="font-display font-bold text-[16px] text-[var(--host-text-primary)]">
                    {isCommand ? "Department Task Board" : "My Assigned Tasks"}
                  </h2>
                  <span className="font-mono text-[11.5px] text-[var(--host-text-muted)] host-tabular">
                    {data.tasks.length} TASKS
                  </span>
                </div>

                {data.tasks.length === 0 ? (
                  <HostEmptyState
                    icon={<ClipboardList className="h-5 w-5" />}
                    title="No tasks assigned yet"
                    description={
                      isCommand
                        ? "Create the first task above to dispatch work to your squad."
                        : "You are all caught up. Check back when your lead assigns a task."
                    }
                  />
                ) : (
                  <div className="space-y-2">
                    {data.tasks.map((task) => {
                      const sevTone =
                        task.severity === "critical"
                          ? "crimson"
                          : task.severity === "high"
                            ? "amber"
                            : task.severity === "medium"
                              ? "blue"
                              : "neutral";
                      return (
                        <div
                          key={task.id}
                          className="host-card host-row-interactive p-4 flex flex-wrap items-center justify-between gap-3"
                        >
                          <div className="min-w-0 space-y-1">
                            <p className="text-[14px] font-semibold text-[var(--host-text-primary)]">
                              {task.title}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                              <HostStatusBadge
                                tone={task.status === "completed" ? "mint" : "neutral"}
                                dot
                              >
                                {task.status.replace("_", " ").toUpperCase()}
                              </HostStatusBadge>
                              <HostStatusBadge tone={sevTone}>
                                {task.severity.toUpperCase()}
                              </HostStatusBadge>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {task.status !== "completed" ? (
                              <HostButton
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                  void handleMoveTask(
                                    task.id,
                                    task.status === "pending" ? "in_progress" : "completed",
                                  )
                                }
                              >
                                <Check className="h-3.5 w-3.5 text-[var(--host-mint)]" />
                                <span>{task.status === "pending" ? "Start" : "Done"}</span>
                              </HostButton>
                            ) : (
                              <HostStatusBadge tone="mint">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>DONE</span>
                              </HostStatusBadge>
                            )}
                            {isLeader && (
                              <HostButton
                                variant="danger"
                                size="xs"
                                onClick={() => void handleDeleteTask(task.id)}
                                aria-label="Delete task"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </HostButton>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          {/* TAB 2: INTRA-DEPARTMENT CHAT */}
          {tab === "chat" && (
            <section className="host-card p-4 sm:p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display font-bold text-[16px] text-[var(--host-text-primary)]">
                    Team Communication
                  </h2>
                  <p className="text-[12px] text-[var(--host-text-muted)]">
                    Offline-queued squad channel &amp; direct messages
                  </p>
                </div>
                <HostSelect
                  value={dmTargetId ?? ""}
                  onChange={(val) => setDmTargetId(val || null)}
                  options={dmOptions}
                  size="sm"
                  className="w-full sm:w-60"
                  ariaLabel="Select chat channel or direct message"
                />
              </div>

              <div className="h-72 overflow-y-auto space-y-2.5 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3.5">
                {messages.length === 0 ? (
                  <HostEmptyState
                    icon={<MessageSquare className="h-5 w-5" />}
                    title="No messages yet"
                    description="Start coordinating with your squad in real time."
                    className="h-full border-0 bg-transparent"
                  />
                ) : (
                  messages.map((msg) => (
                    <div
                      key={msg.id}
                      className="host-card-raised rounded-xl p-3 space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-[12px] text-[var(--host-mint)]">
                          {msg.senderName} {msg.recipientId ? "(DM)" : ""}
                        </span>
                        <span className="font-mono text-[10.5px] text-[var(--host-text-dim)] host-tabular">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      </div>
                      <p className="text-[13.5px] text-[var(--host-text-primary)]">{msg.body}</p>
                    </div>
                  ))
                )}
              </div>

              <form onSubmit={handleSendMessage} className="flex gap-2.5">
                <input
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type message to squad..."
                  aria-label="Message body"
                  className="flex-1 h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                />
                <HostButton type="submit" variant="primary" size="md" className="h-11">
                  <Send className="h-4 w-4" />
                  <span>Send</span>
                </HostButton>
              </form>
            </section>
          )}

          {/* TAB 3: CROSS-DEPT NOTIFY & TEAM ROSTER */}
          {tab === "alerts" && (
            <section className="space-y-4">
              <form
                onSubmit={handleSendCrossNotify}
                className="host-card p-4 sm:p-5 space-y-3.5"
              >
                <div>
                  <h2 className="font-display font-bold text-[16px] text-[var(--host-text-primary)]">
                    Notify Another Department
                  </h2>
                  <p className="text-[12px] text-[var(--host-text-muted)]">
                    Dispatch a priority ping to another event workstream
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <HostSelect
                    value={targetDeptId}
                    onChange={setTargetDeptId}
                    options={deptTargetOptions}
                    ariaLabel="Target department"
                  />
                  <HostSelect
                    value={notifPriority}
                    onChange={(val) => setNotifPriority(val as NotificationPriority)}
                    options={priorityOptions}
                    ariaLabel="Notification priority"
                  />
                </div>

                <input
                  value={notifTitle}
                  onChange={(e) => setNotifTitle(e.target.value)}
                  placeholder="Alert subject (e.g. Guest shuttle at Gate 2)"
                  aria-label="Alert subject"
                  className="w-full h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                />
                <textarea
                  value={notifBody}
                  onChange={(e) => setNotifBody(e.target.value)}
                  placeholder="Details for the target department..."
                  aria-label="Alert details"
                  rows={2}
                  className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3.5 text-[13.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                />
                <HostButton type="submit" variant="primary" size="md">
                  <Bell className="h-4 w-4" />
                  <span>Send Cross-Dept Ping</span>
                </HostButton>
              </form>

              {/* Team Roster + Leader/Co-Leader Invite */}
              <div className="host-card p-4 sm:p-5 space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display font-bold text-[16px] text-[var(--host-text-primary)] flex items-center gap-2">
                    <Users className="h-4 w-4 text-[var(--host-mint)]" />
                    <span>Squad Roster</span>
                  </h2>
                  <HostStatusBadge tone="neutral">{data.roster.length} MEMBERS</HostStatusBadge>
                </div>

                {isCommand && (
                  <form
                    onSubmit={handleInviteMember}
                    className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-1"
                  >
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Member Google email"
                      aria-label="Member Google email"
                      className="sm:col-span-2 h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                    />
                    {isLeader ? (
                      <HostSelect
                        value={inviteRole}
                        onChange={(val) => setInviteRole(val as "co_leader" | "crew")}
                        options={[
                          { value: "crew", label: "Crew" },
                          { value: "co_leader", label: "Co-Leader" },
                        ]}
                        ariaLabel="Member role"
                      />
                    ) : (
                      <input
                        value={inviteShift}
                        onChange={(e) => setInviteShift(e.target.value)}
                        placeholder="Shift (e.g. 4PM–11PM)"
                        aria-label="Shift label"
                        className="h-11 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--fy-600)]"
                      />
                    )}
                    <HostButton type="submit" variant="primary" size="md" className="h-11">
                      <Plus className="h-4 w-4" />
                      <span>Add Member</span>
                    </HostButton>
                  </form>
                )}

                <div className="space-y-2">
                  {data.roster.map((m) => (
                    <div
                      key={m.id}
                      className="host-card-raised host-row-interactive rounded-xl flex items-center justify-between gap-3 px-3.5 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[13.5px] font-semibold text-[var(--host-text-primary)] truncate">
                          {m.fullName}
                        </p>
                        <p className="font-mono text-[11.5px] text-[var(--host-text-muted)] truncate">
                          {m.email} {m.shiftLabel ? `• ${m.shiftLabel}` : ""}
                        </p>
                      </div>
                      <HostStatusBadge
                        tone={m.role === "leader" ? "mint" : m.role === "co_leader" ? "amber" : "neutral"}
                      >
                        {m.role.replace("_", "-").toUpperCase()}
                      </HostStatusBadge>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* TAB 4: DEPARTMENT-SPECIFIC PERSONALIZED MODULES */}
          {tab === "module" && (
            <ModuleRenderer
              workstreamId={workstreamId}
              deptSlug={deptSlug}
              role={data.role}
              enabledModules={data.department.enabledModules}
              getToken={getToken}
            />
          )}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile-First Floating Pill Dock (exact Host Dashboard MobileHostBottomBar) */}
      <HostFloatingDock
        ariaLabel="Department navigation"
        activeId={tab}
        onSelect={setTab}
        items={[
          { id: "tasks", label: "Tasks", icon: <ClipboardList className="h-[18px] w-[18px]" /> },
          { id: "chat", label: "Comms", icon: <MessageSquare className="h-[18px] w-[18px]" /> },
          { id: "alerts", label: "Notify", icon: <Bell className="h-[18px] w-[18px]" /> },
          { id: "module", label: "Module", icon: <Layers className="h-[18px] w-[18px]" /> },
        ]}
      />
    </HostPortalShell>
  );
}
