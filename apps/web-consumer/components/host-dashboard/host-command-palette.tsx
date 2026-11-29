"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bank,
  Buildings,
  FileText,
  GearSix,
  Kanban,
  MagnifyingGlass,
  Medal,
  Palette,
  Plus,
  ShieldCheck,
  SquaresFour,
  SunHorizon,
  Ticket,
  UsersThree,
  Wallet,
  X,
} from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  section: "Pages" | "Quick Actions" | "Events";
  hint?: string;
  icon: typeof SquaresFour;
  run: () => void;
}

export function openHostCommandPalette() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("tick8s-host-cmd-open"));
  }
}

export function HostCommandPalette() {
  const router = useRouter();
  const {
    theme,
    toggleTheme,
    events,
    activeEventId,
    setActiveEventId,
    promoters,
    setCompModalOpen,
    setOtpModalPromoter,
    setNocModalOpen,
  } = useHostDashboard();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    const onCustomOpen = () => setOpen(true);

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("tick8s-host-cmd-open", onCustomOpen);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("tick8s-host-cmd-open", onCustomOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      openerRef.current =
        document.activeElement instanceof HTMLElement
          ? document.activeElement
          : null;
      setQuery("");
      setSelectedIndex(0);
      const t = window.setTimeout(() => inputRef.current?.focus(), 10);
      return () => window.clearTimeout(t);
    } else if (openerRef.current) {
      openerRef.current.focus();
      openerRef.current = null;
    }
    return undefined;
  }, [open]);

  const items = useMemo<CommandItem[]>(() => {
    const go = (href: string) => {
      setOpen(false);
      router.push(href);
    };

    const topCashPromoter = [...promoters]
      .filter((p) => p.currentFloatInr > 0)
      .sort((a, b) => b.currentFloatInr - a.currentFloatInr)[0];

    const list: CommandItem[] = [
      {
        id: "act-vip",
        label: "Send VIP or guestlist pass",
        hint: "Issue complimentary QR ticket",
        section: "Quick Actions",
        icon: Ticket,
        run: () => {
          setOpen(false);
          setCompModalOpen(true);
        },
      },
      {
        id: "act-cash",
        label: "Collect promoter cash",
        hint: topCashPromoter
          ? `${topCashPromoter.name} holding ₹${topCashPromoter.currentFloatInr.toLocaleString("en-IN")}`
          : "Verify 6-digit handover code",
        section: "Quick Actions",
        icon: Wallet,
        run: () => {
          setOpen(false);
          if (topCashPromoter) {
            setOtpModalPromoter(topCashPromoter);
          } else {
            router.push("/host/dashboard/promoters");
          }
        },
      },
      {
        id: "act-noc",
        label: "Download Police / SDO NOC",
        hint: "Generate venue clearance letter",
        section: "Quick Actions",
        icon: FileText,
        run: () => {
          setOpen(false);
          setNocModalOpen(true);
        },
      },
      {
        id: "act-theme",
        label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
        hint: "Toggle Host OS appearance",
        section: "Quick Actions",
        icon: SunHorizon,
        run: () => {
          toggleTheme();
          setOpen(false);
        },
      },
      {
        id: "act-create",
        label: "Create new event",
        hint: "Open quick event builder",
        section: "Quick Actions",
        icon: Plus,
        run: () => go("/host/quick-create"),
      },
      {
        id: "nav-overview",
        label: "Overview",
        hint: "Sales pace, channel mix, gate pulse",
        section: "Pages",
        icon: SquaresFour,
        run: () => go("/host/dashboard"),
      },
      {
        id: "nav-tickets",
        label: "Tickets & Offers",
        hint: "Slabs, squad rules, promo codes",
        section: "Pages",
        icon: Ticket,
        run: () => go("/host/dashboard/events"),
      },
      {
        id: "nav-promoters",
        label: "Promoters & Cash",
        hint: "Handover codes, float caps, settlements",
        section: "Pages",
        icon: Wallet,
        run: () => go("/host/dashboard/promoters"),
      },
      {
        id: "nav-attendees",
        label: "Attendees",
        hint: "Buyer roster, guestlist, check-ins",
        section: "Pages",
        icon: UsersThree,
        run: () => go("/host/dashboard/attendees"),
      },
      {
        id: "nav-gates",
        label: "Gate Security",
        hint: "Turnstiles, scanner PINs, entry log",
        section: "Pages",
        icon: ShieldCheck,
        run: () => go("/host/dashboard/live"),
      },
      {
        id: "nav-studio",
        label: "Event Details",
        hint: "Posters, lineup, schedule, FAQs, rules",
        section: "Pages",
        icon: Palette,
        run: () => go("/host/dashboard/studio"),
      },
      {
        id: "nav-plan",
        label: "Project Plan",
        hint: "Kanban tasks & show-day cue sheet",
        section: "Pages",
        icon: Kanban,
        run: () => go("/host/dashboard/plan"),
      },
      {
        id: "nav-team",
        label: "Teams & Departments",
        hint: "Event squads, scanner PINs, promoter access & roster",
        section: "Pages",
        icon: UsersThree,
        run: () => go("/host/dashboard/team"),
      },
      {
        id: "nav-vendors",
        label: "Vendor Network",
        hint: "Sound, staging, security & advances",
        section: "Pages",
        icon: Buildings,
        run: () => go("/host/dashboard/vendors"),
      },
      {
        id: "nav-sponsors",
        label: "Sponsors",
        hint: "Brand deals & VIP pass quotas",
        section: "Pages",
        icon: Medal,
        run: () => go("/host/dashboard/sponsors"),
      },
      {
        id: "nav-finances",
        label: "Finances",
        hint: "Bank payouts, GST & UTR ledger",
        section: "Pages",
        icon: Bank,
        run: () => go("/host/dashboard/finances"),
      },
      {
        id: "nav-settings",
        label: "Workspace Settings",
        hint: "Tax profile, settlement bank & team roles",
        section: "Pages",
        icon: GearSix,
        run: () => go("/host/dashboard/settings"),
      },
    ];

    for (const ev of events) {
      list.push({
        id: `ev-${ev.id}`,
        label: ev.title,
        hint: `${ev.venueName} · ${ev.ticketsSold.toLocaleString("en-IN")} sold${ev.id === activeEventId ? " · Active" : ""}`,
        section: "Events",
        icon: Ticket,
        run: () => {
          setActiveEventId(ev.id);
          setOpen(false);
        },
      });
    }

    return list;
  }, [
    events,
    activeEventId,
    promoters,
    router,
    setActiveEventId,
    setCompModalOpen,
    setOtpModalPromoter,
    setNocModalOpen,
  ]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        (item.hint?.toLowerCase().includes(q) ?? false) ||
        item.section.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open || !listRef.current) return;
    const activeEl = listRef.current.querySelector<HTMLElement>(
      `[data-cmd-index="${selectedIndex}"]`,
    );
    activeEl?.scrollIntoView({ block: "nearest" });
  }, [selectedIndex, open]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => Math.min(i + 1, Math.max(0, filtered.length - 1)));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && filtered[selectedIndex]) {
      e.preventDefault();
      filtered[selectedIndex].run();
    }
  };

  const activeItem = filtered[selectedIndex];

  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          key="cmd-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/55 pt-[10vh] sm:pt-[12vh] px-4 backdrop-blur-[4px]"
          role="dialog"
          aria-modal="true"
          aria-label="Host Command Palette"
          onClick={() => setOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98, transition: { duration: 0.14 } }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[540px] overflow-hidden rounded-[24px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] shadow-[var(--fy-pop)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-[var(--host-border-subtle)] px-4 py-3">
              <MagnifyingGlass size={17} weight="bold" className="shrink-0 text-[var(--fy-mark)]" aria-hidden="true" />
              <label htmlFor="host-cmd-input" className="sr-only">
                Search pages, events, or actions
              </label>
              <input
                id="host-cmd-input"
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                role="combobox"
                aria-expanded="true"
                aria-controls="host-cmd-listbox"
                aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
                placeholder="Search pages, events, or actions"
                className="w-full !border-0 !bg-transparent !shadow-none !px-0 text-[14.5px] text-[var(--host-text-primary)] placeholder-[var(--host-text-dim)] outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--host-text-dim)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                  aria-label="Clear search"
                >
                  <X size={14} weight="bold" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[var(--host-text-dim)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                aria-label="Close command palette"
              >
                <X size={15} weight="bold" aria-hidden="true" />
              </button>
            </div>

            <div
              ref={listRef}
              id="host-cmd-listbox"
              role="listbox"
              className="max-h-[360px] overflow-y-auto p-2 space-y-0.5"
            >
              {filtered.length === 0 ? (
                <div className="px-4 py-10 text-center text-[13.5px] text-[var(--host-text-muted)]">
                  No matching pages or actions for &ldquo;{query}&rdquo;
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <button
                      key={item.id}
                      id={`cmd-opt-${item.id}`}
                      data-cmd-index={idx}
                      role="option"
                      aria-selected={active}
                      type="button"
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => item.run()}
                      className={cn(
                        "relative w-full min-h-[46px] flex items-center gap-3 rounded-[14px] px-3.5 py-2 text-left transition-colors",
                        active
                          ? "text-[var(--host-text-primary)]"
                          : "text-[var(--host-text-muted)]",
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="host-cmd-active"
                          className="absolute inset-0 rounded-[14px] bg-[var(--fy-soft)]"
                          transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                        />
                      )}
                      <Icon
                        size={17}
                        weight={active ? "duotone" : "regular"}
                        aria-hidden="true"
                        className={cn(
                          "relative shrink-0",
                          active ? "text-[var(--fy-mark)]" : "text-[var(--host-text-dim)]",
                        )}
                      />
                      <div className="relative min-w-0 flex-1">
                        <div className="truncate text-[13.5px] font-semibold text-[var(--host-text-primary)]">
                          {item.label}
                        </div>
                        {item.hint && (
                          <div className="truncate text-[11.5px] text-[var(--host-text-dim)]">
                            {item.hint}
                          </div>
                        )}
                      </div>
                      <span className="relative shrink-0 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-2.5 py-0.5 text-[10.5px] font-semibold text-[var(--host-text-dim)]">
                        {item.section}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-[var(--host-border-subtle)] bg-[var(--host-bg-raised)] px-4 py-2.5 text-[11.5px] text-[var(--host-text-dim)]">
              <span>↑ ↓ to navigate · Enter to open</span>
              <span className="font-mono font-semibold">ESC to close</span>
            </div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
