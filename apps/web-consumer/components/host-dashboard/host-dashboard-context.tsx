"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { usePathname } from "next/navigation";
import {
  createInkTransitionController,
  type InkTransitionController,
} from "@/lib/ink-transition/inkTransition";
import type { InkPoint } from "@/lib/ink-transition/params";
import type {
  OrganizerAttendeeItemDto,
  OrganizerEventItemDto,
  OrganizerEventSummaryDto,
  OrganizerLiveStatsDto,
  OrganizerPromoterItemDto,
  OrganizerWorkspaceDto,
} from "@tick8s/types";
import { useClerkSession } from "@/lib/clerk-session-context";
import {
  DEMO_ATTENDEES,
  DEMO_EVENT_SUMMARIES,
  DEMO_EVENTS,
  DEMO_LIVE_STATS,
  DEMO_PROMOTERS,
  DEMO_WORKSPACES,
  downloadOrganizerNocPdf,
  fetchOrganizerAttendees,
  fetchOrganizerEvents,
  fetchOrganizerEventSummary,
  fetchOrganizerLiveStats,
  fetchOrganizerPromoters,
  fetchOrganizerWorkspaces,
  issueOrganizerCompTicket,
  verifyOrganizerSettlementOtp,
  type IssueCompTicketInput,
  type IssuedCompTicketResult,
  type NocPdfInput,
} from "@/lib/host-dashboard-api";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ?? "http://localhost:8000";

export type DashboardDataSource = "live" | "demo";
export type HostThemeMode = "dark" | "light";

export interface CreateTierInput {
  name: string;
  priceInr: number;
  totalCapacity: number;
}

export interface UpdateTierInput {
  name?: string;
  priceInr?: number;
  totalCapacity?: number;
  isActive?: boolean;
}

export interface InvitePromoterInput {
  name: string;
  phone?: string;
  email?: string;
  referralCode?: string;
  maxDailyFloatInr: number;
  commissionRatePercent: number;
}

export interface UpdatePromoterInput {
  maxDailyFloatInr?: number;
  commissionRatePercent?: number;
  paused?: boolean;
}

interface HostDashboardContextValue {
  theme: HostThemeMode;
  setTheme: (mode: HostThemeMode, point?: InkPoint) => void;
  toggleTheme: (point?: InkPoint) => void;
  isLoaded: boolean;
  isSignedIn: boolean;
  hostName: string;
  hostAvatarUrl?: string | undefined;
  dataSource: DashboardDataSource;
  hasLiveEvents: boolean;
  loading: boolean;
  error: string | null;
  workspaces: OrganizerWorkspaceDto[];
  activeWorkspaceId: string;
  setActiveWorkspaceId: (id: string) => void;
  createWorkspace: (name: string) => Promise<void>;
  renameWorkspace: (id: string, name: string) => Promise<void>;
  events: OrganizerEventItemDto[];
  activeEventId: string;
  setActiveEventId: (id: string) => void;
  activeEvent: OrganizerEventItemDto | null;
  summary: OrganizerEventSummaryDto | null;
  liveStats: OrganizerLiveStatsDto | null;
  promoters: OrganizerPromoterItemDto[];
  pausedPromoterIds: Record<string, boolean>;
  pausedTierIds: Record<string, boolean>;
  attendees: OrganizerAttendeeItemDto[];
  attendeesTotal: number;
  loadingMoreAttendees: boolean;
  loadMoreAttendees: () => Promise<void>;
  nocGeneratedMap: Record<string, boolean>;
  switchDataSource: (source: DashboardDataSource) => void;
  refresh: () => Promise<void>;
  issueCompPass: (input: IssueCompTicketInput) => Promise<IssuedCompTicketResult>;
  settlePromoterOtp: (promoterId: string, otp: string, collectedAmountInr?: number) => Promise<void>;
  generateNocPdf: (authority: "police" | "sdo", expectedAttendees: number, securityDeployment: string) => Promise<void>;
  updateEventStatus: (eventId: string, status: "draft" | "upcoming" | "live" | "doors_open" | "completed" | "cancelled") => Promise<void>;
  deleteEvent: (eventId: string) => Promise<void>;
  createTier: (input: CreateTierInput) => Promise<void>;
  updateTier: (tierId: string, patch: UpdateTierInput) => Promise<void>;
  deleteTier: (tierId: string) => Promise<void>;
  invitePromoter: (input: InvitePromoterInput) => Promise<OrganizerPromoterItemDto>;
  updatePromoter: (promoterId: string, patch: UpdatePromoterInput) => Promise<void>;
  removePromoter: (promoterId: string) => Promise<void>;
  checkInAttendee: (ticketId: string) => Promise<void>;
  refundAttendee: (ticketId: string) => Promise<void>;
  addGate: (gateName: string) => void;
  renameGate: (gateId: string, gateName: string) => void;
  removeGate: (gateId: string) => void;
  mobileSidebarOpen: boolean;
  setMobileSidebarOpen: (open: boolean) => void;
  compModalOpen: boolean;
  setCompModalOpen: (open: boolean) => void;
  otpModalPromoter: OrganizerPromoterItemDto | null;
  setOtpModalPromoter: (promoter: OrganizerPromoterItemDto | null) => void;
  nocModalOpen: boolean;
  setNocModalOpen: (open: boolean) => void;
}

const HostDashboardContext = createContext<HostDashboardContextValue | null>(null);

export function HostDashboardProvider({ children }: { children: ReactNode }) {
  const session = useClerkSession();
  const pathname = usePathname();
  const [theme, setThemeState] = useState<HostThemeMode>("light");
  const themeRef = useRef<HostThemeMode>("light");
  const inkControllerRef = useRef<InkTransitionController | null>(null);

  const applyTheme = useCallback((next: HostThemeMode) => {
    themeRef.current = next;
    setThemeState(next);
    document.documentElement.setAttribute("data-theme", next);
    const shell = document.querySelector(".host-os-shell");
    if (shell) {
      shell.setAttribute("data-host-theme", next);
    }
    try {
      window.localStorage.setItem("tick8s-host-theme", next);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  useEffect(() => {
    let initial: HostThemeMode = "light";
    try {
      const saved = window.localStorage.getItem("tick8s-host-theme");
      if (saved === "light" || saved === "dark") {
        initial = saved;
      }
    } catch {
      // Ignore storage access errors in private browsing
    }
    themeRef.current = initial;
    setThemeState(initial);
    document.documentElement.setAttribute("data-theme", initial);
    const shell = document.querySelector(".host-os-shell");
    if (shell) {
      shell.setAttribute("data-host-theme", initial);
    }

    const controller = createInkTransitionController({
      getTheme: () => themeRef.current,
      applyTheme,
    });
    inkControllerRef.current = controller;

    return () => {
      controller.destroy();
      inkControllerRef.current = null;
      document.documentElement.removeAttribute("data-theme");
    };
  }, [applyTheme]);

  useEffect(() => {
    inkControllerRef.current?.refresh();
  }, [pathname]);

  const setTheme = useCallback(
    (mode: HostThemeMode, point?: InkPoint) => {
      if (mode === themeRef.current) return;
      if (inkControllerRef.current) {
        inkControllerRef.current.toggle(point);
      } else {
        applyTheme(mode);
      }
    },
    [applyTheme],
  );

  const toggleTheme = useCallback(
    (point?: InkPoint) => {
      if (inkControllerRef.current) {
        inkControllerRef.current.toggle(point);
      } else {
        const next: HostThemeMode = themeRef.current === "dark" ? "light" : "dark";
        applyTheme(next);
      }
    },
    [applyTheme],
  );

  const [dataSource, setDataSource] = useState<DashboardDataSource>("demo");
  const [hasLiveEvents, setHasLiveEvents] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [workspaces, setWorkspaces] = useState<OrganizerWorkspaceDto[]>(DEMO_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(
    DEMO_WORKSPACES[0]?.id ?? "",
  );

  const [events, setEvents] = useState<OrganizerEventItemDto[]>(DEMO_EVENTS);
  const [activeEventId, setActiveEventId] = useState<string>(
    DEMO_EVENTS[0]?.id ?? "",
  );

  const [summary, setSummary] = useState<OrganizerEventSummaryDto | null>(
    DEMO_EVENT_SUMMARIES[DEMO_EVENTS[0]!.id] ?? null,
  );
  const [liveStats, setLiveStats] = useState<OrganizerLiveStatsDto | null>(
    DEMO_LIVE_STATS[DEMO_EVENTS[0]!.id] ?? null,
  );
  const [promoters, setPromoters] = useState<OrganizerPromoterItemDto[]>(DEMO_PROMOTERS);
  const [attendees, setAttendees] = useState<OrganizerAttendeeItemDto[]>(DEMO_ATTENDEES);
  const [attendeesTotal, setAttendeesTotal] = useState<number>(DEMO_ATTENDEES.length);
  const [attendeesPage, setAttendeesPage] = useState<number>(1);
  const [loadingMoreAttendees, setLoadingMoreAttendees] = useState<boolean>(false);
  const [nocGeneratedMap, setNocGeneratedMap] = useState<Record<string, boolean>>({});

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [compModalOpen, setCompModalOpen] = useState(false);
  const [otpModalPromoter, setOtpModalPromoter] =
    useState<OrganizerPromoterItemDto | null>(null);
  const [nocModalOpen, setNocModalOpen] = useState(false);
  const [pausedPromoterIds, setPausedPromoterIds] = useState<Record<string, boolean>>({});
  const [pausedTierIds, setPausedTierIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (dataSource !== "demo") return;
    try {
      const savedWs = window.localStorage.getItem("tick8s-demo-workspaces");
      if (savedWs) {
        const parsed = JSON.parse(savedWs) as OrganizerWorkspaceDto[];
        if (Array.isArray(parsed) && parsed.length > 0) setWorkspaces(parsed);
      }
      const savedEvents = window.localStorage.getItem("tick8s-demo-events");
      if (savedEvents) {
        const parsed = JSON.parse(savedEvents) as OrganizerEventItemDto[];
        if (Array.isArray(parsed) && parsed.length > 0) setEvents(parsed);
      }
      const savedNoc = window.localStorage.getItem("tick8s-demo-noc-map");
      if (savedNoc) setNocGeneratedMap(JSON.parse(savedNoc) as Record<string, boolean>);
      const savedPausedProm = window.localStorage.getItem("tick8s-demo-paused-promoters");
      if (savedPausedProm) setPausedPromoterIds(JSON.parse(savedPausedProm) as Record<string, boolean>);
      const savedPausedTier = window.localStorage.getItem("tick8s-demo-paused-tiers");
      if (savedPausedTier) setPausedTierIds(JSON.parse(savedPausedTier) as Record<string, boolean>);
    } catch {
      // Ignore storage parse errors
    }
  }, [dataSource]);

  const applyDemoEventSlice = useCallback((eventId: string) => {
    const targetId = DEMO_EVENT_SUMMARIES[eventId]
      ? eventId
      : (DEMO_EVENTS[0]?.id ?? "");
    const baseSummary = DEMO_EVENT_SUMMARIES[targetId] ?? null;
    try {
      const savedEventsRaw = window.localStorage.getItem("tick8s-demo-events");
      const savedEvents = savedEventsRaw ? (JSON.parse(savedEventsRaw) as OrganizerEventItemDto[]) : null;
      const matchedEvent = savedEvents?.find((e) => e.id === eventId);
      if (baseSummary && matchedEvent) {
        setSummary({
          ...baseSummary,
          status: matchedEvent.status,
          tiers: matchedEvent.tiers,
          totalCapacity: matchedEvent.tiers.reduce((a, t) => a + t.totalCapacity, 0),
        });
      } else {
        setSummary(baseSummary);
      }
      const savedLive = window.localStorage.getItem(`tick8s-demo-live-${eventId}`);
      setLiveStats(savedLive ? (JSON.parse(savedLive) as OrganizerLiveStatsDto) : (DEMO_LIVE_STATS[targetId] ?? null));
      const savedProms = window.localStorage.getItem(`tick8s-demo-promoters-${eventId}`);
      setPromoters(savedProms ? (JSON.parse(savedProms) as OrganizerPromoterItemDto[]) : DEMO_PROMOTERS);
      const savedAtts = window.localStorage.getItem(`tick8s-demo-attendees-${eventId}`);
      const attList = savedAtts ? (JSON.parse(savedAtts) as OrganizerAttendeeItemDto[]) : DEMO_ATTENDEES;
      setAttendees(attList);
      setAttendeesTotal(attList.length);
      setAttendeesPage(1);
    } catch {
      setSummary(baseSummary);
      setLiveStats(DEMO_LIVE_STATS[targetId] ?? null);
      setPromoters(DEMO_PROMOTERS);
      setAttendees(DEMO_ATTENDEES);
      setAttendeesTotal(DEMO_ATTENDEES.length);
      setAttendeesPage(1);
    }
  }, []);

  const loadLiveEventDetails = useCallback(
    async (token: string, eventId: string) => {
      const [sumData, liveData, promData, attData] = await Promise.all([
        fetchOrganizerEventSummary(token, eventId),
        fetchOrganizerLiveStats(token, eventId),
        fetchOrganizerPromoters(token, eventId),
        fetchOrganizerAttendees(token, eventId, { page: 1, limit: 50 }),
      ]);
      setSummary(sumData);
      setLiveStats(liveData);
      setPromoters(promData);
      setAttendees(attData.items);
      setAttendeesTotal(attData.total);
      setAttendeesPage(1);
    },
    [],
  );

  const refresh = useCallback(async () => {
    if (!session.isLoaded) return;
    setLoading(true);
    setError(null);

    if (!session.isSignedIn || dataSource === "demo") {
      if (session.isSignedIn && dataSource === "demo") {
        // Still probe silently if live events exist so the switcher badge is accurate
        try {
          const token = await session.getToken();
          if (token) {
            const liveEvs = await fetchOrganizerEvents(token);
            setHasLiveEvents(liveEvs.length > 0);
          }
        } catch {
          // Keep demo fallback seamlessly if API is offline
        }
      }
      let demoWs = DEMO_WORKSPACES;
      let demoEvs = DEMO_EVENTS;
      try {
        const savedWs = window.localStorage.getItem("tick8s-demo-workspaces");
        if (savedWs) {
          const parsed = JSON.parse(savedWs) as OrganizerWorkspaceDto[];
          if (Array.isArray(parsed) && parsed.length > 0) demoWs = parsed;
        }
        const savedEvs = window.localStorage.getItem("tick8s-demo-events");
        if (savedEvs) {
          const parsed = JSON.parse(savedEvs) as OrganizerEventItemDto[];
          if (Array.isArray(parsed) && parsed.length > 0) demoEvs = parsed;
        }
      } catch {
        // Ignore storage errors
      }
      const validWsId = demoWs.some((w) => w.id === activeWorkspaceId)
        ? activeWorkspaceId
        : (demoWs[0]?.id ?? "");
      const wsEvents = demoEvs.filter((e) => e.organizationId === validWsId);
      setWorkspaces(demoWs);
      setEvents(wsEvents);
      setActiveWorkspaceId(validWsId);
      try { window.localStorage.setItem("tick8s-active-workspace", validWsId); } catch { /* ignore storage errors */ }
      if (wsEvents.length === 0) {
        setActiveEventId("");
        setSummary(null);
        setLiveStats(null);
        setPromoters([]);
        setAttendees([]);
        setAttendeesTotal(0);
      } else {
        const validId = wsEvents.some((e) => e.id === activeEventId)
          ? activeEventId
          : (wsEvents[0]?.id ?? "");
        setActiveEventId(validId);
        applyDemoEventSlice(validId);
      }
      setLoading(false);
      return;
    }

    try {
      const token = await session.getToken();
      if (!token) {
        setDataSource("demo");
        applyDemoEventSlice(DEMO_EVENTS[0]?.id ?? "");
        setLoading(false);
        return;
      }

      const [wsList, allEvList] = await Promise.all([
        fetchOrganizerWorkspaces(token),
        fetchOrganizerEvents(token),
      ]);

      if (allEvList.length === 0 && wsList.length <= 1) {
        setHasLiveEvents(false);
        setDataSource("demo");
        setWorkspaces(wsList.length > 0 ? wsList : DEMO_WORKSPACES);
        setEvents(DEMO_EVENTS);
        const demoId = DEMO_EVENTS[0]?.id ?? "";
        setActiveEventId(demoId);
        applyDemoEventSlice(demoId);
        setLoading(false);
        return;
      }

      setHasLiveEvents(allEvList.length > 0);
      setWorkspaces(wsList);
      const nextWsId = wsList.some((w) => w.id === activeWorkspaceId)
        ? activeWorkspaceId
        : (wsList[0]?.id ?? "");
      setActiveWorkspaceId(nextWsId);
      try { window.localStorage.setItem("tick8s-active-workspace", nextWsId); } catch { /* ignore storage errors */ }

      const wsEvList = nextWsId
        ? allEvList.filter((e) => e.organizationId === nextWsId)
        : allEvList;
      setEvents(wsEvList);

      const urlEventId =
        typeof window !== "undefined"
          ? new URLSearchParams(window.location.search).get("eventId")
          : null;

      const nextEventId =
        urlEventId && wsEvList.some((e) => e.id === urlEventId)
          ? urlEventId
          : wsEvList.some((e) => e.id === activeEventId)
            ? activeEventId
            : (wsEvList[0]?.id ?? "");
      setActiveEventId(nextEventId);

      if (nextEventId) {
        await loadLiveEventDetails(token, nextEventId);
      } else {
        setSummary(null);
        setLiveStats(null);
        setPromoters([]);
        setAttendees([]);
        setAttendeesTotal(0);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reach organizer API — showing interactive prototype data.",
      );
      setDataSource("demo");
      setWorkspaces(DEMO_WORKSPACES);
      setEvents(DEMO_EVENTS);
      const demoId = DEMO_EVENTS[0]?.id ?? "";
      setActiveEventId(demoId);
      applyDemoEventSlice(demoId);
    } finally {
      setLoading(false);
    }
  }, [
    session,
    dataSource,
    activeWorkspaceId,
    activeEventId,
    applyDemoEventSlice,
    loadLiveEventDetails,
  ]);

  // Initial bootstrap: if signed in and live events exist, auto-upgrade to live mode once
  useEffect(() => {
    let cancelled = false;
    async function bootstrap() {
      if (!session.isLoaded) return;
      if (session.isSignedIn) {
        try {
          const token = await session.getToken();
          if (token && !cancelled) {
            const evs = await fetchOrganizerEvents(token);
            if (!cancelled && evs.length > 0) {
              const urlEventId =
                typeof window !== "undefined"
                  ? new URLSearchParams(window.location.search).get("eventId")
                  : null;
              if (urlEventId && evs.some((e) => e.id === urlEventId)) {
                setActiveEventId(urlEventId);
              }
              setHasLiveEvents(true);
              setDataSource("live");
              return;
            }
          }
        } catch {
          // Stay in prototype demo mode cleanly when local API isn't running
        }
      }
      if (!cancelled) {
        setLoading(false);
      }
    }
    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [session.isLoaded, session.isSignedIn, session.getToken]);

  useEffect(() => {
    void refresh();
  }, [dataSource, activeWorkspaceId, session.isLoaded, session.isSignedIn]);

  const handleSelectWorkspace = useCallback((wsId: string) => {
    setActiveWorkspaceId(wsId);
    try { window.localStorage.setItem("tick8s-active-workspace", wsId); } catch { /* ignore storage errors */ }
  }, []);

  const handleSelectEvent = useCallback(
    (eventId: string) => {
      setActiveEventId(eventId);
      if (dataSource === "demo") {
        applyDemoEventSlice(eventId);
      } else if (session.isSignedIn) {
        void (async () => {
          setLoading(true);
          try {
            const token = await session.getToken();
            if (token) {
              await loadLiveEventDetails(token, eventId);
            }
          } catch (err) {
            setError(
              err instanceof Error ? err.message : "Failed to load event metrics",
            );
          } finally {
            setLoading(false);
          }
        })();
      }
    },
    [dataSource, applyDemoEventSlice, session, loadLiveEventDetails],
  );

  const activeEvent = useMemo(
    () => events.find((e) => e.id === activeEventId) ?? events[0] ?? null,
    [events, activeEventId],
  );

  const issueCompPass = useCallback(
    async (input: IssueCompTicketInput): Promise<IssuedCompTicketResult> => {
      if (dataSource === "demo" || !session.isSignedIn) {
        const tier =
          activeEvent?.tiers.find((t) => t.id === input.tierId) ??
          activeEvent?.tiers[0];
        const serialNum = `T8-${Math.floor(4900 + Math.random() * 900)}`;
        const result: IssuedCompTicketResult = {
          ticketId: crypto.randomUUID(),
          orderId: crypto.randomUUID(),
          serialNumber: serialNum,
          attendeeName: input.attendeeName,
          attendeePhone: input.attendeePhone,
          tierName: tier?.name ?? "VIP Lounge",
          status: "valid",
          issuedAt: new Date().toISOString(),
        };
        setAttendees((prev) => [
          {
            ticketId: result.ticketId,
            orderId: result.orderId,
            serialNumber: result.serialNumber,
            attendeeName: result.attendeeName,
            attendeePhone: result.attendeePhone,
            attendeeRollNo: null,
            attendeeInstitution: "VIP Comp Guest",
            tierId: tier?.id ?? input.tierId,
            tierName: result.tierName,
            tierPriceInr: 0,
            status: "valid",
            scannedAt: null,
            scannedGate: null,
            issuedAt: result.issuedAt,
            paymentMethod: "comp_vip",
          },
          ...prev,
        ]);
        setAttendeesTotal((t) => t + 1);
        return result;
      }

      const token = await session.getToken();
      if (!token || !activeEvent) {
        throw new Error("Sign in as an organizer to issue live comp passes.");
      }
      const created = await issueOrganizerCompTicket(token, activeEvent.id, input);
      await loadLiveEventDetails(token, activeEvent.id);
      return created;
    },
    [dataSource, session, activeEvent, loadLiveEventDetails],
  );

  const settlePromoterOtp = useCallback(
    async (promoterId: string, otp: string, collectedAmountInr?: number) => {
      if (dataSource === "demo" || !session.isSignedIn) {
        if (!/^\d{6}$/.test(otp)) {
          throw new Error("Enter a valid 6-digit handover OTP.");
        }
        const target = promoters.find((p) => p.id === promoterId);
        const currentFloat = target?.currentFloatInr ?? 0;
        const settled =
          collectedAmountInr !== undefined && collectedAmountInr > 0
            ? Math.min(currentFloat, collectedAmountInr)
            : currentFloat;
        const remainingFloat = Math.max(0, currentFloat - settled);

        setPromoters((prev) => {
          const next = prev.map((p) =>
            p.id === promoterId ? { ...p, currentFloatInr: remainingFloat } : p,
          );
          if (activeEvent) {
            try { window.localStorage.setItem(`tick8s-demo-promoters-${activeEvent.id}`, JSON.stringify(next)); } catch { /* ignore storage errors */ }
          }
          return next;
        });
        setSummary((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            cashFloatingInr: Math.max(0, prev.cashFloatingInr - settled),
            cashInSafeInr: prev.cashInSafeInr + settled,
          };
        });
        return;
      }

      const token = await session.getToken();
      if (!token) throw new Error("Authentication required.");
      await verifyOrganizerSettlementOtp(token, promoterId, otp);
      if (activeEvent) {
        await loadLiveEventDetails(token, activeEvent.id);
      }
    },
    [dataSource, session, promoters, activeEvent, loadLiveEventDetails],
  );

  const generateNocPdf = useCallback(
    async (
      authority: "police" | "sdo",
      expectedAttendees: number,
      securityDeployment: string,
    ) => {
      if (!activeEvent) throw new Error("Select an active event first.");

      if (dataSource === "demo" || !session.isSignedIn) {
        // Generate a clean printable text/HTML summary window in demo mode when offline
        const orgName =
          workspaces.find((w) => w.id === activeWorkspaceId)?.name ??
          "Tick8s Host Workspace";
        const content = `APPLICATION FOR ${authority.toUpperCase()} NO OBJECTION CERTIFICATE (NOC)\n\nOrganizer: ${orgName}\nEvent: ${activeEvent.title}\nVenue: ${activeEvent.venueName}, ${activeEvent.venueAddress}\nDate: ${activeEvent.startsAt}\nExpected Crowd: ${expectedAttendees}\nSecurity Plan: ${securityDeployment}\n`;
        const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${activeEvent.slug}-${authority}-noc-draft.txt`;
        a.click();
        URL.revokeObjectURL(url);
        setNocGeneratedMap((prev) => {
          const next = { ...prev, [activeEvent.id]: true };
          try { window.localStorage.setItem("tick8s-demo-noc-map", JSON.stringify(next)); } catch { /* ignore storage errors */ }
          return next;
        });
        return;
      }

      const token = await session.getToken();
      if (!token) throw new Error("Sign in required to generate official PDF.");
      const orgName =
        workspaces.find((w) => w.id === activeWorkspaceId)?.name ??
        session.fullName ??
        "Tick8s Host Workspace";
      const payload: NocPdfInput = {
        title: activeEvent.title,
        venueName: activeEvent.venueName,
        venueAddress: activeEvent.venueAddress,
        startsAt: activeEvent.startsAt,
        endsAt: activeEvent.endsAt,
        district: activeEvent.district,
        state: activeEvent.state,
        category: activeEvent.category,
        expectedAttendees,
        securityDeployment,
        organizerName: orgName,
        authority,
      };
      const pdfBlob = await downloadOrganizerNocPdf(token, payload);
      const url = URL.createObjectURL(pdfBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${activeEvent.slug}-${authority}-noc.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      setNocGeneratedMap((prev) => ({ ...prev, [activeEvent.id]: true }));
    },
    [activeEvent, dataSource, session, workspaces, activeWorkspaceId],
  );

  const createWorkspace = useCallback(
    async (name: string) => {
      const clean = name.trim();
      if (clean.length < 2) throw new Error("Workspace name must be at least 2 characters.");
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(`${API_URL}/api/v1/organizer/workspaces`, {
            method: "POST",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name: clean }),
          });
          const json = (await res.json().catch(() => ({}))) as { data?: OrganizerWorkspaceDto; error?: { message?: string } };
          if (!res.ok || !json.data) throw new Error(json.error?.message ?? "Failed to create workspace");
          setWorkspaces((prev) => [...prev, json.data!]);
          handleSelectWorkspace(json.data.id);
          setEvents([]);
          setActiveEventId("");
          setSummary(null);
          setLiveStats(null);
          setPromoters([]);
          setAttendees([]);
          setAttendeesTotal(0);
          return;
        }
      }
      const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || "workspace";
      const created: OrganizerWorkspaceDto = {
        id: `ws-${Date.now()}`,
        clerkOrgId: `org_demo_${Date.now()}`,
        name: clean,
        slug: `${slug}-${Math.floor(100 + Math.random() * 900)}`,
        logoUrl: null,
        role: "admin",
        activeEventsCount: 0,
        totalTicketsSold: 0,
        grossRevenueInr: 0,
      };
      setWorkspaces((prev) => {
        const next = [...prev, created];
        try { window.localStorage.setItem("tick8s-demo-workspaces", JSON.stringify(next)); } catch { /* ignore storage errors */ }
        return next;
      });
      handleSelectWorkspace(created.id);
      setEvents([]);
      setActiveEventId("");
      setSummary(null);
      setLiveStats(null);
      setPromoters([]);
      setAttendees([]);
      setAttendeesTotal(0);
    },
    [dataSource, session, handleSelectWorkspace],
  );

  const renameWorkspace = useCallback(
    async (id: string, name: string) => {
      const clean = name.trim();
      if (clean.length < 2) throw new Error("Workspace name must be at least 2 characters.");
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(`${API_URL}/api/v1/organizer/workspaces/${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: {
              "content-type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ name: clean }),
          });
          if (!res.ok) throw new Error("Failed to rename workspace");
        }
      }
      setWorkspaces((prev) => {
        const next = prev.map((w) => (w.id === id ? { ...w, name: clean } : w));
        if (dataSource === "demo") {
          try { window.localStorage.setItem("tick8s-demo-workspaces", JSON.stringify(next)); } catch { /* ignore storage errors */ }
        }
        return next;
      });
    },
    [dataSource, session],
  );

  const persistDemoEvents = useCallback(
    (nextEvents: OrganizerEventItemDto[]) => {
      if (dataSource !== "demo") return;
      try { window.localStorage.setItem("tick8s-demo-events", JSON.stringify(nextEvents)); } catch { /* ignore storage errors */ }
    },
    [dataSource],
  );

  const persistDemoLive = useCallback(
    (nextLive: OrganizerLiveStatsDto | null) => {
      if (dataSource !== "demo" || !activeEvent || !nextLive) return;
      try { window.localStorage.setItem(`tick8s-demo-live-${activeEvent.id}`, JSON.stringify(nextLive)); } catch { /* ignore storage errors */ }
    },
    [dataSource, activeEvent],
  );

  const persistDemoPromoters = useCallback(
    (nextProms: OrganizerPromoterItemDto[]) => {
      if (dataSource !== "demo" || !activeEvent) return;
      try { window.localStorage.setItem(`tick8s-demo-promoters-${activeEvent.id}`, JSON.stringify(nextProms)); } catch { /* ignore storage errors */ }
    },
    [dataSource, activeEvent],
  );

  const persistDemoAttendees = useCallback(
    (nextAtts: OrganizerAttendeeItemDto[]) => {
      if (dataSource !== "demo" || !activeEvent) return;
      try { window.localStorage.setItem(`tick8s-demo-attendees-${activeEvent.id}`, JSON.stringify(nextAtts)); } catch { /* ignore storage errors */ }
    },
    [dataSource, activeEvent],
  );

  const createTier = useCallback(
    async (input: CreateTierInput) => {
      if (!activeEvent) return;
      let createdTier = {
        id: `tier-${Date.now()}`,
        name: input.name.trim(),
        priceInr: input.priceInr,
        totalCapacity: input.totalCapacity,
        seatsSold: 0,
      };
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(`${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/tiers`, {
            method: "POST",
            headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
            body: JSON.stringify(input),
          });
          const json = (await res.json().catch(() => ({}))) as { data?: typeof createdTier; error?: { message?: string } };
          if (!res.ok || !json.data) throw new Error(json.error?.message ?? "Failed to create ticket slab");
          createdTier = json.data;
        }
      }
      setEvents((prev) => {
        const next = prev.map((ev) =>
          ev.id === activeEvent.id ? { ...ev, tiers: [...ev.tiers, createdTier] } : ev,
        );
        persistDemoEvents(next);
        return next;
      });
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              totalCapacity: prev.totalCapacity + createdTier.totalCapacity,
              tiers: [...prev.tiers, createdTier],
            }
          : prev,
      );
    },
    [activeEvent, dataSource, session, persistDemoEvents],
  );

  const updateTier = useCallback(
    async (tierId: string, patch: UpdateTierInput) => {
      if (!activeEvent) return;
      if (patch.isActive !== undefined) {
        setPausedTierIds((prev) => {
          const next = { ...prev, [tierId]: !patch.isActive };
          if (dataSource === "demo") {
            try { window.localStorage.setItem("tick8s-demo-paused-tiers", JSON.stringify(next)); } catch { /* ignore storage errors */ }
          }
          return next;
        });
      }
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/tiers/${encodeURIComponent(tierId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(patch),
            },
          );
          if (!res.ok) throw new Error("Failed to update ticket slab");
        }
      }
      const applyPatch = <T extends { id: string; name: string; priceInr: number; totalCapacity: number }>(t: T): T =>
        t.id === tierId
          ? {
              ...t,
              ...(patch.name !== undefined ? { name: patch.name } : {}),
              ...(patch.priceInr !== undefined ? { priceInr: patch.priceInr } : {}),
              ...(patch.totalCapacity !== undefined ? { totalCapacity: patch.totalCapacity } : {}),
            }
          : t;
      setEvents((prev) => {
        const next = prev.map((ev) => (ev.id === activeEvent.id ? { ...ev, tiers: ev.tiers.map(applyPatch) } : ev));
        persistDemoEvents(next);
        return next;
      });
      setSummary((prev) => {
        if (!prev) return prev;
        const nextTiers = prev.tiers.map(applyPatch);
        return {
          ...prev,
          tiers: nextTiers,
          totalCapacity: nextTiers.reduce((acc, t) => acc + t.totalCapacity, 0),
        };
      });
    },
    [activeEvent, dataSource, session, persistDemoEvents],
  );

  const deleteTier = useCallback(
    async (tierId: string) => {
      if (!activeEvent) return;
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/tiers/${encodeURIComponent(tierId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          );
          const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          if (!res.ok) throw new Error(json.error?.message ?? "Failed to delete ticket slab");
        }
      }
      setEvents((prev) => {
        const next = prev.map((ev) =>
          ev.id === activeEvent.id ? { ...ev, tiers: ev.tiers.filter((t) => t.id !== tierId) } : ev,
        );
        persistDemoEvents(next);
        return next;
      });
      setSummary((prev) => {
        if (!prev) return prev;
        const nextTiers = prev.tiers.filter((t) => t.id !== tierId);
        return {
          ...prev,
          tiers: nextTiers,
          totalCapacity: nextTiers.reduce((acc, t) => acc + t.totalCapacity, 0),
        };
      });
    },
    [activeEvent, dataSource, session, persistDemoEvents],
  );

  const invitePromoter = useCallback(
    async (input: InvitePromoterInput): Promise<OrganizerPromoterItemDto> => {
      const cleanName = input.name.trim();
      const cleanPhone = input.phone?.trim() ?? "";
      const cleanEmail = input.email?.trim().toLowerCase() ?? "";
      const code =
        input.referralCode?.trim().toUpperCase() ||
        `${cleanName.replace(/[^a-zA-Z0-9]/g, "").toUpperCase().slice(0, 6) || "PROMO"}${Math.floor(10 + Math.random() * 89)}`;

      let created: OrganizerPromoterItemDto = {
        id: `prom-${Date.now()}`,
        userId: `usr-demo-${Date.now()}`,
        name: cleanName,
        phone: cleanPhone || "+91 98000 00000",
        ...(cleanEmail ? { email: cleanEmail } : {}),
        referralCode: code,
        ticketsSold: 0,
        cashCollectedInr: 0,
        currentFloatInr: 0,
        maxDailyFloatInr: input.maxDailyFloatInr,
        commissionRatePercent: input.commissionRatePercent,
        commissionEarnedInr: 0,
        isActive: true,
        lastActiveAt: null,
      };
      if (dataSource === "live" && session.isSignedIn && activeEvent) {
        const token = await session.getToken();
        if (token) {
          const payloadBody = {
            name: cleanName,
            ...(cleanPhone ? { phone: cleanPhone } : {}),
            ...(cleanEmail ? { email: cleanEmail } : {}),
            referralCode: code,
            maxDailyFloatInr: input.maxDailyFloatInr,
            commissionRatePercent: input.commissionRatePercent,
          };
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/promoters`,
            {
              method: "POST",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify(payloadBody),
            },
          );
          const json = (await res.json().catch(() => ({}))) as { data?: OrganizerPromoterItemDto; error?: { message?: string } };
          if (!res.ok || !json.data) throw new Error(json.error?.message ?? "Failed to invite promoter");
          created = json.data;
        }
      }
      setPromoters((prev) => {
        const next = [created, ...prev];
        persistDemoPromoters(next);
        return next;
      });
      return created;
    },
    [activeEvent, dataSource, session, persistDemoPromoters],
  );

  const updatePromoter = useCallback(
    async (promoterId: string, patch: UpdatePromoterInput) => {
      if (patch.paused !== undefined) {
        setPausedPromoterIds((prev) => {
          const next = { ...prev, [promoterId]: patch.paused! };
          if (dataSource === "demo") {
            try { window.localStorage.setItem("tick8s-demo-paused-promoters", JSON.stringify(next)); } catch { /* ignore storage errors */ }
          }
          return next;
        });
      }
      if (dataSource === "live" && session.isSignedIn && activeEvent) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/promoters/${encodeURIComponent(promoterId)}`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({
                ...(patch.maxDailyFloatInr !== undefined ? { maxDailyFloatInr: patch.maxDailyFloatInr } : {}),
                ...(patch.commissionRatePercent !== undefined ? { commissionRatePercent: patch.commissionRatePercent } : {}),
                ...(patch.paused !== undefined ? { isActive: !patch.paused } : {}),
              }),
            },
          ).catch(() => undefined);
        }
      }
      setPromoters((prev) => {
        const next = prev.map((p) =>
          p.id === promoterId
            ? {
                ...p,
                ...(patch.maxDailyFloatInr !== undefined ? { maxDailyFloatInr: patch.maxDailyFloatInr } : {}),
                ...(patch.commissionRatePercent !== undefined ? { commissionRatePercent: patch.commissionRatePercent } : {}),
              }
            : p,
        );
        persistDemoPromoters(next);
        return next;
      });
    },
    [activeEvent, dataSource, session, persistDemoPromoters],
  );

  const removePromoter = useCallback(
    async (promoterId: string) => {
      if (dataSource === "live" && session.isSignedIn && activeEvent) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/promoters/${encodeURIComponent(promoterId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
      setPromoters((prev) => {
        const next = prev.filter((p) => p.id !== promoterId);
        persistDemoPromoters(next);
        return next;
      });
    },
    [activeEvent, dataSource, session, persistDemoPromoters],
  );

  const loadMoreAttendees = useCallback(async () => {
    if (dataSource !== "live" || !activeEvent || !session.isSignedIn || loadingMoreAttendees) return;
    if (attendees.length >= attendeesTotal) return;
    setLoadingMoreAttendees(true);
    try {
      const token = await session.getToken();
      if (!token) return;
      const nextPage = attendeesPage + 1;
      const res = await fetchOrganizerAttendees(token, activeEvent.id, { page: nextPage, limit: 50 });
      setAttendees((prev) => {
        const seen = new Set(prev.map((a) => a.ticketId));
        return [...prev, ...res.items.filter((a) => !seen.has(a.ticketId))];
      });
      setAttendeesTotal(res.total);
      setAttendeesPage(nextPage);
    } finally {
      setLoadingMoreAttendees(false);
    }
  }, [dataSource, activeEvent, session, loadingMoreAttendees, attendees.length, attendeesTotal, attendeesPage]);

  const updateEventStatus = useCallback(
    async (
      eventId: string,
      status: "draft" | "upcoming" | "live" | "doors_open" | "completed" | "cancelled",
    ) => {
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(eventId)}/status`,
            {
              method: "PATCH",
              headers: { "content-type": "application/json", Authorization: `Bearer ${token}` },
              body: JSON.stringify({ status }),
            },
          ).catch(() => undefined);
        }
      }
      setEvents((prev) => {
        const next = prev.map((e) => (e.id === eventId ? { ...e, status } : e));
        persistDemoEvents(next);
        return next;
      });
      if (activeEventId === eventId) {
        setSummary((prev) => (prev ? { ...prev, status } : prev));
      }
    },
    [dataSource, session, activeEventId, persistDemoEvents],
  );

  const deleteEvent = useCallback(
    async (eventId: string) => {
      if (dataSource === "live" && session.isSignedIn) {
        const token = await session.getToken();
        if (token) {
          const res = await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(eventId)}`,
            { method: "DELETE", headers: { Authorization: `Bearer ${token}` } },
          );
          const json = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
          if (!res.ok) throw new Error(json.error?.message ?? "Failed to delete event");
        }
      }
      setEvents((prev) => {
        const next = prev.filter((e) => e.id !== eventId);
        persistDemoEvents(next);
        if (activeEventId === eventId && next[0]) {
          setActiveEventId(next[0].id);
        }
        return next;
      });
    },
    [dataSource, session, activeEventId, persistDemoEvents],
  );

  const checkInAttendee = useCallback(
    async (ticketId: string) => {
      if (dataSource === "live" && session.isSignedIn && activeEvent) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/attendees/${encodeURIComponent(ticketId)}/check-in`,
            { method: "POST", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
      setAttendees((prev) => {
        const next = prev.map((a) =>
          a.ticketId === ticketId
            ? { ...a, status: "scanned", scannedAt: new Date().toISOString(), scannedGate: a.scannedGate ?? "Host Desk" }
            : a,
        );
        persistDemoAttendees(next);
        return next;
      });
      setLiveStats((prev) => {
        const next = prev ? { ...prev, currentInsideVenue: prev.currentInsideVenue + 1 } : prev;
        persistDemoLive(next);
        return next;
      });
    },
    [activeEvent, dataSource, session, persistDemoAttendees, persistDemoLive],
  );

  const refundAttendee = useCallback(
    async (ticketId: string) => {
      if (dataSource === "live" && session.isSignedIn && activeEvent) {
        const token = await session.getToken();
        if (token) {
          await fetch(
            `${API_URL}/api/v1/organizer/events/${encodeURIComponent(activeEvent.id)}/attendees/${encodeURIComponent(ticketId)}/refund`,
            { method: "POST", headers: { Authorization: `Bearer ${token}` } },
          ).catch(() => undefined);
        }
      }
      setAttendees((prev) => {
        const next = prev.map((a) => (a.ticketId === ticketId ? { ...a, status: "refunded" } : a));
        persistDemoAttendees(next);
        return next;
      });
    },
    [activeEvent, dataSource, session, persistDemoAttendees],
  );

  const addGate = useCallback((gateName: string) => {
    const clean = gateName.trim();
    if (clean.length < 2) return;
    setLiveStats((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        gates: [
          ...prev.gates,
          {
            gateId: `gate-${Date.now()}`,
            gateName: clean,
            bleMeshHealthy: true,
            activeBouncersCount: 1,
            totalScanned: 0,
            currentSpeedPerMin: 0,
          },
        ],
      };
      persistDemoLive(next);
      return next;
    });
  }, [persistDemoLive]);

  const renameGate = useCallback((gateId: string, gateName: string) => {
    const clean = gateName.trim();
    if (clean.length < 2) return;
    setLiveStats((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        gates: prev.gates.map((g) => (g.gateId === gateId ? { ...g, gateName: clean } : g)),
      };
      persistDemoLive(next);
      return next;
    });
  }, [persistDemoLive]);

  const removeGate = useCallback((gateId: string) => {
    setLiveStats((prev) => {
      if (!prev) return prev;
      const next = { ...prev, gates: prev.gates.filter((g) => g.gateId !== gateId) };
      persistDemoLive(next);
      return next;
    });
  }, [persistDemoLive]);

  const value: HostDashboardContextValue = {
    theme,
    setTheme,
    toggleTheme,
    isLoaded: session.isLoaded,
    isSignedIn: session.isSignedIn,
    hostName: session.fullName || "Aarav Soni",
    hostAvatarUrl: session.avatarUrl,
    dataSource,
    hasLiveEvents,
    loading,
    error,
    workspaces,
    activeWorkspaceId,
    setActiveWorkspaceId: handleSelectWorkspace,
    createWorkspace,
    renameWorkspace,
    events,
    activeEventId,
    setActiveEventId: handleSelectEvent,
    activeEvent,
    summary,
    liveStats,
    promoters,
    pausedPromoterIds,
    pausedTierIds,
    attendees,
    attendeesTotal,
    loadingMoreAttendees,
    loadMoreAttendees,
    nocGeneratedMap,
    switchDataSource: setDataSource,
    refresh,
    issueCompPass,
    settlePromoterOtp,
    generateNocPdf,
    updateEventStatus,
    deleteEvent,
    createTier,
    updateTier,
    deleteTier,
    invitePromoter,
    updatePromoter,
    removePromoter,
    checkInAttendee,
    refundAttendee,
    addGate,
    renameGate,
    removeGate,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    compModalOpen,
    setCompModalOpen,
    otpModalPromoter,
    setOtpModalPromoter,
    nocModalOpen,
    setNocModalOpen,
  };

  return (
    <HostDashboardContext.Provider value={value}>
      {children}
    </HostDashboardContext.Provider>
  );
}

export function useHostDashboard(): HostDashboardContextValue {
  const ctx = useContext(HostDashboardContext);
  if (!ctx) {
    throw new Error("useHostDashboard must be used within HostDashboardProvider");
  }
  return ctx;
}
