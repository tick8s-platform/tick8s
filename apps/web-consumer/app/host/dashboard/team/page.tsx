"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  Download,
  FolderPlus,
  KeyRound,
  PauseCircle,
  Pencil,
  Phone,
  PlayCircle,
  Plus,
  QrCode,
  Share2,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import type { EnabledModules, OptionalModuleKey } from "@tick8s/types";
import {
  useHostOsModules,
  type DepartmentRole,
  type TeamMemberRow,
} from "@/components/host-dashboard/host-os-modules-context";
import {
  CountUp,
  MotionCard,
  Seg,
  ViewHead,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostDialog,
  HostEmptyState,
  HostSelect,
  HostStatusBadge,
  formatInr,
} from "@/components/host-dashboard/host-ui";
import { cn } from "@/lib/utils";

type TeamTab = "squads" | "scanners" | "roster";

const ROLE_PERMISSIONS: Record<TeamMemberRow["role"], string[]> = {
  Owner: ["Full Control", "Payouts & GST", "Manage Team"],
  "Production Lead": ["Departments & Plan", "Run of Show", "Vendors"],
  "Gate Supervisor": ["Scanner PINs", "Gate Ops", "Attendee Check-in"],
  "Finance / Cashier": ["Collect Cash", "Promoter Float", "Settlements"],
};

export default function TeamsAndDepartmentsPage() {
  const {
    workspaces,
    activeWorkspaceId,
    events,
    activeEventId,
    activeEvent,
    liveStats,
    promoters,
    pausedPromoterIds,
    invitePromoter,
    updatePromoter,
  } = useHostDashboard();

  const {
    departments,
    departmentAssignments,
    tasks,
    scannerPins,
    teamMembers,
    addDepartment,
    renameDepartment,
    deleteDepartment,
    restoreDefaultDepartments,
    assignDepartmentLead,
    assignDepartmentCoLead,
    assignDepartmentMemberWithRole,
    toggleDepartmentMember,
    updateDepartmentShift,
    copySquadFromEvent,
    addScannerPin,
    toggleScannerPin,
    deleteScannerPin,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember,
    getWorkspaceRosterPreview,
    importTeamMembersFromWorkspace,
  } = useHostOsModules();

  const [tab, setTab] = useState<TeamTab>("squads");
  const [notice, setNotice] = useState<string | null>(null);
  const [inviteModalOpen, setInviteModalOpen] = useState(false);

  // Department add / rename / assign states
  const [deptModalOpen, setDeptModalOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [newDeptModules, setNewDeptModules] = useState<EnabledModules>({
    chat: true,
    tasks: true,
    duty_roster: true,
  });
  const [deptError, setDeptError] = useState<string | null>(null);
  const [editingDeptId, setEditingDeptId] = useState<string | null>(null);
  const [editingDeptName, setEditingDeptName] = useState("");
  const [assigningDeptId, setAssigningDeptId] = useState<string | null>(null);

  // Copy squad from past event modal
  const [copySquadOpen, setCopySquadOpen] = useState(false);
  const [sourceEventId, setSourceEventId] = useState<string>("");

  // Volunteer & Scanner PIN states
  const [selectedScannerMemberId, setSelectedScannerMemberId] = useState<string>("__new__");
  const [volName, setVolName] = useState("");
  const [volContact, setVolContact] = useState("");
  const [volGate, setVolGate] = useState(
    liveStats?.gates[0]?.gateName ?? "Main Gate",
  );
  const [pinError, setPinError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Promoter quick-access states
  const [promoName, setPromoName] = useState("");
  const [promoPhone, setPromoPhone] = useState("");
  const [promoCommission, setPromoCommission] = useState("10");
  const [promoError, setPromoError] = useState<string | null>(null);

  // Workspace Roster invite & import states
  const [memberName, setMemberName] = useState("");
  const [memberContact, setMemberContact] = useState("");
  const [selectedDeptId, setSelectedDeptId] = useState<string>("");
  const [selectedDeptRole, setSelectedDeptRole] = useState<DepartmentRole>("crew");
  const [inviteError, setInviteError] = useState<string | null>(null);

  const activeTargetDeptId = selectedDeptId || departments[0]?.id || "";
  const targetDeptAssign = activeTargetDeptId
    ? departmentAssignments[activeTargetDeptId]
    : undefined;
  const currentDeptLead = targetDeptAssign?.leadId
    ? teamMembers.find((m) => m.id === targetDeptAssign.leadId)
    : undefined;
  const currentDeptCoLead = targetDeptAssign?.coLeadId
    ? teamMembers.find((m) => m.id === targetDeptAssign.coLeadId)
    : undefined;

  const [importOpen, setImportOpen] = useState(false);
  const [sourceWsId, setSourceWsId] = useState<string>("");
  const [previewMembers, setPreviewMembers] = useState<TeamMemberRow[]>([]);
  const [selectedImportIds, setSelectedImportIds] = useState<string[]>([]);
  const [importLoading, setImportLoading] = useState(false);

  const otherWorkspaces = useMemo(
    () => workspaces.filter((w) => w.id !== activeWorkspaceId),
    [workspaces, activeWorkspaceId],
  );
  const otherEvents = useMemo(
    () => events.filter((e) => e.id !== activeEventId),
    [events, activeEventId],
  );

  const activeScannersCount = useMemo(
    () => scannerPins.filter((p) => p.isActive).length,
    [scannerPins],
  );
  const assignedStaffCount = useMemo(() => {
    const ids = new Set<string>();
    for (const assign of Object.values(departmentAssignments)) {
      if (assign.leadId) ids.add(assign.leadId);
      for (const mId of assign.memberIds) ids.add(mId);
    }
    return ids.size;
  }, [departmentAssignments]);
  const missingLeadCount = useMemo(
    () =>
      departments.filter((d) => !departmentAssignments[d.id]?.leadId).length,
    [departments, departmentAssignments],
  );

  const flashNotice = (msg: string) => {
    setNotice(msg);
    window.setTimeout(() => setNotice(null), 2600);
  };

  const handleCopy = (id: string, text: string, label: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      void navigator.clipboard.writeText(text);
    }
    setCopiedId(id);
    flashNotice(`${label} copied to clipboard.`);
    window.setTimeout(() => setCopiedId(null), 1800);
  };

  const handleAddDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    setDeptError(null);
    const clean = newDeptName.trim();
    if (clean.length < 2) {
      setDeptError("Department name must be at least 2 characters.");
      return;
    }
    if (
      departments.some((d) => d.name.toLowerCase() === clean.toLowerCase())
    ) {
      setDeptError("This department already exists for this event.");
      return;
    }
    await addDepartment(clean, newDeptModules);
    setNewDeptName("");
    setNewDeptModules({ chat: true, tasks: true, duty_roster: true });
    setDeptModalOpen(false);
    flashNotice(`Department "${clean}" added with portal toggles.`);
  };

  const handleCreatePin = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError(null);
    const existingMember =
      selectedScannerMemberId !== "__new__"
        ? teamMembers.find((m) => m.id === selectedScannerMemberId)
        : undefined;
    const cleanName = existingMember ? existingMember.name : volName.trim();
    if (cleanName.length < 2) {
      setPinError("Select a team member or enter volunteer / bouncer name.");
      return;
    }
    const gate = volGate || liveStats?.gates[0]?.gateName || "Main Gate";
    const created = await addScannerPin({
      volunteerName: cleanName,
      gateName: gate,
    });
    const contactEmail = existingMember
      ? existingMember.phoneOrEmail
      : volContact.trim();
    let memberId = existingMember?.id;
    if (!existingMember && !teamMembers.some((m) => m.name.toLowerCase() === cleanName.toLowerCase())) {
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
    setVolName("");
    setVolContact("");
    setSelectedScannerMemberId("__new__");
    flashNotice(`Scanner PIN ${created.pinLastFour} issued & assigned to ${created.volunteerName} (${gate}).`);
  };

  const handleAddPromoter = async (e: React.FormEvent) => {
    e.preventDefault();
    setPromoError(null);
    const cleanName = promoName.trim();
    const cleanPhone = promoPhone.trim();
    if (cleanName.length < 2) {
      setPromoError("Enter promoter name.");
      return;
    }
    if (cleanPhone.length < 8) {
      setPromoError("Enter a valid mobile number.");
      return;
    }
    await invitePromoter({
      name: cleanName,
      phone: cleanPhone,
      maxDailyFloatInr: 10000,
      commissionRatePercent: Math.min(50, Math.max(0, Number(promoCommission || 10))),
    });
    setPromoName("");
    setPromoPhone("");
    flashNotice(`Promoter ${cleanName} added and portal access enabled.`);
  };

  const inferWorkspaceRoleForDept = (deptName: string): TeamMemberRow["role"] => {
    const lower = deptName.toLowerCase();
    if (lower.includes("security") || lower.includes("gate")) return "Gate Supervisor";
    if (lower.includes("finance") || lower.includes("box")) return "Finance / Cashier";
    return "Production Lead";
  };

  const handleInviteMember = (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError(null);
    if (memberName.trim().length < 2) {
      setInviteError("Enter the team member's full name.");
      return;
    }
    if (memberContact.trim().length < 5) {
      setInviteError("Enter a mobile number or email address.");
      return;
    }
    if (!activeTargetDeptId) {
      setInviteError("Select a department for this member.");
      return;
    }
    const cleanName = memberName.trim();
    const targetDept = departments.find((d) => d.id === activeTargetDeptId);
    const created = addTeamMember({
      name: cleanName,
      phoneOrEmail: memberContact.trim(),
      role: inferWorkspaceRoleForDept(targetDept?.name ?? "Production"),
    });
    assignDepartmentMemberWithRole(
      activeTargetDeptId,
      created.id,
      selectedDeptRole,
      memberContact.trim(),
    );
    setMemberName("");
    setMemberContact("");
    setSelectedDeptRole("crew");
    setInviteModalOpen(false);
    const roleLabel =
      selectedDeptRole === "lead"
        ? "Lead"
        : selectedDeptRole === "co_lead"
          ? "Co-Lead"
          : "Crew";
    flashNotice(
      `Added ${cleanName} as ${roleLabel} in ${targetDept?.name ?? "department"}.`,
    );
  };

  const openImportDialog = async () => {
    const defaultSource = otherWorkspaces[0]?.id ?? "";
    setSourceWsId(defaultSource);
    setSelectedImportIds([]);
    setImportOpen(true);
    if (defaultSource) {
      setImportLoading(true);
      const list = await getWorkspaceRosterPreview(defaultSource);
      setPreviewMembers(list);
      setImportLoading(false);
    } else {
      setPreviewMembers([]);
    }
  };

  const handleSourceWsChange = async (wsId: string) => {
    setSourceWsId(wsId);
    setSelectedImportIds([]);
    if (!wsId) {
      setPreviewMembers([]);
      return;
    }
    setImportLoading(true);
    const list = await getWorkspaceRosterPreview(wsId);
    setPreviewMembers(list);
    setImportLoading(false);
  };

  const existingContactsSet = useMemo(
    () => new Set(teamMembers.map((m) => m.phoneOrEmail.trim().toLowerCase())),
    [teamMembers],
  );

  const handleImportConfirm = async () => {
    if (!sourceWsId || selectedImportIds.length === 0) return;
    const count = await importTeamMembersFromWorkspace(
      sourceWsId,
      selectedImportIds,
    );
    setImportOpen(false);
    flashNotice(
      count > 0
        ? `Imported ${count} member${count === 1 ? "" : "s"} into this workspace.`
        : "Selected members were already in this workspace.",
    );
  };

  const handleCopySquadConfirm = async () => {
    if (!sourceEventId) return;
    const count = await copySquadFromEvent(sourceEventId);
    setCopySquadOpen(false);
    flashNotice(
      count > 0
        ? `Synced ${count} department squads into ${activeEvent?.title ?? "current event"}.`
        : "No new departments found to copy.",
    );
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Teams, Departments & Gate Staff"
        id="host-h-team"
        sub={`Manage event squads, volunteer scanner PINs, promoter access, and your workspace roster.${activeEvent ? ` · ${activeEvent.title}` : ""}`}
      >
        <div className="flex flex-wrap items-center gap-2">
          <Seg<TeamTab>
            id="team-tabs"
            label="Teams and departments view"
            value={tab}
            onChange={setTab}
            options={[
              { id: "squads", label: "Event Squads" },
              { id: "scanners", label: "Volunteers & Scanners" },
              { id: "roster", label: "Workspace Roster" },
            ]}
          />
          <button
            type="button"
            onClick={() => {
              setInviteError(null);
              setInviteModalOpen(true);
            }}
            className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
          >
            <UserPlus size={14} aria-hidden="true" />
            <span>Add Team Member</span>
          </button>
        </div>
      </ViewHead>

      {notice && (
        <div
          role="status"
          className="rounded-lg border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-4 py-2.5 text-[12.5px] font-medium text-[var(--host-mint-text)]"
        >
          {notice}
        </div>
      )}

      {/* Top KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <MotionCard className="host-card p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--host-text-dim)]">
            Assigned Crew
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-[22px] font-semibold host-tabular text-[var(--host-text-primary)]">
              <CountUp value={assignedStaffCount} />
            </span>
            <span className="text-[12px] text-[var(--host-text-dim)]">
              / {teamMembers.length} in workspace
            </span>
          </div>
        </MotionCard>

        <MotionCard className="host-card p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--host-text-dim)]">
            Active Gate Scanners
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-[22px] font-semibold host-tabular text-[var(--host-mint)]">
              <CountUp value={activeScannersCount} />
            </span>
            <span className="text-[12px] text-[var(--host-text-dim)]">
              / {scannerPins.length} PINs issued
            </span>
          </div>
        </MotionCard>

        <MotionCard className="host-card p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--host-text-dim)]">
            Event Departments
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-[22px] font-semibold host-tabular text-[var(--host-text-primary)]">
              <CountUp value={departments.length} />
            </span>
            {missingLeadCount > 0 ? (
              <HostStatusBadge tone="amber">
                {missingLeadCount} need lead
              </HostStatusBadge>
            ) : (
              <HostStatusBadge tone="mint">All led</HostStatusBadge>
            )}
          </div>
        </MotionCard>

        <MotionCard className="host-card p-4">
          <div className="text-[11px] font-medium uppercase tracking-wider text-[var(--host-text-dim)]">
            Promoter Portals
          </div>
          <div className="mt-1.5 flex items-baseline gap-2">
            <span className="font-mono text-[22px] font-semibold host-tabular text-[var(--host-text-primary)]">
              <CountUp
                value={promoters.filter((p) => !pausedPromoterIds[p.id]).length}
              />
            </span>
            <span className="text-[12px] text-[var(--host-text-dim)]">
              / {promoters.length} active
            </span>
          </div>
        </MotionCard>
      </div>

      {/* TAB 1: EVENT SQUADS */}
      {tab === "squads" && (
        <section aria-label="Event departments and squads" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Event Departments &amp; Squad Assignments
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Synced live with Project Plan workstreams. Assign a lead and crew to each department.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  const count = await restoreDefaultDepartments();
                  flashNotice(
                    count > 0
                      ? `Restored ${count} default department${count === 1 ? "" : "s"}.`
                      : "All default departments are already present.",
                  );
                }}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 text-[12.5px] font-medium text-[var(--host-text-secondary)] hover:border-[var(--host-mint-border)] hover:text-[var(--host-text-primary)]"
              >
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Restore Defaults</span>
              </button>
              {otherEvents.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setSourceEventId(otherEvents[0]?.id ?? "");
                    setCopySquadOpen(true);
                  }}
                  className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 text-[12.5px] font-medium text-[var(--host-text-secondary)] hover:border-[var(--host-mint-border)] hover:text-[var(--host-text-primary)]"
                >
                  <Copy size={14} aria-hidden="true" />
                  <span>Copy Squad from Event</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setDeptError(null);
                  setDeptModalOpen(true);
                }}
                className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
              >
                <FolderPlus size={14} aria-hidden="true" />
                <span>New Department</span>
              </button>
            </div>
          </div>

          {departments.length === 0 ? (
            <HostEmptyState
              icon={<Users size={22} />}
              title="No departments yet"
              description="Recover all default event departments (Production, Gate Ops, Security, Permissions, etc.) or create a custom department."
              action={
                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      const count = await restoreDefaultDepartments();
                      flashNotice(`Restored ${count} default departments.`);
                    }}
                    className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-[13px] font-semibold"
                  >
                    <ShieldCheck size={14} />
                    Restore Default Departments
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeptModalOpen(true)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 text-[13px] font-semibold text-[var(--host-text-primary)] hover:border-[var(--host-border-strong)]"
                  >
                    <Plus size={14} />
                    Add Custom Department
                  </button>
                </div>
              }
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {departments.map((dept) => {
                const assign = departmentAssignments[dept.id] ?? {
                  memberIds: [],
                };
                const deptTasks = tasks.filter(
                  (t) => t.workstream.toLowerCase() === dept.name.toLowerCase(),
                );
                const doneTasks = deptTasks.filter(
                  (t) => t.status === "completed",
                ).length;
                const overdueTasks = deptTasks.filter(
                  (t) => t.status === "overdue" || t.status === "blocked",
                ).length;
                const leadMember = teamMembers.find(
                  (m) => m.id === assign.leadId,
                );
                const assignedMembers = teamMembers.filter((m) =>
                  assign.memberIds.includes(m.id),
                );
                const isEditing = editingDeptId === dept.id;
                const isAssigning = assigningDeptId === dept.id;

                return (
                  <MotionCard key={dept.id} className="host-card p-5 space-y-4">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {isEditing ? (
                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              if (editingDeptName.trim().length >= 2) {
                                void renameDepartment(
                                  dept.id,
                                  editingDeptName.trim(),
                                );
                                setEditingDeptId(null);
                              }
                            }}
                            className="flex items-center gap-2"
                          >
                            <input
                              value={editingDeptName}
                              onChange={(e) =>
                                setEditingDeptName(e.target.value)
                              }
                              aria-label={`Rename ${dept.name}`}
                              className="h-8 flex-1 rounded-lg border border-[var(--host-mint)] bg-[var(--host-bg-raised)] px-2.5 text-[13px] text-[var(--host-text-primary)] outline-none"
                            />
                            <button
                              type="submit"
                              className="h-8 rounded-lg bg-[var(--host-mint)] px-2.5 text-[11.5px] font-semibold text-[#090D16]"
                            >
                              Save
                            </button>
                          </form>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                              {dept.name}
                            </h3>
                            <span className="font-mono text-[11px] text-[var(--host-text-dim)]">
                              {doneTasks}/{deptTasks.length} tasks
                            </span>
                            {overdueTasks > 0 && (
                              <HostStatusBadge tone="amber">
                                {overdueTasks} urgent
                              </HostStatusBadge>
                            )}
                          </div>
                        )}
                      </div>

                      {!isEditing && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingDeptId(dept.id);
                              setEditingDeptName(dept.name);
                            }}
                            aria-label={`Rename ${dept.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                          >
                            <Pencil size={13} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            onClick={() => void deleteDepartment(dept.id)}
                            aria-label={`Delete ${dept.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Department Lead & Co-Lead (Max 2 leaders per department) */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label
                          htmlFor={`lead-${dept.id}`}
                          className="block text-[11px] font-medium text-[var(--host-text-dim)] mb-1"
                        >
                          Lead (Max 1)
                        </label>
                        <div className="flex items-center gap-1.5">
                          <HostSelect
                            id={`lead-${dept.id}`}
                            ariaLabel={`Lead for ${dept.name}`}
                            value={assign.leadId ?? ""}
                            onChange={(val) =>
                              assignDepartmentLead(dept.id, val || undefined)
                            }
                            className="flex-1"
                            options={[
                              { value: "", label: "Unassigned" },
                              ...teamMembers.map((m) => ({
                                value: m.id,
                                label: m.name,
                              })),
                            ]}
                          />
                          {leadMember &&
                            leadMember.phoneOrEmail.startsWith("+") && (
                              <a
                                href={`tel:${leadMember.phoneOrEmail.replace(/\s+/g, "")}`}
                                aria-label={`Call ${leadMember.name}`}
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-mint)] hover:border-[var(--host-mint-border)]"
                              >
                                <Phone size={14} aria-hidden="true" />
                              </a>
                            )}
                        </div>
                      </div>

                      <div>
                        <label
                          htmlFor={`colead-${dept.id}`}
                          className="block text-[11px] font-medium text-[var(--host-text-dim)] mb-1"
                        >
                          Co-Lead (Max 1)
                        </label>
                        <HostSelect
                          id={`colead-${dept.id}`}
                          ariaLabel={`Co-Lead for ${dept.name}`}
                          value={assign.coLeadId ?? ""}
                          onChange={(val) =>
                            assignDepartmentCoLead(dept.id, val || undefined)
                          }
                          options={[
                            { value: "", label: "Unassigned" },
                            ...teamMembers.map((m) => ({
                              value: m.id,
                              label: m.name,
                            })),
                          ]}
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`shift-${dept.id}`}
                        className="block text-[11px] font-medium text-[var(--host-text-dim)] mb-1"
                      >
                        Zone / Shift Timing
                      </label>
                      <input
                        id={`shift-${dept.id}`}
                        value={assign.shiftNote ?? ""}
                        onChange={(e) =>
                          updateDepartmentShift(dept.id, e.target.value)
                        }
                        placeholder="e.g. Main Stage · 16:00–23:00"
                        className="h-9 w-full rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                      />
                    </div>

                    {/* Assigned Crew */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-medium text-[var(--host-text-dim)]">
                          Assigned Squad ({assignedMembers.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAssigningDeptId(isAssigning ? null : dept.id)
                          }
                          className="text-[11.5px] font-medium text-[var(--host-mint)] hover:underline"
                        >
                          {isAssigning ? "Done" : "+ Assign Crew"}
                        </button>
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {assignedMembers.length === 0 ? (
                          <span className="text-[12px] text-[var(--host-text-dim)]">
                            No staff assigned yet.
                          </span>
                        ) : (
                          assignedMembers.map((m) => {
                            const roleTag =
                              assign.leadId === m.id
                                ? "Lead"
                                : assign.coLeadId === m.id
                                  ? "Co-Lead"
                                  : "Crew";
                            return (
                              <span
                                key={m.id}
                                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 py-1 text-[11.5px] text-[var(--host-text-secondary)]"
                              >
                                <span className="font-medium text-[var(--host-text-primary)]">
                                  {m.name}
                                </span>
                                <span
                                  className={cn(
                                    "text-[10.5px]",
                                    roleTag === "Lead"
                                      ? "text-[var(--host-mint)] font-semibold"
                                      : roleTag === "Co-Lead"
                                        ? "text-[var(--host-amber)] font-medium"
                                        : "text-[var(--host-text-dim)]",
                                  )}
                                >
                                  · {roleTag}
                                </span>
                              </span>
                            );
                          })
                        )}
                      </div>

                      {isAssigning && (
                        <div className="rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-2.5 space-y-1.5">
                          {teamMembers.map((m) => {
                            const checked = assign.memberIds.includes(m.id);
                            return (
                              <label
                                key={m.id}
                                className="flex items-center justify-between gap-2 rounded px-2 py-1 text-[12px] hover:bg-[var(--host-bg-card)] cursor-pointer"
                              >
                                <span className="flex items-center gap-2">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() =>
                                      toggleDepartmentMember(dept.id, m.id)
                                    }
                                    className="accent-[var(--host-mint)]"
                                  />
                                  <span className="text-[var(--host-text-primary)]">
                                    {m.name}
                                  </span>
                                </span>
                                <span className="text-[11px] text-[var(--host-text-dim)]">
                                  {m.role}
                                </span>
                              </label>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--host-border-subtle)] pt-3 text-[12px]">
                      <span className="text-[var(--host-text-dim)]">
                        {deptTasks.length === 0
                          ? "No tasks in this department"
                          : `${deptTasks.length} tasks in Project Plan`}
                      </span>
                      <Link
                        href="/host/dashboard/plan"
                        className="inline-flex items-center gap-1 font-medium text-[var(--host-mint)] hover:underline"
                      >
                        <span>View Tasks</span>
                        <ArrowRight size={12} aria-hidden="true" />
                      </Link>
                    </div>
                  </MotionCard>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 2: VOLUNTEERS, GATE SCANNERS & PROMOTER ACCESS */}
      {tab === "scanners" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Gate Scanner PINs */}
          <section
            aria-label="Volunteers and Gate Scanner PINs"
            className="lg:col-span-7 host-card p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                  Volunteers &amp; Gate Scanner PINs
                </h2>
                <p className="text-[12px] text-[var(--host-text-dim)]">
                  Synced with Gate Security. Issue 4-digit offline mesh scanner PINs or revoke access instantly.
                </p>
              </div>
              <Link
                href="/host/dashboard/live"
                className="shrink-0 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--host-mint)] hover:underline"
              >
                <span>Live Ops</span>
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <form
              onSubmit={(e) => void handleCreatePin(e)}
              noValidate
              className="space-y-2.5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <HostSelect
                  id="vol-member-select"
                  ariaLabel="Select team member or add new gate staff"
                  value={selectedScannerMemberId}
                  onChange={setSelectedScannerMemberId}
                  options={[
                    { value: "__new__", label: "+ Add New Gate Staff Member" },
                    ...teamMembers.map((m) => ({
                      value: m.id,
                      label: m.name,
                      hint: m.role,
                    })),
                  ]}
                />
                <HostSelect
                  id="vol-gate"
                  ariaLabel="Assigned gate"
                  value={volGate}
                  onChange={setVolGate}
                  options={((liveStats?.gates.length ?? 0) > 0
                    ? (liveStats?.gates ?? []).map((g) => ({
                        value: g.gateName,
                        label: g.gateName,
                      }))
                    : [
                        { value: "Main Gate", label: "Main Gate" },
                        { value: "VIP Entry", label: "VIP Entry" },
                        { value: "Backstage", label: "Backstage" },
                      ])}
                />
              </div>

              {selectedScannerMemberId === "__new__" && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    id="vol-name"
                    value={volName}
                    onChange={(e) => setVolName(e.target.value)}
                    placeholder="Volunteer / bouncer name"
                    aria-label="Volunteer or bouncer name"
                    className="h-10 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                  />
                  <input
                    id="vol-contact"
                    value={volContact}
                    onChange={(e) => setVolContact(e.target.value)}
                    placeholder="Phone or email (optional, adds to roster)"
                    aria-label="Volunteer phone or email"
                    className="h-10 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                  />
                </div>
              )}

              <button
                type="submit"
                className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-4 font-display text-[13px] font-semibold"
              >
                <QrCode size={14} aria-hidden="true" />
                <span>Assign &amp; Issue Scanner PIN</span>
              </button>
            </form>
            {pinError && (
              <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
                {pinError}
              </p>
            )}

            <div className="divide-y divide-[var(--host-border-subtle)]">
              {scannerPins.map((pinItem) => {
                const maskedPin = `••••${pinItem.pinLastFour}`;
                const waText = encodeURIComponent(
                  `Tick8's Gate Scanner Access for ${activeEvent?.title ?? "Event"}:\nVolunteer: ${pinItem.volunteerName}\nGate: ${pinItem.gateName}\nScanner PIN ending: ${pinItem.pinLastFour}`,
                );
                return (
                  <div
                    key={pinItem.id}
                    className="flex flex-wrap items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13.5px] font-semibold text-[var(--host-text-primary)]">
                          {pinItem.volunteerName}
                        </span>
                        <HostStatusBadge
                          tone={pinItem.isActive ? "mint" : "crimson"}
                        >
                          {pinItem.isActive ? "Active" : "Revoked"}
                        </HostStatusBadge>
                      </div>
                      <div className="mt-0.5 text-[11.5px] text-[var(--host-text-dim)]">
                        {pinItem.gateName} ·{" "}
                        <span className="font-mono host-tabular">
                          {pinItem.scansToday.toLocaleString("en-IN")} scans
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 py-1 font-mono text-[13px] font-semibold tracking-widest text-[var(--host-mint)]">
                        {maskedPin}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `pin-${pinItem.id}`,
                            pinItem.pinLastFour,
                            "Scanner PIN last 4 digits",
                          )
                        }
                        aria-label={`Copy PIN for ${pinItem.volunteerName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                      >
                        {copiedId === `pin-${pinItem.id}` ? (
                          <Check size={13} className="text-[var(--host-mint)]" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                      <a
                        href={`https://wa.me/?text=${waText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Share PIN on WhatsApp for ${pinItem.volunteerName}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-mint)] hover:border-[var(--host-mint-border)]"
                      >
                        <Share2 size={13} />
                      </a>
                      <button
                        type="button"
                        onClick={() => void toggleScannerPin(pinItem.id)}
                        className={cn(
                          "h-8 rounded-md border px-2.5 text-[11.5px] font-medium transition-colors",
                          pinItem.isActive
                            ? "border-[var(--host-amber-border)] text-[var(--host-amber)] hover:bg-[var(--host-amber-soft)]"
                            : "border-[var(--host-mint-border)] text-[var(--host-mint)] hover:bg-[var(--host-mint-soft)]",
                        )}
                      >
                        {pinItem.isActive ? "Revoke" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => void deleteScannerPin(pinItem.id)}
                        aria-label={`Delete ${pinItem.volunteerName} PIN`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Promoter Portal Access */}
          <section
            aria-label="Promoter portal access"
            className="lg:col-span-5 host-card p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                  Promoter Portal Access
                </h2>
                <p className="text-[12px] text-[var(--host-text-dim)]">
                  Synced with Promoters &amp; Cash. Pause or share portal access without duplicating agents.
                </p>
              </div>
              <Link
                href="/host/dashboard/promoters"
                className="shrink-0 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--host-mint)] hover:underline"
              >
                <span>Cash Ledger</span>
                <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>

            <form
              onSubmit={(e) => void handleAddPromoter(e)}
              noValidate
              className="space-y-2"
            >
              <div className="flex flex-wrap gap-2">
                <input
                  value={promoName}
                  onChange={(e) => setPromoName(e.target.value)}
                  placeholder="Promoter name"
                  aria-label="Promoter name"
                  className="flex-1 min-w-[120px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
                <input
                  value={promoPhone}
                  onChange={(e) => setPromoPhone(e.target.value)}
                  placeholder="Mobile (+91...)"
                  aria-label="Promoter phone"
                  className="flex-1 min-w-[120px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 flex-1">
                  <label
                    htmlFor="promo-comm"
                    className="text-[11.5px] text-[var(--host-text-dim)] shrink-0"
                  >
                    Comm %
                  </label>
                  <input
                    id="promo-comm"
                    type="number"
                    min={0}
                    max={50}
                    value={promoCommission}
                    onChange={(e) => setPromoCommission(e.target.value)}
                    className="w-20 h-9 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 font-mono text-[12.5px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                  />
                </div>
                <button
                  type="submit"
                  className="host-fy-primary inline-flex h-9 items-center gap-1.5 rounded-full px-4 font-display text-[12.5px] font-semibold"
                >
                  <KeyRound size={13} aria-hidden="true" />
                  <span>Grant Access</span>
                </button>
              </div>
              {promoError && (
                <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
                  {promoError}
                </p>
              )}
            </form>

            <div className="divide-y divide-[var(--host-border-subtle)]">
              {promoters.map((p) => {
                const isPaused = Boolean(pausedPromoterIds[p.id]);
                const portalUrl =
                  typeof window !== "undefined"
                    ? `${window.location.origin}/promoter?code=${encodeURIComponent(p.referralCode)}`
                    : `/promoter?code=${encodeURIComponent(p.referralCode)}`;
                return (
                  <div
                    key={p.id}
                    className="flex items-center justify-between gap-2.5 py-3"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-[13px] font-semibold text-[var(--host-text-primary)]">
                          {p.name}
                        </span>
                        <HostStatusBadge tone={isPaused ? "amber" : "mint"}>
                          {isPaused ? "Paused" : "Active"}
                        </HostStatusBadge>
                      </div>
                      <div className="mt-0.5 font-mono text-[11px] text-[var(--host-text-dim)]">
                        {p.referralCode} · {p.commissionRatePercent}% · Float{" "}
                        {formatInr(p.currentFloatInr)}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            `promo-${p.id}`,
                            portalUrl,
                            "Promoter portal link",
                          )
                        }
                        aria-label={`Copy portal link for ${p.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:text-[var(--host-text-primary)]"
                      >
                        {copiedId === `promo-${p.id}` ? (
                          <Check size={13} className="text-[var(--host-mint)]" />
                        ) : (
                          <Copy size={13} />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void updatePromoter(p.id, { paused: !isPaused })
                        }
                        aria-label={`${isPaused ? "Activate" : "Pause"} portal for ${p.name}`}
                        className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 text-[11.5px] font-medium text-[var(--host-text-secondary)] hover:border-[var(--host-mint-border)]"
                      >
                        {isPaused ? (
                          <>
                            <PlayCircle size={13} className="text-[var(--host-mint)]" />
                            <span>Activate</span>
                          </>
                        ) : (
                          <>
                            <PauseCircle size={13} className="text-[var(--host-amber)]" />
                            <span>Pause</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: WORKSPACE ROSTER */}
      {tab === "roster" && (
        <section
          aria-label="Workspace core team roster"
          className="host-card p-5 space-y-5"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Workspace Core Roster &amp; Permissions
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Permanent staff for this workspace. Import trusted members from any of your other workspaces in one click.
              </p>
            </div>
            {otherWorkspaces.length > 0 && (
              <button
                type="button"
                onClick={() => void openImportDialog()}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-4 text-[12.5px] font-semibold text-[var(--host-mint-text)] hover:opacity-90"
              >
                <Download size={14} aria-hidden="true" />
                <span>Import from Workspace</span>
              </button>
            )}
          </div>

          <form onSubmit={handleInviteMember} noValidate className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="roster-name" className="sr-only">
                Staff name
              </label>
              <input
                id="roster-name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Staff full name"
                className="flex-1 min-w-[140px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
              <label htmlFor="roster-contact" className="sr-only">
                Phone or email
              </label>
              <input
                id="roster-contact"
                value={memberContact}
                onChange={(e) => setMemberContact(e.target.value)}
                placeholder="Phone or email"
                className="flex-1 min-w-[160px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
              <HostSelect
                id="roster-dept"
                ariaLabel="Department"
                value={activeTargetDeptId}
                onChange={setSelectedDeptId}
                className="min-w-[165px]"
                options={departments.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
              <HostSelect
                id="roster-dept-role"
                ariaLabel="Role in department"
                value={selectedDeptRole}
                onChange={(val) => setSelectedDeptRole(val as DepartmentRole)}
                className="min-w-[180px]"
                options={[
                  {
                    value: "lead",
                    label: currentDeptLead
                      ? `Lead (Replace ${currentDeptLead.name})`
                      : "Lead (Max 1)",
                  },
                  {
                    value: "co_lead",
                    label: currentDeptCoLead
                      ? `Co-Lead (Replace ${currentDeptCoLead.name})`
                      : "Co-Lead (Max 1)",
                  },
                  { value: "crew", label: "Crew Member" },
                ]}
              />
              <button
                type="submit"
                className="host-fy-primary inline-flex h-10 items-center gap-1.5 rounded-full px-5 font-display text-[13px] font-semibold"
              >
                <UserPlus size={14} aria-hidden="true" />
                <span>Invite Member</span>
              </button>
            </div>
            {inviteError && (
              <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
                {inviteError}
              </p>
            )}
          </form>

          <div className="divide-y divide-[var(--host-border-subtle)]">
            {teamMembers.map((tm) => {
              const memberDepts = departments.filter((d) => {
                const a = departmentAssignments[d.id];
                return a?.leadId === tm.id || a?.memberIds.includes(tm.id);
              });
              const perms = ROLE_PERMISSIONS[tm.role] ?? [];

              return (
                <div
                  key={tm.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[13.5px] font-semibold text-[var(--host-text-primary)]">
                        {tm.name}
                      </span>
                      <HostStatusBadge
                        tone={tm.status === "Active" ? "mint" : "amber"}
                      >
                        {tm.status}
                      </HostStatusBadge>
                      {memberDepts.map((d) => (
                        <span
                          key={d.id}
                          className="rounded border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 py-0.5 text-[10.5px] text-[var(--host-text-secondary)]"
                        >
                          {d.name}
                        </span>
                      ))}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11.5px] text-[var(--host-text-dim)]">
                      <span>{tm.phoneOrEmail}</span>
                      <span>·</span>
                      <span className="font-sans inline-flex items-center gap-1 text-[11px]">
                        <ShieldCheck size={12} className="text-[var(--host-mint)]" />
                        {perms.join(" · ")}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {tm.role === "Owner" ? (
                      <span className="rounded border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 py-1 text-[11.5px] font-medium text-[var(--host-text-secondary)]">
                        Owner
                      </span>
                    ) : (
                      <HostSelect
                        size="xs"
                        className="w-40"
                        ariaLabel={`Change role for ${tm.name}`}
                        value={tm.role}
                        onChange={(val) =>
                          updateTeamMemberRole(
                            tm.id,
                            val as TeamMemberRow["role"],
                          )
                        }
                        options={[
                          { value: "Production Lead", label: "Production Lead" },
                          { value: "Gate Supervisor", label: "Gate Supervisor" },
                          { value: "Finance / Cashier", label: "Finance / Cashier" },
                        ]}
                      />
                    )}

                    {tm.role !== "Owner" && (
                      <button
                        type="button"
                        onClick={() => removeTeamMember(tm.id)}
                        aria-label={`Remove ${tm.name}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                      >
                        <Trash2 size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* New Department Modal */}
      <HostDialog
        open={deptModalOpen}
        onClose={() => setDeptModalOpen(false)}
        title="New Event Department"
        subtitle="Creates a workstream synced with Project Plan and Run of Show."
      >
        <form
          onSubmit={(e) => void handleAddDepartment(e)}
          noValidate
          className="space-y-4"
        >
          <div>
            <label
              htmlFor="new-dept-name"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Department Name
            </label>
            <input
              id="new-dept-name"
              value={newDeptName}
              onChange={(e) => setNewDeptName(e.target.value)}
              placeholder="e.g. Gate Scanners, Drone Show, Hospitality"
              className="h-10 w-full rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
            />
          </div>
          <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)]/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--host-text-muted)]">
                Portal Feature Toggles
              </span>
              <span className="font-mono text-[10px] text-[var(--host-mint)]">
                Core: Chat + Tasks ON
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {(
                [
                  { key: "duty_roster", label: "Duty Roster & Shifts" },
                  { key: "inventory_tracker", label: "Inventory Tracker" },
                  { key: "run_of_show", label: "Run-of-Show Cues" },
                  { key: "sos_security_ban", label: "SOS & Security Ban" },
                  { key: "hospitality_travel", label: "Travel & Hospitality" },
                  { key: "media_shot_list", label: "Media Shot-List" },
                ] as Array<{ key: OptionalModuleKey; label: string }>
              ).map((mod) => {
                const enabled = Boolean(newDeptModules[mod.key]);
                return (
                  <button
                    key={mod.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() =>
                      setNewDeptModules((prev) => ({
                        ...prev,
                        [mod.key]: !enabled,
                      }))
                    }
                    className={cn(
                      "flex items-center justify-between rounded-lg border px-2.5 py-2 text-left text-[12px] transition-colors",
                      enabled
                        ? "border-[var(--host-mint)]/50 bg-[var(--host-mint)]/10 text-[var(--host-text-primary)]"
                        : "border-[var(--host-border-card)] bg-transparent text-[var(--host-text-muted)]",
                    )}
                  >
                    <span>{mod.label}</span>
                    <span
                      className={cn(
                        "font-mono text-[10px] font-semibold uppercase",
                        enabled ? "text-[var(--host-mint)]" : "text-[var(--host-text-muted)]",
                      )}
                    >
                      {enabled ? "ON" : "OFF"}
                    </span>
                  </button>
                );
              })}
            </div>
            {newDeptName.trim().length >= 2 && (
              <p className="font-mono text-[10.5px] text-[var(--host-text-muted)] truncate">
                Portal URL: ops.tick8s.in/event/
                {newDeptName
                  .trim()
                  .toLowerCase()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-+|-+$/g, "")}
              </p>
            )}
          </div>
          {deptError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {deptError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setDeptModalOpen(false)}
              className="h-9 rounded-full border border-[var(--host-border-card)] px-4 text-[12.5px] text-[var(--host-text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-9 rounded-full px-5 text-[12.5px] font-semibold"
            >
              Create Department
            </button>
          </div>
        </form>
      </HostDialog>

      {/* Copy Squad from Past Event Modal */}
      <HostDialog
        open={copySquadOpen}
        onClose={() => setCopySquadOpen(false)}
        title="Copy Squad from Past Event"
        subtitle="Clone departments, leads, and staff assignments into the active event."
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="source-event-select"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Source Event
            </label>
            <HostSelect
              id="source-event-select"
              ariaLabel="Select source event"
              value={sourceEventId}
              onChange={setSourceEventId}
              options={otherEvents.map((e) => ({
                value: e.id,
                label: e.title,
              }))}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setCopySquadOpen(false)}
              className="h-9 rounded-full border border-[var(--host-border-card)] px-4 text-[12.5px] text-[var(--host-text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => void handleCopySquadConfirm()}
              className="host-fy-primary h-9 rounded-full px-5 text-[12.5px] font-semibold"
            >
              Copy Squad
            </button>
          </div>
        </div>
      </HostDialog>

      {/* Import Members from Another Workspace Modal */}
      <HostDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        title="Import Team from Workspace"
        subtitle="Bring trusted members from another workspace into this roster."
      >
        <div className="space-y-4">
          <div>
            <label
              htmlFor="source-ws-select"
              className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
            >
              Source Workspace
            </label>
            <HostSelect
              id="source-ws-select"
              ariaLabel="Select source workspace"
              value={sourceWsId}
              onChange={(val) => void handleSourceWsChange(val)}
              options={otherWorkspaces.map((w) => ({
                value: w.id,
                label: w.name,
              }))}
            />
          </div>

          <div className="max-h-60 overflow-y-auto divide-y divide-[var(--host-border-subtle)] rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)]">
            {importLoading ? (
              <p className="p-4 text-[12.5px] text-[var(--host-text-dim)]">
                Loading workspace roster…
              </p>
            ) : previewMembers.length === 0 ? (
              <p className="p-4 text-[12.5px] text-[var(--host-text-dim)]">
                No members found in this workspace.
              </p>
            ) : (
              previewMembers.map((m) => {
                const alreadyIn = existingContactsSet.has(
                  m.phoneOrEmail.trim().toLowerCase(),
                );
                const disabled = alreadyIn || m.role === "Owner";
                const checked = selectedImportIds.includes(m.id);
                return (
                  <label
                    key={m.id}
                    className={cn(
                      "flex items-center justify-between gap-3 px-3.5 py-2.5 text-[12.5px]",
                      disabled ? "opacity-55 cursor-not-allowed" : "cursor-pointer hover:bg-[var(--host-bg-card)]",
                    )}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <input
                        type="checkbox"
                        disabled={disabled}
                        checked={checked}
                        onChange={() =>
                          setSelectedImportIds((prev) =>
                            prev.includes(m.id)
                              ? prev.filter((id) => id !== m.id)
                              : [...prev, m.id],
                          )
                        }
                        className="accent-[var(--host-mint)]"
                      />
                      <span className="min-w-0">
                        <span className="block truncate font-medium text-[var(--host-text-primary)]">
                          {m.name}
                        </span>
                        <span className="block truncate font-mono text-[11px] text-[var(--host-text-dim)]">
                          {m.phoneOrEmail}
                        </span>
                      </span>
                    </span>
                    <span className="shrink-0 text-[11px] text-[var(--host-text-dim)]">
                      {alreadyIn ? "Already added" : m.role}
                    </span>
                  </label>
                );
              })
            )}
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(false)}
              className="h-9 rounded-full border border-[var(--host-border-card)] px-4 text-[12.5px] text-[var(--host-text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={selectedImportIds.length === 0}
              onClick={() => void handleImportConfirm()}
              className="host-fy-primary h-9 rounded-full px-5 text-[12.5px] font-semibold disabled:opacity-50"
            >
              Import Selected ({selectedImportIds.length})
            </button>
          </div>
        </div>
      </HostDialog>

      {/* Global Add Team Member Modal */}
      <HostDialog
        open={inviteModalOpen}
        onClose={() => setInviteModalOpen(false)}
        title="Add Team Member"
        subtitle="Select their department and role (Lead, Co-Lead, or Crew)."
        maxWidthClass="max-w-lg"
      >
        <form onSubmit={handleInviteMember} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="modal-member-name"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Full Name
              </label>
              <input
                id="modal-member-name"
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="e.g. Riya Sharma"
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="modal-member-contact"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Google Email (for Portal Auto-Login) or Phone
              </label>
              <input
                id="modal-member-contact"
                value={memberContact}
                onChange={(e) => setMemberContact(e.target.value)}
                placeholder="e.g. riya@gmail.com"
                className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <div>
              <label
                htmlFor="modal-member-dept"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Department
              </label>
              <HostSelect
                id="modal-member-dept"
                ariaLabel="Select department"
                value={activeTargetDeptId}
                onChange={setSelectedDeptId}
                options={departments.map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
            </div>
            <div>
              <label
                htmlFor="modal-member-dept-role"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Role in Department
              </label>
              <HostSelect
                id="modal-member-dept-role"
                ariaLabel="Role in department"
                value={selectedDeptRole}
                onChange={(val) => setSelectedDeptRole(val as DepartmentRole)}
                options={[
                  {
                    value: "lead",
                    label: currentDeptLead
                      ? `Lead (Replace ${currentDeptLead.name})`
                      : "Lead (Max 1)",
                  },
                  {
                    value: "co_lead",
                    label: currentDeptCoLead
                      ? `Co-Lead (Replace ${currentDeptCoLead.name})`
                      : "Co-Lead (Max 1)",
                  },
                  { value: "crew", label: "Crew Member" },
                ]}
              />
            </div>
          </div>
          {inviteError && (
            <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
              {inviteError}
            </p>
          )}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setInviteModalOpen(false)}
              className="h-9 rounded-full border border-[var(--host-border-card)] px-4 text-[12.5px] text-[var(--host-text-secondary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="host-fy-primary h-9 rounded-full px-5 text-[12.5px] font-semibold"
            >
              Add Member
            </button>
          </div>
        </form>
      </HostDialog>
    </motion.div>
  );
}
