"use client";

import { use, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import { ShieldAlert } from "lucide-react";
import type { ResolvedPortalAssignment } from "@tick8s/types";
import { HostErrorBanner, HostPortalShell } from "@tick8s/ui";
import { apiRequest } from "@/lib/api";
import { DepartmentPortalShell } from "@/components/DepartmentPortalShell";

export default function DepartmentDynamicRoutePage({
  params,
}: {
  params: Promise<{ eventSlug: string; deptSlug: string }>;
}) {
  const { eventSlug, deptSlug } = use(params);
  const searchParams = useSearchParams();
  const wsParam = searchParams.get("ws");
  const isDemo = searchParams.get("demo") === "1";
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [workstreamId, setWorkstreamId] = useState<string | null>(
    isDemo ? `demo-${deptSlug}` : wsParam,
  );
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    if (isDemo) {
      setWorkstreamId(`demo-${deptSlug}`);
      return;
    }
    if (!isLoaded || !isSignedIn) return;
    if (workstreamId) return;
    const resolve = async () => {
      const token = await getToken();
      if (!token) return;
      try {
        const res = await apiRequest<{ assignments: ResolvedPortalAssignment[] }>(
          "/api/v1/auth/resolve-portal",
          token,
        );
        const match = res.assignments.find(
          (a) =>
            a.portalType === "department" &&
            a.eventSlug === eventSlug &&
            a.deptSlug === deptSlug &&
            a.workstreamId,
        );
        if (match?.workstreamId) {
          setWorkstreamId(match.workstreamId);
        } else {
          setDenied(true);
        }
      } catch {
        setDenied(true);
      }
    };
    void resolve();
  }, [isLoaded, isSignedIn, eventSlug, deptSlug, workstreamId, getToken]);

  if (!isDemo && (!isLoaded || (!workstreamId && !denied))) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md h-44 rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] tick8s-sk-bar" />
      </HostPortalShell>
    );
  }

  if (!isDemo && (!isSignedIn || denied || !workstreamId)) {
    return (
      <HostPortalShell className="flex items-center justify-center p-4 sm:p-6">
        <div className="host-card w-full max-w-md p-6 space-y-4">
          <div className="flex items-center gap-2 text-[var(--host-crimson-text)]">
            <ShieldAlert className="h-5 w-5" />
            <h1 className="font-display font-bold text-lg text-[var(--host-text-primary)]">
              403 — Department Access Restricted
            </h1>
          </div>
          <HostErrorBanner
            title="Permission required"
            message={`You do not have access to the "${deptSlug}" portal for this event.`}
          />
        </div>
      </HostPortalShell>
    );
  }

  return (
    <DepartmentPortalShell
      workstreamId={workstreamId ?? `demo-${deptSlug}`}
      deptSlug={deptSlug}
      demoMode={isDemo}
    />
  );
}
