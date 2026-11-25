"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { DiscoveryNavbar } from "./discovery-navbar";
import { CategorySubnav } from "./category-subnav";
import { DiscoveryFooter } from "./discovery-footer";

const AUTH_PREFIXES = ["/sign-in", "/sign-up", "/login", "/sso-callback"];

export function SiteChrome({
  children,
  clerkEnabled,
}: {
  children: ReactNode;
  clerkEnabled: boolean;
}) {
  const pathname = usePathname();
  const hideChrome = AUTH_PREFIXES.some((prefix) => pathname.startsWith(prefix));

  if (hideChrome) {
    return <main style={{ minHeight: "100dvh", width: "100%" }}>{children}</main>;
  }

  return (
    <>
      <div className="sticky-header-shell">
        <DiscoveryNavbar clerkEnabled={clerkEnabled} />
        <CategorySubnav />
      </div>
      <main className="site-main">{children}</main>
      <DiscoveryFooter />
    </>
  );
}
