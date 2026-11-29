"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { CheckCircle, ShieldCheck, Trash, UserPlus } from "@phosphor-icons/react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import {
  useHostOsModules,
  type TeamMemberRow,
} from "@/components/host-dashboard/host-os-modules-context";
import { Seg, ViewHead, viewV } from "@/components/host-dashboard/host-motion";
import { HostSelect, HostStatusBadge } from "@/components/host-dashboard/host-ui";

export default function WorkspaceSettingsPage() {
  const {
    theme,
    setTheme,
    workspaces,
    activeWorkspaceId,
    createWorkspace,
    renameWorkspace,
  } = useHostDashboard();
  const {
    teamMembers,
    bankSettings,
    addTeamMember,
    updateTeamMemberRole,
    removeTeamMember,
    updateBankSettings,
  } = useHostOsModules();

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0];
  const [newWsName, setNewWsName] = useState("");
  const [renameWsInput, setRenameWsInput] = useState(activeWorkspace?.name ?? "");
  const [wsNotice, setWsNotice] = useState<string | null>(null);
  const [wsError, setWsError] = useState<string | null>(null);

  const [legalEntityName, setLegalEntityName] = useState(
    bankSettings.legalEntityName,
  );
  const [gstin, setGstin] = useState(bankSettings.gstin);
  const [bankName, setBankName] = useState(bankSettings.bankName);
  const [accountMask, setAccountMask] = useState(bankSettings.accountMask);
  const [ifscCode, setIfscCode] = useState(bankSettings.ifscCode);
  const [upiVpa, setUpiVpa] = useState(bankSettings.upiVpa);
  const [payoutCycle, setPayoutCycle] = useState(bankSettings.payoutCycle);
  const [bankError, setBankError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [memberName, setMemberName] = useState("");
  const [memberContact, setMemberContact] = useState("");
  const [memberRole, setMemberRole] =
    useState<TeamMemberRow["role"]>("Gate Supervisor");
  const [inviteError, setInviteError] = useState<string | null>(null);

  useEffect(() => {
    setRenameWsInput(activeWorkspace?.name ?? "");
  }, [activeWorkspace?.name]);

  useEffect(() => {
    setLegalEntityName(bankSettings.legalEntityName);
    setGstin(bankSettings.gstin);
    setBankName(bankSettings.bankName);
    setAccountMask(bankSettings.accountMask);
    setIfscCode(bankSettings.ifscCode);
    setUpiVpa(bankSettings.upiVpa);
    setPayoutCycle(bankSettings.payoutCycle);
  }, [
    bankSettings.legalEntityName,
    bankSettings.gstin,
    bankSettings.bankName,
    bankSettings.accountMask,
    bankSettings.ifscCode,
    bankSettings.upiVpa,
    bankSettings.payoutCycle,
  ]);

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    setBankError(null);
    const cleanName = legalEntityName.trim();
    const cleanGstin = gstin.trim().toUpperCase();
    const cleanUpi = upiVpa.trim();
    const cleanIfsc = ifscCode.trim().toUpperCase();

    if (cleanName.length < 2) {
      setBankError("Enter your registered society or company name.");
      return;
    }
    if (
      cleanGstin &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(
        cleanGstin,
      )
    ) {
      setBankError("GSTIN must be 15 alphanumeric characters (e.g. 10AABCS8912K1Z4).");
      return;
    }
    if (cleanIfsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(cleanIfsc)) {
      setBankError("Enter a valid 11-character IFSC code (e.g. HDFC0001842).");
      return;
    }
    if (!cleanUpi.includes("@")) {
      setBankError("Enter a valid settlement UPI ID (e.g. name@hdfcbank).");
      return;
    }

    await updateBankSettings({
      legalEntityName: cleanName,
      gstin: cleanGstin,
      bankName: bankName.trim(),
      accountMask: accountMask.trim(),
      ifscCode: cleanIfsc,
      upiVpa: cleanUpi,
      payoutCycle,
    });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2400);
  };

  const handleInvite = (e: React.FormEvent) => {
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
    addTeamMember({
      name: memberName.trim(),
      phoneOrEmail: memberContact.trim(),
      role: memberRole,
    });
    setMemberName("");
    setMemberContact("");
  };

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 space-y-6 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Workspace Settings"
        id="host-h-settings"
        sub="Appearance, GST & settlement bank profile, and team access."
      />

      {/* Appearance / Theme Mode Bento */}
      <section
        aria-label="Host Console Appearance"
        className="host-card p-5 flex flex-wrap items-center justify-between gap-4"
      >
        <div>
          <h2 className="font-display text-[16px] font-semibold text-[var(--host-text-primary)]">
            Console Appearance
          </h2>
          <p className="text-[12.5px] text-[var(--host-text-dim)]">
            Switch between Tick8&apos;s Obsidian Dark Mode and High-Contrast Daylight Mode.
          </p>
        </div>
        <Seg<"dark" | "light">
          id="settings-theme-seg"
          label="Host dashboard theme"
          value={theme}
          onChange={setTheme}
          options={[
            { id: "light", label: "Daylight Light" },
            { id: "dark", label: "Obsidian Dark" },
          ]}
        />
      </section>

      {/* Workspace Create & Rename */}
      <section
        aria-label="Workspace Management"
        className="host-card rounded-xl p-5 space-y-4"
      >
        <div>
          <h2 className="font-display text-[16px] font-semibold text-[var(--host-text-primary)]">
            Workspaces
          </h2>
          <p className="text-[12.5px] text-[var(--host-text-dim)]">
            Rename your active organizer workspace or create a new one for another collective.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setWsError(null);
              setWsNotice(null);
              if (!activeWorkspace) return;
              void renameWorkspace(activeWorkspace.id, renameWsInput)
                .then(() => setWsNotice("Active workspace renamed."))
                .catch((err) => setWsError(err instanceof Error ? err.message : "Failed to rename"));
            }}
            className="flex items-end gap-2"
          >
            <div className="flex-1">
              <label htmlFor="ws-rename-input" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Active workspace name
              </label>
              <input
                id="ws-rename-input"
                value={renameWsInput}
                onChange={(e) => setRenameWsInput(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <button
              type="submit"
              className="h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 text-[12.5px] font-semibold text-[var(--host-text-primary)] hover:border-[var(--host-mint-border)]"
            >
              Rename
            </button>
          </form>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              setWsError(null);
              setWsNotice(null);
              void createWorkspace(newWsName)
                .then(() => {
                  setWsNotice(`Workspace "${newWsName.trim()}" created & selected.`);
                  setNewWsName("");
                })
                .catch((err) => setWsError(err instanceof Error ? err.message : "Failed to create"));
            }}
            className="flex items-end gap-2"
          >
            <div className="flex-1">
              <label htmlFor="ws-create-input" className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5">
                Create new workspace
              </label>
              <input
                id="ws-create-input"
                value={newWsName}
                onChange={(e) => setNewWsName(e.target.value)}
                placeholder="e.g. Magadh Music Collective"
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
            <button
              type="submit"
              className="host-fy-primary h-10 rounded-full px-5 font-display text-[13px] font-semibold"
            >
              Create
            </button>
          </form>
        </div>

        {wsError && <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">{wsError}</p>}
        {wsNotice && <p role="status" className="text-[12px] text-[var(--host-mint)]">{wsNotice}</p>}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Organization Legal & Bank Preferences */}
        <form
          onSubmit={(e) => void handleSaveBank(e)}
          noValidate
          className="lg:col-span-6 host-card rounded-xl p-5 space-y-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
                Organization &amp; Tax Profile
              </h2>
              <p className="text-[12px] text-[var(--host-text-dim)]">
                Printed on attendee GST receipts and payout statements.
              </p>
            </div>
            <HostStatusBadge tone={bankSettings.kycVerified ? "mint" : "amber"}>
              <ShieldCheck size={12} aria-hidden="true" />
              <span>{bankSettings.kycVerified ? "KYC Verified" : "KYC Pending"}</span>
            </HostStatusBadge>
          </div>

          <div className="space-y-3.5">
            <div>
              <label
                htmlFor="settings-legal-entity"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Registered society or company name
              </label>
              <input
                id="settings-legal-entity"
                required
                value={legalEntityName}
                onChange={(e) => setLegalEntityName(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="settings-gstin"
                  className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  GSTIN
                </label>
                <input
                  id="settings-gstin"
                  value={gstin}
                  maxLength={15}
                  onChange={(e) => setGstin(e.target.value.toUpperCase())}
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-payout-cycle"
                  className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Settlement schedule
                </label>
                <HostSelect
                  id="settings-payout-cycle"
                  ariaLabel="Settlement schedule"
                  value={payoutCycle}
                  onChange={setPayoutCycle}
                  options={[
                    { value: "Every Friday (T+2)", label: "Every Friday (T+2)" },
                    { value: "Daily T+2 Rolling", label: "Daily T+2 Rolling" },
                    { value: "Post-Event Final Settlement", label: "Post-Event Final Settlement" },
                  ]}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label
                  htmlFor="settings-bank-name"
                  className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Bank &amp; branch
                </label>
                <input
                  id="settings-bank-name"
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  placeholder="HDFC Bank · Sasaram"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-account-mask"
                  className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  Account number
                </label>
                <input
                  id="settings-account-mask"
                  value={accountMask}
                  onChange={(e) => setAccountMask(e.target.value)}
                  placeholder="•••• •••• 4821"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
              <div>
                <label
                  htmlFor="settings-ifsc"
                  className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
                >
                  IFSC code
                </label>
                <input
                  id="settings-ifsc"
                  value={ifscCode}
                  maxLength={11}
                  onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                  placeholder="HDFC0001842"
                  className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-text-primary)] outline-none focus:border-[var(--host-mint)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="settings-upi-vpa"
                className="block text-[12px] font-medium text-[var(--host-text-muted)] mb-1.5"
              >
                Primary settlement UPI ID
              </label>
              <input
                id="settings-upi-vpa"
                value={upiVpa}
                onChange={(e) => setUpiVpa(e.target.value)}
                className="w-full h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 font-mono text-[13px] text-[var(--host-mint)] outline-none focus:border-[var(--host-mint)]"
              />
            </div>
          </div>

          {bankError && (
            <p
              role="alert"
              className="rounded-lg border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-3 py-2 text-[12px] text-[var(--host-crimson-text)]"
            >
              {bankError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--host-border-card)] pt-3.5">
            {saved ? (
              <span
                role="status"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[var(--host-mint)]"
              >
                <CheckCircle size={14} weight="duotone" aria-hidden="true" />
                <span>Settings saved</span>
              </span>
            ) : (
              <span className="font-mono text-[11.5px] text-[var(--host-text-dim)]">
                Account: {bankSettings.accountMask} ({bankSettings.ifscCode})
              </span>
            )}
            <button
              type="submit"
              className="host-fy-primary h-10 rounded-full px-5 font-display text-[13px] font-semibold"
            >
              Save Profile
            </button>
          </div>
        </form>

        {/* Team Access & Role Controls */}
        <section
          aria-label="Team members and permissions"
          className="lg:col-span-6 host-card rounded-xl p-5 space-y-4"
        >
          <div>
            <h2 className="font-display text-[15px] font-semibold text-[var(--host-text-primary)]">
              Team Members &amp; Permissions
            </h2>
            <p className="text-[12px] text-[var(--host-text-dim)]">
              Control who can collect promoter cash, issue VIP passes, or scan at gates.
            </p>
          </div>

          <form onSubmit={handleInvite} noValidate className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="team-member-name" className="sr-only">
                Staff name
              </label>
              <input
                id="team-member-name"
                required
                value={memberName}
                onChange={(e) => setMemberName(e.target.value)}
                placeholder="Staff name"
                className="flex-1 min-w-[120px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
              <label htmlFor="team-member-contact" className="sr-only">
                Phone or email
              </label>
              <input
                id="team-member-contact"
                required
                value={memberContact}
                onChange={(e) => setMemberContact(e.target.value)}
                placeholder="Phone or email"
                className="flex-1 min-w-[140px] h-10 rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 text-[12.5px] text-[var(--host-text-primary)] placeholder:text-[var(--host-text-dim)] outline-none focus:border-[var(--host-mint)]"
              />
              <label htmlFor="team-member-role" className="sr-only">
                Role
              </label>
              <HostSelect
                id="team-member-role"
                ariaLabel="Team member role"
                value={memberRole}
                onChange={(val) => setMemberRole(val as TeamMemberRow["role"])}
                className="min-w-[170px]"
                options={[
                  { value: "Production Lead", label: "Production Lead" },
                  { value: "Gate Supervisor", label: "Gate Supervisor" },
                  { value: "Finance / Cashier", label: "Finance / Cashier" },
                ]}
              />
              <button
                type="submit"
                className="host-fy-primary inline-flex h-11 items-center gap-1.5 rounded-full px-5 font-display text-[13px] font-semibold"
              >
                <UserPlus size={14} aria-hidden="true" />
                <span>Invite</span>
              </button>
            </div>
            {inviteError && (
              <p role="alert" className="text-[12px] text-[var(--host-crimson-text)]">
                {inviteError}
              </p>
            )}
          </form>

          <div className="divide-y divide-[var(--host-border-subtle)]">
            {teamMembers.map((tm) => (
              <div
                key={tm.id}
                className="flex items-center justify-between gap-3 py-3"
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-semibold text-[var(--host-text-primary)]">
                    {tm.name}
                  </div>
                  <div className="truncate font-mono text-[11.5px] text-[var(--host-text-dim)]">
                    {tm.phoneOrEmail}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {tm.role === "Owner" ? (
                    <span className="hidden sm:inline rounded border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 py-0.5 text-[11px] text-[var(--host-text-secondary)]">
                      {tm.role}
                    </span>
                  ) : (
                    <HostSelect
                      size="xs"
                      className="w-40"
                      ariaLabel={`Change role for ${tm.name}`}
                      value={tm.role}
                      onChange={(val) =>
                        updateTeamMemberRole(tm.id, val as TeamMemberRow["role"])
                      }
                      options={[
                        { value: "Production Lead", label: "Production Lead" },
                        { value: "Gate Supervisor", label: "Gate Supervisor" },
                        { value: "Finance / Cashier", label: "Finance / Cashier" },
                      ]}
                    />
                  )}
                  <HostStatusBadge
                    tone={tm.status === "Active" ? "mint" : "amber"}
                  >
                    {tm.status}
                  </HostStatusBadge>
                  {tm.role !== "Owner" && (
                    <button
                      type="button"
                      onClick={() => removeTeamMember(tm.id)}
                      aria-label={`Remove ${tm.name} from workspace`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-dim)] transition-colors hover:border-[var(--host-crimson-border)] hover:text-[var(--host-crimson-text)]"
                    >
                      <Trash size={13} aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </motion.div>
  );
}
