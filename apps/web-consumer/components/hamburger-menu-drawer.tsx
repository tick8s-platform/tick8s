"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type RefObject,
} from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft,
  Bell,
  CaretLeft,
  CaretRight,
  ChartBar,
  ChatCircleDots,
  Check,
  Compass,
  CreditCard,
  Crown,
  GearSix,
  Gift,
  Globe,
  HandHeart,
  Heart,
  Info,
  LockSimple,
  MapPin,
  QrCode,
  Scales,
  Storefront,
  Tag,
  Ticket,
  Trash,
  UserCircle,
  Vault,
  X,
} from "@phosphor-icons/react";
import { useDistrict } from "../lib/district-context";
import { Button } from "@/components/ui/button";
import { buildSignInUrl, useClerkSession } from "../lib/clerk-session-context";
import {
  usePreferences,
  type AppLanguage,
} from "../lib/preferences-context";
import {
  DEFAULT_USER_PROFILE,
  derivePassesFromOrders,
  loadLocalOrders,
  loadLocalProfile,
  loadSavedEventIds,
  readAllOfflinePasses,
  saveLocalProfile,
} from "../lib/profile-store";
import type { UserProfile } from "./profile/profile-types";

type DrawerView =
  | "root"
  | "inbox"
  | "bookings"
  | "explore"
  | "settings"
  | "notifications"
  | "language"
  | "legal"
  | "locked";

interface LockedFeatureInfo {
  title: string;
  description: string;
  redirectPath: string;
}

const VIEW_TITLES: Record<DrawerView, string> = {
  root: "",
  inbox: "Notifications",
  bookings: "My Bookings & Passes",
  explore: "Explore Events",
  settings: "Accounts & Settings",
  notifications: "Notifications",
  language: "App Language",
  legal: "Legal & Compliance",
  locked: "Sign In Required",
};

interface InboxNotification {
  id: string;
  title: string;
  detail: string;
  href: string;
}

const EXPLORE_ITEMS = [
  { label: "Home Feed", sub: "Trending events and city highlights", href: "/" },
  { label: "Search Events", sub: "Filter by date, price, and venue", href: "/search" },
  { label: "Music & Concerts", sub: "Live bands, folk collectives, and DJ nights", href: "/search?category=music" },
  { label: "Dandiya Nights", sub: "Festive garba and open-air grounds", href: "/search?category=dandiya" },
  { label: "College Fests", sub: "Campus culture, pro-shows, and mixers", href: "/search?category=fests" },
  { label: "Stand-Up Comedy", sub: "Touring comics and open mics", href: "/search?category=comedy" },
  { label: "Sports & Tournaments", sub: "Local leagues and stadium fixtures", href: "/search?category=sports" },
  { label: "Theatre & Arts", sub: "Stage plays, poetry, and storytelling", href: "/search?category=theatre" },
] as const;

const LANGUAGE_OPTIONS: readonly {
  code: AppLanguage;
  label: string;
  nativeNote: string;
}[] = [
  { code: "en", label: "English", nativeNote: "Default interface language" },
  { code: "hi", label: "हिन्दी (Hindi)", nativeNote: "देवनागरी नेविगेशन और मेनू" },
  { code: "hinglish", label: "Hinglish", nativeNote: "Conversational regional mix" },
];

export interface HamburgerMenuButtonProps {
  open: boolean;
  onClick: () => void;
  buttonRef?: RefObject<HTMLButtonElement | null>;
  variant?: "desktop" | "mobile";
  label?: string;
}

export function HamburgerMenuButton({
  open,
  onClick,
  buttonRef,
  variant = "desktop",
  label = "Menu",
}: HamburgerMenuButtonProps) {
  return (
    <button
      ref={buttonRef}
      type="button"
      className={
        variant === "mobile"
          ? `t8-hamburger-btn t8-hamburger-mobile ${open ? "is-open" : ""}`
          : `t8-hamburger-btn t8-hamburger-desktop ${open ? "is-open" : ""}`
      }
      aria-label={open ? "Close navigation menu" : "Open navigation menu"}
      aria-expanded={open}
      aria-controls="tick8s-hamburger-drawer"
      aria-haspopup="dialog"
      onClick={onClick}
    >
      <span className="t8-hamburger-bars" aria-hidden="true">
        <span className="t8-bar t8-bar-1" />
        <span className="t8-bar t8-bar-2" />
        <span className="t8-bar t8-bar-3" />
      </span>
      <span className="t8-hamburger-label">{label}</span>
    </button>
  );
}

interface HamburgerMenuDrawerProps {
  open: boolean;
  onClose: () => void;
  onOpenLocationModal?: () => void;
  triggerRef: RefObject<HTMLButtonElement | null>;
  clerkEnabled: boolean;
}

export function HamburgerMenuDrawer({
  open,
  onClose,
  triggerRef,
  clerkEnabled,
}: HamburgerMenuDrawerProps) {
  const pathname = usePathname();
  const titleId = useId();
  const panelRef = useRef<HTMLElement | null>(null);
  const prevPathnameRef = useRef(pathname);

  const { district } = useDistrict();
  const session = useClerkSession();
  const {
    language,
    setLanguage,
    copy,
    savedUpis,
    activePromoCode,
  } = usePreferences();

  const [portalReady, setPortalReady] = useState(false);
  const [view, setView] = useState<DrawerView>("root");
  const [lockedFeature, setLockedFeature] = useState<LockedFeatureInfo | null>(null);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [activePassCount, setActivePassCount] = useState(0);
  const [offlineCount, setOfflineCount] = useState(0);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [inboxItems, setInboxItems] = useState<InboxNotification[]>([]);
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<string | null>(null);

  const isGuest = Boolean(clerkEnabled && !session.isSignedIn);
  const isSignedIn = !isGuest;
  const currentSearch =
    typeof window !== "undefined" ? window.location.search : "";
  const currentSignInHref = buildSignInUrl(`${pathname || "/"}${currentSearch}`);

  useEffect(() => setPortalReady(true), []);

  useEffect(() => {
    if (prevPathnameRef.current !== pathname && open) {
      onClose();
    }
    prevPathnameRef.current = pathname;
  }, [pathname, open, onClose]);

  useEffect(() => {
    if (!open) return;
    setView("root");
    setLockedFeature(null);
    if (isGuest) {
      setProfile(DEFAULT_USER_PROFILE);
      setActivePassCount(0);
      setOfflineCount(0);
      setWishlistCount(0);
      setInboxItems([]);
      return;
    }

    setProfile(loadLocalProfile());
    const orders = loadLocalOrders();
    const { activePasses } = derivePassesFromOrders(orders);
    setActivePassCount(activePasses.length);
    setWishlistCount(loadSavedEventIds().length);

    const passNotifications: InboxNotification[] = activePasses.map((p) => ({
      id: `pass-${p.ticketId}`,
      title: `Gate pass ready for ${p.eventTitle}`,
      detail: `${p.venueName} · ${p.dateLabel}`,
      href: `/tickets/${p.ticketId}`,
    }));
    setInboxItems(passNotifications);

    void readAllOfflinePasses().then((items) => setOfflineCount(items.length));
  }, [open, isGuest]);

  const showFeedback = useCallback((msg: string) => {
    setFeedback(msg);
    window.setTimeout(() => {
      setFeedback((cur) => (cur === msg ? null : cur));
    }, 2400);
  }, []);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const viewRef = useRef(view);
  viewRef.current = view;
  const isSignedInRef = useRef(isSignedIn);
  isSignedInRef.current = isSignedIn;

  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        const currentView = viewRef.current;
        if (currentView !== "root") {
          setView(
            currentView === "notifications" ||
              currentView === "legal" ||
              (currentView === "language" && isSignedInRef.current)
              ? "settings"
              : "root",
          );
          return;
        }
        onCloseRef.current();
        triggerRef.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const panel = panelRef.current;
      if (!panel) return;
      const focusable = panel.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      if (focusable.length === 0) return;
      const first = focusable[0]!;
      const last = focusable[focusable.length - 1]!;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const raf = window.requestAnimationFrame(() => {
      panelRef.current?.focus();
    });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = prevOverflow;
      window.cancelAnimationFrame(raf);
    };
  }, [open, triggerRef]);

  function handleClose() {
    onClose();
    window.requestAnimationFrame(() => {
      triggerRef.current?.focus();
    });
  }

  function handleBack() {
    if (
      view === "notifications" ||
      view === "legal" ||
      (view === "language" && isSignedIn)
    ) {
      setView("settings");
      return;
    }
    setLockedFeature(null);
    setView("root");
  }

  function openLockedPrompt(info: LockedFeatureInfo) {
    setLockedFeature(info);
    setView("locked");
  }

  function toggleNotificationPref(
    key: keyof UserProfile["notifications"],
    label: string,
  ) {
    const next: UserProfile = {
      ...profile,
      notifications: {
        ...profile.notifications,
        [key]: !profile.notifications[key],
      },
    };
    setProfile(next);
    saveLocalProfile(next);
    showFeedback(
      `${label} ${next.notifications[key] ? "enabled" : "turned off"}`,
    );
  }

  async function handleSignOut() {
    if (clerkEnabled && session.isSignedIn) {
      handleClose();
      await session.signOut();
      return;
    }
    showFeedback("Signed out of guest session");
  }

  if (!portalReady || !open) return null;

  const fullName = profile.fullName || session.fullName || "";
  const firstName = fullName.trim().split(" ")[0];
  const headerName = isGuest ? copy.guestGreeting : firstName || "Member";
  const avatarSrc =
    session.avatarUrl || profile.avatarUrl || "/assets/brand/user_avatar.png";
  const defaultUpi = savedUpis.find((u) => u.isDefault) ?? savedUpis[0];
  const activeLanguageLabel =
    language === "hi" ? "हिन्दी" : language === "hinglish" ? "Hinglish" : "English";

  return createPortal(
    <div
      className="t8-sb-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) handleClose();
      }}
    >
      <aside
        id="tick8s-hamburger-drawer"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="t8-sb-panel"
      >
        {/* Top Header: BookMyShow-style "Hey!" + Login/Register for guests, profile header when signed in */}
        {view === "root" || view === "inbox" ? (
          <>
            <header className="t8-sb-header">
              <div className="t8-sb-header-left">
                <h2 id={titleId} className="t8-sb-user-name display">
                  {headerName}
                </h2>
                {!isGuest && (
                  <Link
                    href="/profile"
                    onClick={handleClose}
                    className="t8-sb-edit-link"
                  >
                    <span>Edit Profile</span>
                    <CaretRight size={12} weight="bold" aria-hidden="true" />
                  </Link>
                )}
              </div>

              <div className="t8-sb-header-right">
                {!isGuest && (
                  <Link
                    href="/profile"
                    onClick={handleClose}
                    aria-label="Open your profile"
                    className="t8-sb-avatar-link"
                  >
                    <Image
                      src={avatarSrc}
                      width={44}
                      height={44}
                      alt={headerName}
                      className="t8-sb-avatar"
                    />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleClose}
                  className={isGuest ? "t8-sb-close" : "t8-sb-sr-close"}
                  aria-label="Close navigation menu"
                >
                  <X size={18} weight="regular" aria-hidden="true" />
                </button>
              </div>
            </header>

            {isGuest && view === "root" && (
              <div className="t8-sb-guest-banner">
                <div className="t8-sb-guest-badge" aria-hidden="true">
                  <Gift size={20} weight="fill" />
                </div>
                <p className="t8-sb-guest-copy">{copy.guestPromoBanner}</p>
                <Button
                  variant="secondary"
                  size="sm"
                  className="shrink-0 border-primary/45 text-primary hover:border-primary hover:bg-primary/12"
                  render={<Link href={currentSignInHref} onClick={handleClose} />}
                >
                  {copy.loginRegister}
                </Button>
              </div>
            )}
          </>
        ) : (
          <header className="t8-sb-subhead">
            <button
              type="button"
              onClick={handleBack}
              className="t8-sb-back-btn"
              aria-label="Back to menu"
            >
              <ArrowLeft size={18} weight="regular" aria-hidden="true" />
            </button>
            <h2 id={titleId} className="t8-sb-subtitle display">
              {VIEW_TITLES[view]}
            </h2>
            <button
              type="button"
              onClick={handleClose}
              className="t8-sb-close"
              aria-label="Close navigation menu"
            >
              <X size={18} weight="regular" aria-hidden="true" />
            </button>
          </header>
        )}

        {feedback && (
          <div className="t8-sb-toast" role="status">
            <Check size={14} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}

        {view === "inbox" && (
          <div className="t8-sb-inbox-backbar">
            <button
              type="button"
              onClick={() => setView("root")}
              className="t8-sb-inbox-backbtn"
            >
              <CaretLeft size={16} weight="regular" aria-hidden="true" />
              <span>Back</span>
            </button>
          </div>
        )}

        {/* Scrollable Flat List */}
        <nav className="t8-sb-body" aria-label="Tick8s sidebar navigation">
          {view === "root" && (
            <div key="root" className="t8-sb-view">
              <button
                type="button"
                className="t8-sb-row"
                onClick={() => setView("inbox")}
              >
                <Bell size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Notifications</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </button>

              {isGuest ? (
                <button
                  type="button"
                  className="t8-sb-row is-locked"
                  onClick={() =>
                    openLockedPrompt({
                      title: copy.myBookings,
                      description:
                        "Sign in to view past or upcoming bookings, 15-second rotating QR gate passes, and GST invoices.",
                      redirectPath: "/profile?tab=orders",
                    })
                  }
                >
                  <Ticket size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.myBookings}</span>
                    <span className="t8-sb-desc">{copy.myBookingsSub}</span>
                  </span>
                  <LockSimple size={16} weight="regular" className="t8-sb-lock" aria-label="Locked" />
                </button>
              ) : (
                <button
                  type="button"
                  className="t8-sb-row"
                  onClick={() => setView("bookings")}
                >
                  <Ticket size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.myBookings}</span>
                    <span className="t8-sb-desc">{copy.myBookingsSub}</span>
                  </span>
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </button>
              )}

              {isGuest ? (
                <button
                  type="button"
                  className="t8-sb-row is-locked"
                  onClick={() =>
                    openLockedPrompt({
                      title: copy.offlineVault,
                      description:
                        "Sign in to sync your purchased M-tickets and 0 kbps IndexedDB pass vault to your account.",
                      redirectPath: "/profile?tab=orders",
                    })
                  }
                >
                  <Vault size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.offlineVault}</span>
                    <span className="t8-sb-desc">{copy.offlineVaultSub}</span>
                  </span>
                  <LockSimple size={16} weight="regular" className="t8-sb-lock" aria-label="Locked" />
                </button>
              ) : (
                <Link href="/profile?tab=orders" onClick={handleClose} className="t8-sb-row">
                  <Vault size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.offlineVault}</span>
                    <span className="t8-sb-desc">{copy.offlineVaultSub}</span>
                  </span>
                  {offlineCount > 0 && (
                    <span className="t8-sb-val tabular">{offlineCount} cached</span>
                  )}
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </Link>
              )}

              {isGuest ? (
                <button
                  type="button"
                  className="t8-sb-row is-locked"
                  onClick={() =>
                    openLockedPrompt({
                      title: copy.yourWishlist,
                      description:
                        "Sign in to save upcoming shows, follow regional artists, and bookmark favourite venues.",
                      redirectPath: "/profile?tab=wishlist",
                    })
                  }
                >
                  <Heart size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.yourWishlist}</span>
                    <span className="t8-sb-desc">{copy.yourWishlistSub}</span>
                  </span>
                  <LockSimple size={16} weight="regular" className="t8-sb-lock" aria-label="Locked" />
                </button>
              ) : (
                <Link href="/profile?tab=wishlist" onClick={handleClose} className="t8-sb-row">
                  <Heart size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.yourWishlist}</span>
                    <span className="t8-sb-desc">{copy.yourWishlistSub}</span>
                  </span>
                  {wishlistCount > 0 && (
                    <span className="t8-sb-val tabular">{wishlistCount}</span>
                  )}
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </Link>
              )}

              <button
                type="button"
                className="t8-sb-row"
                onClick={() => setView("explore")}
              >
                <Compass size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.exploreEvents}</span>
                  <span className="t8-sb-desc">{copy.exploreEventsSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </button>

              <Link href="/offers" onClick={handleClose} className="t8-sb-row">
                <Tag size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.offersCoupons}</span>
                  <span className="t8-sb-desc">{copy.offersCouponsSub}</span>
                </span>
                {activePromoCode && (
                  <span className="t8-sb-val tabular">{activePromoCode}</span>
                )}
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              {isGuest ? (
                <button
                  type="button"
                  className="t8-sb-row is-locked"
                  onClick={() =>
                    openLockedPrompt({
                      title: copy.rewardsPerks,
                      description:
                        "Sign in to view your Tick8's Superstar status, verify your Student ID (CAMPUS20), and redeem personal rewards.",
                      redirectPath: "/profile?tab=rewards",
                    })
                  }
                >
                  <Crown size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.rewardsPerks}</span>
                    <span className="t8-sb-desc">{copy.rewardsPerksSub}</span>
                  </span>
                  <LockSimple size={16} weight="regular" className="t8-sb-lock" aria-label="Locked" />
                </button>
              ) : (
                <Link href="/profile?tab=rewards" onClick={handleClose} className="t8-sb-row">
                  <Crown size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.rewardsPerks}</span>
                    <span className="t8-sb-desc">{copy.rewardsPerksSub}</span>
                  </span>
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </Link>
              )}

              <Link href="/social" onClick={handleClose} className="t8-sb-row">
                <HandHeart size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.socialTick8s}</span>
                  <span className="t8-sb-desc">{copy.socialTick8sSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link href="/host" onClick={handleClose} className="t8-sb-row">
                <Storefront size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.switchToHost}</span>
                  <span className="t8-sb-desc">{copy.switchToHostSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link href="/host/dashboard" onClick={handleClose} className="t8-sb-row">
                <ChartBar size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.hostDashboard}</span>
                  <span className="t8-sb-desc">{copy.hostDashboardSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link href="/help#concierge" onClick={handleClose} className="t8-sb-row">
                <ChatCircleDots size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.helpSupport}</span>
                  <span className="t8-sb-desc">{copy.helpSupportSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              {isGuest ? (
                <button
                  type="button"
                  className="t8-sb-row is-locked"
                  onClick={() =>
                    openLockedPrompt({
                      title: copy.accountSettings,
                      description:
                        "Sign in to manage personal profile details, saved UPI handles, WhatsApp pass alerts, devices, and preferences.",
                      redirectPath: "/profile",
                    })
                  }
                >
                  <GearSix size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.accountSettings}</span>
                    <span className="t8-sb-desc">{copy.accountSettingsSub}</span>
                  </span>
                  <LockSimple size={16} weight="regular" className="t8-sb-lock" aria-label="Locked" />
                </button>
              ) : (
                <button
                  type="button"
                  className="t8-sb-row"
                  onClick={() => setView("settings")}
                >
                  <GearSix size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{copy.accountSettings}</span>
                    <span className="t8-sb-desc">{copy.accountSettingsSub}</span>
                  </span>
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </button>
              )}

              <button
                type="button"
                className="t8-sb-row"
                onClick={() => setView("language")}
              >
                <Globe size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.appLanguage}</span>
                  <span className="t8-sb-desc">{copy.appLanguageSub}</span>
                </span>
                <span className="t8-sb-val">{activeLanguageLabel}</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </button>

              <Link href="/about" onClick={handleClose} className="t8-sb-row">
                <Info size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">{copy.aboutTick8s}</span>
                  <span className="t8-sb-desc">{copy.aboutTick8sSub}</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>
            </div>
          )}

          {view === "inbox" && (
            <div key="inbox" className="t8-sb-view">
              {isGuest ? (
                <div className="t8-sb-locked-card">
                  <span className="t8-sb-locked-ico" aria-hidden="true">
                    <LockSimple size={20} weight="fill" />
                  </span>
                  <h3 className="display t8-sb-locked-title">
                    Personal &amp; WhatsApp Booking Alerts
                  </h3>
                  <p className="t8-sb-locked-desc">
                    Sign in to receive account-linked ticket confirmations, 15-minute seat hold reminders, and WhatsApp gate updates.
                  </p>
                  <Button
                    variant="default"
                    size="xl"
                    className="w-full"
                    render={
                      <Link
                        href={buildSignInUrl("/profile?tab=notifications")}
                        onClick={handleClose}
                      />
                    }
                  >
                    {copy.loginRegister}
                  </Button>
                </div>
              ) : (() => {
                const visible = inboxItems.filter(
                  (item) => !dismissedIds.includes(item.id),
                );
                if (visible.length === 0) {
                  return (
                    <div className="t8-sb-empty-inbox">
                      No notifications
                    </div>
                  );
                }
                return (
                  <>
                    {visible.map((item) => (
                      <Link
                        key={item.id}
                        href={item.href}
                        onClick={handleClose}
                        className="t8-sb-row"
                      >
                        <Bell
                          size={20}
                          weight="regular"
                          className="t8-sb-ico"
                          style={{ color: "var(--mint)" }}
                          aria-hidden="true"
                        />
                        <span className="t8-sb-text">
                          <span className="t8-sb-title">{item.title}</span>
                          <span className="t8-sb-desc">{item.detail}</span>
                        </span>
                        <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                      </Link>
                    ))}
                    <div className="t8-sb-inbox-clear">
                      <button
                        type="button"
                        onClick={() =>
                          setDismissedIds(inboxItems.map((item) => item.id))
                        }
                        className="t8-sb-clear-link"
                      >
                        Clear all notifications
                      </button>
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {view === "bookings" && (
            <div key="bookings" className="t8-sb-view">
              <Link
                href="/profile?tab=orders"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <QrCode size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Active QR Tickets</span>
                  <span className="t8-sb-desc">15s rotating gate passes &amp; receipts</span>
                </span>
                <span className="t8-sb-val tabular">{activePassCount}</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link href="/profile?tab=orders" onClick={handleClose} className="t8-sb-row">
                <Vault size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Offline Vault</span>
                  <span className="t8-sb-desc">0 kbps IndexedDB pass cache</span>
                </span>
                <span className="t8-sb-val tabular">{offlineCount} cached</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=wishlist"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <Heart size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Your Wishlist</span>
                  <span className="t8-sb-desc">Saved shows &amp; upcoming drops</span>
                </span>
                <span className="t8-sb-val tabular">{wishlistCount}</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>
            </div>
          )}

          {view === "explore" && (
            <div key="explore" className="t8-sb-view">
              {EXPLORE_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={handleClose}
                  className="t8-sb-row"
                >
                  <span className="t8-sb-text">
                    <span className="t8-sb-title">{item.label}</span>
                    <span className="t8-sb-desc">{item.sub}</span>
                  </span>
                  <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}

          {view === "settings" && (
            <div key="settings" className="t8-sb-view">
              <Link
                href="/profile?tab=profile"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <UserCircle size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Profile &amp; Identity</span>
                  <span className="t8-sb-desc">Name, phone, email, avatar &amp; OTP login</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=notifications"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <Bell size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Notifications</span>
                  <span className="t8-sb-desc">WhatsApp passes, push alerts &amp; reminders</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=payments"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <CreditCard size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Saved UPI &amp; Payments</span>
                  <span className="t8-sb-desc">1-tap checkout methods</span>
                </span>
                {defaultUpi && (
                  <span className="t8-sb-val tabular">{defaultUpi.appLabel}</span>
                )}
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=location"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <MapPin size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">My Location / Campus Hub</span>
                  <span className="t8-sb-desc">Active region switcher</span>
                </span>
                <span className="t8-sb-val t8-sb-val-mint">{district}</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=language"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <Globe size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">App Language</span>
                  <span className="t8-sb-desc">English, Hindi, Hinglish</span>
                </span>
                <span className="t8-sb-val">{activeLanguageLabel}</span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=legal"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <Scales size={21} weight="regular" className="t8-sb-ico" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Legal &amp; Compliance</span>
                  <span className="t8-sb-desc">Terms, privacy policy &amp; refund guidelines</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=danger"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <Trash size={21} weight="regular" className="t8-sb-ico t8-sb-ico-danger" aria-hidden="true" />
                <span className="t8-sb-text">
                  <span className="t8-sb-title t8-sb-title-danger">Delete Data</span>
                  <span className="t8-sb-desc">DPDP Act 2023 personal data erasure</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>
            </div>
          )}

          {view === "notifications" && (
            <div key="notifications" className="t8-sb-view">
              {(
                [
                  {
                    key: "whatsappPassDelivery",
                    title: "WhatsApp Pass Updates",
                    desc: "Receive QR tickets & entry confirmations on WhatsApp",
                  },
                  {
                    key: "smsFallbackAlerts",
                    title: "Push & SMS Alerts",
                    desc: "Instant fallback alert when network speed drops",
                  },
                  {
                    key: "holdExpiryReminders",
                    title: "Event & Hold Reminders",
                    desc: "15-min checkout hold & 2-hour gate reminders",
                  },
                  {
                    key: "districtDropAlerts",
                    title: "District Drop Alerts",
                    desc: `New show announcements in ${district}`,
                  },
                ] as const
              ).map((item) => {
                const enabled = profile.notifications[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    role="switch"
                    aria-checked={enabled}
                    onClick={() => toggleNotificationPref(item.key, item.title)}
                    className="t8-sb-row"
                  >
                    <span className="t8-sb-text">
                      <span className="t8-sb-title">{item.title}</span>
                      <span className="t8-sb-desc">{item.desc}</span>
                    </span>
                    <span
                      aria-hidden="true"
                      className={`t8-sb-switch ${enabled ? "is-on" : ""}`}
                    >
                      <span className="t8-sb-switch-thumb" />
                    </span>
                  </button>
                );
              })}

              <Link
                href="/profile?tab=notifications"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <span className="t8-sb-text">
                  <span className="t8-sb-title" style={{ color: "var(--mint)" }}>
                    Open full notification settings
                  </span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>
            </div>
          )}

          {view === "language" && (
            <div key="language" className="t8-sb-view">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setLanguage(opt.code);
                      showFeedback(`Language set to ${opt.label}`);
                    }}
                    className="t8-sb-row"
                  >
                    <span className="t8-sb-text">
                      <span className="t8-sb-title">{opt.label}</span>
                      <span className="t8-sb-desc">{opt.nativeNote}</span>
                    </span>
                    {active && (
                      <Check size={18} weight="bold" style={{ color: "var(--mint)", flexShrink: 0 }} aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {view === "legal" && (
            <div key="legal" className="t8-sb-view">
              <Link href="/terms" onClick={handleClose} className="t8-sb-row">
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Terms &amp; Conditions</span>
                  <span className="t8-sb-desc">Inventory holds, TOTP rules &amp; 6–7% fee policy</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link href="/privacy" onClick={handleClose} className="t8-sb-row">
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Privacy Policy</span>
                  <span className="t8-sb-desc">DPDP Act 2023 &amp; 0 kbps local vault policy</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/terms#refunds"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <span className="t8-sb-text">
                  <span className="t8-sb-title">Refund Guidelines</span>
                  <span className="t8-sb-desc">Automated UPI &amp; Razorpay reversal rules</span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>

              <Link
                href="/profile?tab=legal"
                onClick={handleClose}
                className="t8-sb-row"
              >
                <span className="t8-sb-text">
                  <span className="t8-sb-title" style={{ color: "var(--mint)" }}>
                    Export DPDP JSON Archive
                  </span>
                </span>
                <CaretRight size={15} weight="regular" className="t8-sb-chev" aria-hidden="true" />
              </Link>
            </div>
          )}

          {view === "locked" && lockedFeature && (
            <div key="locked" className="t8-sb-view">
              <div className="t8-sb-locked-card">
                <span className="t8-sb-locked-ico" aria-hidden="true">
                  <LockSimple size={22} weight="fill" />
                </span>
                <h3 className="display t8-sb-locked-title">
                  {lockedFeature.title}
                </h3>
                <p className="t8-sb-locked-desc">
                  {lockedFeature.description}
                </p>
                <Button
                  variant="default"
                  size="xl"
                  className="w-full"
                  render={
                    <Link
                      href={buildSignInUrl(lockedFeature.redirectPath)}
                      onClick={handleClose}
                    />
                  }
                >
                  {copy.loginRegister}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleBack}
                >
                  Continue browsing as guest
                </Button>
              </div>
            </div>
          )}
        </nav>

        {/* Pinned Bottom Action Bar */}
        <footer className="t8-sb-footer">
          {isGuest ? (
            <Button
              variant="default"
              size="xl"
              className="w-full"
              render={<Link href={currentSignInHref} onClick={handleClose} />}
            >
              {copy.loginRegister}
            </Button>
          ) : (
            <Button
              type="button"
              variant="destructive-outline"
              size="xl"
              className="w-full"
              onClick={() => void handleSignOut()}
            >
              Sign out
            </Button>
          )}
        </footer>
      </aside>

      <style>{`
        .t8-sb-backdrop {
          position: fixed;
          inset: 0;
          z-index: 320;
          background: rgba(4, 7, 13, 0.68);
          display: flex;
          justify-content: flex-end;
        }

        .t8-sb-panel {
          width: min(380px, 100%);
          height: 100dvh;
          background: #0C121E;
          border-left: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          flex-direction: column;
          outline: none;
          overscroll-behavior: contain;
          box-shadow: -18px 0 44px rgba(0, 0, 0, 0.55);
          animation: t8SbSlideIn 200ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes t8SbSlideIn {
          from {
            opacity: 0;
            transform: translate3d(20px, 0, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .t8-sb-header {
          padding: max(18px, env(safe-area-inset-top, 0px)) 20px 16px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-shrink: 0;
        }

        .t8-sb-header-left {
          display: flex;
          flex-direction: column;
          gap: 3px;
          min-width: 0;
        }

        .t8-sb-user-name {
          font-size: 20px;
          font-weight: 700;
          color: #F0F4F8;
          margin: 0;
          letter-spacing: -0.02em;
          line-height: 1.15;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .t8-sb-edit-link {
          display: inline-flex;
          align-items: center;
          gap: 3px;
          font-size: 13px;
          font-weight: 500;
          color: #8B9BB4;
          width: fit-content;
          transition: color 140ms ease;
        }

        .t8-sb-edit-link:hover {
          color: #F0F4F8;
        }

        .t8-sb-header-right {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-shrink: 0;
        }

        .t8-sb-avatar-link {
          display: block;
          width: 44px;
          height: 44px;
          border-radius: 50%;
          overflow: hidden;
          flex-shrink: 0;
        }

        .t8-sb-avatar {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          object-fit: cover;
          outline: 1px solid oklch(1 0 0 / 0.1);
          outline-offset: -1px;
          display: block;
          border: 1px solid rgba(255, 255, 255, 0.14);
        }

        .t8-sb-sr-close {
          position: absolute;
          width: 1px;
          height: 1px;
          overflow: hidden;
          clip: rect(0 0 0 0);
        }

        .t8-sb-sr-close:focus-visible {
          position: static;
          width: 36px;
          height: 36px;
          clip: auto;
          display: grid;
          place-items: center;
          border-radius: 6px;
          color: #F0F4F8;
          background: rgba(255, 255, 255, 0.08);
        }

        .t8-sb-subhead {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: max(12px, env(safe-area-inset-top, 0px)) 20px 12px;
          min-height: 64px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          flex-shrink: 0;
        }

        .t8-sb-back-btn {
          width: 44px;
          height: 44px;
          margin-left: -10px;
          display: grid;
          place-items: center;
          color: #F0F4F8;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .t8-sb-back-btn:hover {
          background: rgba(255, 255, 255, 0.05);
        }

        .t8-sb-subtitle {
          flex: 1;
          font-size: 16px;
          font-weight: 700;
          color: #F0F4F8;
          margin: 0;
        }

        .t8-sb-close {
          width: 44px;
          height: 44px;
          margin-right: -8px;
          display: grid;
          place-items: center;
          color: #94A3B8;
          border-radius: 8px;
          flex-shrink: 0;
        }

        .t8-sb-close:hover {
          color: #F0F4F8;
          background: rgba(255, 255, 255, 0.05);
        }

        .t8-sb-toast {
          padding: 9px 20px;
          background: rgba(0, 255, 163, 0.08);
          border-bottom: 1px solid rgba(0, 255, 163, 0.2);
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 12px;
          font-weight: 600;
          color: #F0F4F8;
          flex-shrink: 0;
        }

        .t8-sb-inbox-backbar {
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.22);
          flex-shrink: 0;
        }

        .t8-sb-inbox-backbtn {
          width: 100%;
          min-height: 48px;
          padding: 0 20px;
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13.5px;
          font-weight: 500;
          color: #CBD5E1;
          text-align: left;
        }

        .t8-sb-inbox-backbtn:hover {
          background: rgba(255, 255, 255, 0.035);
          color: #F0F4F8;
        }

        .t8-sb-empty-inbox {
          padding: 28px 20px;
          text-align: center;
          font-size: 13.5px;
          color: #8B9BB4;
        }

        .t8-sb-inbox-clear {
          padding: 14px 20px;
          display: flex;
          justify-content: flex-end;
        }

        .t8-sb-clear-link {
          min-height: 44px;
          padding: 0 8px;
          display: inline-flex;
          align-items: center;
          font-size: 12.5px;
          font-weight: 500;
          color: #8B9BB4;
        }

        .t8-sb-clear-link:hover {
          color: #F0F4F8;
        }

        .t8-sb-body {
          flex: 1;
          overflow-y: auto;
        }

        .t8-sb-view {
          animation: t8SbViewIn 180ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        @keyframes t8SbViewIn {
          from {
            opacity: 0;
            transform: translate3d(10px, 0, 0);
          }
          to {
            opacity: 1;
            transform: translate3d(0, 0, 0);
          }
        }

        .t8-sb-row {
          width: 100%;
          min-height: 58px;
          padding: 13px 20px;
          display: flex;
          align-items: center;
          gap: 16px;
          text-align: left;
          white-space: normal;
          border-bottom: 1px solid rgba(255, 255, 255, 0.07);
          background: transparent;
          transition: background 140ms ease;
        }

        .t8-sb-row:hover {
          background: rgba(255, 255, 255, 0.04);
        }

        .t8-sb-row:active {
          transform: none;
          background: rgba(255, 255, 255, 0.06);
        }

        .t8-sb-ico {
          color: #94A3B8;
          flex-shrink: 0;
        }

        .t8-sb-ico-danger {
          color: #F87171;
        }

        .t8-sb-text {
          flex: 1;
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .t8-sb-title {
          font-size: 14.5px;
          font-weight: 500;
          color: #F0F4F8;
          line-height: 1.3;
        }

        .t8-sb-title-danger {
          color: #FCA5A5;
        }

        .t8-sb-desc {
          font-size: 12px;
          color: #8B9BB4;
          line-height: 1.35;
        }

        .t8-sb-val {
          font-size: 12px;
          color: #8B9BB4;
          font-weight: 500;
          flex-shrink: 0;
        }

        .t8-sb-val-mint {
          color: var(--mint, #00FFA3);
        }

        .t8-sb-chev {
          color: #64748B;
          flex-shrink: 0;
        }

        .t8-sb-lock {
          color: #64748B;
          flex-shrink: 0;
        }

        .t8-sb-row.is-locked .t8-sb-ico {
          color: #64748B;
        }

        .t8-sb-row.is-locked .t8-sb-title {
          color: #94A3B8;
        }

        .t8-sb-row.is-locked .t8-sb-desc {
          color: #64748B;
        }

        .t8-sb-guest-banner {
          padding: 14px 20px;
          background: rgba(18, 26, 43, 0.88);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          gap: 12px;
          flex-shrink: 0;
        }

        .t8-sb-guest-badge {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          background: rgba(0, 255, 163, 0.14);
          border: 1px solid rgba(0, 255, 163, 0.32);
          color: var(--mint, #00FFA3);
          flex-shrink: 0;
        }

        .t8-sb-guest-copy {
          flex: 1;
          min-width: 0;
          margin: 0;
          font-size: 13px;
          font-weight: 500;
          line-height: 1.35;
          color: #CBD5E1;
        }

        .t8-sb-guest-login-btn {
          min-height: 36px;
          padding: 0 12px;
          border-radius: 7px;
          border: 1px solid rgba(0, 255, 163, 0.65);
          background: rgba(0, 255, 163, 0.08);
          color: var(--mint, #00FFA3);
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 12.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 140ms ease, border-color 140ms ease;
        }

        .t8-sb-guest-login-btn:hover {
          background: rgba(0, 255, 163, 0.16);
          border-color: var(--mint, #00FFA3);
        }

        .t8-sb-locked-card {
          margin: 20px;
          padding: 22px 18px;
          border-radius: 10px;
          background: rgba(18, 26, 43, 0.72);
          border: 1px solid rgba(255, 255, 255, 0.08);
          display: grid;
          gap: 12px;
          text-align: left;
        }

        .t8-sb-locked-ico {
          width: 40px;
          height: 40px;
          border-radius: 8px;
          display: grid;
          place-items: center;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.28);
          color: var(--mint, #00FFA3);
        }

        .t8-sb-locked-title {
          margin: 0;
          font-size: 17px;
          font-weight: 700;
          color: #F0F4F8;
        }

        .t8-sb-locked-desc {
          margin: 0;
          font-size: 13px;
          line-height: 1.55;
          color: #8B9BB4;
        }

        .t8-sb-locked-back {
          min-height: 40px;
          width: 100%;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          color: #CBD5E1;
          font-size: 13px;
          font-weight: 500;
        }

        .t8-sb-locked-back:hover {
          background: rgba(255, 255, 255, 0.04);
          color: #F0F4F8;
        }

        .t8-sb-switch {
          width: 40px;
          height: 22px;
          border-radius: 999px;
          background: rgba(255, 255, 255, 0.14);
          padding: 2px;
          display: inline-flex;
          align-items: center;
          flex-shrink: 0;
          transition: background 180ms ease;
        }

        .t8-sb-switch.is-on {
          background: var(--mint, #00FFA3);
        }

        .t8-sb-switch-thumb {
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: #F0F4F8;
          transform: translateX(0);
          transition: transform 180ms cubic-bezier(0.22, 1, 0.36, 1), background 180ms ease;
        }

        .t8-sb-switch.is-on .t8-sb-switch-thumb {
          background: #090D16;
          transform: translateX(18px);
        }

        .t8-sb-footer {
          padding: 14px 16px max(16px, env(safe-area-inset-bottom, 0px));
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: #0C121E;
          box-shadow: 0 -8px 24px rgba(0, 0, 0, 0.35);
          flex-shrink: 0;
        }

        .t8-sb-footer-btn {
          width: 100%;
          height: 46px;
          border-radius: 8px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: var(--font-display, "Plus Jakarta Sans", sans-serif);
          font-size: 14.5px;
          font-weight: 600;
          transition: background 140ms ease, border-color 140ms ease;
        }

        .t8-sb-footer-signout {
          border: 1px solid rgba(255, 51, 102, 0.65);
          color: #FF4D79;
          background: transparent;
        }

        .t8-sb-footer-signout:hover {
          background: rgba(255, 51, 102, 0.08);
          border-color: #FF4D79;
        }

        .t8-sb-footer-signin {
          border: 1px solid rgba(0, 255, 163, 0.65);
          color: var(--mint, #00FFA3);
          background: transparent;
        }

        .t8-sb-footer-signin:hover {
          background: rgba(0, 255, 163, 0.08);
          border-color: var(--mint, #00FFA3);
        }

        @media (prefers-reduced-motion: reduce) {
          .t8-sb-panel,
          .t8-sb-view,
          .t8-sb-switch,
          .t8-sb-switch-thumb,
          .t8-sb-row,
          .t8-sb-edit-link,
          .t8-sb-footer-btn {
            animation: none !important;
            transition: none !important;
          }
        }
      `}</style>
    </div>,
    document.body,
  );
}
