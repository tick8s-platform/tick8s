"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  draggable,
  dropTargetForElements,
} from "@atlaskit/pragmatic-drag-and-drop/element/adapter";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  FolderPlus,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import type { HostTaskDto } from "@tick8s/types";
import {
  useHostOsModules,
  type RunOfShowCue,
} from "@/components/host-dashboard/host-os-modules-context";
import {
  Magnetic,
  Seg,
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

type ViewMode = "kanban" | "timeline" | "list";
type KanbanColId = "pending" | "in_progress" | "overdue" | "completed";

const COLUMNS: Array<{
  id: KanbanColId;
  title: string;
  accent: string;
}> = [
  { id: "pending", title: "To Do", accent: "var(--host-text-muted)" },
  { id: "in_progress", title: "In Progress", accent: "var(--host-blue)" },
  { id: "overdue", title: "Urgent / Blocked", accent: "var(--host-amber)" },
  { id: "completed", title: "Completed", accent: "var(--host-mint)" },
];

const SEVERITY_TONE: Record<
  HostTaskDto["severity"],
  "crimson" | "amber" | "blue" | "neutral"
> = {
  critical: "crimson",
  high: "amber",
  medium: "blue",
  low: "neutral",
};

function DraggableTaskCard({
  task,
  onMove,
  onEdit,
  onDelete,
}: {
  task: HostTaskDto;
  onMove: (taskId: string, status: HostTaskDto["status"]) => void;
  onEdit: (task: HostTaskDto) => void;
  onDelete: (taskId: string) => void;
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

  const nextStatus: HostTaskDto["status"] =
    task.status === "pending"
      ? "in_progress"
      : task.status === "in_progress" || task.status === "overdue"
        ? "completed"
        : "pending";

  return (
    <div
      ref={cardRef}
      className={cn(
        "cursor-grab active:cursor-grabbing rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 space-y-2.5 transition-colors",
        dragging ? "opacity-50 border-[var(--host-mint-border)]" : "hover:border-[var(--host-border-card)]",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="rounded border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2 py-0.5 text-[11px] font-medium text-[var(--host-text-muted)]">
          {task.workstream}
        </span>
        <HostStatusBadge tone={SEVERITY_TONE[task.severity]}>
          {task.severity}
        </HostStatusBadge>
      </div>

      <p className="text-[13px] font-medium leading-snug text-[var(--host-text-primary)] break-words">
        {task.title}
      </p>

      <div className="flex items-center justify-between gap-2 pt-0.5 text-[11.5px] text-[var(--host-text-dim)]">
        <span className="truncate">{task.assigneeName}</span>
        <span className="font-mono host-tabular shrink-0">{task.dueLabel}</span>
      </div>

      <div className="flex items-center justify-between gap-2 border-t border-[var(--host-border-card)] pt-2">
        <HostSelect
          id={`task-move-${task.id}`}
          size="xs"
          className="w-32"
          ariaLabel={`Move ${task.title} to column`}
          value={task.status === "blocked" ? "overdue" : task.status}
          onChange={(val) => onMove(task.id, val as HostTaskDto["status"])}
          options={COLUMNS.map((c) => ({ value: c.id, label: c.title }))}
        />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onEdit(task)}
            aria-label={`Edit "${task.title}"`}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
          >
            <Pencil size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onDelete(task.id)}
            aria-label={`Delete "${task.title}"`}
            className="inline-flex h-7 w-7 items-center justify-center rounded border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
          >
            <Trash2 size={12} aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onMove(task.id, nextStatus)}
            className="text-[11.5px] font-medium text-[var(--host-mint)] hover:underline"
          >
            {task.status === "completed" ? "Reopen" : "Advance"}
          </button>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  col,
  tasks,
  onMove,
  onEdit,
  onDelete,
}: {
  col: (typeof COLUMNS)[number];
  tasks: HostTaskDto[];
  onMove: (taskId: string, status: HostTaskDto["status"]) => void;
  onEdit: (task: HostTaskDto) => void;
  onDelete: (taskId: string) => void;
}) {
  const colRef = useRef<HTMLDivElement>(null);
  const [isOver, setIsOver] = useState(false);

  useEffect(() => {
    const el = colRef.current;
    if (!el) return;
    return dropTargetForElements({
      element: el,
      onDragEnter: () => setIsOver(true),
      onDragLeave: () => setIsOver(false),
      onDrop: ({ source }) => {
        setIsOver(false);
        const taskId = source.data.taskId;
        if (typeof taskId === "string") {
          onMove(taskId, col.id);
        }
      },
    });
  }, [col.id, onMove]);

  return (
    <div
      ref={colRef}
      className={cn(
        "rounded-xl border bg-[var(--host-bg-card)] p-3.5 flex flex-col gap-3 min-h-[160px] xl:min-h-[360px] transition-colors",
        isOver
          ? "border-[var(--host-mint-border)] bg-[var(--host-bg-raised)]"
          : "border-[var(--host-border-card)]",
      )}
    >
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="h-2 w-2 rounded-full"
            style={{ backgroundColor: col.accent }}
          />
          <h3 className="font-display text-[13px] font-semibold text-[var(--host-text-primary)]">
            {col.title}
          </h3>
        </div>
        <span className="rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 py-0.5 font-mono text-[11px] text-[var(--host-text-muted)] host-tabular">
          {tasks.length}
        </span>
      </div>

      <div className="space-y-2.5 flex-1">
        {tasks.length === 0 ? (
          <div className="rounded-lg border border-dashed border-[var(--host-border-card)] p-4 text-center text-[12px] text-[var(--host-text-dim)]">
            Drop or move a task here
          </div>
        ) : (
          tasks.map((task) => (
            <DraggableTaskCard
              key={task.id}
              task={task}
              onMove={onMove}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        )}
      </div>
    </div>
  );
}

export default function ProjectPlanPage() {
  const {
    departments,
    tasks,
    runOfShow,
    teamMembers,
    addDepartment,
    renameDepartment,
    deleteDepartment,
    moveTaskStatus,
    addTask,
    updateTask,
    deleteTask,
    addCue,
    updateCue,
    deleteCue,
  } = useHostOsModules();
  const [view, setView] = useState<ViewMode>("kanban");
  const [deptFilter, setDeptFilter] = useState("All");

  // Task Add/Edit state
  const [showTaskModal, setShowTaskModal] = useState(false);
  const [editingTask, setEditingTask] = useState<HostTaskDto | null>(null);
  const [title, setTitle] = useState("");
  const [workstream, setWorkstream] = useState("Production");
  const [severity, setSeverity] = useState<HostTaskDto["severity"]>("high");
  const [assigneeName, setAssigneeName] = useState("Production Lead");
  const [dueLabel, setDueLabel] = useState("This Week");
  const [formError, setFormError] = useState<string | null>(null);

  // Department Manager state
  const [showDeptModal, setShowDeptModal] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editingDeptName, setEditingDeptName] = useState("");
  const [deptError, setDeptError] = useState<string | null>(null);

  // Show-Day Cue Add/Edit state
  const [showCueModal, setShowCueModal] = useState(false);
  const [editingCue, setEditingCue] = useState<RunOfShowCue | null>(null);
  const [cueTime, setCueTime] = useState("18:00");
  const [cueTitle, setCueTitle] = useState("");
  const [cueOwner, setCueOwner] = useState("Stage Manager");
  const [cueDept, setCueDept] = useState("Production");
  const [cueStatus, setCueStatus] = useState<RunOfShowCue["status"]>("upcoming");
  const [cueError, setCueError] = useState<string | null>(null);

  const openNewTaskModal = () => {
    setEditingTask(null);
    setTitle("");
    setWorkstream(departments[0]?.name ?? "Production");
    setSeverity("high");
    setAssigneeName(teamMembers[0]?.name ?? "Production Lead");
    setDueLabel("This Week");
    setFormError(null);
    setShowTaskModal(true);
  };

  const openEditTaskModal = (task: HostTaskDto) => {
    setEditingTask(task);
    setTitle(task.title);
    setWorkstream(task.workstream);
    setSeverity(task.severity);
    setAssigneeName(task.assigneeName);
    setDueLabel(task.dueLabel);
    setFormError(null);
    setShowTaskModal(true);
  };

  const openNewCueModal = () => {
    setEditingCue(null);
    setCueTime("18:00");
    setCueTitle("");
    setCueOwner(teamMembers[0]?.name ?? "Stage Manager");
    setCueDept(departments[0]?.name ?? "Production");
    setCueStatus("upcoming");
    setCueError(null);
    setShowCueModal(true);
  };

  const openEditCueModal = (cue: RunOfShowCue) => {
    setEditingCue(cue);
    setCueTime(cue.time);
    setCueTitle(cue.title);
    setCueOwner(cue.owner);
    setCueDept(cue.department);
    setCueStatus(cue.status);
    setCueError(null);
    setShowCueModal(true);
  };

  useEffect(() => {
    const onOpenNew = () => openNewTaskModal();
    window.addEventListener("tick8s-plan-new-task", onOpenNew);
    return () => window.removeEventListener("tick8s-plan-new-task", onOpenNew);
  });

  const departmentNames = useMemo(() => {
    const set = new Set<string>([
      ...departments.map((d) => d.name),
      ...tasks.map((t) => t.workstream),
    ]);
    return ["All", ...Array.from(set)];
  }, [departments, tasks]);

  const filteredTasks = useMemo(() => {
    if (deptFilter === "All") return tasks;
    return tasks.filter((t) => t.workstream === deptFilter);
  }, [tasks, deptFilter]);

  const handleSaveTask = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (title.trim().length < 3) {
      setFormError("Describe the task in at least 3 characters.");
      return;
    }
    if (editingTask) {
      await updateTask(editingTask.id, {
        title: title.trim(),
        workstream,
        severity,
        assigneeName: assigneeName.trim() || "Production Lead",
        dueLabel: dueLabel.trim() || "This Week",
      });
    } else {
      await addTask({
        title: title.trim(),
        workstream,
        severity,
        assigneeName: assigneeName.trim() || "Production Lead",
        dueLabel: dueLabel.trim() || "This Week",
      });
    }
    setTitle("");
    setEditingTask(null);
    setShowTaskModal(false);
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeptError(null);
    const clean = newDeptName.trim();
    if (clean.length < 2) {
      setDeptError("Department name must be at least 2 characters.");
      return;
    }
    if (departments.some((d) => d.name.toLowerCase() === clean.toLowerCase())) {
      setDeptError(`"${clean}" already exists.`);
      return;
    }
    await addDepartment(clean);
    setNewDeptName("");
  };

  const handleSaveCue = (e: React.FormEvent) => {
    e.preventDefault();
    setCueError(null);
    if (cueTitle.trim().length < 3) {
      setCueError("Enter a cue title of at least 3 characters.");
      return;
    }
    if (editingCue) {
      updateCue(editingCue.id, {
        time: cueTime.trim() || "18:00",
        title: cueTitle.trim(),
        owner: cueOwner.trim() || "Stage Manager",
        department: cueDept,
        status: cueStatus,
      });
    } else {
      addCue({
        time: cueTime.trim() || "18:00",
        title: cueTitle.trim(),
        owner: cueOwner.trim() || "Stage Manager",
        department: cueDept,
        status: cueStatus,
      });
    }
    setShowCueModal(false);
    setEditingCue(null);
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Project Plan"
        id="host-h-plan"
        sub="Drag tasks across workstreams, manage departments, or update your show-day timeline."
      >
        <Magnetic className="host-fy-ghost" onClick={() => setShowDeptModal(true)}>
          <FolderPlus size={16} aria-hidden="true" />
          Departments
        </Magnetic>
        <Magnetic className="host-fy-primary" onClick={openNewTaskModal}>
          <Plus size={16} aria-hidden="true" />
          Add Task
        </Magnetic>
      </ViewHead>

      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <Seg<ViewMode>
            id="plan-view-seg"
            label="Project plan view"
            value={view}
            onChange={setView}
            options={[
              { id: "kanban", label: "Kanban Board" },
              { id: "timeline", label: "Show-Day Timeline" },
              { id: "list", label: "List" },
            ]}
          />

          <div
            role="group"
            aria-label="Filter by department"
            className="inline-flex flex-wrap items-center gap-1.5"
          >
            {departmentNames.map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={deptFilter === d}
                onClick={() => setDeptFilter(d)}
                className={cn(
                  "h-9 rounded-full border px-3.5 text-[12px] font-semibold transition-colors",
                  deptFilter === d
                    ? "border-[var(--fy-600)] bg-[var(--fy-soft)] text-[var(--fy-text)]"
                    : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
                )}
              >
                {d}
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowDeptModal(true)}
              className="inline-flex h-9 items-center gap-1 rounded-full border border-dashed border-[var(--host-border-card)] px-3 text-[12px] font-medium text-[var(--host-text-dim)] hover:border-[var(--host-mint-border)] hover:text-[var(--host-mint)]"
              aria-label="Create or manage departments"
            >
              <Plus size={12} aria-hidden="true" />
              <span>Dept</span>
            </button>
          </div>
        </div>
      </div>

      {view === "kanban" && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {COLUMNS.map((col) => {
            const colTasks = filteredTasks.filter((t) =>
              col.id === "overdue"
                ? t.status === "overdue" || t.status === "blocked"
                : t.status === col.id,
            );
            return (
              <KanbanColumn
                key={col.id}
                col={col}
                tasks={colTasks}
                onMove={(id, next) => void moveTaskStatus(id, next)}
                onEdit={openEditTaskModal}
                onDelete={(id) => void deleteTask(id)}
              />
            );
          })}
        </div>
      )}

      {view === "timeline" && (
        <section
          aria-label="Show-day run of show"
          className="host-card rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Show-Day Run-of-Show Timeline
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Shared hour-by-hour cue sheet for stage, gates, and security teams.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11.5px] text-[var(--host-mint)]">
                IST (UTC+5:30)
              </span>
              <button
                type="button"
                onClick={openNewCueModal}
                className="host-fy-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-display text-[12.5px] font-semibold"
              >
                <Plus size={14} aria-hidden="true" />
                <span>Add Cue</span>
              </button>
            </div>
          </div>

          {runOfShow.length === 0 ? (
            <HostEmptyState
              icon={<Clock size={18} />}
              title="No show-day cues added"
              description="Add soundcheck, doors-open, and headliner cue times for your team."
              action={
                <button
                  type="button"
                  onClick={openNewCueModal}
                  className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
                >
                  Add First Cue
                </button>
              }
            />
          ) : (
            <div className="divide-y divide-[var(--host-border-subtle)]">
              {runOfShow.map((cue) => {
                const nextStatus: RunOfShowCue["status"] =
                  cue.status === "upcoming"
                    ? "in_progress"
                    : cue.status === "in_progress"
                      ? "ready"
                      : "upcoming";
                return (
                  <div
                    key={cue.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="w-14 shrink-0 font-mono text-[14px] font-bold text-[var(--host-mint)] host-tabular">
                        {cue.time}
                      </span>
                      <div className="min-w-0">
                        <div className="text-[13.5px] font-semibold text-[var(--host-text-primary)] break-words">
                          {cue.title}
                        </div>
                        <div className="text-[12px] text-[var(--host-text-dim)]">
                          Owner: {cue.owner} · {cue.department}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => updateCue(cue.id, { status: nextStatus })}
                        title="Click to cycle cue status"
                      >
                        <HostStatusBadge
                          tone={
                            cue.status === "ready"
                              ? "mint"
                              : cue.status === "in_progress"
                                ? "amber"
                                : "neutral"
                          }
                        >
                          {cue.status === "ready"
                            ? "Ready"
                            : cue.status === "in_progress"
                              ? "Active Now"
                              : "Upcoming"}
                        </HostStatusBadge>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditCueModal(cue)}
                        aria-label={`Edit cue ${cue.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                      >
                        <Pencil size={12} aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCue(cue.id)}
                        aria-label={`Delete cue ${cue.title}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                      >
                        <Trash2 size={12} aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {view === "list" && (
        <section
          aria-label="Production tasks list"
          className="host-card rounded-xl overflow-hidden"
        >
          {filteredTasks.length === 0 ? (
            <div className="p-5">
              <HostEmptyState
                icon={<ClipboardList size={18} />}
                title="No tasks in this department"
                description="Switch to All departments or add a new production task."
                action={
                  <button
                    type="button"
                    onClick={openNewTaskModal}
                    className="host-fy-primary h-9 rounded-full px-4 font-display text-[12.5px] font-semibold"
                  >
                    Add Task
                  </button>
                }
              />
            </div>
          ) : (
            <div className="divide-y divide-[var(--host-border-subtle)]">
              {filteredTasks.map((task) => (
                <div
                  key={task.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={() =>
                        void moveTaskStatus(
                          task.id,
                          task.status === "completed" ? "pending" : "completed",
                        )
                      }
                      className={cn(
                        "inline-flex h-8 w-8 items-center justify-center rounded-md shrink-0 transition-colors",
                        task.status === "completed"
                          ? "text-[var(--host-mint)]"
                          : "text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]",
                      )}
                      aria-label={`Mark "${task.title}" as ${task.status === "completed" ? "pending" : "completed"}`}
                    >
                      <CheckCircle2 size={17} aria-hidden="true" />
                    </button>
                    <div className="min-w-0">
                      <div
                        className={cn(
                          "text-[13px] font-medium break-words",
                          task.status === "completed"
                            ? "line-through text-[var(--host-text-dim)]"
                            : "text-[var(--host-text-primary)]",
                        )}
                      >
                        {task.title}
                      </div>
                      <div className="text-[11.5px] text-[var(--host-text-dim)]">
                        {task.workstream} · {task.assigneeName} · {task.dueLabel}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <HostStatusBadge tone={SEVERITY_TONE[task.severity]}>
                      {task.severity}
                    </HostStatusBadge>
                    <button
                      type="button"
                      onClick={() => openEditTaskModal(task)}
                      aria-label={`Edit "${task.title}"`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                    >
                      <Pencil size={12} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => void deleteTask(task.id)}
                      aria-label={`Delete "${task.title}"`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                    >
                      <Trash2 size={12} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Add / Edit Task Modal */}
      <HostDialog
        open={showTaskModal}
        onClose={() => {
          setShowTaskModal(false);
          setEditingTask(null);
          setFormError(null);
        }}
        title={editingTask ? "Edit Production Task" : "Add Production Task"}
        subtitle="Assign to a show-day department and owner"
      >
        <form onSubmit={(e) => void handleSaveTask(e)} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="plan-task-title"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Task description
            </label>
            <input
              id="plan-task-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Confirm Police Bandobast letter with DSP"
              className="w-full h-11 sm:h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="plan-task-dept"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Department
              </label>
              <HostSelect
                id="plan-task-dept"
                size="sm"
                ariaLabel="Department"
                value={workstream}
                onChange={setWorkstream}
                options={departmentNames
                  .filter((d) => d !== "All")
                  .map((d) => ({ value: d, label: d }))}
              />
            </div>
            <div>
              <label
                htmlFor="plan-task-priority"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Priority
              </label>
              <HostSelect
                id="plan-task-priority"
                size="sm"
                ariaLabel="Priority"
                value={severity}
                onChange={(val) =>
                  setSeverity(val as HostTaskDto["severity"])
                }
                options={[
                  { value: "critical", label: "Critical" },
                  { value: "high", label: "High" },
                  { value: "medium", label: "Medium" },
                  { value: "low", label: "Low" },
                ]}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="plan-task-assignee"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Assignee
              </label>
              <input
                id="plan-task-assignee"
                list="plan-assignee-suggestions"
                value={assigneeName}
                onChange={(e) => setAssigneeName(e.target.value)}
                placeholder="Production Lead"
                className="w-full h-11 sm:h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
              <datalist id="plan-assignee-suggestions">
                {teamMembers.map((m) => (
                  <option key={m.id} value={m.name} />
                ))}
              </datalist>
            </div>
            <div>
              <label
                htmlFor="plan-task-due"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Due label
              </label>
              <input
                id="plan-task-due"
                value={dueLabel}
                onChange={(e) => setDueLabel(e.target.value)}
                placeholder="Tomorrow · 16:00"
                className="w-full h-11 sm:h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>

          {formError && (
            <p
              role="alert"
              className="rounded-lg border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3 py-2 text-[12px] text-[var(--host-crimson-text)]"
            >
              {formError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowTaskModal(false)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              {editingTask ? "Update Task" : "Save Task"}
            </button>
          </div>
        </form>
      </HostDialog>

      {/* Manage Departments Modal */}
      <HostDialog
        open={showDeptModal}
        onClose={() => {
          setShowDeptModal(false);
          setEditingDeptId(null);
          setDeptError(null);
        }}
        title="Manage Departments"
        subtitle="Create, rename, or remove show-day workstreams"
      >
        <div className="space-y-4">
          <form onSubmit={(e) => void handleAddDepartment(e)} className="flex gap-2" noValidate>
            <label htmlFor="new-dept-input" className="sr-only">
              New department name
            </label>
            <input
              id="new-dept-input"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="e.g. Hospitality, F&B, Ticketing"
              className="flex-1 h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
            />
            <button
              type="submit"
              className="host-fy-primary h-10 rounded-full px-4 font-display text-[13px] font-semibold"
            >
              Create
            </button>
          </form>

          {deptError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {deptError}
            </p>
          )}

          <div className="divide-y divide-[var(--host-border-subtle)] max-h-[300px] overflow-y-auto">
            {departments.map((dept) => {
              const count = tasks.filter((t) => t.workstream === dept.name).length;
              const isEditing = editingDeptId === dept.id;
              return (
                <div
                  key={dept.id}
                  className="flex items-center justify-between gap-2 py-2.5"
                >
                  {isEditing ? (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        void renameDepartment(dept.id, editingDeptName);
                        setEditingDeptId(null);
                      }}
                      className="flex flex-1 items-center gap-2"
                    >
                      <input
                        value={editingDeptName}
                        onChange={(e) => setEditingDeptName(e.target.value)}
                        className="flex-1 h-8 rounded border border-[var(--host-mint)] bg-[var(--host-bg-raised)] px-2.5 text-[12.5px] text-[var(--host-text-primary)] outline-none"
                        autoFocus
                      />
                      <button
                        type="submit"
                        className="h-8 rounded bg-[var(--host-mint)] px-2.5 text-[11.5px] font-bold text-[#090D16]"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingDeptId(null)}
                        className="h-8 rounded border border-[var(--host-border-card)] px-2 text-[11.5px] text-[var(--host-text-muted)]"
                      >
                        Cancel
                      </button>
                    </form>
                  ) : (
                    <>
                      <div className="min-w-0">
                        <span className="text-[13px] font-semibold text-[var(--host-text-primary)]">
                          {dept.name}
                        </span>
                        <span className="ml-2 font-mono text-[11px] text-[var(--host-text-dim)]">
                          {count} {count === 1 ? "task" : "tasks"}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingDeptId(dept.id);
                            setEditingDeptName(dept.name);
                          }}
                          aria-label={`Rename ${dept.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                        >
                          <Pencil size={12} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (deptFilter === dept.name) setDeptFilter("All");
                            void deleteDepartment(dept.id);
                          }}
                          aria-label={`Delete ${dept.name}`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </HostDialog>

      {/* Add / Edit Show-Day Cue Modal */}
      <HostDialog
        open={showCueModal}
        onClose={() => {
          setShowCueModal(false);
          setEditingCue(null);
          setCueError(null);
        }}
        title={editingCue ? "Edit Timeline Cue" : "Add Show-Day Cue"}
        subtitle="Schedule an hour-by-hour cue for your crew"
      >
        <form onSubmit={handleSaveCue} className="space-y-4" noValidate>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cue-time-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Time (24h)
              </label>
              <input
                id="cue-time-input"
                value={cueTime}
                onChange={(e) => setCueTime(e.target.value)}
                placeholder="18:30"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div className="col-span-2">
              <label
                htmlFor="cue-title-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Cue title
              </label>
              <input
                id="cue-title-input"
                required
                value={cueTitle}
                onChange={(e) => setCueTitle(e.target.value)}
                placeholder="Doors Open & Scanner Sync"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label
                htmlFor="cue-owner-input"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Owner
              </label>
              <input
                id="cue-owner-input"
                value={cueOwner}
                onChange={(e) => setCueOwner(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="cue-dept-select"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Department
              </label>
              <HostSelect
                id="cue-dept-select"
                size="sm"
                ariaLabel="Department"
                value={cueDept}
                onChange={setCueDept}
                options={departmentNames
                  .filter((d) => d !== "All")
                  .map((d) => ({ value: d, label: d }))}
              />
            </div>
            <div>
              <label
                htmlFor="cue-status-select"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Status
              </label>
              <HostSelect
                id="cue-status-select"
                size="sm"
                ariaLabel="Status"
                value={cueStatus}
                onChange={(val) => setCueStatus(val as RunOfShowCue["status"])}
                options={[
                  { value: "upcoming", label: "Upcoming" },
                  { value: "in_progress", label: "Active Now" },
                  { value: "ready", label: "Ready" },
                ]}
              />
            </div>
          </div>

          {cueError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {cueError}
            </p>
          )}

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => setShowCueModal(false)}
              className="host-fy-ghost h-11 rounded-full px-5 text-[13.5px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-11 rounded-full px-5 font-display text-[13.5px] font-semibold"
            >
              {editingCue ? "Update Cue" : "Save Cue"}
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
