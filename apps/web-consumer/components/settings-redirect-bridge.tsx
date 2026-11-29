"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const HASH_TO_TAB: Record<string, string> = {
  profile: "profile",
  orders: "orders",
  passes: "orders",
  devices: "devices",
  following: "following",
  wishlist: "wishlist",
  notifications: "notifications",
  payments: "payments",
  location: "location",
  language: "language",
  legal: "legal",
  danger: "danger",
};

/** Maps legacy /settings#section URLs directly into the unified /profile?tab=... workspace. */
export function SettingsRedirectBridge() {
  const router = useRouter();

  useEffect(() => {
    const rawHash = window.location.hash.replace(/^#/, "").toLowerCase();
    const mappedTab = HASH_TO_TAB[rawHash];
    router.replace(mappedTab ? `/profile?tab=${mappedTab}` : "/profile");
  }, [router]);

  return (
    <div
      style={{
        minHeight: "40dvh",
        display: "grid",
        placeItems: "center",
        padding: 32,
        color: "var(--muted)",
        fontSize: 13.5,
      }}
      role="status"
    >
      Opening Account and Settings...
    </div>
  );
}
