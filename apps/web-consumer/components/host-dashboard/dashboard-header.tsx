"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowsClockwise,
  Bell,
  FileText,
  List,
  MagnifyingGlass,
  Plus,
  SignIn,
  Ticket,
  Wallet,
} from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { openHostCommandPalette } from "./host-command-palette";
import { Avatar, E_OUT, Magnetic } from "./host-motion";
import { ThemeSwitch } from "./theme-switch";
import { formatInr } from "./host-ui";
import { buildSignInUrl } from "@/lib/clerk-session-context";
import { cn } from "@/lib/utils";

interface HostNotice {
  id: string;
  who: string;
  tint: string;
  verb: string;
  what: string;
  tail: string;
  ago: string;
  href: string;
}

export function DashboardHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const reduce = useReducedMotion();
  const {
    theme,
    toggleTheme,
    hostName,
    activeEvent,
    summary,
    liveStats,
    promoters,
    dataSource,
    hasLiveEvents,
    switchDataSource,
    loading,
    refresh,
    isSignedIn,
    setMobileSidebarOpen,
    setCompModalOpen,
    setOtpModalPromoter,
    setNocModalOpen,
  } = useHostDashboard();

  const [trayOpen, setTrayOpen] = useState(false);
  const [readIds, setReadIds] = useState<Set<string>>(() => new Set());
  const bellRef = useRef<HTMLButtonElement | null>(null);
  const trayRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!trayOpen) return;
    const away = (e: PointerEvent) => {
      if (
        !trayRef.current?.contains(e.target as Node) &&
        !bellRef.current?.contains(e.target as Node)
      ) {
        setTrayOpen(false);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setTrayOpen(false);
        bellRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [trayOpen]);

  const topCashPromoter = [...promoters].sort(
    (a, b) => b.currentFloatInr - a.currentFloatInr,
  )[0];

  const notices = useMemo<HostNotice[]>(() => {
    const items: HostNotice[] = [];
    if (topCashPromoter && topCashPromoter.currentFloatInr > 0) {
      items.push({
        id: "cash-float",
        who: topCashPromoter.name,
        tint: "#f5dfb5",
        verb: "holds",
        what: formatInr(topCashPromoter.currentFloatInr),
        tail: "in cash float",
        ago: "Now",
        href: "/host/dashboard/promoters",
      });
    }
    const offlineGates =
      liveStats?.gates.filter((g) => !g.bleMeshHealthy) ?? [];
    if (offlineGates.length > 0) {
      items.push({
        id: "gate-alert",
        who: "Gate Mesh",
        tint: "#f6c6c2",
        verb: "flagged",
        what: `${offlineGates.length} gate${offlineGates.length > 1 ? "s" : ""}`,
        tail: "needing sync",
        ago: "4m",
        href: "/host/dashboard/live",
      });
    } else if (liveStats && liveStats.gates.length > 0) {
      items.push({
        id: "gate-ok",
        who: "BLE Mesh",
        tint: "#cdeccf",
        verb: "verified",
        what: `${liveStats.gates.length} gates online`,
        tail: "at 0ms cloud latency",
        ago: "2m",
        href: "/host/dashboard/live",
      });
    }
    if (summary) {
      items.push({
        id: "sales-pace",
        who: activeEvent?.title ?? "Box Office",
        tint: "#cfd6f7",
        verb: "reached",
        what: `${summary.ticketsSold.toLocaleString("en-IN")} tickets`,
        tail: `(${formatInr(summary.grossRevenueInr)})`,
        ago: "18m",
        href: "/host/dashboard/events",
      });
    }
    return items;
  }, [topCashPromoter, liveStats, summary, activeEvent?.title]);

  const unreadCount = notices.filter((n) => !readIds.has(n.id)).length;

  const renderPrimaryCta = () => {
    if (pathname === "/host/dashboard/promoters") {
      return (
        <Magnetic
          className="host-fy-primary !h-10 !px-4 !text-[13px]"
          disabled={!topCashPromoter || topCashPromoter.currentFloatInr <= 0}
          onClick={() => {
            if (topCashPromoter && topCashPromoter.currentFloatInr > 0) {
              setOtpModalPromoter(topCashPromoter);
            }
          }}
        >
          <Wallet size={15} weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">Collect Cash</span>
        </Magnetic>
      );
    }

    if (pathname === "/host/dashboard/attendees") {
      return (
        <Magnetic
          className="host-fy-primary !h-10 !px-4 !text-[13px]"
          onClick={() => setCompModalOpen(true)}
        >
          <Ticket size={15} weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">Send VIP Pass</span>
        </Magnetic>
      );
    }

    if (pathname === "/host/dashboard/live") {
      return (
        <Magnetic
          className="host-fy-primary !h-10 !px-4 !text-[13px]"
          onClick={() => setNocModalOpen(true)}
        >
          <FileText size={15} weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">Police Permission</span>
        </Magnetic>
      );
    }

    if (pathname === "/host/dashboard/plan") {
      return (
        <Magnetic
          className="host-fy-primary !h-10 !px-4 !text-[13px]"
          onClick={() => {
            window.dispatchEvent(new CustomEvent("tick8s-plan-new-task"));
          }}
        >
          <Plus size={15} weight="bold" aria-hidden="true" />
          <span className="hidden sm:inline">New Task</span>
        </Magnetic>
      );
    }

    return (
      <Magnetic
        className="host-fy-primary !h-10 !px-4 !text-[13px]"
        onClick={() => router.push("/host/quick-create")}
      >
        <Plus size={15} weight="bold" aria-hidden="true" />
        <span className="hidden sm:inline">New Event</span>
      </Magnetic>
    );
  };

  return (
    <motion.header
      initial={reduce ? false : { opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: E_OUT, delay: 0.06 }}
      className="relative z-30 flex items-center gap-2 rounded-[22px] border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] p-2.5 sm:gap-3 sm:rounded-[26px] sm:px-4 sm:py-3 transition-colors duration-200"
    >
      {/* Mobile Menu Trigger */}
      <button
        type="button"
        onClick={() => setMobileSidebarOpen(true)}
        className="inline-flex lg:hidden h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--host-bg-card)] border border-[var(--host-border-card)] text-[var(--host-text-muted)] transition-[color,border-color,transform] duration-150 hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)] active:scale-95"
        aria-label="Open menu"
      >
        <List size={18} weight="bold" aria-hidden="true" />
      </button>

      {/* Search / Command Palette Pill */}
      <button
        type="button"
        onClick={openHostCommandPalette}
        className="relative flex h-10 sm:h-11 min-w-0 flex-1 sm:max-w-[340px] items-center gap-2.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] pl-3.5 pr-3 text-left text-[13.5px] text-[var(--host-text-muted)] transition-[border-color,color,background-color,transform] duration-150 hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)] active:scale-[0.985]"
        title="Jump to page or action (Ctrl+K)"
        aria-label="Search commands"
      >
        <MagnifyingGlass
          size={17}
          weight="bold"
          className="shrink-0 text-[var(--host-text-primary)]"
          aria-hidden="true"
        />
        <span className="truncate">Search events, promoters, gates…</span>
        <kbd className="ml-auto hidden sm:inline rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--host-text-muted)]">
          ⌘K
        </kbd>
      </button>

      {/* Right Controls */}
      <div className="ml-auto flex items-center gap-1.5 sm:gap-2.5">
        {/* Preview | Live Segmented Pill */}
        <div
          className="hidden md:inline-flex h-10 items-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-1 text-[12px]"
          role="group"
          aria-label="Data source switch"
        >
          <button
            type="button"
            onClick={() => switchDataSource("demo")}
            aria-pressed={dataSource === "demo"}
            className={cn(
              "relative h-full rounded-full px-3 font-semibold transition-[color,transform] duration-150 active:scale-[0.96]",
              dataSource === "demo"
                ? "text-[var(--host-text-primary)]"
                : "text-[var(--host-text-dim)] hover:text-[var(--host-text-secondary)]",
            )}
          >
            {dataSource === "demo" && (
              <motion.span
                layoutId="host-source-pill"
                className="absolute inset-0 rounded-full bg-[var(--host-bg-raised)] border border-[var(--host-border-card)]"
                transition={{ type: "spring", bounce: 0, duration: 0.38 }}
              />
            )}
            <span className="relative">Preview</span>
          </button>
          <button
            type="button"
            disabled={!isSignedIn || !hasLiveEvents}
            aria-pressed={dataSource === "live"}
            onClick={() => switchDataSource("live")}
            title={
              !isSignedIn
                ? "Sign in to view live data"
                : hasLiveEvents
                  ? "Switch to live organizer data"
                  : "Publish an event to view live data"
            }
            className={cn(
              "relative inline-flex h-full items-center gap-1.5 rounded-full px-3 font-semibold transition-[color,transform,opacity] duration-150 active:not-disabled:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed",
              dataSource === "live"
                ? "text-[var(--fy-text)]"
                : "text-[var(--host-text-dim)] hover:not-disabled:text-[var(--host-text-secondary)]",
            )}
          >
            {dataSource === "live" && (
              <motion.span
                layoutId="host-source-pill"
                className="absolute inset-0 rounded-full bg-[var(--fy-soft)] border border-[var(--host-mint-border)]"
                transition={{ type: "spring", bounce: 0, duration: 0.38 }}
              />
            )}
            {dataSource === "live" && (
              <span
                aria-hidden="true"
                className="relative h-1.5 w-1.5 rounded-full bg-[var(--fy-700)]"
              />
            )}
            <span className="relative">Live</span>
          </button>
        </div>

        {/* Theme Toggle */}
        <ThemeSwitch
          id="theme-toggle"
          checked={theme === "dark"}
          ariaLabel={
            theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
          }
          onToggle={(coords) => toggleTheme(coords)}
        />

        {/* Notifications Tray */}
        <div className="sm:relative">
          <motion.button
            ref={bellRef}
            type="button"
            {...(reduce ? {} : { whileHover: { y: -2 } })}
            onClick={() => setTrayOpen((o) => !o)}
            aria-expanded={trayOpen}
            aria-label={
              unreadCount > 0
                ? `Notifications, ${unreadCount} new`
                : "Notifications"
            }
            className="relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-primary)] transition-colors hover:border-[var(--host-border-strong)]"
          >
            <Bell size={18} weight="duotone" />
            <AnimatePresence>
              {unreadCount > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  exit={{ scale: 0 }}
                  aria-hidden="true"
                  className="absolute right-[10px] top-[9px] h-2 w-2 rounded-full bg-[var(--host-crimson)] shadow-[0_0_0_2px_var(--host-bg-card)]"
                />
              )}
            </AnimatePresence>
          </motion.button>

          <AnimatePresence>
            {trayOpen && (
              <motion.div
                ref={trayRef}
                role="dialog"
                aria-label="Host Notifications"
                initial={{ opacity: 0, scale: 0.92, y: -8 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.96, y: -4, transition: { duration: 0.15 } }}
                transition={{ type: "spring", bounce: 0, duration: 0.4 }}
                className="fixed inset-x-3 top-[74px] z-50 origin-top-right rounded-[20px] bg-[var(--host-bg-card)] p-4 shadow-[var(--fy-pop)] sm:absolute sm:inset-x-auto sm:right-[-6px] sm:top-[calc(100%+12px)] sm:w-[360px]"
              >
                <div className="mb-2.5 flex items-center justify-between">
                  <p className="font-display font-semibold text-[15px]">
                    Event Alerts
                  </p>
                  <button
                    type="button"
                    onClick={() => setReadIds(new Set(notices.map((n) => n.id)))}
                    className="rounded-md text-[12.5px] font-semibold text-[var(--fy-text)] hover:underline underline-offset-4"
                  >
                    Mark all read
                  </button>
                </div>
                <ul className="grid gap-1">
                  {notices.map((n, i) => {
                    const unread = !readIds.has(n.id);
                    return (
                      <motion.li
                        key={n.id}
                        initial={{ opacity: 0, x: 10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.03 + i * 0.04, duration: 0.25, ease: E_OUT }}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setReadIds((prev) => new Set(prev).add(n.id));
                            setTrayOpen(false);
                            router.push(n.href);
                          }}
                          className={cn(
                            "flex w-full items-start gap-3 rounded-[14px] p-2.5 text-left text-[13px] leading-[1.4] text-[var(--host-text-muted)] transition-colors hover:bg-[var(--host-bg-raised)]",
                            unread && "bg-[var(--fy-soft)]",
                          )}
                        >
                          <Avatar name={n.who} tint={n.tint} size={34} />
                          <span className="min-w-0">
                            <b className="font-semibold text-[var(--host-text-primary)]">
                              {n.who}
                            </b>{" "}
                            {n.verb}{" "}
                            <b className="font-semibold text-[var(--host-text-primary)]">
                              {n.what}
                            </b>{" "}
                            {n.tail}
                            <span className="mt-0.5 block text-[11.5px] text-[var(--fy-faint)]">
                              {n.ago}
                            </span>
                          </span>
                        </button>
                      </motion.li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Refresh */}
        <button
          type="button"
          onClick={() => void refresh()}
          disabled={loading}
          className="hidden sm:grid h-11 w-11 place-items-center rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)]"
          title="Refresh data"
          aria-label="Refresh dashboard data"
        >
          <ArrowsClockwise
            size={17}
            aria-hidden="true"
            className={loading ? "animate-spin text-[var(--fy-mark)]" : undefined}
          />
        </button>

        {/* Contextual Primary CTA */}
        {renderPrimaryCta()}

        {/* Account / Sign In */}
        {!isSignedIn ? (
          <Link
            href={buildSignInUrl("/host/dashboard")}
            className="hidden sm:inline-flex h-10 items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-3.5 text-[12.5px] font-semibold text-[var(--host-text-primary)] transition-colors hover:bg-[var(--fy-soft)]"
          >
            <SignIn size={14} aria-hidden="true" />
            <span>Sign in</span>
          </Link>
        ) : (
          <Link
            href="/host/dashboard/settings"
            title={`${hostName} · Workspace Settings`}
            aria-label={`${hostName} workspace settings`}
            className="hidden sm:flex items-center gap-2.5 rounded-full py-0.5 pl-0.5 pr-2 text-left transition-colors hover:bg-[var(--host-bg-card)]"
          >
            <Avatar name={hostName} tint="#f4c9b4" size={40} />
            <span className="hidden xl:grid">
              <span className="max-w-[140px] truncate text-[13.5px] font-semibold leading-tight text-[var(--host-text-primary)]">
                {hostName}
              </span>
              <span className="max-w-[140px] truncate text-[11.5px] text-[var(--host-text-muted)]">
                {activeEvent?.title ?? "Host Console"}
              </span>
            </span>
          </Link>
        )}
      </div>
    </motion.header>
  );
}
