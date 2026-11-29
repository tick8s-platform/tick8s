"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Show } from "@clerk/nextjs";
import {
  MapPin,
  CaretDown,
  MagnifyingGlass,
  User,
  X,
} from "@phosphor-icons/react";
import KbdInputGroup from "@/components/ui/kbd-input-group";
import { LocationSelectorModal } from "@/components/location-selector-modal";
import {
  HamburgerMenuButton,
  HamburgerMenuDrawer,
} from "@/components/hamburger-menu-drawer";
import { DISTRICTS, useDistrict } from "@/lib/district-context";
import { usePreferences } from "@/lib/preferences-context";
import { buildSignInUrl, useClerkSession } from "@/lib/clerk-session-context";

export function DiscoveryNavbar({
  clerkEnabled = false,
}: {
  clerkEnabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { district, setDistrict } = useDistrict();
  const { copy } = usePreferences();
  const session = useClerkSession();
  const firstName = (session.firstName || session.fullName || "")
    .trim()
    .split(/\s+/)[0];
  const activeDistrictMeta =
    DISTRICTS.find((d) => d.name.toLowerCase() === district.toLowerCase()) ??
    DISTRICTS[0];
  const [districtModalOpen, setDistrictModalOpen] = useState(false);
  const [menuDrawerOpen, setMenuDrawerOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState("");
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const desktopMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const mobileMenuBtnRef = useRef<HTMLButtonElement | null>(null);
  const activeMenuTriggerRef = useRef<HTMLButtonElement | null>(null);
  const mobileSearchRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => setPortalReady(true), []);

  function handleMobileSearchSubmit(event: React.FormEvent) {
    event.preventDefault();
    const trimmed = mobileSearchQuery.trim();
    const params = new URLSearchParams();
    if (trimmed) params.set("q", trimmed);
    if (pathname.startsWith("/search") && district) {
      params.set("district", district);
    }
    const qs = params.toString();
    router.push(qs ? `/search?${qs}` : "/search");
    mobileSearchRef.current?.blur();
  }

  useEffect(() => {
    if (!districtModalOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDistrictModalOpen(false);
        lastTriggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [districtModalOpen]);

  function closeModals() {
    setDistrictModalOpen(false);
    lastTriggerRef.current?.focus();
  }

  function chooseDistrict(name: string) {
    setDistrict(name);
    setDistrictModalOpen(false);
    lastTriggerRef.current?.focus();
    if (pathname.startsWith("/search")) {
      router.push(`/search?district=${encodeURIComponent(name)}`);
    }
  }

  return (
    <>
      <header className="site-header">
        {/* ================= DESKTOP NAVBAR (>= 769px) ================= */}
        <div className="desktop-navbar-inner">
          <div className="desktop-left-section">
            <Link href="/" aria-label="tick8's home" className="desktop-brand-link">
              <Image
                src="/assets/brand/logo-teal.svg"
                width={106}
                height={38}
                alt="tick8's"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  objectPosition: "left center",
                }}
                priority
              />
            </Link>

            <div className="desktop-nav-divider" aria-hidden="true" />

            <button
              type="button"
              className="desktop-location-btn group"
              aria-label={`Change district, currently ${district}, Bihar`}
              aria-haspopup="dialog"
              aria-expanded={districtModalOpen}
              onClick={(e) => {
                lastTriggerRef.current = e.currentTarget;
                setDistrictModalOpen(true);
              }}
            >
              <MapPin
                size={18}
                weight="fill"
                style={{ color: "var(--mint)", flexShrink: 0 }}
              />
              <div className="location-text-stack">
                <span className="location-primary-label">{district}</span>
                <span className="location-sub-label">
                  {activeDistrictMeta.note}, Bihar
                </span>
              </div>
              <CaretDown
                size={12}
                weight="bold"
                className="text-slate-400 group-hover:text-white transition-colors"
                style={{ marginLeft: 2, flexShrink: 0 }}
              />
            </button>
          </div>

          <div className="desktop-right-cluster">
            <div className="desktop-center-search">
              <KbdInputGroup />
            </div>

            <nav className="desktop-nav-actions" aria-label="Main navigation">
              {clerkEnabled ? (
                <>
                  <Show when="signed-in">
                    <Link
                      href="/profile"
                      aria-label="Open your profile and account"
                      className={`desktop-account-btn ${
                        pathname.startsWith("/profile") ? "desktop-account-active" : ""
                      }`}
                    >
                      <Image
                        src={session.avatarUrl || "/assets/brand/user_avatar.png"}
                        width={22}
                        height={22}
                        alt=""
                        style={{
                          width: 22,
                          height: 22,
                          borderRadius: "50%",
                          objectFit: "cover",
                          flexShrink: 0,
                        }}
                      />
                      <span>{firstName ? `Hi, ${firstName}` : "Account"}</span>
                    </Link>
                  </Show>
                  <Show when="signed-out">
                    <Link
                      href={
                        pathname && pathname !== "/"
                          ? `/sign-in?redirect_url=${encodeURIComponent(pathname)}`
                          : "/sign-in"
                      }
                      aria-label="Sign in to your account"
                      className="desktop-account-btn"
                    >
                      <User size={15} weight="bold" style={{ color: "var(--mint)" }} />
                      <span>Sign in</span>
                    </Link>
                  </Show>
                </>
              ) : (
                  <Link
                    href="/profile"
                    aria-label="Open your account and receipts"
                    className={`desktop-account-btn ${
                      pathname.startsWith("/profile") ? "desktop-account-active" : ""
                    }`}
                  >
                    <User size={15} weight="bold" style={{ color: "var(--mint)" }} />
                    <span>Account</span>
                  </Link>
                )}

                <HamburgerMenuButton
                  open={menuDrawerOpen}
                  variant="desktop"
                  label={copy.menuButton}
                  buttonRef={desktopMenuBtnRef}
                  onClick={() => {
                    activeMenuTriggerRef.current = desktopMenuBtnRef.current;
                    setMenuDrawerOpen((v) => !v);
                  }}
                />
              </nav>
            </div>
          </div>

        {/* ================= MOBILE NAVBAR (< 768px) ================= */}
        <div className="mobile-navbar-inner">
          <div className="mobile-top-row">
            <div className="mobile-left-cluster">
              <Link href="/" aria-label="tick8's home" className="mobile-brand-link">
                <Image
                  src="/assets/brand/logo-teal.svg"
                  width={72}
                  height={26}
                  alt="tick8's"
                  style={{
                    width: "100%",
                    height: "26px",
                    objectFit: "contain",
                    objectPosition: "left center",
                  }}
                  priority
                />
              </Link>

              <span className="mobile-nav-divider" aria-hidden="true" />

              <button
                type="button"
                className="mobile-location-btn"
                aria-label={`Change district, currently ${district}, Bihar`}
                aria-haspopup="dialog"
                aria-expanded={districtModalOpen}
                onClick={(e) => {
                  lastTriggerRef.current = e.currentTarget;
                  setDistrictModalOpen(true);
                }}
              >
                <MapPin size={17} weight="fill" className="mobile-pin-icon" aria-hidden="true" />
                <span className="mobile-location-stack">
                  <span className="mobile-location-title-row">
                    <span className="mobile-pin-text">{district}</span>
                    <CaretDown size={11} weight="bold" className="mobile-pin-caret" aria-hidden="true" />
                  </span>
                  <span className="mobile-pin-sub">
                    {activeDistrictMeta.note}, Bihar
                  </span>
                </span>
              </button>
            </div>

            <div className="mobile-right-actions">
              {clerkEnabled ? (
                <>
                  <Show when="signed-in">
                    <Link
                      href="/profile"
                      aria-label="Open your profile and account"
                      className={`mobile-avatar-btn ${
                        pathname.startsWith("/profile") ? "is-active" : ""
                      }`}
                    >
                      <span className="mobile-avatar-circle">
                        <Image
                          src={session.avatarUrl || "/assets/brand/user_avatar.png"}
                          width={34}
                          height={34}
                          alt=""
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                        />
                      </span>
                    </Link>
                  </Show>
                  <Show when="signed-out">
                    <Link
                      href={buildSignInUrl(pathname && pathname !== "/" ? pathname : undefined)}
                      aria-label="Sign in to your account"
                      className="mobile-avatar-btn"
                    >
                      <span className="mobile-avatar-circle is-guest">
                        <User size={17} weight="bold" aria-hidden="true" />
                      </span>
                    </Link>
                  </Show>
                </>
              ) : (
                <Link
                  href="/profile"
                  aria-label="Open your account and receipts"
                  className={`mobile-avatar-btn ${
                    pathname.startsWith("/profile") ? "is-active" : ""
                  }`}
                >
                  <span className="mobile-avatar-circle is-guest">
                    <User size={17} weight="bold" aria-hidden="true" />
                  </span>
                </Link>
              )}

              <HamburgerMenuButton
                open={menuDrawerOpen}
                variant="mobile"
                label={copy.menuButton}
                buttonRef={mobileMenuBtnRef}
                onClick={() => {
                  activeMenuTriggerRef.current = mobileMenuBtnRef.current;
                  setMenuDrawerOpen((v) => !v);
                }}
              />
            </div>
          </div>

          <form
            role="search"
            onSubmit={handleMobileSearchSubmit}
            className="mobile-search-form"
            autoComplete="off"
          >
            <MagnifyingGlass
              size={17}
              weight="bold"
              className="mobile-search-icon"
              aria-hidden="true"
            />
            <input
              ref={mobileSearchRef}
              type="search"
              inputMode="search"
              value={mobileSearchQuery}
              onChange={(e) => setMobileSearchQuery(e.target.value)}
              placeholder="Search events, artists, or venues..."
              aria-label="Search events, artists, or venues"
              className="mobile-search-input"
              suppressHydrationWarning
            />
            {mobileSearchQuery.length > 0 && (
              <button
                type="button"
                className="mobile-search-clear"
                aria-label="Clear search query"
                onClick={() => {
                  setMobileSearchQuery("");
                  mobileSearchRef.current?.focus();
                }}
              >
                <X size={14} weight="bold" aria-hidden="true" />
              </button>
            )}
          </form>
        </div>
      </header>

      {portalReady && (
        <>
          <LocationSelectorModal
            open={districtModalOpen}
            activeDistrict={district}
            onSelectDistrict={chooseDistrict}
            onClose={closeModals}
          />
          <HamburgerMenuDrawer
            open={menuDrawerOpen}
            onClose={() => setMenuDrawerOpen(false)}
            onOpenLocationModal={() => {
              lastTriggerRef.current = activeMenuTriggerRef.current;
              setDistrictModalOpen(true);
            }}
            triggerRef={activeMenuTriggerRef}
            clerkEnabled={clerkEnabled}
          />
        </>
      )}

      <style>{`
        .site-header {
          position: relative;
          z-index: 50;
          background: transparent;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          width: 100%;
        }

        .desktop-navbar-inner {
          width: 100%;
          padding: 0 28px;
          min-height: 64px;
          display: flex;
          align-items: stretch;
          justify-content: space-between;
          gap: 20px;
        }

        .desktop-left-section {
          display: flex;
          align-items: stretch;
          gap: 16px;
          flex-shrink: 0;
        }

        .desktop-brand-link {
          display: flex;
          align-items: center;
          align-self: center;
          width: 100px;
          height: 36px;
          flex-shrink: 0;
        }

        .desktop-nav-divider {
          width: 1px;
          align-self: stretch;
          background: rgba(255, 255, 255, 0.08);
          flex-shrink: 0;
        }

        .desktop-location-btn {
          display: flex;
          align-items: center;
          align-self: center;
          gap: 9px;
          background: transparent;
          border: none;
          padding: 6px 8px;
          border-radius: 8px;
          color: #FFFFFF;
          cursor: pointer;
          text-align: left;
          transition: background 150ms ease;
          flex-shrink: 0;
          min-height: 44px;
        }

        .desktop-location-btn:hover {
          background: rgba(255, 255, 255, 0.04);
        }

        .location-text-stack {
          display: flex;
          flex-direction: column;
          line-height: 1.18;
        }

        .location-primary-label {
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          color: #FFFFFF;
          font-size: 13.5px;
          font-weight: 700;
          letter-spacing: -0.01em;
        }

        .location-sub-label {
          font-size: 11px;
          color: var(--muted);
          font-weight: 400;
          margin-top: 1px;
        }

        .desktop-right-cluster {
          display: flex;
          align-items: center;
          align-self: center;
          justify-content: flex-end;
          gap: 16px;
          flex: 1;
          min-width: 0;
        }

        .desktop-center-search {
          flex: 1 1 auto;
          min-width: 220px;
          display: flex;
          align-items: center;
        }

        .desktop-nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .desktop-account-btn {
          min-height: 44px;
          padding: 0 14px;
          border-radius: 8px;
          background: #121a2b;
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #F0F4F8;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          text-decoration: none;
          cursor: pointer;
          transition: border-color 150ms ease, background-color 150ms ease;
        }

        .desktop-account-btn:hover,
        .desktop-account-active {
          border-color: rgba(0, 255, 163, 0.5);
          background: rgba(0, 255, 163, 0.1);
          color: #FFFFFF;
        }

        .t8-hamburger-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 44px;
          min-width: 44px;
          padding: 0 12px;
          border-radius: 8px;
          background: transparent;
          border: 1px solid transparent;
          color: var(--muted, #8b9bb4);
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 600;
          cursor: pointer;
          flex-shrink: 0;
          touch-action: manipulation;
          transition: color 150ms ease, background 150ms ease, border-color 150ms ease;
        }

        .t8-hamburger-btn:hover,
        .t8-hamburger-btn:focus-visible,
        .t8-hamburger-btn.is-open {
          color: #ffffff;
          background: rgba(255, 255, 255, 0.06);
        }

        .t8-hamburger-bars {
          width: 17px;
          height: 13px;
          position: relative;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          flex-shrink: 0;
        }

        .t8-bar {
          display: block;
          width: 100%;
          height: 2px;
          border-radius: 2px;
          background: currentColor;
          transform-origin: center;
          transition: transform 200ms cubic-bezier(0.22, 1, 0.36, 1), opacity 160ms ease, width 200ms ease;
        }

        .t8-bar-2 {
          width: 72%;
          align-self: flex-end;
        }

        .t8-hamburger-btn.is-open .t8-bar-1 {
          transform: translateY(5.5px) rotate(45deg);
        }

        .t8-hamburger-btn.is-open .t8-bar-2 {
          opacity: 0;
          width: 100%;
        }

        .t8-hamburger-btn.is-open .t8-bar-3 {
          transform: translateY(-5.5px) rotate(-45deg);
        }

        .mobile-navbar-inner {
          display: none;
        }

        @media (max-width: 1024px) {
          .desktop-navbar-inner {
            padding: 0 18px;
            gap: 12px;
          }
          .desktop-left-section {
            gap: 10px;
          }
          .desktop-right-cluster {
            gap: 10px;
          }
          .desktop-center-search {
            min-width: 150px;
          }
          .desktop-nav-actions {
            gap: 8px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .desktop-account-btn,
          .t8-hamburger-btn,
          .t8-bar {
            transition: none;
          }
        }

        @media (max-width: 768px) {
          .site-header {
            border-bottom: 0;
          }

          .desktop-navbar-inner {
            display: none !important;
          }

          .mobile-navbar-inner {
            display: flex !important;
            flex-direction: column;
            width: 100%;
            padding: max(6px, env(safe-area-inset-top, 0px)) 14px 10px;
            gap: 8px;
          }

          .mobile-top-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 8px;
            min-height: 46px;
          }

          .mobile-left-cluster {
            display: flex;
            align-items: center;
            gap: 10px;
            min-width: 0;
            flex: 1;
          }

          .mobile-brand-link {
            width: 68px;
            min-height: 44px;
            display: flex;
            align-items: center;
            flex-shrink: 0;
          }

          .mobile-nav-divider {
            width: 1px;
            height: 22px;
            background: rgba(255, 255, 255, 0.12);
            flex-shrink: 0;
          }

          .mobile-location-btn {
            display: inline-flex;
            align-items: center;
            gap: 7px;
            background: transparent;
            border: 0;
            border-radius: 8px;
            padding: 4px 6px 4px 2px;
            min-height: 44px;
            min-width: 0;
            max-width: 100%;
            color: #F0F4F8;
            cursor: pointer;
            text-align: left;
            touch-action: manipulation;
            user-select: none;
            transition: background-color 140ms ease;
          }

          .mobile-location-btn:hover,
          .mobile-location-btn:active {
            background: rgba(255, 255, 255, 0.05);
          }

          .mobile-pin-icon {
            color: var(--mint, #00FFA3);
            flex-shrink: 0;
          }

          .mobile-location-stack {
            display: flex;
            flex-direction: column;
            min-width: 0;
            line-height: 1.18;
          }

          .mobile-location-title-row {
            display: inline-flex;
            align-items: center;
            gap: 4px;
            min-width: 0;
          }

          .mobile-pin-text {
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: 14.5px;
            font-weight: 700;
            color: #F0F4F8;
            letter-spacing: -0.015em;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .mobile-pin-caret {
            color: #8B9BB4;
            flex-shrink: 0;
          }

          .mobile-pin-sub {
            font-family: var(--font-body, "Inter", sans-serif);
            font-size: 11px;
            font-weight: 400;
            color: #8B9BB4;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
            margin-top: 1px;
          }

          .mobile-right-actions {
            display: flex;
            align-items: center;
            gap: 2px;
            flex-shrink: 0;
          }

          .mobile-avatar-btn {
            width: 44px;
            height: 44px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            border-radius: 999px;
            touch-action: manipulation;
            text-decoration: none;
          }

          .mobile-avatar-circle {
            width: 34px;
            height: 34px;
            border-radius: 999px;
            overflow: hidden;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            background: #121a2b;
            border: 1px solid rgba(255, 255, 255, 0.16);
            color: #F0F4F8;
            transition: border-color 150ms ease, background-color 150ms ease;
          }

          .mobile-avatar-btn.is-active .mobile-avatar-circle,
          .mobile-avatar-btn:hover .mobile-avatar-circle {
            border-color: var(--mint, #00FFA3);
            background: rgba(0, 255, 163, 0.12);
          }

          .t8-hamburger-mobile {
            min-height: 44px;
            min-width: 44px;
            padding: 0 8px;
            gap: 6px;
            font-size: 12.5px;
            border-radius: 8px;
            background: transparent;
            border: 1px solid transparent;
            color: #CBD5E1;
          }

          .t8-hamburger-mobile:hover,
          .t8-hamburger-mobile:focus-visible,
          .t8-hamburger-mobile.is-open {
            color: #ffffff;
            background: rgba(255, 255, 255, 0.06);
          }

          .mobile-search-form {
            display: flex;
            align-items: center;
            gap: 8px;
            width: 100%;
            height: 44px;
            padding: 0 4px 0 12px;
            border-radius: 10px;
            background: #121a2b;
            border: 1px solid rgba(255, 255, 255, 0.12);
            transition: border-color 150ms ease, box-shadow 150ms ease;
          }

          .mobile-search-form:focus-within {
            border-color: var(--mint, #00FFA3);
            box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.14);
          }

          .mobile-search-icon {
            color: #8B9BB4;
            flex-shrink: 0;
            transition: color 150ms ease;
          }

          .mobile-search-form:focus-within .mobile-search-icon {
            color: var(--mint, #00FFA3);
          }

          .mobile-search-input,
          .mobile-search-input:focus,
          .mobile-search-input:focus-visible {
            flex: 1;
            min-width: 0;
            height: 100%;
            background: transparent;
            border: 0 !important;
            outline: none !important;
            box-shadow: none !important;
            font-family: var(--font-body, "Inter", sans-serif);
            font-size: 16px;
            color: #F0F4F8;
            padding: 0;
          }

          .mobile-search-input::placeholder {
            font-size: 13.5px;
            color: #8B9BB4;
            opacity: 1;
          }

          .mobile-search-input::-webkit-search-cancel-button {
            -webkit-appearance: none;
          }

          .mobile-search-clear {
            width: 44px;
            height: 44px;
            margin-right: -4px;
            border-radius: 8px;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            color: #8B9BB4;
            flex-shrink: 0;
          }

          .mobile-search-clear:hover {
            color: #F0F4F8;
            background: rgba(255, 255, 255, 0.08);
          }
        }

        @media (max-width: 390px) {
          .mobile-navbar-inner {
            padding: max(6px, env(safe-area-inset-top, 0px)) 12px 10px;
          }
          .mobile-left-cluster {
            gap: 8px;
          }
          .mobile-brand-link {
            width: 62px;
          }
          .mobile-pin-text {
            font-size: 14px;
          }
          .t8-hamburger-mobile .t8-hamburger-label {
            position: absolute;
            width: 1px;
            height: 1px;
            overflow: hidden;
            clip: rect(0 0 0 0);
          }
        }
      `}</style>
    </>
  );
}
