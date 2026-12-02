"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef, useState } from "react";
import { draggable, dropTargetForElements } from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import { HostButton, HostSelect, HostStatusBadge } from "@tick8s/ui";
import type { CanonicalDepartmentSlug, DepartmentRole } from "@tick8s/types";
import {
  Bell,
  CheckCircle2,
  CheckSquare,
  ClipboardList,
  MessageSquare,
  Plus,
  Send,
  UserPlus,
  Users,
} from "lucide-react";
import { usePortalStore } from "../../lib/portal-store";
import type { PortalTaskItem } from "../../lib/portal-types";
import {
  BentoModal,
  CardHeaderRow,
  FieldGroup,
  GsmCallButton,
  PortalStateView,
  SectionCard,
} from "../ui/Primitives";

const TASK_COLUMNS: Array<{ id: PortalTaskItem["status"]; label: string }> = [
  { id: "todo", label: "To Do" },
  { id: "in_progress", label: "In Progress" },
  { id: "blocked", label: "Blocked" },
  { id: "done", label: "Done" },
];

function DraggableTaskCard({
  task,
  onMove,
}: {
  task: PortalTaskItem;
  onMove: (status: PortalTaskItem["status"]) => void;
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    return draggable({
      element: el,
      getInitialData: () => ({ taskId: task.id, currentStatus: task.status }),
      onDragStart: () => setDragging(true),
      onDrop: () => setDragging(false),
    });
  }, [task.id, task.status]);

  return (
    <div
      ref={cardRef}
      className={`rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-3 transition-opacity ${
        dragging ? "opacity-55" : "opacity-100"
      }`}
    >
      <div className="flex items-start justify-between gap-2">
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
        <code className="text-[11px] text-[var(--host-text-muted)]">
          {task.dueAt}
        </code>
      </div>
      <p className="mt-1.5 text-xs font-semibold leading-snug text-[var(--host-text-primary)]">
        {task.title}
      </p>
      <p className="mt-1 text-[11px] text-[var(--host-text-muted)]">
        {task.zoneLabel} · {task.ownerName}
      </p>

      <div className="mt-2.5 flex flex-wrap gap-1.5">
        {TASK_COLUMNS.filter((c) => c.id !== task.status).map((col) => (
          <button
            key={col.id}
            type="button"
            onClick={() => onMove(col.id)}
            className="min-h-[36px] cursor-pointer rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 text-[11px] font-semibold text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-hover)]"
          >
            Move: {col.label}
          </button>
        ))}
      </div>
    </div>
  );
}

function DroppableTaskColumn({
  status,
  label,
  tasks,
  onDropTask,
  onMoveTask,
}: {
  status: PortalTaskItem["status"];
  label: string;
  tasks: PortalTaskItem[];
  onDropTask: (taskId: string, nextStatus: PortalTaskItem["status"]) => void;
  onMoveTask: (taskId: string, nextStatus: PortalTaskItem["status"]) => void;
}) {
  const dropRef = useRef<HTMLDivElement>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    const el = dropRef.current;
    if (!el) return;
    return dropTargetForElements({
      element: el,
      onDragEnter: () => setHovered(true),
      onDragLeave: () => setHovered(false),
      onDrop: ({ source }) => {
        setHovered(false);
        const taskId = source.data.taskId;
        if (typeof taskId === "string") {
          onDropTask(taskId, status);
        }
      },
    });
  }, [onDropTask, status]);

  return (
    <div
      ref={dropRef}
      className={`rounded-xl border p-3 transition-colors ${
        hovered
          ? "border-[var(--host-mint)] bg-[var(--host-mint-soft)]"
          : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)]"
      }`}
    >
      <div className="mb-2.5 flex items-center justify-between">
        <span className="font-display text-xs font-bold text-[var(--host-text-primary)]">
          {label}
        </span>
        <code className="rounded-md bg-[var(--host-bg-card)] px-2 py-0.5 text-[11px] font-semibold text-[var(--host-text-muted)]">
          {tasks.length}
        </code>
      </div>
      <div className="space-y-2.5">
        {tasks.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[var(--host-border-card)] p-3 text-center text-[11px] text-[var(--host-text-muted)]">
            No items
          </p>
        ) : (
          tasks.map((t) => (
            <DraggableTaskCard
              key={t.id}
              task={t}
              onMove={(next) => onMoveTask(t.id, next)}
            />
          ))
        )}
      </div>
    </div>
  );
}

export function TeamTabView({
  deptSlug,
  role,
  domainSubTab,
}: {
  deptSlug: CanonicalDepartmentSlug;
  role: DepartmentRole;
  domainSubTab?: { label: string; node: ReactNode };
}) {
  const {
    state,
    sendChatMessage,
    convertMessageToTask,
    createTask,
    updateTaskStatus,
    acknowledgeAnnouncement,
    postAnnouncement,
    submitHandover,
    acknowledgeHandover,
    inviteRosterMember,
    updatePingStatus,
  } = usePortalStore();

  const [subTab, setSubTab] = useState<string>("chat");
  const [chatInput, setChatInput] = useState("");
  const [convertMsgId, setConvertMsgId] = useState<string | null>(null);
  const [taskTitle, setTaskTitle] = useState("");
  const [taskZone, setTaskZone] = useState("Main Ground");
  const [taskOwner, setTaskOwner] = useState("Department Lead");
  const [taskPriority, setTaskPriority] =
    useState<PortalTaskItem["priority"]>("high");
  const [addTaskOpen, setAddTaskOpen] = useState(false);

  const [outgoingShift, setOutgoingShift] = useState("Evening Show Shift");
  const [incomingShift, setIncomingShift] = useState("Strike & Night Shift");
  const [handoverNote, setHandoverNote] = useState("");
  const [handoverFeedback, setHandoverFeedback] = useState<string | null>(null);

  const [announceOpen, setAnnounceOpen] = useState(false);
  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");
  const [annSeverity, setAnnSeverity] = useState<"info" | "urgent" | "emergency">("urgent");

  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteName, setInviteName] = useState("");
  const [invitePhone, setInvitePhone] = useState("");
  const [inviteZone, setInviteZone] = useState("Gate 1");
  const [inviteRole, setInviteRole] = useState<DepartmentRole>("crew");

  const formId = useId();
  const canLead = role === "leader";
  const canAssign = role === "leader" || role === "co_leader";

  const deptMessages = state.messages.filter((m) => m.deptSlug === deptSlug);
  const deptTasks = state.tasks.filter((t) => t.deptSlug === deptSlug);
  const deptRoster = state.roster.filter((r) => r.deptSlug === deptSlug);
  const deptAnnouncements = state.announcements.filter((a) => a.deptSlug === deptSlug);
  const deptHandovers = state.handovers.filter((h) => h.deptSlug === deptSlug);
  const deptPings = state.pings.filter((p) => p.toDeptSlug === deptSlug);

  const openIssuesCount = deptPings.filter((p) => p.status !== "resolved").length;
  const pendingTasksCount = deptTasks.filter((t) => t.status !== "done").length;

  function openConvertModal(msgId: string, defaultBody: string) {
    setConvertMsgId(msgId);
    setTaskTitle(defaultBody.slice(0, 72));
    setTaskOwner(deptRoster[0]?.fullName ?? "Department Lead");
  }

  function handleConfirmConvert(e: React.FormEvent) {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    if (convertMsgId) {
      convertMessageToTask(convertMsgId, deptSlug, taskOwner);
      setConvertMsgId(null);
    } else {
      createTask({
        deptSlug,
        title: taskTitle.trim(),
        priority: taskPriority,
        zoneLabel: taskZone.trim() || "Main Ground",
        ownerName: taskOwner,
      });
      setAddTaskOpen(false);
    }
    setTaskTitle("");
    setSubTab("tasks");
  }

  function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChatMessage(deptSlug, `${role === "leader" ? "Lead" : role === "co_leader" ? "Co-Lead" : "Crew"} Duty`, chatInput.trim());
    setChatInput("");
  }

  function handleHandoverSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!handoverNote.trim()) {
      setHandoverFeedback("Enter the operational summary before submitting handover.");
      return;
    }
    submitHandover({
      deptSlug,
      outgoingShift: outgoingShift.trim(),
      incomingShift: incomingShift.trim(),
      summary: handoverNote.trim(),
    });
    setHandoverNote("");
    setHandoverFeedback("Shift handover recorded and queued for incoming lead acknowledgement.");
  }

  const subTabs = [
    { id: "chat", label: "Chat", icon: <MessageSquare className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: "tasks", label: `Tasks (${pendingTasksCount})`, icon: <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: "roster", label: `Roster & Pings (${deptRoster.length})`, icon: <Users className="h-3.5 w-3.5" aria-hidden="true" /> },
    { id: "handover", label: "Handover", icon: <ClipboardList className="h-3.5 w-3.5" aria-hidden="true" /> },
    ...(domainSubTab
      ? [{ id: "domain", label: domainSubTab.label, icon: <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" /> }]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label="Team core modules"
        className="scrollbar-none flex gap-1.5 overflow-x-auto pb-1"
      >
        {subTabs.map((item) => {
          const active = subTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(item.id)}
              className={`inline-flex min-h-[44px] shrink-0 cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                active
                  ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                  : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)]"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>

      {subTab === "chat" && (
        <SectionCard>
          <CardHeaderRow
            title="Team Chat"
            subtitle="Share quick updates or turn a message into a task."
            action={
              canAssign ? (
                <HostButton
                  variant="secondary"
                  className="min-h-[44px]"
                  onClick={() => {
                    setConvertMsgId(null);
                    setTaskTitle("");
                    setTaskOwner(deptRoster[0]?.fullName ?? "Department Lead");
                    setAddTaskOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>New Task</span>
                </HostButton>
              ) : null
            }
          />

          <div className="mb-3 max-h-80 space-y-2.5 overflow-y-auto">
            {deptMessages.length === 0 ? (
              <PortalStateView
                state="empty"
                emptyTitle="No messages in this stream yet"
                emptyDescription="Post the first field update below."
              />
            ) : (
              deptMessages.map((msg) => (
                <div
                  key={msg.id}
                  className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[var(--host-text-primary)]">
                        {msg.senderName}
                      </span>
                      <HostStatusBadge tone="neutral">{msg.senderRole}</HostStatusBadge>
                    </div>
                    <code className="text-[11px] text-[var(--host-text-muted)]">
                      {msg.createdAt}
                    </code>
                  </div>
                  <p className="mt-1.5 text-sm text-[var(--host-text-secondary)]">
                    {msg.body}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                    {msg.convertedTaskId ? (
                      <HostStatusBadge tone="mint">
                        Converted to Task
                      </HostStatusBadge>
                    ) : canAssign ? (
                      <button
                        type="button"
                        onClick={() => openConvertModal(msg.id, msg.body)}
                        className="min-h-[36px] cursor-pointer rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2.5 text-xs font-semibold text-[var(--host-mint)] hover:bg-[var(--host-bg-hover)]"
                      >
                        Convert to Task
                      </button>
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>

          <form onSubmit={handleSendMessage} className="flex flex-col gap-2 sm:flex-row">
            <label htmlFor={`${formId}-chat`} className="sr-only">
              Department message
            </label>
            <input
              id={`${formId}-chat`}
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Write a field update or broadcast..."
              className="h-11 flex-1 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3.5 text-sm text-[var(--host-text-primary)]"
            />
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              <Send className="h-4 w-4" aria-hidden="true" />
              <span>Send Message</span>
            </HostButton>
          </form>
        </SectionCard>
      )}

      {subTab === "tasks" && (
        <SectionCard>
          <CardHeaderRow
            title="Team Tasks"
            subtitle="Drag cards between columns on computer or tap Move on phone."
            action={
              canAssign ? (
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => {
                    setConvertMsgId(null);
                    setTaskTitle("");
                    setTaskOwner(deptRoster[0]?.fullName ?? "Department Lead");
                    setAddTaskOpen(true);
                  }}
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Assign Task</span>
                </HostButton>
              ) : null
            }
          />
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            {TASK_COLUMNS.map((col) => (
              <DroppableTaskColumn
                key={col.id}
                status={col.id}
                label={col.label}
                tasks={deptTasks.filter((t) => t.status === col.id)}
                onDropTask={updateTaskStatus}
                onMoveTask={updateTaskStatus}
              />
            ))}
          </div>
        </SectionCard>
      )}

      {subTab === "roster" && (
        <div className="space-y-4">
          {deptPings.length > 0 ? (
            <SectionCard>
              <CardHeaderRow
                title="Incoming Cross-Department Pings"
                subtitle="Requests routed to this team from partner portals."
                badge={
                  <HostStatusBadge tone={openIssuesCount > 0 ? "crimson" : "mint"}>
                    {openIssuesCount} active
                  </HostStatusBadge>
                }
              />
              <div className="space-y-2.5">
                {deptPings.map((ping) => (
                  <div
                    key={ping.id}
                    className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <HostStatusBadge
                          tone={ping.priority === "critical" ? "crimson" : "amber"}
                        >
                          {ping.priority.toUpperCase()}
                        </HostStatusBadge>
                        <code className="text-[11px] text-[var(--host-text-muted)]">
                          From {ping.fromDeptSlug} · {ping.zoneLabel} · {ping.createdAt}
                        </code>
                      </div>
                      <p className="mt-1 text-sm font-semibold">{ping.title}</p>
                      <p className="text-xs text-[var(--host-text-secondary)]">
                        {ping.summary}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      {ping.status === "open" ? (
                        <HostButton
                          variant="secondary"
                          className="min-h-[44px]"
                          onClick={() => updatePingStatus(ping.id, "acknowledged")}
                        >
                          <Bell className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Ack</span>
                        </HostButton>
                      ) : null}
                      {ping.status !== "resolved" ? (
                        <HostButton
                          variant="primary"
                          className="min-h-[44px]"
                          onClick={() => updatePingStatus(ping.id, "resolved")}
                        >
                          Resolve
                        </HostButton>
                      ) : (
                        <HostStatusBadge tone="mint">Resolved</HostStatusBadge>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </SectionCard>
          ) : null}

          <SectionCard>
            <CardHeaderRow
              title="Department Announcements"
              subtitle="Shift rules and critical updates requiring acknowledgement."
              action={
                canLead ? (
                  <HostButton
                    variant="secondary"
                    className="min-h-[44px]"
                    onClick={() => setAnnounceOpen(true)}
                  >
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    <span>Post Briefing</span>
                  </HostButton>
                ) : null
              }
            />
            {deptAnnouncements.length === 0 ? (
              <p className="text-xs text-[var(--host-text-muted)]">
                No pinned briefings posted for this stream.
              </p>
            ) : (
              <div className="space-y-2.5">
                {deptAnnouncements.map((ann) => (
                  <div
                    key={ann.id}
                    className="flex flex-col gap-2 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <HostStatusBadge tone={ann.acknowledged ? "mint" : "amber"}>
                          {ann.acknowledged ? "Acknowledged" : ann.severity.toUpperCase()}
                        </HostStatusBadge>
                        <span className="text-xs font-semibold text-[var(--host-text-primary)]">
                          {ann.title}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[var(--host-text-secondary)]">
                        {ann.body}
                      </p>
                    </div>
                    {!ann.acknowledged ? (
                      <HostButton
                        variant="primary"
                        className="min-h-[44px] shrink-0"
                        onClick={() => acknowledgeAnnouncement(ann.id)}
                      >
                        Acknowledge
                      </HostButton>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </SectionCard>

          <SectionCard>
            <CardHeaderRow
              title="Team Members & Direct Call"
              subtitle="Only verified members of this team appear here."
              action={
                canLead ? (
                  <HostButton
                    variant="primary"
                    className="min-h-[44px]"
                    onClick={() => setInviteOpen(true)}
                  >
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Add Crew</span>
                  </HostButton>
                ) : null
              }
            />
            <div className="space-y-2.5">
              {deptRoster.map((member) => (
                <div
                  key={member.id}
                  className="flex flex-col gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--host-text-primary)]">
                        {member.fullName}
                      </span>
                      <HostStatusBadge
                        tone={member.role === "leader" ? "mint" : "neutral"}
                      >
                        {member.role}
                      </HostStatusBadge>
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                      {member.zoneLabel} · <code>{member.shiftLabel}</code>
                    </p>
                  </div>
                  <GsmCallButton phone={member.phone} label="Call" />
                </div>
              ))}
            </div>
          </SectionCard>
        </div>
      )}

      {subTab === "handover" && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="End-of-Shift Handover"
              subtitle="Counts open requests & tasks automatically before passing to the next lead."
            />
            <form onSubmit={handleHandoverSubmit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3">
                <div>
                  <span className="text-[11px] font-semibold text-[var(--host-text-muted)]">
                    Open Help Requests
                  </span>
                  <code className="mt-0.5 block text-lg font-bold text-[var(--host-amber)]">
                    {openIssuesCount}
                  </code>
                </div>
                <div>
                  <span className="text-[11px] font-semibold text-[var(--host-text-muted)]">
                    Pending Tasks
                  </span>
                  <code className="mt-0.5 block text-lg font-bold text-[var(--host-text-primary)]">
                    {pendingTasksCount}
                  </code>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FieldGroup htmlFor={`${formId}-out-shift`} label="Ending Shift">
                  <input
                    id={`${formId}-out-shift`}
                    type="text"
                    value={outgoingShift}
                    onChange={(e) => setOutgoingShift(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                  />
                </FieldGroup>
                <FieldGroup htmlFor={`${formId}-in-shift`} label="Next Shift">
                  <input
                    id={`${formId}-in-shift`}
                    type="text"
                    value={incomingShift}
                    onChange={(e) => setIncomingShift(e.target.value)}
                    className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
                  />
                </FieldGroup>
              </div>

              <FieldGroup htmlFor={`${formId}-ho-note`} label="Keys, Radios, Locks & Watchouts">
                <textarea
                  id={`${formId}-ho-note`}
                  rows={3}
                  value={handoverNote}
                  onChange={(e) => setHandoverNote(e.target.value)}
                  placeholder="Note where radios, keys, or unfinished deliveries are left..."
                  className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
                />
              </FieldGroup>

              {handoverFeedback ? (
                <p className="rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-semibold text-[var(--host-mint)]">
                  {handoverFeedback}
                </p>
              ) : null}

              <HostButton type="submit" variant="primary" className="min-h-[44px] w-full">
                Submit Shift Handover
              </HostButton>
            </form>
          </SectionCard>

          <SectionCard className="lg:col-span-6">
            <CardHeaderRow
              title="Past Handovers"
              subtitle="The next shift lead taps Acknowledge once they receive tools and notes."
            />
            {deptHandovers.length === 0 ? (
              <PortalStateView
                state="empty"
                emptyTitle="No handovers logged yet"
                emptyDescription="Fill out the form on the left before ending a shift."
              />
            ) : (
              <div className="space-y-2.5">
                {deptHandovers.map((ho) => (
                  <div
                    key={ho.id}
                    className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--host-text-primary)]">
                        {ho.outgoingShift} -&gt; {ho.incomingShift}
                      </span>
                      <HostStatusBadge tone={ho.acknowledged ? "mint" : "amber"}>
                        {ho.acknowledged ? "Signed Off" : "Waiting"}
                      </HostStatusBadge>
                    </div>
                    <p className="mt-1.5 text-xs text-[var(--host-text-secondary)]">
                      {ho.summary}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <code className="text-[11px] text-[var(--host-text-muted)]">
                        {ho.openIssuesCount} alerts · {ho.pendingTasksCount} tasks · {ho.createdAt}
                      </code>
                      {!ho.acknowledged && canAssign ? (
                        <HostButton
                          variant="primary"
                          className="min-h-[44px]"
                          onClick={() => acknowledgeHandover(ho.id)}
                        >
                          Acknowledge Handover
                        </HostButton>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </SectionCard>
        </div>
      )}

      {subTab === "domain" && domainSubTab ? domainSubTab.node : null}

      {/* Create / Convert-to-Task Modal */}
      <BentoModal
        open={Boolean(convertMsgId) || addTaskOpen}
        title={convertMsgId ? "Turn Chat Message into Task" : "Assign a Task"}
        onClose={() => {
          setConvertMsgId(null);
          setAddTaskOpen(false);
        }}
      >
        <form onSubmit={handleConfirmConvert} className="space-y-3.5">
          <FieldGroup htmlFor={`${formId}-task-title`} label="Task Summary">
            <input
              id={`${formId}-task-title`}
              type="text"
              value={taskTitle}
              onChange={(e) => setTaskTitle(e.target.value)}
              placeholder="e.g. Deliver 20 ORS crates to Gate 2 tent"
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-task-owner`} label="Person Responsible">
              <HostSelect
                id={`${formId}-task-owner`}
                value={taskOwner}
                onChange={setTaskOwner}
                options={
                  deptRoster.length > 0
                    ? deptRoster.map((m) => ({ value: m.fullName, label: m.fullName }))
                    : [{ value: "Department Lead", label: "Department Lead" }]
                }
              />
            </FieldGroup>

            <FieldGroup htmlFor={`${formId}-task-prio`} label="Priority">
              <HostSelect
                id={`${formId}-task-prio`}
                value={taskPriority}
                onChange={(val) =>
                  setTaskPriority(val as PortalTaskItem["priority"])
                }
                options={[
                  { value: "low", label: "Low" },
                  { value: "medium", label: "Medium" },
                  { value: "high", label: "High" },
                  { value: "critical", label: "Critical" },
                ]}
              />
            </FieldGroup>
          </div>

          <FieldGroup htmlFor={`${formId}-task-zone`} label="Ground Zone">
            <input
              id={`${formId}-task-zone`}
              type="text"
              value={taskZone}
              onChange={(e) => setTaskZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>

          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => {
                setConvertMsgId(null);
                setAddTaskOpen(false);
              }}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Save Task
            </HostButton>
          </div>
        </form>
      </BentoModal>

      {/* Leader Briefing Modal */}
      <BentoModal
        open={announceOpen}
        title="Publish Team Briefing"
        onClose={() => setAnnounceOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!annTitle.trim() || !annBody.trim()) return;
            postAnnouncement({
              deptSlug,
              title: annTitle.trim(),
              body: annBody.trim(),
              severity: annSeverity,
            });
            setAnnTitle("");
            setAnnBody("");
            setAnnounceOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-ann-title`} label="Briefing Title">
            <input
              id={`${formId}-ann-title`}
              type="text"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-ann-sev`} label="Severity">
            <HostSelect
              id={`${formId}-ann-sev`}
              value={annSeverity}
              onChange={(v) => setAnnSeverity(v as "info" | "urgent" | "emergency")}
              options={[
                { value: "info", label: "Info Notice" },
                { value: "urgent", label: "Urgent Briefing" },
                { value: "emergency", label: "Emergency Protocol" },
              ]}
            />
          </FieldGroup>
          <FieldGroup htmlFor={`${formId}-ann-body`} label="Instructions">
            <textarea
              id={`${formId}-ann-body`}
              rows={3}
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              className="w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] p-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setAnnounceOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Publish Briefing
            </HostButton>
          </div>
        </form>
      </BentoModal>

      {/* Leader Invite Roster Modal */}
      <BentoModal
        open={inviteOpen}
        title="Add Crew Member to Roster"
        onClose={() => setInviteOpen(false)}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!inviteName.trim() || !invitePhone.trim()) return;
            inviteRosterMember({
              deptSlug,
              fullName: inviteName.trim(),
              role: inviteRole,
              phone: invitePhone.trim(),
              zoneLabel: inviteZone.trim() || "Main Ground",
              shiftLabel: "03:00 PM - 11:00 PM IST",
            });
            setInviteName("");
            setInvitePhone("");
            setInviteOpen(false);
          }}
          className="space-y-3"
        >
          <FieldGroup htmlFor={`${formId}-inv-name`} label="Full Name">
            <input
              id={`${formId}-inv-name`}
              type="text"
              value={inviteName}
              onChange={(e) => setInviteName(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <FieldGroup htmlFor={`${formId}-inv-phone`} label="GSM Phone Number">
              <input
                id={`${formId}-inv-phone`}
                type="tel"
                value={invitePhone}
                onChange={(e) => setInvitePhone(e.target.value)}
                placeholder="+9198XXXXXXXX"
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
              />
            </FieldGroup>
            <FieldGroup htmlFor={`${formId}-inv-role`} label="Portal Role">
              <HostSelect
                id={`${formId}-inv-role`}
                value={inviteRole}
                onChange={(v) => setInviteRole(v as DepartmentRole)}
                options={[
                  { value: "crew", label: "Crew" },
                  { value: "co_leader", label: "Co-Leader" },
                  { value: "leader", label: "Leader" },
                ]}
              />
            </FieldGroup>
          </div>
          <FieldGroup htmlFor={`${formId}-inv-zone`} label="Assigned Zone">
            <input
              id={`${formId}-inv-zone`}
              type="text"
              value={inviteZone}
              onChange={(e) => setInviteZone(e.target.value)}
              className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm"
            />
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <HostButton
              type="button"
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => setInviteOpen(false)}
            >
              Cancel
            </HostButton>
            <HostButton type="submit" variant="primary" className="min-h-[44px]">
              Add to Roster
            </HostButton>
          </div>
        </form>
      </BentoModal>
    </div>
  );
}
