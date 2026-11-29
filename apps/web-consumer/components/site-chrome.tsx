"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { DiscoveryNavbar } from "./discovery-navbar";
import { CategorySubnav } from "./category-subnav";
import { DiscoveryFooter } from "./discovery-footer";
import {
  MobileBottomNav,
  shouldShowMobileBottomNav,
} from "./mobile-bottom-nav";

const CHROME_HIDDEN_PREFIXES = [
  "/sign-in",
  "/sign-up",
  "/login",
  "/sso-callback",
  "/host/quick-create",
  "/host/dashboard",
  "/quick-create",
];

export function SiteChrome({
  children,
  clerkEnabled,
}: {
  children: ReactNode;
  clerkEnabled: boolean;
}) {
  const pathname = usePathname();
  const hideChrome = CHROME_HIDDEN_PREFIXES.some((prefix) =>
    pathname.startsWith(prefix),
  );
  const isEventDetailRoute = pathname.startsWith("/events/");
  const hasBottomNav = !hideChrome && shouldShowMobileBottomNav(pathname);

  const [mobileHeaderHidden, setMobileHeaderHidden] = useState(false);
  const headerShellRef = useRef<HTMLDivElement | null>(null);
  const lastScrollYRef = useRef(0);
  const scrollAnchorYRef = useRef(0);
  const scrollDirRef = useRef<"down" | "up" | "none">("none");

  useEffect(() => {
    setMobileHeaderHidden(false);
    const initialY = typeof window !== "undefined" ? Math.max(0, window.scrollY) : 0;
    lastScrollYRef.current = initialY;
    scrollAnchorYRef.current = initialY;
    scrollDirRef.current = "none";
  }, [pathname]);

  useEffect(() => {
    if (hideChrome) return;
    let rafId = 0;

    const update = () => {
      rafId = 0;
      if (window.innerWidth > 768) {
        setMobileHeaderHidden(false);
        return;
      }

      const active = document.activeElement;
      if (
        active instanceof HTMLElement &&
        headerShellRef.current?.contains(active) &&
        active.matches("input, textarea, select, [contenteditable='true']")
      ) {
        setMobileHeaderHidden(false);
        return;
      }

      const currentY = Math.max(0, window.scrollY);
      const delta = currentY - lastScrollYRef.current;

      if (currentY < 48) {
        setMobileHeaderHidden(false);
        scrollAnchorYRef.current = currentY;
        scrollDirRef.current = "none";
      } else if (Math.abs(delta) >= 1) {
        const dir = delta > 0 ? "down" : "up";
        if (dir !== scrollDirRef.current) {
          scrollDirRef.current = dir;
          scrollAnchorYRef.current = lastScrollYRef.current;
        }
        const travel = currentY - scrollAnchorYRef.current;
        if (dir === "down" && currentY > 108 && travel >= 18) {
          setMobileHeaderHidden(true);
          scrollAnchorYRef.current = currentY;
        } else if (dir === "up" && travel <= -12) {
          setMobileHeaderHidden(false);
          scrollAnchorYRef.current = currentY;
        }
      }

      lastScrollYRef.current = currentY;
    };

    const onScroll = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(update);
      }
    };

    const onResize = () => {
      if (window.innerWidth > 768) {
        setMobileHeaderHidden(false);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [hideChrome]);

  if (hideChrome) {
    if (pathname.startsWith("/host/dashboard")) {
      return <div style={{ minHeight: "100dvh", width: "100%" }}>{children}</div>;
    }
    return <main style={{ minHeight: "100dvh", width: "100%" }}>{children}</main>;
  }

  return (
    <div data-has-bottom-nav={hasBottomNav ? "true" : undefined}>
      <a href="#main-content" className="t8-skip-link">
        Skip to content
      </a>
      <div
        ref={headerShellRef}
        className={`sticky-header-shell ${mobileHeaderHidden ? "is-mobile-hidden" : ""} ${isEventDetailRoute ? "hide-mobile" : ""}`.trim()}
      >
        <DiscoveryNavbar clerkEnabled={clerkEnabled} />
        <CategorySubnav />
      </div>
      <main id="main-content" className="site-main">
        {children}
      </main>
      <DiscoveryFooter />
      <MobileBottomNav />
    </div>
  );
}
