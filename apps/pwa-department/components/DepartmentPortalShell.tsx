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
}: {
  workstreamId: string;
  deptSlug: string;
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
      <main className="min-h-screen bg-[#090D16] p-4 max-w-3xl mx-auto space-y-4">
        <div className="h-16 bg-[#121A2B] animate-pulse chamfer-card" />
        <div className="h-44 bg-[#121A2B] animate-pulse chamfer-card" />
        <div className="h-44 bg-[#121A2B] animate-pulse chamfer-card" />
      </main>
    );
  }

  if (error || !data) {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#121A2B] border border-[#FF3366]/40 p-6 chamfer-card space-y-4">
          <div className="flex items-center gap-2 text-[#FF3366]">
            <ShieldAlert className="h-5 w-5" />
            <h1 className="font-display font-bold text-lg">Access Restricted</h1>
          </div>
          <p className="text-sm text-[#8B9BB4]">
            {error ?? "You do not have permission to view this department portal."}
          </p>
          <button
            type="button"
            onClick={() => void loadBootstrap()}
            className="min-h-12 px-5 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn cursor-pointer"
          >
            Retry
          </button>
        </div>
      </main>
    );
  }

  const isLeader = data.role === "leader";
  const isCommand = data.role === "leader" || data.role === "co_leader";
  const roleBadgeClass = isLeader
    ? "bg-[#00FFA3]/15 text-[#00FFA3] border-[#00FFA3]/40"
    : data.role === "co_leader"
      ? "bg-[#FFB800]/15 text-[#FFB800] border-[#FFB800]/40"
      : "bg-white/5 text-[#8B9BB4] border-white/15";

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isCommand || newTaskTitle.trim().length < 2) return;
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

  return (
    <div className="min-h-screen bg-[#090D16] pb-24">
      {/* Top Department Identity Header */}
      <header className="sticky top-0 z-20 bg-[#121A2B]/90 backdrop-blur-md border-b border-white/10 px-4 py-3">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-3">
          <div>
            <p className="font-mono-tabular text-[10px] uppercase tracking-widest text-[#8B9BB4]">
              {data.department.eventTitle}
            </p>
            <div className="flex items-center gap-2">
              <h1 className="font-display font-bold text-lg text-[#F0F4F8]">
                {data.department.name}
              </h1>
              <span className={`font-mono-tabular text-[10px] uppercase px-2 py-0.5 border ${roleBadgeClass}`}>
                {data.role.replace("_", "-")}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1 font-mono-tabular text-[10px] uppercase px-2 py-1 border ${
                online
                  ? "border-[#00FFA3]/30 text-[#00FFA3]"
                  : "border-[#FFB800]/40 text-[#FFB800]"
              }`}
            >
              {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
              {online ? "LIVE" : "OFFLINE"}
            </span>
            <UserButton />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto p-4 space-y-4">
        {/* Pinned Incoming Cross-Dept Alert Banner */}
        {openAlerts.length > 0 && (
          <div className="bg-[#121A2B] border border-[#FFB800]/50 p-3.5 chamfer-card space-y-2">
            <p className="font-mono-tabular text-[10px] uppercase tracking-wider text-[#FFB800]">
              INCOMING CROSS-DEPARTMENT ALERT ({openAlerts.length})
            </p>
            {openAlerts.slice(0, 2).map((alert) => (
              <div key={alert.id} className="flex items-center justify-between gap-3 bg-[#172236] p-2.5">
                <div>
                  <p className="text-xs font-semibold text-[#F0F4F8]">
                    [{alert.fromDeptName ?? "ORG"}] {alert.title}
                  </p>
                  <p className="text-xs text-[#8B9BB4]">{alert.body}</p>
                </div>
                {isCommand && (
                  <button
                    type="button"
                    onClick={() =>
                      void handleAckNotification(
                        alert.id,
                        alert.status === "open" ? "acknowledged" : "resolved",
                      )
                    }
                    className="min-h-10 px-3 bg-[#00FFA3] text-[#090D16] font-display font-bold text-[11px] uppercase chamfer-btn shrink-0 cursor-pointer"
                  >
                    {alert.status === "open" ? "Acknowledge" : "Mark Done"}
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* TAB 1: TASKS (Leader/Co-Leader Command Board vs Crew My Tasks) */}
        {tab === "tasks" && (
          <section className="space-y-4">
            {isCommand && (
              <form
                onSubmit={handleCreateTask}
                className="bg-[#121A2B] border border-white/10 p-4 chamfer-card grid grid-cols-1 sm:grid-cols-4 gap-2.5"
              >
                <input
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="Assign new task to squad..."
                  className="sm:col-span-2 min-h-12 bg-[#172236] border border-white/10 px-3 text-sm text-[#F0F4F8] outline-none focus:border-[#00FFA3]"
                />
                <select
                  value={newTaskAssignee}
                  onChange={(e) => setNewTaskAssignee(e.target.value)}
                  className="min-h-12 bg-[#172236] border border-white/10 px-3 text-xs text-[#F0F4F8] outline-none"
                >
                  <option value="">Any Squad Member</option>
                  {data.roster
                    .filter((m) => m.userId)
                    .map((m) => (
                      <option key={m.id} value={m.userId!}>
                        {m.fullName} ({m.role})
                      </option>
                    ))}
                </select>
                <button
                  type="submit"
                  className="min-h-12 inline-flex items-center justify-center gap-1.5 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn cursor-pointer"
                >
                  <Plus className="h-4 w-4" />
                  Assign Task
                </button>
              </form>
            )}

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#F0F4F8]">
                  {isCommand ? "Department Task Board" : "My Assigned Tasks"}
                </h2>
                <span className="font-mono-tabular text-xs text-[#8B9BB4]">
                  {data.tasks.length} TASKS
                </span>
              </div>

              {data.tasks.length === 0 ? (
                <div className="bg-[#121A2B] border border-dashed border-white/15 p-8 text-center">
                  <p className="text-sm text-[#8B9BB4]">
                    No tasks assigned yet.
                  </p>
                </div>
              ) : (
                data.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="bg-[#121A2B] border border-white/10 p-4 chamfer-card flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#F0F4F8]">{task.title}</p>
                      <p className="font-mono-tabular text-[11px] uppercase text-[#8B9BB4] mt-1">
                        STATUS: {task.status.replace("_", " ")} • {task.severity}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      {task.status !== "completed" && (
                        <button
                          type="button"
                          onClick={() =>
                            void handleMoveTask(
                              task.id,
                              task.status === "pending" ? "in_progress" : "completed",
                            )
                          }
                          className="min-h-11 px-3 bg-[#172236] border border-[#00FFA3]/40 text-[#00FFA3] text-xs font-mono-tabular uppercase inline-flex items-center gap-1.5 cursor-pointer"
                        >
                          <Check className="h-3.5 w-3.5" />
                          {task.status === "pending" ? "Start" : "Done"}
                        </button>
                      )}
                      {task.status === "completed" && (
                        <span className="text-[#00FFA3] inline-flex items-center gap-1 text-xs font-mono-tabular">
                          <CheckCircle2 className="h-4 w-4" />
                          DONE
                        </span>
                      )}
                      {isLeader && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteTask(task.id)}
                          aria-label="Delete task"
                          className="min-h-11 min-w-11 inline-flex items-center justify-center border border-[#FF3366]/30 text-[#FF3366] hover:bg-[#FF3366]/10 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {/* TAB 2: INTRA-DEPARTMENT CHAT (#general & DMs) */}
        {tab === "chat" && (
          <section className="bg-[#121A2B] border border-white/10 p-4 chamfer-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-base">Team Communication</h2>
              <select
                value={dmTargetId ?? ""}
                onChange={(e) => setDmTargetId(e.target.value || null)}
                className="min-h-10 bg-[#172236] border border-white/10 px-3 text-xs text-[#F0F4F8]"
              >
                <option value="">#general (Whole Department)</option>
                {data.roster
                  .filter((m) => m.userId && m.userId !== data.currentUserId)
                  .map((m) => (
                    <option key={m.id} value={m.userId!}>
                      DM: {m.fullName}
                    </option>
                  ))}
              </select>
            </div>

            <div className="h-72 overflow-y-auto space-y-2.5 bg-[#090D16] border border-white/10 p-3">
              {messages.length === 0 ? (
                <p className="text-xs text-[#8B9BB4] text-center py-12">
                  No messages yet. Start coordinating with your squad.
                </p>
              ) : (
                messages.map((msg) => (
                  <div key={msg.id} className="bg-[#172236] p-2.5 border border-white/5">
                    <div className="flex items-center justify-between">
                      <span className="font-display font-bold text-xs text-[#00FFA3]">
                        {msg.senderName} {msg.recipientId ? "(DM)" : ""}
                      </span>
                      <span className="font-mono-tabular text-[10px] text-[#8B9BB4]">
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                    <p className="text-sm text-[#F0F4F8] mt-1">{msg.body}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type message to squad..."
                className="flex-1 min-h-12 bg-[#172236] border border-white/10 px-3 text-sm text-[#F0F4F8] outline-none focus:border-[#00FFA3]"
              />
              <button
                type="submit"
                className="min-h-12 px-5 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase inline-flex items-center gap-1.5 chamfer-btn cursor-pointer"
              >
                <Send className="h-4 w-4" />
                Send
              </button>
            </form>
          </section>
        )}

        {/* TAB 3: CROSS-DEPT NOTIFY & TEAM ROSTER */}
        {tab === "alerts" && (
          <section className="space-y-4">
            <form
              onSubmit={handleSendCrossNotify}
              className="bg-[#121A2B] border border-white/10 p-4 chamfer-card space-y-3"
            >
              <h2 className="font-display font-bold text-base">
                Notify Another Department
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <select
                  value={targetDeptId}
                  onChange={(e) => setTargetDeptId(e.target.value)}
                  className="min-h-12 bg-[#172236] border border-white/10 px-3 text-sm text-[#F0F4F8]"
                >
                  {data.otherDepartments.map((d) => (
                    <option key={d.id} value={d.id}>
                      To: {d.name}
                    </option>
                  ))}
                </select>
                <select
                  value={notifPriority}
                  onChange={(e) => setNotifPriority(e.target.value as NotificationPriority)}
                  className="min-h-12 bg-[#172236] border border-white/10 px-3 text-sm text-[#F0F4F8]"
                >
                  <option value="normal">Priority: Normal</option>
                  <option value="action_needed">Priority: Action Needed</option>
                  <option value="urgent">Priority: Urgent</option>
                </select>
              </div>
              <input
                value={notifTitle}
                onChange={(e) => setNotifTitle(e.target.value)}
                placeholder="Alert subject (e.g. Guest shuttle at Gate 2)"
                className="w-full min-h-12 bg-[#172236] border border-white/10 px-3 text-sm text-[#F0F4F8] outline-none focus:border-[#00FFA3]"
              />
              <textarea
                value={notifBody}
                onChange={(e) => setNotifBody(e.target.value)}
                placeholder="Details for the target department..."
                rows={2}
                className="w-full bg-[#172236] border border-white/10 p-3 text-sm text-[#F0F4F8] outline-none focus:border-[#00FFA3]"
              />
              <button
                type="submit"
                className="min-h-12 px-5 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn cursor-pointer"
              >
                Send Cross-Dept Ping
              </button>
            </form>

            {/* Team Roster + Leader/Co-Leader Invite */}
            <div className="bg-[#121A2B] border border-white/10 p-4 chamfer-card space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#00FFA3]" />
                  Squad Roster ({data.roster.length})
                </h2>
              </div>

              {isCommand && (
                <form
                  onSubmit={handleInviteMember}
                  className="grid grid-cols-1 sm:grid-cols-4 gap-2 pt-1"
                >
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="Member Google email"
                    className="sm:col-span-2 min-h-12 bg-[#172236] border border-white/10 px-3 text-xs text-[#F0F4F8]"
                  />
                  {isLeader ? (
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value as "co_leader" | "crew")}
                      className="min-h-12 bg-[#172236] border border-white/10 px-3 text-xs text-[#F0F4F8]"
                    >
                      <option value="crew">Crew</option>
                      <option value="co_leader">Co-Leader</option>
                    </select>
                  ) : (
                    <input
                      value={inviteShift}
                      onChange={(e) => setInviteShift(e.target.value)}
                      placeholder="Shift (e.g. 4PM–11PM)"
                      className="min-h-12 bg-[#172236] border border-white/10 px-3 text-xs text-[#F0F4F8]"
                    />
                  )}
                  <button
                    type="submit"
                    className="min-h-12 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs uppercase chamfer-btn cursor-pointer"
                  >
                    + Add Member
                  </button>
                </form>
              )}

              <div className="space-y-2">
                {data.roster.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between bg-[#172236] px-3.5 py-2.5 border border-white/5"
                  >
                    <div>
                      <p className="text-sm font-medium text-[#F0F4F8]">{m.fullName}</p>
                      <p className="font-mono-tabular text-[11px] text-[#8B9BB4]">
                        {m.email} {m.shiftLabel ? `• ${m.shiftLabel}` : ""}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-[10px] uppercase px-2 py-0.5 border border-white/15 text-[#00FFA3]">
                      {m.role.replace("_", "-")}
                    </span>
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

      {/* Mobile-First 4-Tab Bottom Navigation */}
      <nav className="fixed bottom-0 inset-x-0 z-20 bg-[#121A2B]/95 backdrop-blur-md border-t border-white/10">
        <div className="max-w-4xl mx-auto grid grid-cols-4">
          {(
            [
              { id: "tasks", label: "Tasks", icon: ClipboardList },
              { id: "chat", label: "Chat", icon: MessageSquare },
              { id: "alerts", label: "Notify", icon: Bell },
              { id: "module", label: "Module", icon: Layers },
            ] as const
          ).map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`min-h-14 flex flex-col items-center justify-center gap-1 text-[11px] font-medium cursor-pointer ${
                  active ? "text-[#00FFA3]" : "text-[#8B9BB4]"
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
