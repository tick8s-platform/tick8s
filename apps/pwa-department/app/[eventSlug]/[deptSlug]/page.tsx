"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@clerk/nextjs";
import { useHostTheme } from "@tick8s/ui";
import {
  CanonicalDepartmentSlugSchema,
  PORTAL_LOCKED_TABS,
  PREBUILT_DEPARTMENTS,
  type CanonicalDepartmentSlug,
} from "@tick8s/types";
import { ArrowLeft } from "lucide-react";
import { CrossDeptPingButton } from "../../../components/core/CrossDeptPingDrawer";
import {
  LogisticsPortalView,
  MedicalPortalView,
  SanitationPortalView,
  SecurityPortalView,
  TechPortalView,
} from "../../../components/portals/WaveAPortals";
import {
  ArtistMgmtPortalView,
  CreativePortalView,
  HospitalityPortalView,
  StagePortalView,
} from "../../../components/portals/WaveBPortals";
import {
  LegalNocPortalView,
  MediaPrPortalView,
  SponsorsPortalView,
  TicketingPortalView,
  VideographyPortalView,
} from "../../../components/portals/WaveCPortals";
import { GateScannersPortalView } from "../../../components/portals/WaveDGateScannersPortal";
import { AppShell } from "../../../components/shell/AppShell";
import {
  AccessLockoutView,
  PageHeader,
  PortalStateView,
  SectionCard,
} from "../../../components/ui/Primitives";
import { usePortalStore } from "../../../lib/portal-store";

export default function DepartmentPortalPage({
  params,
}: {
  params: Promise<{ eventSlug: string; deptSlug: string }>;
}) {
  const { eventSlug, deptSlug } = use(params);
  const { theme } = useHostTheme();
  const { isLoaded, isSignedIn } = useAuth();
  const {
    state,
    hydrating,
    syncError,
    accessDenied,
    refreshFromServer,
    loadDepartmentWorkspace,
  } = usePortalStore();

  const parsedSlug = CanonicalDepartmentSlugSchema.safeParse(deptSlug);
  const slug: CanonicalDepartmentSlug = parsedSlug.success
    ? parsedSlug.data
    : "medical";
  const tabs = PORTAL_LOCKED_TABS[slug];
  const [activeTab, setActiveTab] = useState<string>(tabs[0].id);

  useEffect(() => {
    setActiveTab(tabs[0].id);
  }, [slug, tabs]);

  useEffect(() => {
    if (parsedSlug.success) {
      void loadDepartmentWorkspace(parsedSlug.data);
    }
  }, [loadDepartmentWorkspace, parsedSlug.success, slug]);

  if (!parsedSlug.success) {
    return (
      <div
        data-host-theme={theme}
        className="host-os-shell flex min-h-dvh items-center justify-center bg-[var(--host-bg-outer)] p-4 text-[var(--host-text-primary)]"
      >
        <SectionCard className="max-w-md text-center">
          <h1 className="font-display text-xl font-bold">
            Department Portal Not Found
          </h1>
          <p className="mt-2 text-sm text-[var(--host-text-muted)]">
            <code>{deptSlug}</code> is not one of the 15 registered department streams.
          </p>
          <div className="mt-4">
            <Link
              href={`/${eventSlug}/my-work`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[var(--host-mint-fill)] px-4 text-xs font-bold text-[var(--host-mint-ink)]"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Return to My Work</span>
            </Link>
          </div>
        </SectionCard>
      </div>
    );
  }

  const deptMeta = PREBUILT_DEPARTMENTS.find((d) => d.slug === slug);
  const openIncomingPings = state.pings.filter(
    (p) => p.toDeptSlug === slug && p.status !== "resolved",
  ).length;

  function renderPortalBody() {
    switch (slug) {
      case "medical":
        return <MedicalPortalView activeTab={activeTab} role={state.role} />;
      case "security":
        return <SecurityPortalView activeTab={activeTab} role={state.role} />;
      case "tech":
        return <TechPortalView activeTab={activeTab} role={state.role} />;
      case "logistics":
        return <LogisticsPortalView activeTab={activeTab} role={state.role} />;
      case "sanitation-post-event":
        return <SanitationPortalView activeTab={activeTab} role={state.role} />;
      case "stage":
        return <StagePortalView activeTab={activeTab} role={state.role} />;
      case "artist-management":
        return <ArtistMgmtPortalView activeTab={activeTab} role={state.role} />;
      case "hospitality":
        return <HospitalityPortalView activeTab={activeTab} role={state.role} />;
      case "design-creative":
        return <CreativePortalView activeTab={activeTab} role={state.role} />;
      case "sponsors":
        return <SponsorsPortalView activeTab={activeTab} role={state.role} />;
      case "videography-photography":
        return <VideographyPortalView activeTab={activeTab} role={state.role} />;
      case "media-pr":
        return <MediaPrPortalView activeTab={activeTab} role={state.role} />;
      case "legal-noc":
        return <LegalNocPortalView activeTab={activeTab} role={state.role} />;
      case "ticketing":
        return <TicketingPortalView activeTab={activeTab} role={state.role} />;
      case "gate-scanners":
        return <GateScannersPortalView activeTab={activeTab} role={state.role} />;
    }
  }

  return (
    <AppShell
      eventSlug={eventSlug}
      eventTitle={state.eventTitle}
      activeDeptSlug={slug}
      role={state.role}
      tabs={tabs}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      quickAction={
        <CrossDeptPingButton
          fromDeptSlug={slug}
          label="Ask a Team"
          compactOnMobile
        />
      }
    >
      <div className="space-y-5">
        <PageHeader
          title={`${deptMeta?.name ?? slug} Team`}
          subtitle={deptMeta?.description}
          badge={
            openIncomingPings > 0
              ? `${openIncomingPings} help request(s)`
              : state.dataSource === "live_api_synced"
                ? "Connected"
                : "Sample Mode"
          }
          badgeTone={
            openIncomingPings > 0
              ? "crimson"
              : state.dataSource === "live_api_synced"
                ? "mint"
                : "neutral"
          }
        />

        {syncError ? (
          <PortalStateView
            state="error"
            errorMessage={syncError}
            onRetry={() => void refreshFromServer(slug)}
          />
        ) : null}

        {hydrating ||
        (isLoaded &&
          isSignedIn &&
          state.dataSource !== "live_api_synced" &&
          !accessDenied &&
          !syncError) ? (
          <PortalStateView state="loading" />
        ) : accessDenied && isSignedIn ? (
          <AccessLockoutView
            eventSlug={eventSlug}
            reason={accessDenied.reason}
            allowedDepartments={accessDenied.allowedDepartments}
            onRetry={() => void refreshFromServer(slug)}
          />
        ) : (
          renderPortalBody()
        )}
      </div>
    </AppShell>
  );
}
