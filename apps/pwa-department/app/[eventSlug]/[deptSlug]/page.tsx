"use client";

import { use, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useAuth } from "@clerk/nextjs";
import type { ResolvedPortalAssignment } from "@tick8s/types";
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
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const [workstreamId, setWorkstreamId] = useState<string | null>(wsParam);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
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

  if (!isLoaded || (!workstreamId && !denied)) {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <div className="w-full max-w-md h-40 bg-[#121A2B] animate-pulse chamfer-card" />
      </main>
    );
  }

  if (!isSignedIn || denied || !workstreamId) {
    return (
      <main className="min-h-screen bg-[#090D16] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-[#121A2B] border border-[#FF3366]/40 p-6 chamfer-card space-y-3">
          <h1 className="font-display font-bold text-lg text-[#FF3366]">
            403 — Department Access Restricted
          </h1>
          <p className="text-sm text-[#8B9BB4]">
            You do not have access to the <span className="font-mono-tabular text-[#F0F4F8]">{deptSlug}</span> portal for this event.
          </p>
        </div>
      </main>
    );
  }

  return <DepartmentPortalShell workstreamId={workstreamId} deptSlug={deptSlug} />;
}
