"use client";

import type { ReactNode } from "react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { HostButton, HostStatusBadge, HostThemeSwitch, useHostTheme } from "@tick8s/ui";
import {
  PREBUILT_DEPARTMENTS,
  type CanonicalDepartmentSlug,
  type DepartmentRole,
  type PortalTabDefinition,
} from "@tick8s/types";
import {
  Activity,
  AlertTriangle,
  ArrowLeftRight,
  BadgeCheck,
  Ban,
  Banknote,
  Bed,
  Boxes,
  Camera,
  Car,
  CheckCircle2,
  Clapperboard,
  ClipboardCheck,
  ClipboardList,
  Compass,
  Crop,
  DoorOpen,
  FileCheck,
  FileCheck2,
  FileText,
  FolderOpen,
  Hammer,
  Handshake,
  HardHat,
  HeartPulse,
  Images,
  Inbox,
  Kanban,
  Layers,
  ListChecks,
  Megaphone,
  Menu,
  MessageSquare,
  Mic2,
  Music2,
  Package,
  Palette,
  PlaneLanding,
  PlayCircle,
  QrCode,
  Radio,
  Receipt,
  RefreshCw,
  RotateCcw,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Siren,
  Smartphone,
  Sparkles,
  Store,
  Ticket,
  Trash2,
  TrendingUp,
  Truck,
  Upload,
  Users,
  Utensils,
  UtensilsCrossed,
  Wifi,
  WifiOff,
  Wrench,
  X,
} from "lucide-react";
import { flushOfflineMutations } from "../../lib/api-client";
import {
  listPendingMutations,
  removeQueuedMutation,
  type OfflineQueuedMutation,
} from "../../lib/offline-db";
import { usePortalStore } from "../../lib/portal-store";
import { BentoModal, SectionCard } from "../ui/Primitives";

function renderIcon(iconName: string, className = "h-4 w-4") {
  switch (iconName) {
    case "heart-pulse":
      return <HeartPulse className={className} aria-hidden="true" />;
    case "shield-alert":
      return <ShieldAlert className={className} aria-hidden="true" />;
    case "shield-check":
      return <ShieldCheck className={className} aria-hidden="true" />;
    case "shield":
      return <Shield className={className} aria-hidden="true" />;
    case "ban":
      return <Ban className={className} aria-hidden="true" />;
    case "wrench":
      return <Wrench className={className} aria-hidden="true" />;
    case "truck":
      return <Truck className={className} aria-hidden="true" />;
    case "package":
      return <Package className={className} aria-hidden="true" />;
    case "boxes":
      return <Boxes className={className} aria-hidden="true" />;
    case "inbox":
      return <Inbox className={className} aria-hidden="true" />;
    case "sparkles":
      return <Sparkles className={className} aria-hidden="true" />;
    case "trash-2":
      return <Trash2 className={className} aria-hidden="true" />;
    case "hammer":
      return <Hammer className={className} aria-hidden="true" />;
    case "music-2":
      return <Music2 className={className} aria-hidden="true" />;
    case "play-circle":
      return <PlayCircle className={className} aria-hidden="true" />;
    case "list-checks":
      return <ListChecks className={className} aria-hidden="true" />;
    case "arrow-left-right":
      return <ArrowLeftRight className={className} aria-hidden="true" />;
    case "mic-2":
      return <Mic2 className={className} aria-hidden="true" />;
    case "clipboard-list":
      return <ClipboardList className={className} aria-hidden="true" />;
    case "car":
      return <Car className={className} aria-hidden="true" />;
    case "plane-landing":
      return <PlaneLanding className={className} aria-hidden="true" />;
    case "bed":
      return <Bed className={className} aria-hidden="true" />;
    case "utensils":
      return <Utensils className={className} aria-hidden="true" />;
    case "utensils-crossed":
      return <UtensilsCrossed className={className} aria-hidden="true" />;
    case "palette":
      return <Palette className={className} aria-hidden="true" />;
    case "kanban":
      return <Kanban className={className} aria-hidden="true" />;
    case "crop":
      return <Crop className={className} aria-hidden="true" />;
    case "handshake":
      return <Handshake className={className} aria-hidden="true" />;
    case "store":
      return <Store className={className} aria-hidden="true" />;
    case "file-text":
      return <FileText className={className} aria-hidden="true" />;
    case "camera":
      return <Camera className={className} aria-hidden="true" />;
    case "images":
      return <Images className={className} aria-hidden="true" />;
    case "upload":
      return <Upload className={className} aria-hidden="true" />;
    case "clapperboard":
      return <Clapperboard className={className} aria-hidden="true" />;
    case "radio":
      return <Radio className={className} aria-hidden="true" />;
    case "badge-check":
      return <BadgeCheck className={className} aria-hidden="true" />;
    case "megaphone":
      return <Megaphone className={className} aria-hidden="true" />;
    case "folder-open":
      return <FolderOpen className={className} aria-hidden="true" />;
    case "file-check":
      return <FileCheck className={className} aria-hidden="true" />;
    case "file-check-2":
      return <FileCheck2 className={className} aria-hidden="true" />;
    case "ticket":
      return <Ticket className={className} aria-hidden="true" />;
    case "trending-up":
      return <TrendingUp className={className} aria-hidden="true" />;
    case "receipt":
      return <Receipt className={className} aria-hidden="true" />;
    case "door-open":
      return <DoorOpen className={className} aria-hidden="true" />;
    case "qr-code":
      return <QrCode className={className} aria-hidden="true" />;
    case "users":
      return <Users className={className} aria-hidden="true" />;
    case "alert-triangle":
      return <AlertTriangle className={className} aria-hidden="true" />;
    case "smartphone":
      return <Smartphone className={className} aria-hidden="true" />;
    case "clipboard-check":
      return <ClipboardCheck className={className} aria-hidden="true" />;
    case "siren":
      return <Siren className={className} aria-hidden="true" />;
    case "layers":
      return <Layers className={className} aria-hidden="true" />;
    case "banknote":
      return <Banknote className={className} aria-hidden="true" />;
    case "hard-hat":
      return <HardHat className={className} aria-hidden="true" />;
    case "check-circle":
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case "message":
      return <MessageSquare className={className} aria-hidden="true" />;
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
}

const ROLE_LABELS: Record<DepartmentRole, string> = {
  leader: "Leader",
  co_leader: "Co-Leader",
  crew: "Crew",
};

interface AppShellProps {
  eventSlug: string;
  eventTitle: string;
  activeDeptSlug?: CanonicalDepartmentSlug;
  role: DepartmentRole;
  tabs: readonly PortalTabDefinition[];
  activeTab: string;
  onTabChange: (tabId: string) => void;
  quickAction?: ReactNode;
  children: ReactNode;
}

export function AppShell({
  eventSlug,
  eventTitle,
  activeDeptSlug,
  role,
  tabs,
  activeTab,
  onTabChange,
  quickAction,
  children,
}: AppShellProps) {
  const { theme } = useHostTheme();
  const { getToken, isLoaded, isSignedIn } = useAuth();
  const { state, accessDenied, setPreviewRole, refreshFromServer, resetLocalVault } =
    usePortalStore();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncModalOpen, setSyncModalOpen] = useState(false);
  const [online, setOnline] = useState(true);
  const [queuedItems, setQueuedItems] = useState<OfflineQueuedMutation[]>([]);
  const [syncFeedback, setSyncFeedback] = useState<string | null>(null);
  const [deptFilter, setDeptFilter] = useState("");

  const activeDept = activeDeptSlug
    ? PREBUILT_DEPARTMENTS.find((d) => d.slug === activeDeptSlug)
    : null;

  const incomingPingCount = activeDeptSlug
    ? state.pings.filter(
        (p) => p.toDeptSlug === activeDeptSlug && p.status !== "resolved",
      ).length
    : state.pings.filter((p) => p.status !== "resolved").length;

  const refreshQueue = useCallback(async () => {
    const rows = await listPendingMutations();
    setQueuedItems(rows);
  }, []);

  useEffect(() => {
    setOnline(typeof navigator !== "undefined" ? navigator.onLine : true);
    void refreshQueue();

    const handleOnline = () => setOnline(true);
    const handleOffline = () => setOnline(false);
    const handleQueue = () => void refreshQueue();

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("tick8s-queue-changed", handleQueue);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("tick8s-queue-changed", handleQueue);
    };
  }, [refreshQueue]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  async function handleFlushQueue() {
    const token = isSignedIn ? await getToken().catch(() => null) : null;
    if (!token) {
      setSyncFeedback("Sign in to replay queued offline mutations to the API.");
      return;
    }
    const res = await flushOfflineMutations(token);
    await refreshQueue();
    await refreshFromServer();
    setSyncFeedback(
      `Synced ${res.flushed} item(s). ${res.remaining} remaining in local queue.`,
    );
  }

  const scopedDepts =
    accessDenied
      ? PREBUILT_DEPARTMENTS.filter((d) =>
          accessDenied.allowedDepartments.includes(d.slug as CanonicalDepartmentSlug),
        )
      : state.dataSource === "live_api_synced" &&
          state.assignedDepartments.length > 0 &&
          role !== "leader"
        ? PREBUILT_DEPARTMENTS.filter((d) =>
            state.assignedDepartments.includes(d.slug as CanonicalDepartmentSlug),
          )
        : PREBUILT_DEPARTMENTS;

  const visibleDepts = scopedDepts.filter((d) =>
    deptFilter.trim()
      ? d.name.toLowerCase().includes(deptFilter.trim().toLowerCase()) ||
        d.slug.includes(deptFilter.trim().toLowerCase())
      : true,
  );

  const railContent = (
    <div className="flex h-full flex-col gap-4">
      <div>
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg text-[var(--host-text-primary)] no-underline"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--host-mint-fill)] text-xs font-extrabold text-[var(--host-mint-ink)]">
              T8
            </span>
            <div>
              <span className="font-display block text-sm font-bold leading-none">
                Tick8&apos;s Ops
              </span>
              <span className="block pt-0.5 text-[11px] text-[var(--host-text-muted)]">
                Event Teams
              </span>
            </div>
          </Link>
        </div>
        <p className="mt-2 truncate text-xs font-medium text-[var(--host-text-secondary)]">
          {eventTitle}
        </p>
      </div>

      <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-2.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-semibold text-[var(--host-text-muted)]">
            Active Role
          </span>
          <HostStatusBadge tone="mint">{ROLE_LABELS[role]}</HostStatusBadge>
        </div>
        {state.dataSource === "sample_ops_seed" ? (
          <div className="mt-2 grid grid-cols-3 gap-1" role="group" aria-label="Role view switcher">
            {(["leader", "co_leader", "crew"] as DepartmentRole[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setPreviewRole(r)}
                className={`min-h-[36px] cursor-pointer rounded-lg px-1.5 text-[11px] font-semibold transition-colors ${
                  role === r
                    ? "bg-[var(--host-mint-fill)] text-[var(--host-mint-ink)]"
                    : "bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-hover)]"
                }`}
              >
                {ROLE_LABELS[r]}
              </button>
            ))}
          </div>
        ) : null}
      </div>

      <div className="space-y-1">
        <Link
          href={`/${eventSlug}/my-work`}
          onClick={() => setDrawerOpen(false)}
          aria-current={!activeDeptSlug ? "page" : undefined}
          className={`flex min-h-[44px] items-center justify-between rounded-xl px-3 text-sm font-semibold transition-colors ${
            !activeDeptSlug
              ? "bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
              : "text-[var(--host-text-primary)] hover:bg-[var(--host-bg-card)]"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>My Work</span>
          </span>
          {incomingPingCount > 0 ? (
            <code className="rounded-full bg-[var(--host-amber-soft)] px-2 py-0.5 text-[11px] font-bold text-[var(--host-amber)]">
              {incomingPingCount}
            </code>
          ) : null}
        </Link>

        <Link
          href="/"
          onClick={() => setDrawerOpen(false)}
          className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-3 text-xs font-medium text-[var(--host-text-muted)] hover:bg-[var(--host-bg-card)] hover:text-[var(--host-text-primary)]"
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
          <span>Switch Event / Hub</span>
        </Link>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto pr-0.5">
        <div className="mb-2">
          <label htmlFor="rail-dept-filter" className="sr-only">
            Filter departments
          </label>
          <input
            id="rail-dept-filter"
            type="search"
            value={deptFilter}
            onChange={(e) => setDeptFilter(e.target.value)}
            placeholder="Find department..."
            className="h-10 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-xs text-[var(--host-text-primary)] placeholder:text-[var(--host-text-muted)]"
          />
        </div>
        <div className="space-y-0.5">
          {visibleDepts.map((dept) => {
            const isActive = dept.slug === activeDeptSlug;
            const deptPings = state.pings.filter(
              (p) => p.toDeptSlug === dept.slug && p.status !== "resolved",
            ).length;
            return (
              <Link
                key={dept.slug}
                href={`/${eventSlug}/${dept.slug}`}
                onClick={() => setDrawerOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={`flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-3 text-[13px] font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--host-bg-card)] font-semibold text-[var(--host-mint)] border border-[var(--host-mint-border)]"
                    : "text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-card)]"
                }`}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  {renderIcon(dept.icon, "h-4 w-4 shrink-0")}
                  <span className="truncate">{dept.name}</span>
                </span>
                {deptPings > 0 ? (
                  <code className="rounded-full bg-[var(--host-crimson-soft)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--host-crimson-text)]">
                    {deptPings}
                  </code>
                ) : null}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="border-t border-[var(--host-border-card)] pt-3">
        <button
          type="button"
          onClick={() => {
            setDrawerOpen(false);
            setSyncModalOpen(true);
          }}
          className="flex min-h-[44px] w-full cursor-pointer items-center justify-between rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-xs font-semibold text-[var(--host-text-primary)] hover:bg-[var(--host-bg-raised)]"
        >
          <span>
            {online ? (
              <Wifi className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
            ) : (
              <WifiOff className="h-4 w-4 text-[var(--host-amber)]" aria-hidden="true" />
            )}
            <span>
              {state.dataSource === "live_api_synced" ? "Connected" : "Sample Mode"}
            </span>
          </span>
          <code className="text-[11px] font-semibold text-[var(--host-text-muted)]">
            {queuedItems.length} waiting
          </code>
        </button>
      </div>
    </div>
  );

  return (
    <div
      data-host-theme={theme}
      className="host-os-shell min-h-dvh bg-[var(--host-bg-outer)] text-[var(--host-text-primary)] lg:flex"
    >
      <a href="#main-content" className="t8-skip-link">
        Skip to workspace
      </a>

      {/* Desktop L-Frame Left Rail (Chrome tint matches top bar, no border clutter) */}
      <aside
        aria-label="Departments navigation"
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[252px] lg:shrink-0 lg:flex-col lg:p-4"
      >
        {railContent}
      </aside>

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Chrome Utility Bar */}
        <header className="pt-safe flex h-14 items-center justify-between gap-2 px-4 sm:px-5 lg:h-[52px]">
          <div className="flex min-w-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open departments switcher"
              aria-expanded={drawerOpen}
              className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-primary)] hover:bg-[var(--host-bg-raised)] lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-w-0 lg:hidden">
              <p className="font-display truncate text-sm font-bold leading-tight text-[var(--host-text-primary)]">
                {activeDept ? activeDept.name : "My Work"}
              </p>
              <p className="truncate text-xs text-[var(--host-text-muted)]">
                {eventTitle}
              </p>
            </div>

            <div className="hidden items-center gap-2 lg:flex">
              <span className="text-[13px] font-medium text-[var(--host-text-muted)]">
                {eventTitle}
              </span>
              <span className="text-[13px] text-[var(--host-text-dim)]">/</span>
              <span className="text-[13px] font-semibold text-[var(--host-text-primary)]">
                {activeDept ? activeDept.name : "My Work"}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {quickAction}

            <button
              type="button"
              onClick={() => setSyncModalOpen(true)}
              aria-label={`Sync status: ${online ? "Online" : "Offline"}, ${queuedItems.length} queued items`}
              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2.5 text-xs font-semibold text-[var(--host-text-primary)] hover:bg-[var(--host-bg-raised)] sm:px-3"
            >
              {online ? (
                <Wifi className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
              ) : (
                <WifiOff className="h-4 w-4 text-[var(--host-amber)]" aria-hidden="true" />
              )}
              <code className="hidden text-[11px] sm:inline">
                {queuedItems.length > 0 ? `${queuedItems.length}q` : online ? "Sync" : "Offline"}
              </code>
            </button>

            <HostThemeSwitch />

            {isLoaded && isSignedIn ? (
              <UserButton />
            ) : (
              <SignInButton mode="modal">
                <button
                  type="button"
                  className="hidden min-h-[44px] cursor-pointer items-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3 text-xs font-semibold text-[var(--host-text-primary)] hover:bg-[var(--host-bg-raised)] sm:inline-flex"
                >
                  Sign In
                </button>
              </SignInButton>
            )}
          </div>
        </header>

        {/* Framed White / Obsidian Sheet Container */}
        <div className="flex flex-1 flex-col lg:pb-2.5 lg:pr-2.5">
          <div className="flex flex-1 flex-col border-t border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] lg:rounded-2xl lg:border">
            {/* Desktop/Tablet Tab Underline Row */}
            <nav
              aria-label="Portal sections"
              className="hidden border-b border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-5 lg:block lg:rounded-t-2xl"
            >
              <div className="scrollbar-none flex items-center gap-1 overflow-x-auto" role="tablist">
                {tabs.map((tab) => {
                  const selected = tab.id === activeTab;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => onTabChange(tab.id)}
                      className={`relative inline-flex min-h-[46px] shrink-0 cursor-pointer items-center gap-2 px-3.5 text-sm font-semibold transition-colors ${
                        selected
                          ? "text-[var(--host-text-primary)]"
                          : "text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]"
                      }`}
                    >
                      {renderIcon(tab.icon, "h-4 w-4")}
                      <span>{tab.label}</span>
                      {selected ? (
                        <span
                          aria-hidden="true"
                          className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[var(--host-mint)]"
                        />
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* Primary Content Canvas */}
            <main
              id="main-content"
              className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 pb-24 sm:px-6 sm:py-6 lg:pb-8"
            >
              {children}
            </main>
          </div>
        </div>
      </div>

      {/* Mobile Bottom 4-Tab Bar (>= 56px tall, safe-area compliant) */}
      <nav
        aria-label="Mobile portal tabs"
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--host-border-card)] bg-[var(--host-bg-card)] lg:hidden"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 py-1.5" role="tablist">
          {tabs.slice(0, 4).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`flex min-h-[48px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl px-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? "bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                    : "text-[var(--host-text-muted)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                }`}
              >
                {renderIcon(tab.icon, "h-4 w-4")}
                <span className="max-w-full truncate">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Mobile Department Switcher Drawer */}
      {drawerOpen ? (
        <div
          className="fixed inset-0 z-50 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Departments switcher drawer"
        >
          <div className="flex h-full w-80 max-w-[86vw] flex-col border-r border-[var(--host-border-card)] bg-[var(--host-bg-outer)] p-4">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-display text-sm font-bold text-[var(--host-text-primary)]">
                Switch Workspace
              </span>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Close department switcher"
                className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">{railContent}</div>
          </div>
          <button
            type="button"
            aria-label="Close drawer overlay"
            className="flex-1 bg-black/50"
            onClick={() => setDrawerOpen(false)}
          />
        </div>
      ) : null}

      {/* Sync Queue & Workspace Inspector Modal */}
      <BentoModal
        open={syncModalOpen}
        title="Saved Changes & Connection"
        onClose={() => setSyncModalOpen(false)}
      >
        <div className="space-y-4">
          <SectionCard className="bg-[var(--host-bg-raised)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[var(--host-text-primary)]">
                  {state.dataSource === "live_api_synced"
                    ? "Connected to Event Server"
                    : "Sample Mode (Saved on Phone)"}
                </p>
                <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                  {state.dataSource === "live_api_synced"
                    ? "Your role and team tasks are synced live."
                    : "Showing sample event info saved on this device until you sign in with a crew invite."}
                </p>
              </div>
              <HostStatusBadge
                tone={
                  state.dataSource === "live_api_synced"
                    ? "mint"
                    : online
                      ? "amber"
                      : "crimson"
                }
              >
                {state.dataSource === "live_api_synced"
                  ? "Connected"
                  : online
                    ? "Sample"
                    : "Offline"}
              </HostStatusBadge>
            </div>
          </SectionCard>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <p className="text-xs font-semibold text-[var(--host-text-secondary)]">
                Changes Waiting to Sync ({queuedItems.length})
              </p>
              <div className="flex gap-2">
                <HostButton
                  variant="primary"
                  className="min-h-[44px]"
                  onClick={() => void handleFlushQueue()}
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Sync Now</span>
                </HostButton>
              </div>
            </div>

            {syncFeedback ? (
              <p className="mb-2 rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3 py-2 text-xs font-medium text-[var(--host-mint)]">
                {syncFeedback}
              </p>
            ) : null}

            {queuedItems.length === 0 ? (
              <p className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 py-3 text-xs text-[var(--host-text-muted)]">
                Everything is up to date. Any changes made without internet stay safe here until you reconnect.
              </p>
            ) : (
              <div className="max-h-48 space-y-2 overflow-y-auto">
                {queuedItems.map((item) => (
                  <div
                    key={item.id ?? item.clientMutationId}
                    className="flex items-center justify-between gap-2 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[var(--host-text-primary)]">
                        {item.label ?? item.endpoint}
                      </p>
                      <code className="block truncate text-[11px] text-[var(--host-text-muted)]">
                        {item.method} {item.endpoint}
                      </code>
                    </div>
                    {item.id !== undefined ? (
                      <button
                        type="button"
                        aria-label={`Remove saved change ${item.label ?? item.endpoint}`}
                        onClick={async () => {
                          await removeQueuedMutation(item.id!);
                          await refreshQueue();
                        }}
                        className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--host-border-card)] text-[var(--host-crimson-text)] hover:bg-[var(--host-crimson-soft)]"
                      >
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--host-border-card)] pt-3">
            <span className="text-xs text-[var(--host-text-muted)]">
              Reset local changes and restore initial sample event?
            </span>
            <HostButton
              variant="secondary"
              className="min-h-[44px]"
              onClick={() => {
                resetLocalVault();
                setSyncFeedback("Sample event data restored.");
              }}
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Sample Data</span>
            </HostButton>
          </div>
        </div>
      </BentoModal>
    </div>
  );
}
