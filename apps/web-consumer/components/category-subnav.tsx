"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { House } from "@phosphor-icons/react";
import { useClerkSession } from "@/lib/clerk-session-context";
import { fetchOrganizerEvents } from "@/lib/host-dashboard-api";

interface SubnavItem {
  label: string;
  href: string;
  mobileOnly?: boolean;
  desktopOnly?: boolean;
  match: (pathname: string, params: URLSearchParams) => boolean;
}

const LEFT_LINKS: SubnavItem[] = [
  {
    label: "Home",
    href: "/",
    mobileOnly: true,
    match: (pathname) => pathname === "/",
  },
  {
    label: "All",
    href: "/search",
    match: (pathname, params) =>
      pathname === "/search" &&
      !params.get("category") &&
      params.get("offers") !== "true",
  },
  {
    label: "Music",
    href: "/search?category=music",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "music",
  },
  {
    label: "Dandiya",
    href: "/search?category=dandiya",
    desktopOnly: true,
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "dandiya",
  },
  {
    label: "Fests",
    href: "/search?category=fests",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "fests",
  },
  {
    label: "Comedy",
    href: "/search?category=comedy",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "comedy",
  },
  {
    label: "Sports",
    href: "/search?category=sports",
    desktopOnly: true,
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "sports",
  },
  {
    label: "Theater",
    href: "/search?category=theatre",
    desktopOnly: true,
    match: (pathname, params) => {
      const cat = params.get("category")?.toLowerCase();
      return pathname === "/search" && (cat === "theatre" || cat === "theater");
    },
  },
];

const RIGHT_LINKS: SubnavItem[] = [
  {
    label: "Host Dashboard",
    href: "/host/dashboard",
    desktopOnly: true,
    match: (pathname) => pathname.startsWith("/host/dashboard"),
  },
  {
    label: "Host an Event",
    href: "/host",
    match: (pathname) =>
      pathname === "/host" || pathname.startsWith("/host/quick-create"),
  },
  {
    label: "My tickets",
    href: "/profile?tab=orders",
    match: (pathname, params) =>
      pathname === "/profile" &&
      (params.get("tab") === "orders" || params.get("tab") === "passes"),
  },
  {
    label: "Offers",
    href: "/offers",
    match: (pathname, params) =>
      pathname.startsWith("/offers") ||
      (pathname === "/search" && params.get("offers") === "true"),
  },
];

function CategorySubnavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const session = useClerkSession();
  const [hasHostedEvents, setHasHostedEvents] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const checkHostedEvents = async () => {
      if (!session.isLoaded || !session.isSignedIn || !session.clerkUserId) {
        if (!cancelled) setHasHostedEvents(false);
        return;
      }

      const storageKey = `tick8s:has_hosted_events:${session.clerkUserId}`;
      const cached =
        typeof window !== "undefined"
          ? window.localStorage.getItem(storageKey)
          : null;
      if (cached === "1" && !cancelled) {
        setHasHostedEvents(true);
      }

      try {
        const token = await session.getToken();
        if (!token || cancelled) return;
        const events = await fetchOrganizerEvents(token);
        if (cancelled) return;
        const hasAny = events.length > 0;
        setHasHostedEvents(hasAny);
        if (typeof window !== "undefined") {
          if (hasAny) {
            window.localStorage.setItem(storageKey, "1");
          } else {
            window.localStorage.removeItem(storageKey);
          }
        }
      } catch {
        // If backend is unreachable, fall back to cached local publish state
        if (!cancelled && cached !== "1") {
          setHasHostedEvents(false);
        }
      }
    };

    void checkHostedEvents();

    const onHostedChanged = () => {
      void checkHostedEvents();
    };
    window.addEventListener("tick8s:hosted-events-changed", onHostedChanged);
    return () => {
      cancelled = true;
      window.removeEventListener("tick8s:hosted-events-changed", onHostedChanged);
    };
  }, [session]);

  const visibleRightLinks = RIGHT_LINKS.filter(
    (item) => item.href !== "/host/dashboard" || hasHostedEvents,
  );

  return (
    <nav className="category-subnav" aria-label="Event categories and shortcuts">
      <div className="category-subnav-inner">
        <div className="subnav-group subnav-left">
          {LEFT_LINKS.map((item) => {
            const active = item.match(pathname, searchParams);
            const isHome = item.label === "Home";
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                aria-label={isHome ? "Home" : undefined}
                className={`subnav-link ${item.mobileOnly ? "subnav-mobile-only" : ""} ${
                  item.desktopOnly ? "subnav-desktop-only" : ""
                } ${active ? "subnav-link-active" : ""}`}
              >
                {isHome ? (
                  <span className="subnav-home-tab">
                    <House size={17} weight={active ? "fill" : "regular"} aria-hidden="true" />
                    <span className="subnav-home-label">Home</span>
                  </span>
                ) : (
                  item.label
                )}
              </Link>
            );
          })}
        </div>

        <div className="subnav-group subnav-right">
          {visibleRightLinks.map((item) => {
            const active = item.match(pathname, searchParams);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`subnav-link ${
                  item.desktopOnly ? "subnav-desktop-only" : ""
                } ${active ? "subnav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </div>

      <style>{`
        .category-subnav {
          width: 100%;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(9, 13, 22, 0.88);
        }

        .category-subnav-inner {
          width: 100%;
          padding: 0 28px;
          min-height: 38px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          overflow-x: auto;
          scrollbar-width: none;
        }

        .category-subnav-inner::-webkit-scrollbar {
          display: none;
        }

        .subnav-group {
          display: flex;
          align-items: center;
          gap: 22px;
          flex-shrink: 0;
        }

        .subnav-right {
          gap: 20px;
        }

        .subnav-link.subnav-mobile-only {
          display: none;
        }

        .subnav-home-tab {
          display: inline-flex;
          align-items: center;
          gap: 5px;
        }

        .subnav-link {
          position: relative;
          display: inline-flex;
          align-items: center;
          min-height: 38px;
          font-family: var(--font-body, "Inter", sans-serif);
          font-size: 13px;
          font-weight: 500;
          color: #cbd5e1;
          white-space: nowrap;
          text-decoration: none;
          transition: color 150ms ease;
        }

        .subnav-link::after {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          bottom: 0;
          height: 2px;
          background: var(--mint, #00ffa3);
          transform: scaleX(0);
          transform-origin: center;
          transition: transform 200ms var(--ease-settle, cubic-bezier(0.25, 0.8, 0.25, 1));
        }

        .subnav-link:hover {
          color: #ffffff;
        }

        .subnav-link-active {
          color: var(--mint, #00ffa3);
          font-weight: 600;
        }

        .subnav-link-active::after {
          transform: scaleX(1);
        }

        @media (max-width: 1024px) {
          .category-subnav-inner {
            padding: 0 18px;
          }
        }

        @media (max-width: 768px) {
          .category-subnav {
            background: rgba(9, 13, 22, 0.96);
          }
          .category-subnav-inner {
            padding: 0 12px;
            min-height: 44px;
            gap: 0;
            justify-content: center;
            overflow-x: visible;
          }
          .subnav-left {
            width: 100%;
            max-width: 520px;
            justify-content: space-between;
            gap: 4px;
            padding-right: 0;
          }
          .subnav-right,
          .subnav-link.subnav-desktop-only {
            display: none;
          }
          .subnav-link.subnav-mobile-only {
            display: inline-flex;
          }
          .subnav-link {
            min-width: 44px;
            min-height: 44px;
            justify-content: center;
            padding: 0 8px;
            font-size: 13.5px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .subnav-link,
          .subnav-link::after {
            transition: none;
          }
        }
      `}</style>
    </nav>
  );
}

export function CategorySubnav() {
  return (
    <Suspense
      fallback={
        <div
          aria-hidden="true"
          style={{
            height: 44,
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            background: "rgba(9, 13, 22, 0.92)",
          }}
        />
      }
    >
      <CategorySubnavInner />
    </Suspense>
  );
}
