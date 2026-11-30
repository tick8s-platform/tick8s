"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SignInButton, UserButton, useAuth, useUser } from "@clerk/nextjs";
import { ArrowRight, Layers, RefreshCw, ShieldAlert } from "lucide-react";
import type { ResolvedPortalAssignment } from "@tick8s/types";
import {
  HostButton,
  HostEmptyState,
  HostErrorBanner,
  HostPortalShell,
  HostStatusBadge,
  HostThemeSwitch,
} from "@tick8s/ui";
import { apiRequest } from "@/lib/api";

interface ResolvePortalResponse {
  email: string;
  assignments: ResolvedPortalAssignment[];
  redirectTarget: string;
}

export default function DepartmentAuthGatewayPage() {
  const router = useRouter();
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const [status, setStatus] = useState<"loading" | "switcher" | "not_invited" | "error">("loading");
  const [assignments, setAssignments] = useState<ResolvedPortalAssignment[]>([]);
  const [errorMessage, setErrorMessage] = useState<string>("");

  const resolvePortal = async () => {
    setStatus("loading");
    setErrorMessage("");
    try {
      const token = await getToken();
      if (!token) {
        setStatus("error");
        setErrorMessage("Could not retrieve session token.");
        return;
      }
      const data = await apiRequest<ResolvePortalResponse>(
        "/api/v1/auth/resolve-portal",
        token,
      );
      if (data.assignments.length === 1) {
        const only = data.assignments[0]!;
        if (only.portalType === "department" && only.deptSlug) {
          router.replace(`/${only.eventSlug}/${only.deptSlug}?ws=${only.workstreamId ?? ""}`);
          return;
        }
        if (only.portalType === "gate_scanner") {
          router.replace(`/${only.eventSlug}/gate-scanner`);
          return;
        }
      }
      setAssignments(data.assignments);
      setStatus("switcher");
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "NOT_INVITED") {
        setErrorMessage(err instanceof Error ? err.message : "");
        setStatus("not_invited");
      } else {
        setStatus("error");
        setErrorMessage(err instanceof Error ? err.message : "Failed to resolve portal.");
      }
    }
  };

  useEffect(() => {
    if (!isLoaded) return;
    if (!isSignedIn) return;
    void resolvePortal();
  }, [isLoaded, isSignedIn]);

  if (!isLoaded) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-4" aria-busy="true" aria-label="Loading department gateway">
          <div className="h-8 w-40 rounded-lg bg-[var(--host-bg-card)] tick8s-sk-bar" />
          <div className="h-44 w-full rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
        </div>
      </HostPortalShell>
    );
  }

  if (!isSignedIn) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <section className="host-card w-full max-w-md p-6 sm:p-7 space-y-5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-mint-border)] text-[var(--host-mint)]">
                <Layers className="h-5 w-5" />
              </span>
              <div>
                <HostStatusBadge tone="mint" dot pulse className="mb-1">
                  TICK8&apos;S OPS PWA
                </HostStatusBadge>
                <h1 className="font-display text-xl font-bold tracking-tight text-[var(--host-text-primary)]">
                  Department Portal
                </h1>
              </div>
            </div>
            <HostThemeSwitch />
          </div>

          <p className="text-[13.5px] text-[var(--host-text-muted)] leading-relaxed">
            Sign in with the Google email added by your organizer. You will be routed directly to your assigned department and role view.
          </p>

          <SignInButton mode="modal">
            <HostButton variant="primary" size="lg" className="w-full">
              Continue with Google
            </HostButton>
          </SignInButton>
        </section>
      </HostPortalShell>
    );
  }

  return (
    <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
      <section className="host-card w-full max-w-lg p-5 sm:p-6 space-y-5">
        <div className="flex items-center justify-between gap-3 border-b border-[var(--host-border-subtle)] pb-4">
          <div className="min-w-0">
            <HostStatusBadge tone="mint" dot className="mb-1">
              SIGNED IN AS
            </HostStatusBadge>
            <p className="text-[13.5px] font-medium text-[var(--host-text-primary)] truncate">
              {user?.primaryEmailAddress?.emailAddress ?? "Team Member"}
            </p>
          </div>
          <div className="flex items-center gap-2.5 shrink-0">
            <HostThemeSwitch />
            <UserButton />
          </div>
        </div>

        {status === "loading" && (
          <div className="space-y-3" aria-busy="true">
            <div className="h-16 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] tick8s-sk-bar" />
            <div className="h-16 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          </div>
        )}

        {status === "not_invited" && (
          <div className="space-y-4">
            <HostEmptyState
              icon={<ShieldAlert className="h-5 w-5 text-[var(--host-crimson-text)]" />}
              title="Not Invited Yet"
              description={
                errorMessage ||
                "Your Google email is not assigned to any active department or portal. Ask your event organizer to add your email in the Host Dashboard."
              }
              action={
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <HostButton variant="secondary" size="sm" onClick={() => void resolvePortal()}>
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Retry Check</span>
                  </HostButton>
                  <HostButton
                    variant="primary"
                    size="sm"
                    onClick={() => router.push("/genesis-fest/security?demo=1")}
                  >
                    <Layers className="h-3.5 w-3.5" />
                    <span>Open Demo Preview</span>
                  </HostButton>
                </div>
              }
            />
          </div>
        )}

        {status === "error" && (
          <HostErrorBanner
            title="Portal lookup failed"
            message={errorMessage || "Unable to verify your department assignments."}
            onRetry={resolvePortal}
          />
        )}

        {status === "switcher" && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-[16px] font-bold text-[var(--host-text-primary)]">
                Select Your Portal
              </h2>
              <span className="font-mono text-[11px] text-[var(--host-text-dim)]">
                {assignments.length} ASSIGNED
              </span>
            </div>

            {assignments.length === 0 ? (
              <HostEmptyState
                icon={<Layers className="h-5 w-5" />}
                title="No active portals"
                description="You have no active department assignments right now."
              />
            ) : (
              <div className="space-y-2">
                {assignments.map((item) => {
                  const target =
                    item.portalType === "gate_scanner"
                      ? `/${item.eventSlug}/gate-scanner`
                      : item.portalType === "department" && item.deptSlug
                        ? `/${item.eventSlug}/${item.deptSlug}?ws=${item.workstreamId ?? ""}`
                        : "/";
                  const tone =
                    item.role === "leader"
                      ? "mint"
                      : item.role === "co_leader"
                        ? "amber"
                        : "neutral";
                  return (
                    <button
                      key={`${item.eventId}-${item.workstreamId ?? item.portalType}`}
                      type="button"
                      onClick={() => router.push(target)}
                      className="host-row-interactive w-full flex items-center justify-between gap-3 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)]/60 px-4 py-3.5 text-left cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[14px] text-[var(--host-text-primary)] truncate">
                          {item.deptName ?? item.portalType.toUpperCase()}
                        </p>
                        <p className="text-[12px] text-[var(--host-text-muted)] truncate">
                          {item.eventTitle}
                        </p>
                      </div>
                      <div className="flex items-center gap-2.5 shrink-0">
                        <HostStatusBadge tone={tone}>
                          {item.role.replace("_", "-").toUpperCase()}
                        </HostStatusBadge>
                        <ArrowRight className="h-4 w-4 text-[var(--host-mint)]" />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </section>
    </HostPortalShell>
  );
}
