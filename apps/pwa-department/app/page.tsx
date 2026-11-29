"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { SignInButton, UserButton, useAuth, useUser } from "@clerk/nextjs";
import { ShieldAlert, ArrowRight, RefreshCw, Layers } from "lucide-react";
import type { ResolvedPortalAssignment } from "@tick8s/types";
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
      }
      setAssignments(data.assignments);
      setStatus("switcher");
    } catch (err) {
      const code =
        typeof err === "object" && err !== null && "code" in err
          ? String((err as { code?: unknown }).code)
          : "";
      if (code === "NOT_INVITED") {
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
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#090D16]">
        <div className="w-full max-w-md space-y-4">
          <div className="h-8 w-40 bg-[#121A2B] animate-pulse" />
          <div className="h-44 w-full bg-[#121A2B] animate-pulse chamfer-card" />
        </div>
      </main>
    );
  }

  if (!isSignedIn) {
    return (
      <main className="min-h-screen flex items-center justify-center p-6 bg-[#090D16]">
        <section className="w-full max-w-md bg-[#121A2B] border border-white/10 p-7 chamfer-card">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="inline-flex h-9 w-9 items-center justify-center bg-[#00FFA3] text-[#090D16] chamfer-btn">
              <Layers className="h-5 w-5" />
            </span>
            <div>
              <p className="font-mono-tabular text-[11px] uppercase tracking-widest text-[#00FFA3]">
                TICK8&apos;S OPS PWA
              </p>
              <h1 className="font-display text-xl font-bold text-[#F0F4F8]">
                Department Portal
              </h1>
            </div>
          </div>
          <p className="text-sm text-[#8B9BB4] leading-relaxed mb-6">
            Sign in with the Google email added by your organizer. You will be routed directly to your assigned department and role view.
          </p>
          <SignInButton mode="modal">
            <button
              type="button"
              className="w-full min-h-12 bg-[#00FFA3] text-[#090D16] font-display font-bold text-sm tracking-wide chamfer-btn hover:opacity-95 transition-opacity cursor-pointer"
            >
              Continue with Google
            </button>
          </SignInButton>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex items-center justify-center p-6 bg-[#090D16]">
      <section className="w-full max-w-lg bg-[#121A2B] border border-white/10 p-6 chamfer-card">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="font-mono-tabular text-[11px] uppercase tracking-wider text-[#00FFA3]">
              SIGNED IN AS
            </p>
            <p className="text-sm font-medium text-[#F0F4F8] truncate max-w-[260px]">
              {user?.primaryEmailAddress?.emailAddress ?? "Team Member"}
            </p>
          </div>
          <UserButton />
        </div>

        {status === "loading" && (
          <div className="space-y-3">
            <div className="h-16 bg-[#172236] animate-pulse chamfer-card" />
            <div className="h-16 bg-[#172236] animate-pulse chamfer-card" />
          </div>
        )}

        {status === "not_invited" && (
          <div className="border border-[#FF3366]/40 bg-[#172236] p-5 chamfer-card space-y-3">
            <div className="flex items-center gap-2 text-[#FF3366]">
              <ShieldAlert className="h-5 w-5" />
              <h2 className="font-display font-bold text-base">Not Invited Yet</h2>
            </div>
            <p className="text-sm text-[#8B9BB4]">
              Your Google email is not assigned to any active department or portal. Ask your event organizer to add your email in the Host Dashboard.
            </p>
            <button
              type="button"
              onClick={() => void resolvePortal()}
              className="min-h-12 px-4 inline-flex items-center gap-2 border border-white/15 text-xs font-mono-tabular uppercase text-[#F0F4F8] hover:border-[#00FFA3]"
            >
              <RefreshCw className="h-4 w-4" />
              Retry Check
            </button>
          </div>
        )}

        {status === "error" && (
          <div className="border border-[#FF3366]/40 bg-[#172236] p-5 chamfer-card space-y-3">
            <p className="text-sm text-[#FF3366]">{errorMessage}</p>
            <button
              type="button"
              onClick={() => void resolvePortal()}
              className="min-h-12 px-4 inline-flex items-center gap-2 bg-[#00FFA3] text-[#090D16] font-display font-bold text-xs chamfer-btn"
            >
              <RefreshCw className="h-4 w-4" />
              Retry
            </button>
          </div>
        )}

        {status === "switcher" && (
          <div className="space-y-3">
            <h2 className="font-display text-lg font-bold text-[#F0F4F8]">
              Select Your Portal
            </h2>
            {assignments.map((item) => {
              const target =
                item.portalType === "department" && item.deptSlug
                  ? `/${item.eventSlug}/${item.deptSlug}?ws=${item.workstreamId ?? ""}`
                  : "/";
              const badgeColor =
                item.role === "leader"
                  ? "text-[#00FFA3] border-[#00FFA3]/40"
                  : item.role === "co_leader"
                    ? "text-[#FFB800] border-[#FFB800]/40"
                    : "text-[#8B9BB4] border-white/15";
              return (
                <button
                  key={`${item.eventId}-${item.workstreamId ?? item.portalType}`}
                  type="button"
                  onClick={() => router.push(target)}
                  className="w-full min-h-14 flex items-center justify-between bg-[#172236] border border-white/10 hover:border-[#00FFA3]/60 px-4 py-3 text-left chamfer-card transition-colors cursor-pointer"
                >
                  <div>
                    <p className="font-display font-bold text-sm text-[#F0F4F8]">
                      {item.deptName ?? item.portalType.toUpperCase()}
                    </p>
                    <p className="text-xs text-[#8B9BB4]">{item.eventTitle}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`font-mono-tabular text-[10px] uppercase px-2 py-0.5 border ${badgeColor}`}>
                      {item.role.replace("_", "-")}
                    </span>
                    <ArrowRight className="h-4 w-4 text-[#00FFA3]" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}
