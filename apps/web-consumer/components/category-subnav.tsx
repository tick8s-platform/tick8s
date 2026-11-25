"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense } from "react";

interface SubnavItem {
  label: string;
  href: string;
  match: (pathname: string, params: URLSearchParams) => boolean;
}

const LEFT_LINKS: SubnavItem[] = [
  {
    label: "All",
    href: "/search",
    match: (pathname, params) =>
      pathname === "/search" &&
      !params.get("category") &&
      params.get("offers") !== "true",
  },
  {
    label: "Dandiya",
    href: "/search?category=dandiya",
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
    label: "Sports",
    href: "/search?category=sports",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "sports",
  },
  {
    label: "Theater",
    href: "/search?category=theatre",
    match: (pathname, params) => {
      const cat = params.get("category")?.toLowerCase();
      return pathname === "/search" && (cat === "theatre" || cat === "theater");
    },
  },
  {
    label: "Music",
    href: "/search?category=music",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "music",
  },
  {
    label: "Comedy",
    href: "/search?category=comedy",
    match: (pathname, params) =>
      pathname === "/search" &&
      params.get("category")?.toLowerCase() === "comedy",
  },
];

const RIGHT_LINKS: SubnavItem[] = [
  {
    label: "My tickets",
    href: "/tickets",
    match: (pathname) => pathname.startsWith("/tickets"),
  },
  {
    label: "Offers",
    href: "/search?offers=true",
    match: (pathname, params) =>
      pathname === "/search" && params.get("offers") === "true",
  },
];

function CategorySubnavInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <nav className="category-subnav" aria-label="Event categories and shortcuts">
      <div className="category-subnav-inner">
        <div className="subnav-group subnav-left">
          {LEFT_LINKS.map((item) => {
            const active = item.match(pathname, searchParams);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`subnav-link ${active ? "subnav-link-active" : ""}`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>

        <div className="subnav-group subnav-right">
          {RIGHT_LINKS.map((item) => {
            const active = item.match(pathname, searchParams);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`subnav-link ${active ? "subnav-link-active" : ""}`}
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
          background: rgba(9, 13, 22, 0.78);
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
          .category-subnav-inner {
            padding: 0 14px;
            gap: 18px;
          }
          .subnav-group {
            gap: 16px;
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
            height: 39,
            borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            background: "rgba(9, 13, 22, 0.78)",
          }}
        />
      }
    >
      <CategorySubnavInner />
    </Suspense>
  );
}
