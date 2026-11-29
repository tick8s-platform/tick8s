"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { useAuth, useClerk, useUser } from "@clerk/nextjs";
import { clearUserLocalSessionData } from "./profile-store";

export function buildSignInUrl(redirectUrl?: string): string {
  if (!redirectUrl || redirectUrl === "/") return "/sign-in";
  if (!redirectUrl.startsWith("/") || redirectUrl.startsWith("//")) {
    return "/sign-in";
  }
  return `/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`;
}

export interface ClerkDeviceSession {
  id: string;
  status: string;
  deviceType: string;
  browserName: string;
  city: string;
  lastActiveAt: string;
  isCurrent: boolean;
}

export interface ClerkSessionState {
  clerkEnabled: boolean;
  isLoaded: boolean;
  isSignedIn: boolean;
  clerkUserId?: string;
  fullName?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  passwordEnabled: boolean;
  unsafeMetadata?: Record<string, unknown>;
  getToken: () => Promise<string | null>;
  signOut: () => Promise<void>;
  openSignIn: (redirectUrl?: string | unknown) => void;
  openAccountSecurity: () => void;
  updateClerkName: (firstName: string, lastName: string) => Promise<void>;
  updateClerkMetadata: (metadata: Record<string, unknown>) => Promise<void>;
  updateClerkAvatar: (file: File | null) => Promise<string | null>;
  startEmailOtp: (email: string) => Promise<string>;
  verifyEmailOtp: (emailAddressId: string, code: string) => Promise<void>;
  updateClerkPassword: (
    newPassword: string,
    currentPassword?: string,
  ) => Promise<void>;
  listActiveSessions: () => Promise<ClerkDeviceSession[]>;
  revokeSessionById: (sessionId: string) => Promise<void>;
}

const NOOP_ASYNC = async () => {};

const DEFAULT_SESSION: ClerkSessionState = {
  clerkEnabled: false,
  isLoaded: true,
  isSignedIn: false,
  passwordEnabled: false,
  getToken: async () => null,
  signOut: NOOP_ASYNC,
  openSignIn: () => {},
  openAccountSecurity: () => {},
  updateClerkName: NOOP_ASYNC,
  updateClerkMetadata: NOOP_ASYNC,
  updateClerkAvatar: async () => null,
  startEmailOtp: async () => "",
  verifyEmailOtp: NOOP_ASYNC,
  updateClerkPassword: NOOP_ASYNC,
  listActiveSessions: async () => [],
  revokeSessionById: NOOP_ASYNC,
};

const ClerkSessionContext = createContext<ClerkSessionState>(DEFAULT_SESSION);

function ClerkSessionBridge({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoaded, isSignedIn, sessionId, getToken } = useAuth();
  const { user } = useUser();
  const clerk = useClerk();
  const [state, setState] = useState<ClerkSessionState>({
    ...DEFAULT_SESSION,
    clerkEnabled: true,
    isLoaded: false,
  });

  useEffect(() => {
    setState({
      clerkEnabled: true,
      isLoaded,
      isSignedIn: Boolean(isSignedIn),
      ...(user?.id ? { clerkUserId: user.id } : {}),
      ...(user?.fullName ? { fullName: user.fullName } : {}),
      ...(user?.firstName ? { firstName: user.firstName } : {}),
      ...(user?.lastName ? { lastName: user.lastName } : {}),
      ...(user?.primaryEmailAddress?.emailAddress
        ? { email: user.primaryEmailAddress.emailAddress }
        : {}),
      ...(user?.primaryPhoneNumber?.phoneNumber
        ? { phone: user.primaryPhoneNumber.phoneNumber }
        : typeof user?.unsafeMetadata?.phone === "string" &&
            user.unsafeMetadata.phone.trim()
          ? { phone: user.unsafeMetadata.phone.trim() }
          : {}),
      ...(user?.imageUrl && user?.unsafeMetadata?.avatarRemoved !== true
        ? { avatarUrl: user.imageUrl }
        : {}),
      passwordEnabled: Boolean(user?.passwordEnabled),
      ...(user?.unsafeMetadata
        ? { unsafeMetadata: user.unsafeMetadata as Record<string, unknown> }
        : {}),
      getToken: () => getToken(),
      signOut: async () => {
        await clearUserLocalSessionData();
        await clerk.signOut({ redirectUrl: "/" });
      },
      openSignIn: (customRedirectUrl?: string | unknown) => {
        const search =
          typeof window !== "undefined" ? window.location.search : "";
        const fallbackTarget = `${pathname || "/"}${search}`;
        const target =
          typeof customRedirectUrl === "string"
            ? customRedirectUrl
            : fallbackTarget;
        router.push(buildSignInUrl(target));
      },
      openAccountSecurity: () => {
        router.push("/profile");
      },
      updateClerkName: async (firstName: string, lastName: string) => {
        if (!user) return;
        await user.update({
          firstName: firstName.trim(),
          lastName: lastName.trim(),
        });
      },
      updateClerkMetadata: async (metadata: Record<string, unknown>) => {
        if (!user) return;
        const existing =
          (user.unsafeMetadata as Record<string, unknown> | undefined) ?? {};
        await user.updateMetadata({
          unsafeMetadata: {
            ...existing,
            ...metadata,
          },
        });
      },
      updateClerkAvatar: async (file: File | null) => {
        if (!user) return null;
        const existing =
          (user.unsafeMetadata as Record<string, unknown> | undefined) ?? {};
        const img = await user.setProfileImage({ file });
        await user.updateMetadata({
          unsafeMetadata: {
            ...existing,
            avatarRemoved: file === null,
          },
        });
        if (!file) return null;
        return img.publicUrl ?? user.imageUrl ?? null;
      },
      startEmailOtp: async (email: string) => {
        if (!user) throw new Error("Sign in required to verify email.");
        const normalized = email.trim().toLowerCase();
        const existing = user.emailAddresses.find(
          (item) => item.emailAddress.toLowerCase() === normalized,
        );
        const target =
          existing ?? (await user.createEmailAddress({ email: normalized }));
        if (target.verification.status === "verified") {
          await user.update({ primaryEmailAddressId: target.id });
          return "";
        }
        await target.prepareVerification({ strategy: "email_code" });
        return target.id;
      },
      verifyEmailOtp: async (emailAddressId: string, code: string) => {
        if (!user) throw new Error("Sign in required.");
        const target = user.emailAddresses.find(
          (item) => item.id === emailAddressId,
        );
        if (!target) throw new Error("Email verification session expired.");
        const verified = await target.attemptVerification({ code: code.trim() });
        await user.update({ primaryEmailAddressId: verified.id });
      },
      updateClerkPassword: async (
        newPassword: string,
        currentPassword?: string,
      ) => {
        if (!user) throw new Error("Sign in required.");
        await user.updatePassword({
          newPassword,
          ...(currentPassword ? { currentPassword } : {}),
        });
      },
      listActiveSessions: async () => {
        if (!user) return [];
        const sessions = await user.getSessions();
        return sessions.map((s) => ({
          id: s.id,
          status: s.status,
          deviceType: s.latestActivity?.deviceType || "Browser",
          browserName: s.latestActivity?.browserName || "Web session",
          city:
            [s.latestActivity?.city, s.latestActivity?.country]
              .filter(Boolean)
              .join(", ") || "India",
          lastActiveAt: s.lastActiveAt
            ? new Date(s.lastActiveAt).toLocaleString("en-IN", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "Active",
          isCurrent: s.id === sessionId,
        }));
      },
      revokeSessionById: async (targetSessionId: string) => {
        if (!user) return;
        const sessions = await user.getSessions();
        const target = sessions.find((s) => s.id === targetSessionId);
        if (target) {
          await target.revoke();
        }
      },
    });
  }, [isLoaded, isSignedIn, sessionId, user, getToken, clerk, router, pathname]);

  return (
    <ClerkSessionContext.Provider value={state}>
      {children}
    </ClerkSessionContext.Provider>
  );
}

export function ClerkSessionProvider({
  clerkEnabled,
  children,
}: {
  clerkEnabled: boolean;
  children: ReactNode;
}) {
  if (!clerkEnabled) {
    return (
      <ClerkSessionContext.Provider value={DEFAULT_SESSION}>
        {children}
      </ClerkSessionContext.Provider>
    );
  }
  return <ClerkSessionBridge>{children}</ClerkSessionBridge>;
}

export function useClerkSession(): ClerkSessionState {
  return useContext(ClerkSessionContext);
}
