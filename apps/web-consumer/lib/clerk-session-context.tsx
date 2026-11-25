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

export interface ClerkSessionState {
  clerkEnabled: boolean;
  isLoaded: boolean;
  isSignedIn: boolean;
  clerkUserId?: string;
  fullName?: string;
  email?: string;
  phone?: string;
  avatarUrl?: string;
  getToken: () => Promise<string | null>;
  signOut: () => Promise<void>;
  openSignIn: () => void;
  openAccountSecurity: () => void;
}

const DEFAULT_SESSION: ClerkSessionState = {
  clerkEnabled: false,
  isLoaded: true,
  isSignedIn: false,
  getToken: async () => null,
  signOut: async () => {},
  openSignIn: () => {},
  openAccountSecurity: () => {},
};

const ClerkSessionContext = createContext<ClerkSessionState>(DEFAULT_SESSION);

function ClerkSessionBridge({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isLoaded, isSignedIn, getToken } = useAuth();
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
      ...(user?.primaryEmailAddress?.emailAddress
        ? { email: user.primaryEmailAddress.emailAddress }
        : {}),
      ...(user?.primaryPhoneNumber?.phoneNumber
        ? { phone: user.primaryPhoneNumber.phoneNumber }
        : {}),
      ...(user?.imageUrl ? { avatarUrl: user.imageUrl } : {}),
      getToken: () => getToken(),
      signOut: async () => {
        await clerk.signOut({ redirectUrl: "/" });
      },
      openSignIn: () => {
        const redirectSuffix =
          pathname && pathname !== "/"
            ? `?redirect_url=${encodeURIComponent(pathname)}`
            : "";
        router.push(`/sign-in${redirectSuffix}`);
      },
      openAccountSecurity: () => {
        clerk.openUserProfile();
      },
    });
  }, [isLoaded, isSignedIn, user, getToken, clerk, router, pathname]);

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
