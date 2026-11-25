"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Show, UserButton } from "@clerk/nextjs";
import {
  MapPin,
  CaretDown,
  Lightning,
  MagnifyingGlass,
  Ticket,
  User,
} from "@phosphor-icons/react";
import KbdInputGroup from "@/components/ui/kbd-input-group";
import { LocationSelectorModal } from "@/components/location-selector-modal";
import { DISTRICTS, useDistrict } from "@/lib/district-context";

export function DiscoveryNavbar({
  clerkEnabled = false,
}: {
  clerkEnabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { district, setDistrict } = useDistrict();
  const activeDistrictMeta =
    DISTRICTS.find((d) => d.name.toLowerCase() === district.toLowerCase()) ??
    DISTRICTS[0];
  const [districtModalOpen, setDistrictModalOpen] = useState(false);
  const [portalReady, setPortalReady] = useState(false);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => setPortalReady(true), []);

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
              <Link
                href="/help#organizers"
                aria-label="Host an event on tick8's"
                className={`desktop-host-link ${
                  pathname.startsWith("/help") ? "desktop-host-link-active" : ""
                }`}
              >
                Host an Event
              </Link>

              <Link
                href="/search"
                aria-label="Browse events and book tickets"
                className="desktop-book-btn chamfer-pill"
              >
                <span>Book Tickets</span>
                <Lightning size={15} weight="fill" aria-hidden="true" />
              </Link>

              {clerkEnabled ? (
                <>
                  <Show when="signed-in">
                    <UserButton
                      appearance={{
                        elements: {
                          avatarBox: "w-9 h-9 border border-white/15",
                        },
                      }}
                    >
                      <UserButton.MenuItems>
                        <UserButton.Link
                          label="My Passes & GST Invoices"
                          labelIcon={<Ticket size={14} weight="bold" />}
                          href="/profile"
                        />
                      </UserButton.MenuItems>
                    </UserButton>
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
            </nav>
          </div>
        </div>

        {/* ================= MOBILE NAVBAR (< 768px) ================= */}
        <div className="mobile-navbar-inner">
          <Link href="/" aria-label="tick8's home" className="mobile-brand-link">
            <Image
              src="/assets/brand/logo-teal.svg"
              width={88}
              height={32}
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

          <button
            type="button"
            className="mobile-location-pill"
            aria-label={`Change district, currently ${district}, Bihar`}
            aria-haspopup="dialog"
            aria-expanded={districtModalOpen}
            onClick={(e) => {
              lastTriggerRef.current = e.currentTarget;
              setDistrictModalOpen(true);
            }}
          >
            <MapPin size={14} weight="fill" className="mobile-pin-icon" />
            <span className="mobile-pin-text">{district}</span>
          </button>

          <div className="mobile-right-actions">
            <Link
              href="/search"
              className={`mobile-icon-btn ${
                pathname.startsWith("/search") ? "mobile-icon-active" : ""
              }`}
              aria-label="Search events"
            >
              <MagnifyingGlass size={19} weight="bold" />
            </Link>

            <Link
              href="/tickets"
              className={`mobile-icon-btn ${
                pathname.startsWith("/tickets") ? "mobile-icon-active" : ""
              }`}
              aria-label="My passes"
            >
              <Ticket size={19} weight="bold" style={{ color: "var(--mint)" }} />
            </Link>

            <Link
              href="/profile"
              className={`mobile-icon-btn ${
                pathname.startsWith("/profile") ? "mobile-icon-active" : ""
              }`}
              aria-label="Your profile and orders"
            >
              <User size={19} weight="bold" />
            </Link>
          </div>
        </div>
      </header>

      {portalReady && (
        <LocationSelectorModal
          open={districtModalOpen}
          activeDistrict={district}
          onSelectDistrict={chooseDistrict}
          onClose={closeModals}
        />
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
          flex: 0 1 380px;
          min-width: 220px;
          display: flex;
          align-items: center;
        }

        .desktop-nav-actions {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-shrink: 0;
        }

        .desktop-host-link {
          height: 40px;
          padding: 0 8px;
          border-radius: 6px;
          color: var(--muted, #8b9bb4);
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          white-space: nowrap;
          text-decoration: none;
          transition: color 150ms ease;
        }

        .desktop-host-link:hover,
        .desktop-host-link-active {
          color: #f0f4f8;
        }

        .desktop-book-btn {
          height: 42px;
          padding: 0 18px;
          background: var(--mint, #00ffa3);
          color: var(--void, #090d16);
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13.5px;
          font-weight: 700;
          letter-spacing: -0.01em;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          flex-shrink: 0;
          white-space: nowrap;
          text-decoration: none;
          cursor: pointer;
          transition: background 160ms ease, transform 120ms ease;
        }

        .desktop-book-btn:hover {
          background: var(--mint-hover, #1affad);
        }

        .desktop-book-btn:active {
          transform: scale(0.98);
        }

        .desktop-book-btn:focus-visible {
          outline: 2px solid var(--void, #090d16);
          outline-offset: -4px;
        }

        .desktop-account-btn {
          height: 40px;
          padding: 0 14px;
          border-radius: 8px;
          background: rgba(18, 26, 43, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #F0F4F8;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 13px;
          font-weight: 600;
          display: inline-flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
          text-decoration: none;
          cursor: pointer;
          transition: border-color 150ms ease, background 150ms ease;
        }

        .desktop-account-btn:hover,
        .desktop-account-active {
          border-color: rgba(0, 255, 163, 0.5);
          background: rgba(0, 255, 163, 0.1);
          color: #FFFFFF;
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
          .desktop-host-link {
            padding: 0 6px;
            font-size: 13px;
          }
          .desktop-book-btn {
            height: 40px;
            padding: 0 14px;
            font-size: 13px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .desktop-host-link,
          .desktop-book-btn,
          .desktop-account-btn {
            transition: none;
          }
          .desktop-book-btn:active {
            transform: none;
          }
        }

        @media (max-width: 768px) {
          .desktop-navbar-inner {
            display: none !important;
          }

          .mobile-navbar-inner {
            display: flex !important;
            align-items: center;
            justify-content: space-between;
            width: 100%;
            min-height: 60px;
            padding: 6px 12px;
            gap: 8px;
          }

          .mobile-brand-link {
            width: 82px;
            height: 28px;
            display: flex;
            align-items: center;
            flex-shrink: 0;
          }

          .mobile-location-pill {
            display: inline-flex;
            align-items: center;
            gap: 6px;
            background: rgba(18, 26, 43, 0.85);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 8px;
            padding: 6px 12px;
            min-height: 48px;
            color: #FFFFFF;
            cursor: pointer;
            font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
            font-size: 12.5px;
            font-weight: 600;
            touch-action: manipulation;
            user-select: none;
          }

          .mobile-pin-icon {
            color: var(--mint, #00FFA3);
            flex-shrink: 0;
          }

          .mobile-pin-text {
            color: #F0F4F8;
            letter-spacing: -0.01em;
          }

          .mobile-right-actions {
            display: flex;
            align-items: center;
            gap: 6px;
            flex-shrink: 0;
          }

          .mobile-icon-btn {
            width: 48px;
            height: 48px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #F0F4F8;
            background: rgba(18, 26, 43, 0.7);
            border: 1px solid rgba(255, 255, 255, 0.12);
            border-radius: 8px;
            touch-action: manipulation;
            transition: border-color 150ms ease, color 150ms ease, background 150ms ease;
          }

          .mobile-icon-btn:hover,
          .mobile-icon-btn:focus-visible,
          .mobile-icon-active {
            border-color: rgba(0, 255, 163, 0.5);
            background: rgba(0, 255, 163, 0.1);
            color: #FFFFFF;
          }
        }
      `}</style>
    </>
  );
}
