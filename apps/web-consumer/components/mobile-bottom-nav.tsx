"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { Compass, House, Storefront, Ticket } from "@phosphor-icons/react";

const DOCK_SUPPRESSED_PREFIXES = [
  "/events/",
  "/checkout/",
  "/tickets/",
  "/orders/",
  "/claim/",
  "/sign-in",
  "/sign-up",
  "/login",
  "/sso-callback",
  "/quick-create",
  "/host/quick-create",
  "/host/dashboard",
];

export function shouldShowMobileBottomNav(pathname: string): boolean {
  return !DOCK_SUPPRESSED_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

function MobileBottomNavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [keyboardOpen, setKeyboardOpen] = useState(false);

  useEffect(() => {
    const isTextInput = (el: EventTarget | null): boolean => {
      if (!(el instanceof HTMLElement)) return false;
      const tag = el.tagName;
      if (tag === "TEXTAREA" || tag === "SELECT") return true;
      if (tag !== "INPUT") return false;
      const type = (el as HTMLInputElement).type;
      return !["button", "submit", "reset", "checkbox", "radio", "file"].includes(type);
    };

    const handleFocusIn = (e: FocusEvent) => {
      if (isTextInput(e.target)) {
        setKeyboardOpen(true);
      }
    };

    const handleFocusOut = () => {
      window.setTimeout(() => {
        if (!isTextInput(document.activeElement)) {
          setKeyboardOpen(false);
        }
      }, 80);
    };

    document.addEventListener("focusin", handleFocusIn);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("focusin", handleFocusIn);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, []);

  if (!shouldShowMobileBottomNav(pathname) || keyboardOpen) {
    return null;
  }

  const profileTab = searchParams.get("tab");
  const isHome = pathname === "/";
  const isExplore = pathname.startsWith("/search");
  const isPasses =
    pathname.startsWith("/tickets") ||
    pathname.startsWith("/orders") ||
    (pathname === "/profile" && (profileTab === "orders" || profileTab === "passes"));
  const isHost = pathname.startsWith("/host");

  const items = [
    { label: "Home", href: "/", active: isHome, Icon: House },
    { label: "Explore", href: "/search", active: isExplore, Icon: Compass },
    { label: "Passes", href: "/profile?tab=orders", active: isPasses, Icon: Ticket },
    { label: "Host", href: "/host", active: isHost, Icon: Storefront },
  ] as const;

  return (
    <nav className="t8-mobile-bottom-nav" aria-label="Mobile primary navigation">
      <div className="t8-mobile-bottom-grid">
        {items.map(({ label, href, active, Icon }) => (
          <Link
            key={label}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`t8-mobile-bottom-item ${active ? "is-active" : ""}`}
          >
            <span className="t8-mobile-bottom-indicator" aria-hidden="true" />
            <Icon size={21} weight={active ? "fill" : "regular"} aria-hidden="true" />
            <span className="t8-mobile-bottom-label">{label}</span>
          </Link>
        ))}
      </div>

      <style>{`
        .t8-mobile-bottom-nav {
          display: none;
        }

        @media (max-width: 768px) {
          .t8-mobile-bottom-nav {
            display: block;
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 95;
            background: #090d16;
            border-top: 1px solid rgba(255, 255, 255, 0.1);
            padding-bottom: env(safe-area-inset-bottom, 0px);
            box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.45);
          }

          .t8-mobile-bottom-grid {
            display: grid;
            grid-template-columns: repeat(4, minmax(0, 1fr));
            align-items: stretch;
            max-width: 560px;
            margin: 0 auto;
          }

          .t8-mobile-bottom-item {
            position: relative;
            min-height: 54px;
            padding: 6px 4px 7px;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            color: #8b9bb4;
            text-decoration: none;
            touch-action: manipulation;
            transition: color 140ms ease, transform 120ms ease;
          }

          .t8-mobile-bottom-item:active {
            transform: scale(0.96);
          }

          .t8-mobile-bottom-item.is-active {
            color: var(--mint, #00ffa3);
          }

          .t8-mobile-bottom-indicator {
            position: absolute;
            top: 0;
            left: 24%;
            right: 24%;
            height: 2px;
            background: var(--mint, #00ffa3);
            opacity: 0;
            transform: scaleX(0);
            transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), opacity 140ms ease;
          }

          .t8-mobile-bottom-item.is-active .t8-mobile-bottom-indicator {
            opacity: 1;
            transform: scaleX(1);
          }

          .t8-mobile-bottom-label {
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: 11px;
            font-weight: 600;
            line-height: 1.1;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .t8-mobile-bottom-item,
          .t8-mobile-bottom-indicator {
            transition: none;
          }
          .t8-mobile-bottom-item:active {
            transform: none;
          }
        }
      `}</style>
    </nav>
  );
}

export function MobileBottomNav() {
  return (
    <Suspense fallback={null}>
      <MobileBottomNavInner />
    </Suspense>
  );
}
