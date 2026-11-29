"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

/** Redirects legacy /tickets list navigation into the unified /profile?tab=orders workspace. */
export default function TicketsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/profile?tab=orders");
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
      Opening Orders &amp; Gate Passes...
    </div>
  );
}
