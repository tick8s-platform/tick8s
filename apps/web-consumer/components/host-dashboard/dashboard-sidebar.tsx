"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useAnimate,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowsLeftRight,
  Bank,
  Buildings,
  CalendarDots,
  CaretLeft,
  CaretRight,
  GearSix,
  Kanban,
  List,
  Medal,
  Palette,
  Plus,
  ShieldCheck,
  SquaresFour,
  Ticket,
  UsersThree,
  Wallet,
  X,
} from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { E_INOUT, E_OUT } from "./host-motion";
import { HostSelect } from "./host-ui";
import { cn } from "@/lib/utils";

interface NavItemConfig {
  label: string;
  href: string;
  icon: typeof SquaresFour;
  exact?: boolean;
  badgeKey?: "cash" | "gates";
}

interface NavGroupConfig {
  id: string;
  label: string;
  items: NavItemConfig[];
}

const OVERVIEW_ITEM: NavItemConfig = {
  label: "Overview",
  href: "/host/dashboard",
  icon: SquaresFour,
  exact: true,
};

const NAV_GROUPS: NavGroupConfig[] = [
  {
    id: "box-office",
    label: "Box office & gates",
    items: [
      { label: "Tickets & Offers", href: "/host/dashboard/events", icon: Ticket },
      {
        label: "Promoters & Cash",
        href: "/host/dashboard/promoters",
        icon: Wallet,
        badgeKey: "cash",
      },
      { label: "Attendees", href: "/host/dashboard/attendees", icon: UsersThree },
      {
        label: "Gate Security",
        href: "/host/dashboard/live",
        icon: ShieldCheck,
        badgeKey: "gates",
      },
    ],
  },
  {
    id: "setup",
    label: "Event setup",
    items: [
      { label: "Event Details", href: "/host/dashboard/studio", icon: Palette },
      { label: "Project Plan", href: "/host/dashboard/plan", icon: Kanban },
      { label: "Teams & Departments", href: "/host/dashboard/team", icon: UsersThree },
      { label: "Vendor Network", href: "/host/dashboard/vendors", icon: Buildings },
      { label: "Sponsors", href: "/host/dashboard/sponsors", icon: Medal },
    ],
  },
  {
    id: "general",
    label: "General",
    items: [
      { label: "Finances", href: "/host/dashboard/finances", icon: Bank },
      { label: "Settings", href: "/host/dashboard/settings", icon: GearSix },
    ],
  },
];

const ALL_NAV_ITEMS: NavItemConfig[] = [
  OVERVIEW_ITEM,
  ...NAV_GROUPS.flatMap((g) => g.items),
];

export function DashboardSidebar() {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const {
    theme,
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId,
    events,
    activeEventId,
    setActiveEventId,
    promoters,
    liveStats,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useHostDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [railScope, runRail] = useAnimate<HTMLSpanElement>();
  const itemRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const lastRailY = useRef<number | null>(null);

  useEffect(() => {
    setMobileSidebarOpen(false);
  }, [pathname, setMobileSidebarOpen]);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobileSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileSidebarOpen, setMobileSidebarOpen]);

  const pendingCashCount = promoters.filter((p) => p.currentFloatInr > 0).length;
  const offlineGatesCount =
    liveStats?.gates.filter((g) => !g.bleMeshHealthy).length ?? 0;
  const liveGatesCount = liveStats?.gates.length ?? 0;

  const isActive = (item: NavItemConfig) => {
    if (item.exact) return pathname === item.href;
    return pathname === item.href || pathname.startsWith(`${item.href}/`);
  };

  const activeHref =
    ALL_NAV_ITEMS.find((item) => isActive(item))?.href ?? "/host/dashboard";

  useLayoutEffect(() => {
    if (collapsed) return;
    const el = itemRefs.current[activeHref];
    const rail = railScope.current;
    if (!el || !rail) return;
    const y = el.offsetTop + (el.offsetHeight - 36) / 2;
    if (lastRailY.current === null || reduce) {
      runRail(rail, { y, opacity: 1 }, { duration: 0 });
      if (lastRailY.current === null && !reduce) {
        runRail(rail, { scaleY: [0, 1] }, { duration: 0.5, delay: 0.2, ease: E_OUT });
      }
    } else {
      runRail(rail, { y, opacity: 1 }, { duration: 0.45, ease: E_INOUT });
    }
    lastRailY.current = y;
  }, [activeHref, collapsed, reduce, runRail, railScope]);

  const renderBadge = (item: NavItemConfig, compact: boolean) => {
    if (!item.badgeKey || compact) return null;

    if (item.badgeKey === "cash" && pendingCashCount > 0) {
      return (
        <span
          className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--host-amber-soft)] border border-[var(--host-amber-border)] px-1.5 font-mono text-[10.5px] font-semibold text-[var(--host-amber)] host-tabular"
          title={`${pendingCashCount} promoters holding cash`}
        >
          {pendingCashCount}
        </span>
      );
    }

    if (item.badgeKey === "gates") {
      if (offlineGatesCount > 0) {
        return (
          <span
            className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--host-crimson-soft)] border border-[var(--host-crimson-border)] px-1.5 font-mono text-[10.5px] font-semibold text-[var(--host-crimson-text)] host-tabular"
            title={`${offlineGatesCount} gate issue`}
          >
            {offlineGatesCount}
          </span>
        );
      }
      if (liveGatesCount > 0) {
        return (
          <span
            className="ml-auto inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-[var(--fy-950)] px-[7px] py-0.5 font-mono text-[10.5px] font-semibold text-[#f0f7f2] host-tabular"
            title={`${liveGatesCount} gates online`}
          >
            {liveGatesCount}
          </span>
        );
      }
    }

    return null;
  };

  const renderNavRow = (item: NavItemConfig, compact: boolean) => {
    const active = isActive(item);
    const Icon = item.icon;
    return (
      <Link
        key={item.href}
        ref={(el) => {
          if (!compact) itemRefs.current[item.href] = el;
        }}
        href={item.href}
        aria-current={active ? "page" : undefined}
        title={compact ? item.label : undefined}
        className={cn(
          "group relative flex items-center gap-3 rounded-xl text-[14px] transition-[color,background-color,transform] duration-150 active:scale-[0.985]",
          compact
            ? "h-10 w-10 justify-center mx-auto"
            : "min-h-[40px] px-5",
          active
            ? "font-semibold text-[var(--host-text-primary)]"
            : "font-medium text-[var(--host-text-muted)] hover:bg-[var(--host-bg-raised)]/70 hover:text-[var(--host-text-primary)]",
        )}
      >
        <Icon
          size={20}
          weight={active ? "duotone" : "regular"}
          aria-hidden="true"
          className={cn(
            "shrink-0 transition-colors",
            active
              ? "text-[var(--fy-mark)]"
              : "text-[var(--host-text-dim)] group-hover:text-[var(--host-text-secondary)]",
          )}
        />
        {!compact && <span className="truncate">{item.label}</span>}
        {renderBadge(item, compact)}
      </Link>
    );
  };

  const renderSidebarInner = (compact: boolean) => (
    <div className="flex h-full flex-col select-none">
      {/* Brand + Collapse Control */}
      <div
        className={cn(
          "flex items-center justify-between px-5 pt-5 pb-4",
          compact && "justify-center px-2",
        )}
      >
        <Link
          href="/host/dashboard"
          className="flex items-center gap-3 min-w-0 rounded-lg"
          title="Tick8's Host OS"
        >
          <img
            src={
              theme === "dark"
                ? "/assets/brand/tick8s-logo-white.svg"
                : "/assets/brand/tick8s-logo-black.svg"
            }
            alt="Tick8's"
            width={136}
            height={76}
            className={cn(
              "shrink-0 object-contain object-left",
              compact ? "h-8 w-10" : "h-10 sm:h-11 w-[72px] sm:w-[79px]",
            )}
          />
          {!compact && (
            <span className="rounded-full bg-[var(--fy-soft)] border border-[var(--host-border-card)] px-2.5 py-0.5 font-mono text-[11px] font-semibold tracking-wide text-[var(--fy-text)]">
              Host
            </span>
          )}
        </Link>

        {!compact && (
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--host-text-dim)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)] active:scale-95"
            title="Collapse sidebar"
            aria-label="Collapse sidebar"
          >
            <CaretLeft size={16} weight="bold" aria-hidden="true" />
          </button>
        )}
      </div>

      {compact && (
        <div className="hidden lg:flex justify-center pb-3">
          <button
            type="button"
            onClick={() => setCollapsed(false)}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)]"
            title="Expand sidebar"
            aria-label="Expand sidebar"
          >
            <CaretRight size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Workspace + Active Event Context Switcher */}
      {!compact ? (
        <div className="px-4 pb-4 space-y-2.5">
          <div>
            <div className="flex items-center justify-between px-1 pb-1">
              <label
                htmlFor="host-workspace-select"
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]"
              >
                Workspace
              </label>
              <Link
                href="/host/dashboard/settings"
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--fy-text)] hover:underline"
              >
                <Plus size={12} weight="bold" aria-hidden="true" />
                <span>New</span>
              </Link>
            </div>
            <HostSelect
              id="host-workspace-select"
              size="sm"
              ariaLabel="Select workspace"
              value={activeWorkspaceId}
              onChange={setActiveWorkspaceId}
              options={workspaces.map((w) => ({
                value: w.id,
                label: w.name,
              }))}
            />
          </div>

          <div>
            <div className="flex items-center justify-between px-1 pb-1">
              <label
                htmlFor="host-event-select"
                className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]"
              >
                Active event
              </label>
              <Link
                href="/host/quick-create"
                className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--fy-text)] hover:underline"
              >
                <Plus size={12} weight="bold" aria-hidden="true" />
                <span>New</span>
              </Link>
            </div>
            <HostSelect
              id="host-event-select"
              size="sm"
              ariaLabel="Select active event"
              value={activeEventId}
              onChange={setActiveEventId}
              options={events.map((ev) => ({
                value: ev.id,
                label: ev.title,
                hint: ev.venueName,
              }))}
            />
          </div>
        </div>
      ) : (
        <div className="px-2 pb-3 flex flex-col items-center gap-1.5">
          <Link
            href="/host/quick-create"
            title="Create new event"
            aria-label="Create new event"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--fy-mark)] transition-colors hover:bg-[var(--fy-soft)]"
          >
            <CalendarDots size={17} weight="duotone" aria-hidden="true" />
          </Link>
        </div>
      )}

      {/* Primary Navigation with Animated Active Rail */}
      <nav
        aria-label="Host OS Navigation"
        className="relative flex-1 overflow-y-auto pb-4 space-y-4"
      >
        {!compact && (
          <span
            ref={railScope}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 z-[1] h-9 w-[5px] origin-center rounded-r-md bg-[var(--fy-700)] opacity-0"
          />
        )}

        <div>{renderNavRow(OVERVIEW_ITEM, compact)}</div>

        {NAV_GROUPS.map((group) => (
          <div key={group.id} className="space-y-1">
            {!compact && (
              <p className="px-5 pb-1 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                {group.label}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => renderNavRow(item, compact))}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Attendee Mode Switcher */}
      {!compact ? (
        <div className="px-4 pb-4">
          <Link
            href="/"
            className="flex items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 py-2 text-[12.5px] font-medium text-[var(--host-text-muted)] transition-colors hover:bg-[var(--fy-soft)] hover:text-[var(--host-text-primary)]"
          >
            <ArrowsLeftRight size={14} className="shrink-0" aria-hidden="true" />
            <span>Attendee Mode</span>
          </Link>
        </div>
      ) : (
        <div className="p-3 flex justify-center">
          <Link
            href="/"
            title="Attendee Mode"
            aria-label="Attendee Mode"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] transition-colors hover:text-[var(--host-text-primary)]"
          >
            <ArrowsLeftRight size={16} aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );

  return (
    <>
      <motion.aside
        aria-label="Workspace navigation"
        initial={reduce ? false : { opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6, ease: E_OUT }}
        className={cn(
          "hidden lg:flex h-full flex-none flex-col overflow-hidden rounded-[26px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] transition-[width] duration-200",
          collapsed
            ? "w-[74px] min-w-[74px]"
            : "w-[236px] min-w-[236px] xl:w-[256px] xl:min-w-[256px]",
        )}
      >
        {renderSidebarInner(collapsed)}
      </motion.aside>

      <AnimatePresence>
        {mobileSidebarOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="Dashboard navigation drawer"
          >
            <motion.button
              type="button"
              aria-label="Close navigation menu"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-[2px]"
              onClick={() => setMobileSidebarOpen(false)}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.28, ease: E_OUT }}
              className="relative z-10 w-[280px] max-w-[86vw] h-full border-r border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] flex flex-col"
            >
              <div className="flex items-center justify-between px-4 pt-3 pb-1">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--fy-faint)]">
                  Navigation
                </span>
                <button
                  type="button"
                  onClick={() => setMobileSidebarOpen(false)}
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]"
                  aria-label="Close sidebar"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>
              <div className="flex-1 min-h-0 overflow-y-auto">
                {renderSidebarInner(false)}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

const MOBILE_BAR_ITEMS = [
  { label: "Overview", href: "/host/dashboard", icon: SquaresFour, exact: true },
  { label: "Tickets", href: "/host/dashboard/events", icon: Ticket },
  { label: "Cash", href: "/host/dashboard/promoters", icon: Wallet },
  { label: "Gates", href: "/host/dashboard/live", icon: ShieldCheck },
] as const;

export function MobileHostBottomBar() {
  const pathname = usePathname();
  const [moreOpen, setMoreOpen] = useState(false);
  const sheetId = useId();
  const { setMobileSidebarOpen } = useHostDashboard();

  const isRouteActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);

  const moreActive = !MOBILE_BAR_ITEMS.some((i) =>
    isRouteActive(i.href, "exact" in i ? i.exact : false),
  );

  return (
    <div className="lg:hidden">
      <AnimatePresence>
        {moreOpen && (
          <motion.button
            key="scrim"
            type="button"
            tabIndex={-1}
            aria-label="Close more pages"
            onClick={() => setMoreOpen(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[39] cursor-default bg-black/40 backdrop-blur-[2px]"
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {moreOpen && (
          <motion.div
            key="sheet"
            id={sheetId}
            role="dialog"
            aria-modal="true"
            aria-label="More pages"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.16 } }}
            transition={{ type: "spring", bounce: 0, duration: 0.42 }}
            className="fixed inset-x-4 bottom-[calc(88px+env(safe-area-inset-bottom,0px))] z-[41] mx-auto max-w-[360px] origin-bottom-right rounded-[22px] bg-[var(--host-bg-card)] border border-[var(--host-border-card)] p-2.5 shadow-2xl"
          >
            <div className="flex items-center justify-between px-2.5 pb-1 pt-1">
              <p className="font-display text-[15px] font-semibold">More Host Tools</p>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close"
                className="grid h-8 w-8 place-items-center rounded-full text-[var(--host-text-muted)] hover:bg-[var(--host-bg-raised)]"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-1 grid gap-0.5 max-h-[55dvh] overflow-y-auto">
              {[
                { label: "Attendees & Guestlist", href: "/host/dashboard/attendees", icon: UsersThree },
                { label: "Event Studio", href: "/host/dashboard/studio", icon: Palette },
                { label: "Project Plan", href: "/host/dashboard/plan", icon: Kanban },
                { label: "Teams & Departments", href: "/host/dashboard/team", icon: UsersThree },
                { label: "Vendor Network", href: "/host/dashboard/vendors", icon: Buildings },
                { label: "Sponsors", href: "/host/dashboard/sponsors", icon: Medal },
                { label: "Finances & Payouts", href: "/host/dashboard/finances", icon: Bank },
                { label: "Workspace Settings", href: "/host/dashboard/settings", icon: GearSix },
              ].map((item) => {
                const active = isRouteActive(item.href);
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMoreOpen(false)}
                    className={cn(
                      "flex h-11 items-center gap-3 rounded-[14px] px-3 text-[14px] transition-colors",
                      active
                        ? "bg-[var(--fy-soft)] font-semibold text-[var(--host-text-primary)]"
                        : "text-[var(--host-text-muted)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]",
                    )}
                  >
                    <Icon
                      size={18}
                      weight={active ? "duotone" : "regular"}
                      className={active ? "text-[var(--fy-mark)]" : ""}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  setMobileSidebarOpen(true);
                }}
                className="mt-1 flex h-10 items-center justify-center rounded-full border border-[var(--host-border-card)] text-[12.5px] font-semibold text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)]"
              >
                Switch Event / Workspace
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav
        aria-label="Quick mobile navigation"
        className="fixed inset-x-0 bottom-3 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <ul className="grid w-full max-w-[380px] grid-cols-5 gap-1 rounded-full bg-[var(--host-bg-card)] border border-[var(--host-border-card)] p-1.5 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.35)]">
          {MOBILE_BAR_ITEMS.map((item) => {
            const active = isRouteActive(
              item.href,
              "exact" in item ? item.exact : false,
            );
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex h-13 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold leading-none transition-colors",
                    active
                      ? "text-[var(--host-mint-ink)]"
                      : "text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="host-tab-pill"
                      className="host-fy-primary absolute inset-0 rounded-full"
                      transition={{ type: "spring", bounce: 0, duration: 0.42 }}
                    />
                  )}
                  <Icon
                    size={18}
                    weight={active ? "duotone" : "regular"}
                    className="relative"
                    aria-hidden="true"
                  />
                  <span className="relative">{item.label}</span>
                </Link>
              </li>
            );
          })}
          <li>
            <button
              type="button"
              aria-haspopup="dialog"
              aria-expanded={moreOpen}
              aria-controls={moreOpen ? sheetId : undefined}
              onClick={() => setMoreOpen((o) => !o)}
              className={cn(
                "relative flex h-13 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-semibold leading-none transition-colors",
                moreActive
                  ? "text-[var(--host-mint-ink)]"
                  : "text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
              )}
            >
              {moreActive && (
                <motion.span
                  layoutId="host-tab-pill"
                  className="host-fy-primary absolute inset-0 rounded-full"
                  transition={{ type: "spring", bounce: 0, duration: 0.42 }}
                />
              )}
              <List size={18} weight="bold" className="relative" aria-hidden="true" />
              <span className="relative">More</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
}
