"use client";

import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowUpRight,
  Bank,
  CaretUp,
  Palette,
  Plus,
  ShieldCheck,
  Ticket,
  UsersThree,
  Wallet,
} from "@phosphor-icons/react";
import { useHostDashboard } from "@/components/host-dashboard/host-dashboard-context";
import {
  Avatar,
  CardTitle,
  CountUp,
  Digit,
  E_OUT,
  E_P4,
  Magnetic,
  MotionCard,
  Seg,
  ViewHead,
  cardV,
  rowV,
  useCountUp,
  viewV,
} from "@/components/host-dashboard/host-motion";
import {
  HostEmptyState,
  HostErrorBanner,
  HostOverviewSkeleton,
  HostStatusBadge,
  formatInr,
  formatInrCompact,
} from "@/components/host-dashboard/host-ui";
import { cn } from "@/lib/utils";

type Horizon = "24h" | "7d" | "all";

const PROMOTER_TINTS = ["#f6c6c2", "#cdeccf", "#cfd6f7", "#f5dfb5", "#e5d3f5", "#c9ebf0"];

const BAR_TEMPLATES: Record<
  Horizon,
  Array<{ short: string; full: string; pct: number; kind: "plan" | "mid" | "light" | "dark" }>
> = {
  "24h": [
    { short: "12a", full: "00:00", pct: 32, kind: "plan" },
    { short: "4a", full: "04:00", pct: 40, kind: "plan" },
    { short: "8a", full: "08:00", pct: 56, kind: "light" },
    { short: "12p", full: "12:00", pct: 74, kind: "mid" },
    { short: "4p", full: "16:00", pct: 88, kind: "dark" },
    { short: "8p", full: "20:00", pct: 95, kind: "mid" },
    { short: "Now", full: "Live", pct: 78, kind: "plan" },
  ],
  "7d": [
    { short: "S", full: "Sunday", pct: 58, kind: "plan" },
    { short: "M", full: "Monday", pct: 82, kind: "mid" },
    { short: "T", full: "Tuesday", pct: 70, kind: "light" },
    { short: "W", full: "Wednesday", pct: 96, kind: "dark" },
    { short: "T", full: "Thursday", pct: 90, kind: "mid" },
    { short: "F", full: "Friday", pct: 74, kind: "light" },
    { short: "S", full: "Saturday", pct: 86, kind: "plan" },
  ],
  all: [
    { short: "W1", full: "Launch Week", pct: 46, kind: "light" },
    { short: "W2", full: "Week 2", pct: 64, kind: "mid" },
    { short: "W3", full: "Week 3", pct: 78, kind: "mid" },
    { short: "W4", full: "Week 4", pct: 94, kind: "dark" },
    { short: "W5", full: "Week 5", pct: 84, kind: "light" },
    { short: "W6", full: "Week 6", pct: 91, kind: "mid" },
    { short: "End", full: "Target", pct: 100, kind: "plan" },
  ],
};

function StatCard({
  title,
  value,
  prefix = "",
  note,
  trend,
  hero,
  area,
  onOpen,
}: {
  title: string;
  value: number;
  prefix?: string;
  note: string;
  trend?: number;
  hero?: boolean;
  area: string;
  onOpen: () => void;
}) {
  return (
    <MotionCard
      as="article"
      area={area}
      lift
      interactive={!hero}
      className={cn(
        "group flex min-h-[150px] flex-col xl:min-h-[164px]",
        hero && "host-fy-hero border-0",
      )}
    >
      <div className="flex items-start justify-between gap-2.5">
        <h2 className="font-display text-[14.5px] font-medium tracking-[-0.015em] sm:text-[16px]">
          {title}
        </h2>
        <button
          type="button"
          onClick={onOpen}
          aria-label={`Open ${title}`}
          className={cn(
            "grid h-[32px] w-[32px] flex-none place-items-center rounded-full transition-[transform,background-color,color,box-shadow] duration-300 [transition-timing-function:cubic-bezier(.22,1,.36,1)] hover:rotate-45 group-hover:rotate-45 active:scale-90 sm:h-[36px] sm:w-[36px]",
            hero
              ? "bg-[#f1f8f3] text-[#071a10] hover:bg-[var(--fy-400)]"
              : "shadow-[inset_0_0_0_1.5px_currentColor] hover:bg-[var(--host-text-primary)] hover:text-[var(--host-bg-card)]",
          )}
        >
          <ArrowUpRight size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>

      <p className="mb-2 mt-auto pt-3 font-mono text-[32px] font-semibold leading-none tracking-[-0.04em] sm:text-[38px] host-tabular">
        <CountUp value={value} prefix={prefix} indianFormat />
      </p>

      <p
        className={cn(
          "flex items-center gap-2 text-[11.5px] sm:text-[12.5px]",
          hero
            ? "text-[#b9e6cb]"
            : trend === undefined
              ? "text-[var(--fy-text)]"
              : "text-[var(--host-text-muted)]",
        )}
      >
        {trend !== undefined ? (
          <span className="inline-flex items-center gap-0.5 rounded-[5px] px-1.5 py-0.5 font-mono text-[10.5px] leading-none shadow-[inset_0_0_0_1px_currentColor]">
            {trend}%
            <CaretUp size={10} weight="bold" aria-hidden="true" />
          </span>
        ) : null}
        <span className="truncate">{note}</span>
      </p>
    </MotionCard>
  );
}

function SalesBarsCard({ grossRevenueInr, ticketsSold }: { grossRevenueInr: number; ticketsSold: number }) {
  const cardRef = useRef<HTMLElement | null>(null);
  const barRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tipRef = useRef<HTMLDivElement | null>(null);
  const [horizon, setHorizon] = useState<Horizon>("7d");
  const [sel, setSel] = useState(3);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ready, setReady] = useState(false);
  const id = useId();

  const bars = useMemo(() => {
    const mult = horizon === "24h" ? 0.24 : horizon === "7d" ? 0.62 : 1;
    const tpl = BAR_TEMPLATES[horizon];
    const sumPct = tpl.reduce((acc, b) => acc + b.pct, 0) || 1;
    return tpl.map((b) => {
      const share = b.pct / sumPct;
      return {
        ...b,
        rev: Math.round(grossRevenueInr * mult * share),
        tix: Math.max(1, Math.round(ticketsSold * mult * share)),
      };
    });
  }, [horizon, grossRevenueInr, ticketsSold]);

  useLayoutEffect(() => {
    const place = () => {
      const c = cardRef.current;
      const b = barRefs.current[sel];
      const t = tipRef.current;
      if (!c || !b || !t) return;
      const cr = c.getBoundingClientRect();
      const br = b.getBoundingClientRect();
      const rawX = br.left + br.width / 2 - cr.left - t.offsetWidth / 2;
      const clampedX = Math.max(12, Math.min(rawX, cr.width - t.offsetWidth - 12));
      setPos({
        x: clampedX,
        y: br.top - cr.top - t.offsetHeight - 12,
      });
    };
    place();
    const c = cardRef.current;
    if (!c) return;
    const ro = new ResizeObserver(place);
    ro.observe(c);
    return () => ro.disconnect();
  }, [sel, ready, horizon]);

  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 650);
    return () => window.clearTimeout(t);
  }, []);

  const activeBar = bars[sel] ?? bars[0]!;
  const hasVelocityData = grossRevenueInr > 0 || ticketsSold > 0;

  return (
    <motion.section
      ref={(el: HTMLElement | null) => {
        cardRef.current = el;
      }}
      variants={cardV}
      style={{ gridArea: "an" }}
      aria-labelledby={`${id}-h`}
      className="relative flex min-w-0 flex-col rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <CardTitle id={`${id}-h`}>Ticket Sales</CardTitle>
        <Seg<Horizon>
          id="host-velocity-horizon"
          label="Sales time range"
          value={horizon}
          onChange={setHorizon}
          options={[
            { id: "24h", label: "24h", disabled: !hasVelocityData },
            { id: "7d", label: "7d", disabled: !hasVelocityData },
            { id: "all", label: "All", disabled: !hasVelocityData },
          ]}
        />
      </div>

      {!hasVelocityData ? (
        <HostEmptyState
          className="mt-5 flex-1"
          icon={<Ticket size={18} weight="duotone" />}
          title="No tickets sold yet"
          description="Once your first ticket is sold online or by a promoter, your sales chart will appear here."
          action={
            <Link
              href="/host/dashboard/events"
              className="host-fy-chip inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-[12px] font-semibold"
            >
              Set Up Ticket Types
            </Link>
          }
        />
      ) : (
        <>
          <ol className="mt-7 grid min-h-[175px] flex-1 grid-cols-7 gap-2 sm:gap-3 xl:min-h-[155px]">
            {bars.map((bar, i) => (
              <li key={`${horizon}-${bar.full}`} className="grid min-w-0 grid-rows-[1fr_auto] gap-2.5">
                <button
                  ref={(el) => {
                    barRefs.current[i] = el;
                  }}
                  type="button"
                  aria-label={`${bar.full}, ${bar.tix} tickets, ${formatInr(bar.rev)}`}
                  aria-pressed={sel === i}
                  onPointerEnter={() => setSel(i)}
                  onFocus={() => setSel(i)}
                  onClick={() => setSel(i)}
                  style={{ height: `${bar.pct}%` }}
                  className={cn(
                    "relative min-h-10 w-full self-end overflow-hidden rounded-full transition-transform duration-150 active:scale-[0.97] [-webkit-tap-highlight-color:transparent]",
                    sel === i && "ring-2 ring-[var(--fy-mark)] ring-offset-2 ring-offset-[var(--host-bg-card)]",
                  )}
                >
                  <motion.span
                    key={`${horizon}-${i}`}
                    initial={{ y: "101%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 0.85, ease: E_P4, delay: 0.25 + i * 0.05 }}
                    className={cn(
                      "absolute inset-0 rounded-[inherit] transition-[filter] hover:brightness-110",
                      bar.kind === "plan"
                        ? "host-fy-hatch"
                        : bar.kind === "mid"
                          ? "bg-[var(--fy-700)]"
                          : bar.kind === "light"
                            ? "bg-[var(--fy-400)]"
                            : "bg-[var(--fy-strong)]",
                    )}
                  />
                </button>
                <span
                  aria-hidden="true"
                  className={cn(
                    "text-center font-mono text-[12px] transition-colors",
                    sel === i
                      ? "font-semibold text-[var(--host-text-primary)]"
                      : "text-[var(--fy-faint)]",
                  )}
                >
                  {bar.short}
                </span>
              </li>
            ))}
          </ol>

          <motion.div
            ref={tipRef}
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.85 }}
            animate={{
              x: pos.x,
              y: pos.y,
              opacity: ready ? 1 : 0,
              scale: ready ? 1 : 0.85,
            }}
            transition={{
              x: { duration: 0.38, ease: E_OUT },
              y: { duration: 0.38, ease: E_OUT },
              opacity: { duration: 0.25 },
              scale: { type: "spring", bounce: 0, duration: 0.38 },
            }}
            className="host-fy-stem pointer-events-none absolute left-0 top-0 z-[2] whitespace-nowrap rounded-[8px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--host-text-primary)] shadow-md"
          >
            {activeBar.kind === "plan" ? "Est. " : ""}
            {formatInrCompact(activeBar.rev)} · {activeBar.tix} tix
          </motion.div>
        </>
      )}
    </motion.section>
  );
}

type CapacitySliceKey = "entered" | "pendingEntry" | "remaining";

interface CapacitySlice {
  k: CapacitySliceKey;
  label: string;
  count: number;
  pct: number;
  fill: string;
  swatchClass: string;
}

function buildPieSlicePath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number,
): string {
  const rad1 = (startDeg * Math.PI) / 180;
  const rad2 = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(rad1);
  const y1 = cy + r * Math.sin(rad1);
  const x2 = cx + r * Math.cos(rad2);
  const y2 = cy + r * Math.sin(rad2);
  const largeArc = endDeg - startDeg > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

function CapacityPieChart({
  totalCapacity,
  ticketsSold,
  scannedCount,
}: {
  totalCapacity: number;
  ticketsSold: number;
  scannedCount: number;
}) {
  const raw = useId();
  const reduce = useReducedMotion();
  const pid = `host-hatch-${raw.replace(/[^a-zA-Z0-9_-]/g, "")}`;
  const [activeKey, setActiveKey] = useState<CapacitySliceKey | null>(null);

  const safeCap = Math.max(totalCapacity, 1);
  const enteredCount = Math.min(totalCapacity, Math.max(0, scannedCount));
  const pendingCount = Math.max(0, Math.min(totalCapacity - enteredCount, ticketsSold - enteredCount));
  const remainingCount = Math.max(0, totalCapacity - enteredCount - pendingCount);

  const enteredPct = Math.min(100, (enteredCount / safeCap) * 100);
  const pendingPct = Math.min(100 - enteredPct, (pendingCount / safeCap) * 100);
  const remainingPct = Math.max(0, 100 - enteredPct - pendingPct);

  const soldPct = useCountUp(Math.min(100, Math.round((ticketsSold / safeCap) * 100)), {
    duration: 1.05,
    delay: 0.25,
  });

  const slices: CapacitySlice[] = [
    {
      k: "entered",
      label: "Checked In",
      count: enteredCount,
      pct: enteredPct,
      fill: "var(--fy-700)",
      swatchClass: "bg-[var(--fy-700)]",
    },
    {
      k: "pendingEntry",
      label: "Sold",
      count: pendingCount,
      pct: pendingPct,
      fill: "var(--fy-strong)",
      swatchClass: "bg-[var(--fy-strong)]",
    },
    {
      k: "remaining",
      label: "Remaining",
      count: remainingCount,
      pct: remainingPct,
      fill: `url(#${pid})`,
      swatchClass: "host-fy-sw-hatch",
    },
  ];

  let cursorDeg = -90;
  const geomSlices = slices.map((s) => {
    const sweep = (s.pct / 100) * 360;
    const startDeg = cursorDeg;
    const endDeg = cursorDeg + sweep;
    const midRad = (((startDeg + endDeg) / 2) * Math.PI) / 180;
    cursorDeg = endDeg;
    return {
      ...s,
      startDeg,
      endDeg,
      sweep,
      dx: Math.cos(midRad) * 5,
      dy: Math.sin(midRad) * 5,
    };
  });

  const activeSlice = slices.find((s) => s.k === activeKey) ?? null;

  return (
    <div className="mt-3 flex flex-1 flex-col items-center justify-between gap-4">
      <div className="relative mx-auto flex w-full max-w-[188px] items-center justify-center">
        <svg
          viewBox="0 0 200 200"
          className="h-auto w-full overflow-visible"
          role="img"
          aria-label={`Capacity breakdown: ${Math.round(enteredPct)}% checked in, ${Math.round(pendingPct)}% sold pending entry, ${Math.round(remainingPct)}% remaining`}
        >
          <defs>
            <pattern id={pid} patternUnits="userSpaceOnUse" width="8" height="8">
              <rect width="8" height="8" style={{ fill: "var(--host-bg-card)" }} />
              <path
                d="M-2 2l4-4M0 8l8-8M6 10l4-4"
                style={{ stroke: "var(--fy-hatch)", strokeWidth: 2 }}
              />
            </pattern>
          </defs>

          <circle
            cx={100}
            cy={100}
            r={84}
            style={{ fill: "var(--host-bg-raised)" }}
          />

          {geomSlices.map((s, i) => {
            if (s.pct <= 0.1) return null;
            const isActive = activeKey === s.k;
            const isDimmed = activeKey !== null && !isActive;
            const isFull = s.pct >= 99.9;

            return (
              <motion.g
                key={s.k}
                initial={reduce ? false : { scale: 0.86, opacity: 0 }}
                animate={{
                  scale: 1,
                  opacity: isDimmed ? 0.62 : 1,
                  x: isActive ? s.dx : 0,
                  y: isActive ? s.dy : 0,
                }}
                transition={{
                  scale: { duration: 0.65, ease: E_OUT, delay: 0.2 + i * 0.06 },
                  opacity: { duration: 0.2 },
                  x: { type: "spring", stiffness: 320, damping: 24 },
                  y: { type: "spring", stiffness: 320, damping: 24 },
                }}
                style={{ transformOrigin: "100px 100px" }}
                className="cursor-pointer focus:outline-none"
                tabIndex={0}
                role="button"
                aria-label={`${s.label}: ${s.count.toLocaleString("en-IN")} (${Math.round(s.pct)}%)`}
                aria-pressed={isActive}
                onPointerEnter={() => setActiveKey(s.k)}
                onPointerLeave={() => setActiveKey(null)}
                onFocus={() => setActiveKey(s.k)}
                onBlur={() => setActiveKey(null)}
                onClick={() => setActiveKey((prev) => (prev === s.k ? null : s.k))}
              >
                {isFull ? (
                  <circle
                    cx={100}
                    cy={100}
                    r={84}
                    style={{ fill: s.fill, stroke: "var(--host-bg-card)", strokeWidth: 2.5 }}
                  />
                ) : (
                  <path
                    d={buildPieSlicePath(100, 100, 84, s.startDeg, s.endDeg)}
                    style={{
                      fill: s.fill,
                      stroke: "var(--host-bg-card)",
                      strokeWidth: 2.5,
                      strokeLinejoin: "round",
                    }}
                  />
                )}
              </motion.g>
            );
          })}
        </svg>
      </div>

      {/* Live readout pill: shows active slice on hover/focus or overall Capacity Sold */}
      <div className="flex w-full items-center justify-between rounded-xl border border-[var(--host-border-subtle)] bg-[var(--host-bg-raised)]/65 px-3 py-2 text-[12px]">
        <span className="font-medium text-[var(--host-text-muted)]">
          {activeSlice ? activeSlice.label : "Capacity Sold"}
        </span>
        <span className="font-mono font-semibold text-[var(--host-text-primary)] host-tabular">
          {activeSlice
            ? `${activeSlice.count.toLocaleString("en-IN")} · ${Math.round(activeSlice.pct)}%`
            : `${ticketsSold.toLocaleString("en-IN")}/${totalCapacity.toLocaleString("en-IN")} · ${Math.round(soldPct)}%`}
        </span>
      </div>

      {/* Interactive Legend */}
      <ul className="flex flex-wrap justify-center gap-1.5 text-[12px] text-[var(--host-text-muted)]">
        {slices.map((s) => {
          const isActive = activeKey === s.k;
          return (
            <li key={s.k}>
              <button
                type="button"
                aria-pressed={isActive}
                onPointerEnter={() => setActiveKey(s.k)}
                onPointerLeave={() => setActiveKey(null)}
                onClick={() => setActiveKey((prev) => (prev === s.k ? null : s.k))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 transition-[background-color,color,transform] duration-150 active:scale-95",
                  isActive
                    ? "bg-[var(--host-bg-raised)] font-semibold text-[var(--host-text-primary)]"
                    : "hover:bg-[var(--host-bg-raised)]/60 hover:text-[var(--host-text-primary)]",
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn("h-2.5 w-2.5 rounded-full", s.swatchClass)}
                />
                <span>{s.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function HostDashboardOverviewPage() {
  const router = useRouter();
  const reduce = useReducedMotion();
  const {
    activeEvent,
    summary,
    liveStats,
    promoters,
    loading,
    error,
    dataSource,
    isSignedIn,
    hasLiveEvents,
    refresh,
    setOtpModalPromoter,
    setCompModalOpen,
    setNocModalOpen,
  } = useHostDashboard();

  const [pulseMode, setPulseMode] = useState<"inside" | "gates">("inside");

  const topCashPromoter = [...promoters].sort(
    (a, b) => b.currentFloatInr - a.currentFloatInr,
  )[0];
  const pendingCashHolders = promoters.filter((p) => p.currentFloatInr > 0).length;

  const entered = liveStats?.currentInsideVenue ?? summary?.scannedCount ?? 0;
  const gates = liveStats?.gates ?? [];
  const onlineGates = gates.filter((g) => g.bleMeshHealthy).length;
  const totalCap = summary?.totalCapacity ?? 0;
  const ticketsSold = summary?.ticketsSold ?? 0;
  const soldPct = totalCap > 0 ? Math.round((ticketsSold / totalCap) * 100) : 0;

  const pulseNumber = pulseMode === "inside" ? entered : Math.max(0, ticketsSold - entered);
  const pulseDigits = String(pulseNumber).padStart(4, "0").split("").map(Number);

  const quickShortcuts = [
    {
      label: "Event Studio",
      sub: "Poster, lineup & venue",
      href: "/host/dashboard/studio",
      icon: Palette,
    },
    {
      label: "Attendees",
      sub: "Guestlist & VIP passes",
      href: "/host/dashboard/attendees",
      icon: UsersThree,
    },
    {
      label: "Gate Security",
      sub: "Gates & entry PINs",
      href: "/host/dashboard/live",
      icon: ShieldCheck,
    },
    {
      label: "Finances",
      sub: "Payouts & taxes",
      href: "/host/dashboard/finances",
      icon: Bank,
    },
  ] as const;

  return (
    <motion.div
      variants={viewV}
      initial="hidden"
      animate="show"
      className="flex-1 flex flex-col gap-5 max-w-[1440px] w-full mx-auto"
    >
      <ViewHead
        title="Event Overview"
        id="host-h-overview"
        sub={
          <div className="flex flex-wrap items-center gap-2">
            {dataSource === "demo" && <HostStatusBadge tone="neutral">Preview</HostStatusBadge>}
            <span>
              {summary?.title ?? activeEvent?.title ?? "Genesis Fest '26"}
              {activeEvent?.venueName ? ` · ${activeEvent.venueName}` : ""}
            </span>
            {dataSource === "demo" &&
              (!isSignedIn ? (
                <Link
                  href="/sign-in?redirect_url=%2Fhost%2Fdashboard"
                  className="font-semibold text-[var(--fy-text)] hover:underline"
                >
                  Sign in for live data
                </Link>
              ) : !hasLiveEvents ? (
                <Link
                  href="/host/quick-create"
                  className="font-semibold text-[var(--fy-text)] hover:underline"
                >
                  Publish live event
                </Link>
              ) : null)}
          </div>
        }
      >
        <Magnetic
          className="host-fy-primary"
          onClick={() => router.push("/host/quick-create")}
        >
          <Plus size={17} weight="bold" aria-hidden="true" />
          New Event
        </Magnetic>
        <Magnetic
          className="host-fy-ghost"
          onClick={() => setCompModalOpen(true)}
        >
          <Ticket size={17} weight="duotone" aria-hidden="true" />
          Send VIP Pass
        </Magnetic>
      </ViewHead>

      {error && (
        <HostErrorBanner
          message={error}
          retrying={loading}
          onRetry={() => refresh()}
        />
      )}

      {loading && !summary ? (
        <HostOverviewSkeleton />
      ) : (
        <>
          <div className="host-fy-grid">
            {/* Row 1: 4 Stat Cards */}
            <StatCard
              area="s1"
              hero
              title="Gross Revenue"
              value={summary?.grossRevenueInr ?? 0}
              prefix="₹"
              trend={14}
              note={`Net payout ${formatInr(summary?.netPayoutInr ?? 0)}`}
              onOpen={() => router.push("/host/dashboard/finances")}
            />
            <StatCard
              area="s2"
              title="Tickets Sold"
              value={ticketsSold}
              trend={8}
              note={`of ${totalCap.toLocaleString("en-IN")} capacity (${soldPct}%)`}
              onOpen={() => router.push("/host/dashboard/events")}
            />
            <StatCard
              area="s3"
              title="Gate Check-ins"
              value={entered}
              {...(onlineGates > 0 ? { trend: onlineGates } : {})}
              note={
                gates.length > 0
                  ? `${onlineGates}/${gates.length} entry gates online`
                  : "Offline check-in ready"
              }
              onOpen={() => router.push("/host/dashboard/live")}
            />
            <StatCard
              area="s4"
              title="Cash with Promoters"
              value={summary?.cashFloatingInr ?? 0}
              prefix="₹"
              note={
                pendingCashHolders > 0
                  ? `${pendingCashHolders} promoter${pendingCashHolders > 1 ? "s" : ""} holding cash`
                  : `Collected ${formatInr(summary?.cashInSafeInr ?? 0)}`
              }
              onOpen={() => router.push("/host/dashboard/promoters")}
            />

            {/* Row 2 Left: Ticket Sales Bar Chart */}
            <SalesBarsCard
              grossRevenueInr={summary?.grossRevenueInr ?? 0}
              ticketsSold={ticketsSold}
            />

            {/* Row 2 Middle: Reminders / Urgent Host Action */}
            <MotionCard area="re" className="flex flex-col" label="To Do">
              <CardTitle>To Do Now</CardTitle>
              {summary && summary.cashFloatingInr > 0 && topCashPromoter ? (
                <>
                  <p className="mt-4 font-display text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--fy-text)]">
                    Collect {formatInr(topCashPromoter.currentFloatInr)} from{" "}
                    {topCashPromoter.name}
                  </p>
                  <p className="mb-5 mt-2 text-[13.5px] text-[var(--host-text-muted)]">
                    {pendingCashHolders} promoter{pendingCashHolders > 1 ? "s" : ""} holding
                    unpaid cash. Confirm with a quick code when they hand it over.
                  </p>
                  <button
                    type="button"
                    onClick={() => setOtpModalPromoter(topCashPromoter)}
                    className="host-fy-primary mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold"
                  >
                    <Wallet size={17} weight="bold" aria-hidden="true" />
                    <span>Collect Cash</span>
                  </button>
                </>
              ) : (
                <>
                  <p className="mt-4 font-display text-[20px] font-semibold leading-[1.2] tracking-[-0.02em] text-[var(--fy-text)]">
                    Gates &amp; Police Letter Ready
                  </p>
                  <p className="mb-5 mt-2 text-[13.5px] text-[var(--host-text-muted)]">
                    All promoter cash is collected. Download your police permission letter
                    or check your entry gates.
                  </p>
                  <button
                    type="button"
                    onClick={() => setNocModalOpen(true)}
                    className="host-fy-primary mt-auto inline-flex h-11 w-full items-center justify-center gap-2 rounded-full text-[14px] font-semibold"
                  >
                    <motion.span
                      aria-hidden="true"
                      className="h-2 w-2 rounded-full bg-current"
                      {...(reduce
                        ? {}
                        : {
                            animate: { scale: [1, 0.65], opacity: [1, 0.45] },
                            transition: {
                              duration: 0.8,
                              repeat: Infinity,
                              repeatType: "reverse",
                            },
                          })}
                    />
                    <span>Generate Police / SDO NOC</span>
                  </button>
                </>
              )}
            </MotionCard>

            {/* Right Sidebar Stack */}
            <div className="host-fy-side">
              {/* Ticket Tiers List */}
              <MotionCard area="pr" className="host-fy-grow flex flex-col" label="Ticket Tiers">
                <div className="flex items-center justify-between gap-3">
                  <CardTitle>Ticket Tiers</CardTitle>
                  <Link
                    href="/host/dashboard/events"
                    className="host-fy-chip inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold transition-colors"
                  >
                    <Plus size={13} weight="bold" aria-hidden="true" />
                    Manage
                  </Link>
                </div>
                {(summary?.tiers ?? []).length === 0 ? (
                  <HostEmptyState
                    className="mt-4 py-7"
                    icon={<Ticket size={17} weight="duotone" />}
                    title="No ticket types yet"
                    description="Add at least one ticket type so people can book passes."
                    action={
                      <Link
                        href="/host/dashboard/events"
                        className="host-fy-chip inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold"
                      >
                        Add Ticket Type
                      </Link>
                    }
                  />
                ) : (
                  <ul className="mt-4 grid max-h-[244px] gap-1.5 overflow-y-auto overflow-x-hidden pr-1">
                    <AnimatePresence initial={false}>
                      {(summary?.tiers ?? []).map((tier, i) => {
                        const pct =
                          tier.totalCapacity > 0
                            ? Math.round((tier.seatsSold / tier.totalCapacity) * 100)
                            : 0;
                        return (
                          <motion.li
                            key={tier.id}
                            custom={i}
                            variants={rowV}
                            className="host-row-interactive flex items-center gap-3 rounded-xl px-2 py-1.5"
                          >
                            <span
                              aria-hidden="true"
                              className={`host-fy-pico host-fy-pico-${i % 5}`}
                            />
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-[14px] font-semibold leading-[1.3]">
                                {tier.name}
                              </p>
                              <p className="font-mono text-[11.5px] text-[var(--fy-faint)] host-tabular">
                                {tier.seatsSold}/{tier.totalCapacity} sold · {formatInr(tier.priceInr)}
                              </p>
                            </div>
                            <span className="font-mono text-[12px] font-semibold text-[var(--fy-text)] host-tabular">
                              {pct}%
                            </span>
                          </motion.li>
                        );
                      })}
                    </AnimatePresence>
                  </ul>
                )}
              </MotionCard>

              {/* Swirl Dark Widget: Live Gate Pulse */}
              <motion.section
                variants={cardV}
                style={{ gridArea: "tr" }}
                aria-label="Live gate ingress pulse"
                className="host-fy-swirl flex min-h-[200px] flex-col rounded-[20px] p-[18px] shadow-[var(--fy-shadow)] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-[17px] font-semibold tracking-[-0.02em]">
                    {pulseMode === "inside" ? "Inside Venue" : "Yet to Arrive"}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 font-mono text-[11px] font-semibold">
                    {onlineGates > 0 && (
                      <span
                        aria-hidden="true"
                        className="host-pulse-dot h-1.5 w-1.5 rounded-full bg-[#00FFA3]"
                      />
                    )}
                    {onlineGates}/{gates.length || 1} Gates
                  </span>
                </div>

                <p
                  role="status"
                  aria-label={`${pulseNumber} attendees`}
                  className="mt-auto flex justify-center pt-3 text-center font-mono text-[40px] font-semibold tracking-[-0.02em] xl:text-[44px]"
                >
                  <span aria-hidden="true" className="flex">
                    {pulseDigits.map((d, i) => (
                      <Digit key={i} d={d} />
                    ))}
                  </span>
                </p>

                <div className="mt-3 flex justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() =>
                      setPulseMode((m) => (m === "inside" ? "gates" : "inside"))
                    }
                    className="rounded-full bg-[#f1f8f3] px-4 py-2 text-[12.5px] font-semibold text-[#071a10] transition-[transform,background-color] duration-150 hover:scale-[1.03] active:scale-[0.96]"
                  >
                    {pulseMode === "inside" ? "Show Remaining" : "Show Entered"}
                  </button>
                  <Link
                    href="/host/dashboard/live"
                    className="rounded-full bg-white/15 px-4 py-2 text-[12.5px] font-semibold text-[#f1f8f3] transition-[background-color,transform] duration-150 hover:bg-white/25 active:scale-[0.96]"
                  >
                    Gates
                  </Link>
                </div>
              </motion.section>
            </div>

            {/* Row 3 Left: Promoter Cash */}
            <MotionCard area="tm" label="Promoter Cash">
              <div className="flex items-center justify-between gap-3">
                <CardTitle>Promoter Cash</CardTitle>
                <Link
                  href="/host/dashboard/promoters"
                  className="host-fy-chip inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12.5px] font-semibold transition-colors"
                >
                  View all
                </Link>
              </div>
              {promoters.length === 0 ? (
                <HostEmptyState
                  className="mt-4 py-7"
                  icon={<Wallet size={17} weight="duotone" />}
                  title="No promoters added"
                  description="Invite promoters to sell cash or UPI tickets and track what they owe."
                  action={
                    <Link
                      href="/host/dashboard/promoters"
                      className="host-fy-chip inline-flex h-8 items-center gap-1 rounded-full px-3 text-[12px] font-semibold"
                    >
                      Add Promoter
                    </Link>
                  }
                />
              ) : (
                <ul className="mt-4 grid gap-1.5">
                  {promoters.slice(0, 4).map((p, i) => {
                    const holding = p.currentFloatInr > 0;
                    return (
                      <motion.li
                        key={p.id}
                        custom={i + 2}
                        variants={rowV}
                        className="host-row-interactive flex items-center gap-3 rounded-xl px-2 py-1.5"
                      >
                        <Avatar
                          name={p.name}
                          tint={PROMOTER_TINTS[i % PROMOTER_TINTS.length] ?? "#cdeccf"}
                          size={40}
                        />
                        <span className="grid min-w-0 flex-1">
                          <span className="truncate text-[14.5px] font-semibold">
                            {p.name}
                          </span>
                          <span className="truncate text-[12px] text-[var(--fy-faint)] font-mono host-tabular">
                            {p.ticketsSold} sold · Holding{" "}
                            <b className="font-semibold text-[var(--host-text-primary)]">
                              {formatInr(p.currentFloatInr)}
                            </b>
                          </span>
                        </span>
                        {holding ? (
                          <button
                            type="button"
                            onClick={() => setOtpModalPromoter(p)}
                            className="flex-none rounded-md bg-[var(--host-amber-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--host-amber)] shadow-[inset_0_0_0_1px_var(--host-amber-border)] transition-[opacity,transform,background-color] duration-150 hover:opacity-90 active:scale-95"
                          >
                            Collect
                          </button>
                        ) : (
                          <span className="flex-none rounded-md bg-[var(--fy-soft)] px-2.5 py-1 font-mono text-[11px] font-semibold text-[var(--fy-text)] shadow-[inset_0_0_0_1px_var(--host-mint-border)]">
                            Cleared
                          </span>
                        )}
                      </motion.li>
                    );
                  })}
                </ul>
              )}
            </MotionCard>

            {/* Row 3 Middle: Tickets & Check-ins Pie Chart */}
            <MotionCard area="pg" className="flex flex-col" label="Capacity Progress">
              <div className="flex items-center justify-between gap-2">
                <CardTitle>Tickets &amp; Check-ins</CardTitle>
                <span className="font-mono text-[13px] font-semibold text-[var(--fy-text)] host-tabular">
                  {soldPct}%
                </span>
              </div>
              <CapacityPieChart
                totalCapacity={totalCap}
                ticketsSold={ticketsSold}
                scannedCount={entered}
              />
            </MotionCard>
          </div>

          {/* Compact Workspace Shortcuts Strip */}
          <section
            aria-label="Event command shortcuts"
            className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 pt-1"
          >
            {quickShortcuts.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="host-card-interactive group rounded-[18px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-4 flex items-center justify-between gap-3 shadow-[var(--fy-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--host-border-strong)] active:scale-[0.985]"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] text-[var(--fy-text)]">
                      <Icon size={18} weight="duotone" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-display text-[13.5px] font-semibold text-[var(--host-text-primary)] truncate">
                        {item.label}
                      </div>
                      <div className="text-[11.5px] text-[var(--host-text-muted)] truncate">
                        {item.sub}
                      </div>
                    </div>
                  </div>
                  <ArrowUpRight
                    size={15}
                    weight="bold"
                    className="shrink-0 text-[var(--host-text-dim)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--host-text-primary)]"
                    aria-hidden="true"
                  />
                </Link>
              );
            })}
          </section>
        </>
      )}
    </motion.div>
  );
}
