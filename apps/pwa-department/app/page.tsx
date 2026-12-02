"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SignInButton, UserButton, useAuth } from "@clerk/nextjs";
import { HostButton, HostStatusBadge, HostThemeSwitch, useHostTheme } from "@tick8s/ui";
import {
  PREBUILT_DEPARTMENTS,
  type CanonicalDepartmentSlug,
} from "@tick8s/types";
import { ArrowRight, Compass, QrCode, Search, ShieldCheck, Users } from "lucide-react";
import { FieldGroup, SectionCard } from "../components/ui/Primitives";
import { apiFetch } from "../lib/api-client";
import { buildOramaIndex, queryOramaIndex } from "../lib/orama-search";

const WAVE_FILTERS = [
  { id: "all", label: "All Portals (15)" },
  { id: "field", label: "Field Ops (5)" },
  { id: "show", label: "Live Show (4)" },
  { id: "revenue", label: "Media & Compliance (5)" },
  { id: "gate", label: "Gate Control (1)" },
] as const;

const WAVE_MAP: Record<CanonicalDepartmentSlug, (typeof WAVE_FILTERS)[number]["id"]> = {
  medical: "field",
  security: "field",
  tech: "field",
  logistics: "field",
  "sanitation-post-event": "field",
  stage: "show",
  "artist-management": "show",
  hospitality: "show",
  "design-creative": "show",
  sponsors: "revenue",
  "videography-photography": "revenue",
  "media-pr": "revenue",
  "legal-noc": "revenue",
  ticketing: "revenue",
  "gate-scanners": "gate",
};

interface ResolvedAssignmentItem {
  portalType: string;
  eventId: string;
  eventSlug?: string;
  eventTitle?: string;
  deptSlug?: string | null;
  deptName?: string | null;
  role: string;
}

interface ResolvePortalResponse {
  email: string;
  assignments: ResolvedAssignmentItem[];
  redirectTarget: string;
}

export default function DepartmentHubEntryPage() {
  const router = useRouter();
  const { theme } = useHostTheme();
  const { isLoaded, isSignedIn, getToken } = useAuth();

  const [eventSlug, setEventSlug] = useState("sasaram-utsav-2026");
  const [slugError, setSlugError] = useState<string | null>(null);
  const [waveFilter, setWaveFilter] =
    useState<(typeof WAVE_FILTERS)[number]["id"]>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [matchedSlugs, setMatchedSlugs] = useState<string[] | null>(null);
  const [liveEvents, setLiveEvents] = useState<
    Array<{ slug: string; title: string; venueName?: string }>
  >([]);
  const [resolvedPayload, setResolvedPayload] =
    useState<ResolvePortalResponse | null>(null);
  const [resolveDeniedMsg, setResolveDeniedMsg] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadEvents() {
      const res = await apiFetch<
        Array<{ slug: string; title: string; venueName?: string }>
      >("/api/v1/events?limit=6");
      if (active && res.data && res.data.length > 0) {
        const cleanEvents = res.data.filter(
          (ev) =>
            ev.slug.trim().length >= 3 &&
            ev.title.trim().length >= 3 &&
            !/^(.)\1{4,}$/.test(ev.slug.trim()) &&
            !/^(.)\1{4,}$/.test(ev.title.trim()),
        );
        setLiveEvents(cleanEvents);
      }
    }
    void loadEvents();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    async function resolveAssignment() {
      if (!isSignedIn) {
        setResolvedPayload(null);
        setResolveDeniedMsg(null);
        return;
      }
      setResolving(true);
      setResolveDeniedMsg(null);
      const token = await getToken().catch(() => null);
      if (!token) {
        if (active) setResolving(false);
        return;
      }
      const res = await apiFetch<ResolvePortalResponse>("/api/v1/auth/resolve-portal", {
        token,
      });
      if (!active) return;
      if (res.data) {
        setResolvedPayload(res.data);
        setResolveDeniedMsg(null);
        const firstSlug = res.data.assignments[0]?.eventSlug;
        if (firstSlug) setEventSlug(firstSlug);
      } else {
        setResolvedPayload(null);
        if (res.statusCode === 403 || res.code === "NOT_INVITED") {
          setResolveDeniedMsg(
            res.error ??
              "This Google account is not assigned to any event team yet.",
          );
        }
      }
      setResolving(false);
    }
    void resolveAssignment();
    return () => {
      active = false;
    };
  }, [getToken, isSignedIn]);

  useEffect(() => {
    let active = true;
    async function runOrama() {
      if (!searchTerm.trim()) {
        setMatchedSlugs(null);
        return;
      }
      const db = await buildOramaIndex(
        PREBUILT_DEPARTMENTS.map((d) => ({
          slug: d.slug,
          name: d.name,
          description: d.description,
        })),
        { slug: "string", name: "string", description: "string" },
      );
      const hits = await queryOramaIndex<{ slug: string }>(db, searchTerm, 15);
      if (active) setMatchedSlugs(hits.map((h) => h.slug));
    }
    void runOrama();
    return () => {
      active = false;
    };
  }, [searchTerm]);

  function openValidatedRoute(pathSuffix: string) {
    const clean = eventSlug.trim().toLowerCase();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(clean)) {
      setSlugError("Please use only lowercase letters, numbers, and hyphens.");
      return;
    }
    setSlugError(null);
    router.push(`/${clean}/${pathSuffix}`);
  }

  const filteredDepartments = PREBUILT_DEPARTMENTS.filter((dept) => {
    const waveMatch =
      waveFilter === "all" ||
      WAVE_MAP[dept.slug as CanonicalDepartmentSlug] === waveFilter;
    const searchMatch =
      matchedSlugs === null || matchedSlugs.includes(dept.slug);
    return waveMatch && searchMatch;
  });

  const assignments = resolvedPayload?.assignments ?? [];
  const deptAssignments = assignments.filter(
    (a) => a.portalType === "department" || a.portalType === "gate_scanner",
  );
  const promoterAssignments = assignments.filter((a) => a.portalType === "promoter");
  const isLockedOutSignedIn = Boolean(isSignedIn && !resolving && (resolveDeniedMsg || assignments.length === 0));
  const hasFullOrganizerAccess = deptAssignments.some(
    (a) => a.role === "leader" && a.deptSlug === "my-work",
  );
  const allowedSlugSet = new Set(
    deptAssignments
      .map((a) => (a.portalType === "gate_scanner" ? "gate-scanners" : a.deptSlug))
      .filter((s): s is string => Boolean(s) && s !== "my-work"),
  );

  const visibleDepartments = isSignedIn
    ? filteredDepartments.filter(
        (d) =>
          hasFullOrganizerAccess || allowedSlugSet.has(d.slug),
      )
    : filteredDepartments;

  return (
    <div
      data-host-theme={theme}
      className="host-os-shell min-h-dvh bg-[var(--host-bg-outer)] text-[var(--host-text-primary)]"
    >
      <a href="#main-content" className="t8-skip-link">
        Skip to department directory
      </a>

      <header className="pt-safe mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--host-mint-fill)] font-extrabold text-[var(--host-mint-ink)]">
            T8
          </div>
          <div>
            <p className="font-display text-sm font-bold leading-none">
              Tick8&apos;s Operations
            </p>
            <p className="pt-0.5 text-xs text-[var(--host-text-muted)]">
              Event Teams &amp; Crew
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <HostThemeSwitch />
          {isLoaded && isSignedIn ? (
            <UserButton />
          ) : (
            <SignInButton mode="modal">
              <HostButton variant="secondary" className="min-h-[44px]">
                Crew Sign In
              </HostButton>
            </SignInButton>
          )}
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-3 pb-10 sm:px-6">
        <main
          id="main-content"
          className="rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-canvas)] p-4 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                <HostStatusBadge tone="mint">Works Without Internet</HostStatusBadge>
                <HostStatusBadge tone="neutral">Team Access Control</HostStatusBadge>
              </div>
              <h1 className="font-display mt-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
                Event Teams &amp; Crew Duty Hub
              </h1>
              <p className="mt-1.5 text-sm text-[var(--host-text-muted)]">
                Pick your event or jump straight into your shifts, team alerts, gate check-in, or event permits.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <HostButton
                variant="primary"
                className="min-h-[44px]"
                onClick={() => openValidatedRoute("my-work")}
              >
                <Compass className="h-4 w-4" aria-hidden="true" />
                <span>Open My Work</span>
              </HostButton>
              <HostButton
                variant="secondary"
                className="min-h-[44px]"
                onClick={() => openValidatedRoute("gate-scanners")}
              >
                <QrCode className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
                <span>Gate Scanners</span>
              </HostButton>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-12">
            <SectionCard className="lg:col-span-8">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-start">
                <div className="sm:col-span-7">
                  <FieldGroup
                    htmlFor="entry-event-slug"
                    label="Event Name or Code"
                    error={slugError ?? undefined}
                    hint={
                      liveEvents.length > 0
                        ? `Active events: ${liveEvents.map((e) => e.slug).join(", ")}`
                        : "Example: sasaram-utsav-2026"
                    }
                  >
                    <input
                      id="entry-event-slug"
                      type="text"
                      value={eventSlug}
                      onChange={(e) => {
                        setEventSlug(e.target.value);
                        setSlugError(null);
                      }}
                      className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] px-3 text-sm font-medium text-[var(--host-text-primary)]"
                    />
                  </FieldGroup>
                </div>

                <div className="sm:col-span-5">
                  <FieldGroup
                    htmlFor="entry-dept-search"
                    label="Search Teams"
                    hint="Find any of the 15 event teams"
                  >
                    <div className="relative">
                      <Search
                        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--host-text-muted)]"
                        aria-hidden="true"
                      />
                      <input
                        id="entry-dept-search"
                        type="search"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search medical, stage, permits..."
                        className="h-11 w-full rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-input)] pl-9 pr-3 text-sm text-[var(--host-text-primary)]"
                      />
                    </div>
                  </FieldGroup>
                </div>
              </div>

              {liveEvents.length > 0 ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {liveEvents.map((ev) => (
                    <button
                      key={ev.slug}
                      type="button"
                      onClick={() => setEventSlug(ev.slug)}
                      className={`min-h-[36px] cursor-pointer rounded-lg border px-2.5 text-xs font-semibold ${
                        eventSlug === ev.slug
                          ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                          : "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]"
                      }`}
                    >
                      {ev.title}
                    </button>
                  ))}
                </div>
              ) : null}
            </SectionCard>

            <SectionCard className="lg:col-span-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-semibold">
                    Your Team Invite
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--host-text-muted)]">
                    Takes you straight to your assigned team after sign-in.
                  </p>
                </div>
                <ShieldCheck className="h-5 w-5 text-[var(--host-mint)]" aria-hidden="true" />
              </div>

              <div className="mt-3">
                {resolving ? (
                  <p className="text-xs text-[var(--host-text-muted)]">
                    Checking your team invite...
                  </p>
                ) : deptAssignments.length > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-medium text-[var(--host-text-secondary)]">
                      Signed in as{" "}
                      <strong className="text-[var(--host-text-primary)]">
                        {resolvedPayload?.email}
                      </strong>
                    </p>
                    {deptAssignments.slice(0, 3).map((item, idx) => {
                      const targetSlug =
                        item.portalType === "gate_scanner"
                          ? "gate-scanners"
                          : item.deptSlug ?? "my-work";
                      return (
                        <Link
                          key={`${item.eventId}-${targetSlug}-${idx}`}
                          href={`/${item.eventSlug ?? eventSlug}/${targetSlug}`}
                          className="inline-flex min-h-[44px] w-full items-center justify-between rounded-xl bg-[var(--host-mint-fill)] px-3.5 text-xs font-bold text-[var(--host-mint-ink)]"
                        >
                          <span className="truncate">
                            Open {item.deptName ?? targetSlug} ({item.role.replace("_", " ")})
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                        </Link>
                      );
                    })}
                  </div>
                ) : promoterAssignments.length > 0 ? (
                  <p className="text-xs leading-relaxed text-[var(--host-text-muted)]">
                    Your Google email is assigned as a <strong className="text-[var(--host-mint)]">Promoter</strong> ({promoterAssignments[0]?.eventTitle}). Please open the Promoter &amp; Sales Hub app with this account.
                  </p>
                ) : isSignedIn ? (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-[var(--host-crimson-text)]">
                      Invite Required
                    </p>
                    <p className="text-xs leading-relaxed text-[var(--host-text-muted)]">
                      {resolveDeniedMsg ??
                        "This Google account is not onboarded to any event team yet. Ask your organizer to add your Gmail in Host Dashboard, or switch Google account above."}
                    </p>
                  </div>
                ) : (
                  <p className="text-xs text-[var(--host-text-muted)]">
                    Not signed in. All 15 team spaces below run in sample mode saved right on your phone.
                  </p>
                )}
              </div>
            </SectionCard>
          </div>

          <div
            className="scrollbar-none mt-5 flex items-center gap-2 overflow-x-auto pb-1"
            role="group"
            aria-label="Filter portals by operational wave"
          >
            {WAVE_FILTERS.map((wave) => (
              <button
                key={wave.id}
                type="button"
                onClick={() => setWaveFilter(wave.id)}
                className={`min-h-[44px] shrink-0 cursor-pointer rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                  waveFilter === wave.id
                    ? "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]"
                    : "border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)]"
                }`}
              >
                {wave.label}
              </button>
            ))}
          </div>

          {isLockedOutSignedIn ? (
            <SectionCard className="mt-4 border-[var(--host-crimson-border)] bg-[var(--host-bg-card)] p-5 text-center space-y-2">
              <p className="font-display text-base font-bold text-[var(--host-text-primary)]">
                Access Restricted to Invited Team Members
              </p>
              <p className="mx-auto max-w-md text-xs leading-relaxed text-[var(--host-text-muted)]">
                Only Google emails assigned by an event organizer can open live team portals. Ask your organizer to invite your Google email from Host Dashboard, or sign out to try sample mode.
              </p>
            </SectionCard>
          ) : (
            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {visibleDepartments.map((dept) => {
                const targetHref = `/${eventSlug.trim() || "sasaram-utsav-2026"}/${dept.slug}`;
                return (
                  <Link
                    key={dept.slug}
                    href={targetHref}
                    className="group flex min-h-[112px] flex-col justify-between rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-4 transition-colors hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-raised)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-base font-semibold text-[var(--host-text-primary)]">
                          {dept.name}
                        </span>
                        <code className="rounded-lg bg-[var(--host-bg-raised)] px-2 py-0.5 text-[11px] font-semibold text-[var(--host-text-muted)]">
                          {dept.slug}
                        </code>
                      </div>
                      <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--host-text-muted)]">
                        {dept.description}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between text-xs font-semibold text-[var(--host-mint)]">
                      <span className="flex items-center gap-1.5">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Open team workspace</span>
                      </span>
                      <ArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
