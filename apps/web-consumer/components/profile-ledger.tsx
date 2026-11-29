"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import { isBoneyardBuildMode } from "../lib/boneyard";
import { ProfileLedgerSkeleton, ProfilePassesFallback } from "./skeletons";
import { GuestLockGate } from "./guest-lock-gate";
import { CustomSelect } from "@/components/ui/custom-select";
import {
  ArrowLeft,
  Bell,
  BookmarkSimple,
  CaretRight,
  Check,
  CheckCircle,
  CreditCard,
  Crown,
  DeviceMobile,
  DownloadSimple,
  Eye,
  Globe,
  GraduationCap,
  Heart,
  Info,
  LockKey,
  MapPin,
  PencilSimple,
  Plus,
  QrCode,
  Receipt,
  Scales,
  ShieldCheck,
  SignIn,
  SignOut,
  Storefront,
  Trash,
  Vault,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { DISTRICTS, useDistrict } from "../lib/district-context";
import {
  useClerkSession,
  type ClerkDeviceSession,
} from "../lib/clerk-session-context";
import {
  usePreferences,
  type AppLanguage,
  type SavedUpiMethod,
} from "../lib/preferences-context";
import {
  executeDpdpErasure,
  fetchProfileAndOrders,
  persistUserProfile,
  uploadImageToCloudinary,
} from "../lib/api";
import type { OfflinePassRecord } from "../lib/offline-db";
import { CustomDatePicker } from "./ui/custom-date-picker";
import { getTodayIsoDate } from "./ui/date-time-utils";
import {
  DEFAULT_USER_PROFILE,
  clearAllOfflinePasses,
  computeSha256Hex,
  derivePassesFromOrders,
  loadSavedEventIds,
  markInvoiceCached,
  readAllOfflinePasses,
  saveSavedEventIds,
} from "../lib/profile-store";
import { AvatarCropModal } from "./profile/avatar-crop-modal";
import { GstInvoiceModal } from "./profile/gst-invoice-modal";
import {
  DpdpErasureModal,
  EventMemoryModal,
  StudentVerifyModal,
} from "./profile/profile-modals";
import {
  computeGstBreakdown,
  type OrderStatus,
  type ProfileOrder,
  type ProfilePass,
  type SavedAddress,
  type UserProfile,
} from "./profile/profile-types";
import {
  readLocalArtistStore,
  saveLocalArtistFollow,
  ARTIST_UPDATED_EVENT,
} from "../lib/artist-interactions";
import { artistBySlug, demoEvents, eventById } from "../lib/demo-data";

type AccountTab =
  | "profile"
  | "orders"
  | "devices"
  | "following"
  | "wishlist"
  | "rewards"
  | "notifications"
  | "payments"
  | "location"
  | "language"
  | "legal"
  | "danger";

const VALID_ACCOUNT_TABS = new Set<AccountTab>([
  "profile",
  "orders",
  "devices",
  "following",
  "wishlist",
  "rewards",
  "notifications",
  "payments",
  "location",
  "language",
  "legal",
  "danger",
]);

function parseAccountTabParam(param: string | null): AccountTab | null {
  if (!param) return null;
  if (param === "passes") return "orders";
  return VALID_ACCOUNT_TABS.has(param as AccountTab)
    ? (param as AccountTab)
    : null;
}

const GUEST_TAB_COPY: Record<
  string,
  { title: string; description: string }
> = {
  orders: {
    title: "Sign in to view Your Orders & QR Passes",
    description:
      "Access past and upcoming event bookings, 15-second rotating Ed25519 gate passes, offline pass vault sync, and SAC 9996 GST invoices.",
  },
  passes: {
    title: "Sign in to open your Offline Pass Vault",
    description:
      "Sync your purchased M-tickets and 0 kbps IndexedDB passes directly to your verified Tick8's account.",
  },
  rewards: {
    title: "Sign in to open Personal Rewards & Member Perks",
    description:
      "Verify your Student ID (CAMPUS20), track your Member loyalty milestones, and redeem account-linked vouchers.",
  },
  wishlist: {
    title: "Sign in to view your Saved Wishlist",
    description:
      "Save upcoming shows, bookmark favourite district venues, and sync your watchlist across devices.",
  },
  following: {
    title: "Sign in to manage Followed Artists",
    description:
      "Follow Bihar performers and collectives to get priority drop alerts for their next live shows.",
  },
  payments: {
    title: "Sign in to manage Saved UPI & Payment Modes",
    description:
      "Save 1-tap UPI handles and SAC 9996 GST billing defaults securely to your account.",
  },
  notifications: {
    title: "Sign in to manage WhatsApp & Account Alerts",
    description:
      "Control WhatsApp pass delivery, SMS fallback PINs, and 15-minute seat hold expiry reminders tied to your account.",
  },
  devices: {
    title: "Sign in to inspect Active Devices & Vault",
    description:
      "View active browser sessions, revoke lost devices, and manage your encrypted offline QR pass cache.",
  },
};

const UPI_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z]{2,20}$/;

function splitDisplayName(fullName: string): { firstName: string; lastName: string } {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "", lastName: "" };
  if (parts.length === 1) return { firstName: parts[0]!, lastName: "" };
  return {
    firstName: parts[0]!,
    lastName: parts.slice(1).join(" "),
  };
}

export function ProfileLedger({ clerkEnabled = false }: { clerkEnabled?: boolean }) {
  const { district, setDistrict } = useDistrict();
  const session = useClerkSession();
  const {
    language,
    setLanguage,
    savedUpis,
    addSavedUpi,
    setDefaultUpi,
    removeSavedUpi,
  } = usePreferences();

  const searchParams = useSearchParams();
  const requestedTabParam = searchParams.get("tab");
  const [tab, setTab] = useState<AccountTab>("profile");
  const [boneyardCapture, setBoneyardCapture] = useState(false);
  const [mobileView, setMobileView] = useState<"hub" | "detail">(() =>
    requestedTabParam ? "detail" : "hub",
  );

  useLayoutEffect(() => {
    if (isBoneyardBuildMode()) {
      setBoneyardCapture(true);
    }
  }, []);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_USER_PROFILE);
  const [orders, setOrders] = useState<ProfileOrder[]>([]);
  const [offlinePasses, setOfflinePasses] = useState<OfflinePassRecord[]>([]);
  const [ordersView, setOrdersView] = useState<"all" | "passes" | "orders">("all");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderFilter, setOrderFilter] = useState<"All" | OrderStatus>("All");
  const [followedSlugs, setFollowedSlugs] = useState<string[]>([]);
  const [savedEventIds, setSavedEventIds] = useState<string[]>([]);

  // Inline Personal Details form state (real-time edit + background auto-save)
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [birthday, setBirthday] = useState("");
  const [identity, setIdentity] = useState<"Woman" | "Man" | "">("");
  const [married, setMarried] = useState<"Yes" | "No" | "">("");
  const [personalSyncState, setPersonalSyncState] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const personalSaveTimerRef = useRef<number | null>(null);
  const personalDraftRef = useRef({
    firstName: "",
    lastName: "",
    birthday: "",
    identity: "" as "Woman" | "Man" | "",
    married: "" as "Yes" | "No" | "",
  });

  // In-place Mobile Number & Email Address inline editing
  const [editingContact, setEditingContact] = useState<"phone" | "email" | null>(null);
  const [phoneDraft, setPhoneDraft] = useState("");
  const [phoneBusy, setPhoneBusy] = useState(false);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailDraft, setEmailDraft] = useState("");
  const [emailVerifyId, setEmailVerifyId] = useState<string | null>(null);
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<string | null>(null);

  // Saved Addresses inline composer
  const [addingAddress, setAddingAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrLine, setAddrLine] = useState("");
  const [addrPin, setAddrPin] = useState("");
  const [addrError, setAddrError] = useState<string | null>(null);

  // Saved UPI inline form
  const [upiInput, setUpiInput] = useState("");
  const [upiApp, setUpiApp] = useState<SavedUpiMethod["appLabel"]>("GPay");
  const [upiError, setUpiError] = useState<string | null>(null);
  const [autoApplyDefaultUpi, setAutoApplyDefaultUpi] = useState(true);

  // Modals & Avatar Editor
  const [photoModalOpen, setPhotoModalOpen] = useState(false);
  const [deviceSessions, setDeviceSessions] = useState<ClerkDeviceSession[]>([]);
  const [studentModalOpen, setStudentModalOpen] = useState(false);
  const [erasureModalOpen, setErasureModalOpen] = useState(false);
  const [invoiceOrder, setInvoiceOrder] = useState<ProfileOrder | null>(null);
  const [selectedMemoryPass, setSelectedMemoryPass] = useState<ProfilePass | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((cur) => (cur === msg ? null : cur)), 3000);
  }, []);

  const hydrate = useCallback(async () => {
    if (clerkEnabled && !session.isLoaded) return;
    setLoading(true);
    try {
      const token = session.isSignedIn ? await session.getToken() : null;
      const result = await fetchProfileAndOrders(token);
      const meta = session.unsafeMetadata;
      const metaBirthday =
        typeof meta?.birthday === "string" ? meta.birthday : undefined;
      const metaIdentity =
        meta?.identity === "Woman" || meta?.identity === "Man"
          ? meta.identity
          : undefined;
      const metaMarried =
        meta?.married === "Yes" || meta?.married === "No"
          ? meta.married
          : undefined;
      const metaAddresses = Array.isArray(meta?.savedAddresses)
        ? (meta.savedAddresses as SavedAddress[])
        : undefined;

      const mergedProfile: UserProfile = {
        ...result.profile,
        ...(session.fullName ? { fullName: session.fullName } : {}),
        ...(session.email ? { email: session.email } : {}),
        ...(session.phone ? { phone: session.phone } : {}),
        ...(session.avatarUrl ? { avatarUrl: session.avatarUrl } : {}),
        ...(metaBirthday !== undefined && !result.profile.birthday
          ? { birthday: metaBirthday }
          : {}),
        ...(metaIdentity !== undefined && !result.profile.identity
          ? { identity: metaIdentity }
          : {}),
        ...(metaMarried !== undefined && !result.profile.married
          ? { married: metaMarried }
          : {}),
        ...(metaAddresses !== undefined &&
        (!result.profile.savedAddresses ||
          result.profile.savedAddresses.length === 0)
          ? { savedAddresses: metaAddresses }
          : {}),
      };
      setProfile(mergedProfile);
      const { firstName: fName, lastName: lName } = splitDisplayName(
        mergedProfile.fullName,
      );
      setFirstName(fName);
      setLastName(lName);
      setBirthday(mergedProfile.birthday ?? "");
      setIdentity(mergedProfile.identity ?? "");
      setMarried(mergedProfile.married ?? "");
      personalDraftRef.current = {
        firstName: fName,
        lastName: lName,
        birthday: mergedProfile.birthday ?? "",
        identity: mergedProfile.identity ?? "",
        married: mergedProfile.married ?? "",
      };
      setOrders(result.orders);
      setOfflinePasses(await readAllOfflinePasses());
      if (clerkEnabled && session.isSignedIn) {
        setDeviceSessions(await session.listActiveSessions());
      }
    } finally {
      setLoading(false);
    }
  }, [clerkEnabled, session]);

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    const parsed = parseAccountTabParam(requestedTabParam);
    if (parsed) {
      setTab(parsed);
      setMobileView("detail");
    } else if (!requestedTabParam) {
      setTab("profile");
      setMobileView("hub");
    }
  }, [requestedTabParam]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onPopState = () => {
      const parsed = parseAccountTabParam(
        new URLSearchParams(window.location.search).get("tab"),
      );
      if (parsed) {
        setTab(parsed);
        setMobileView("detail");
      } else {
        setTab("profile");
        setMobileView("hub");
      }
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    const syncFollows = () => {
      const store = readLocalArtistStore();
      setFollowedSlugs([...store.follows]);
    };
    syncFollows();
    setSavedEventIds(loadSavedEventIds());

    try {
      const savedAutoPay = window.localStorage.getItem("tick8s_checkout_autopay");
      if (savedAutoPay === "0") setAutoApplyDefaultUpi(false);
    } catch {
      // Ignore storage access failures
    }

    window.addEventListener(ARTIST_UPDATED_EVENT, syncFollows);
    return () => {
      window.removeEventListener(ARTIST_UPDATED_EVENT, syncFollows);
      if (personalSaveTimerRef.current !== null) {
        window.clearTimeout(personalSaveTimerRef.current);
      }
    };
  }, []);

  const { activePasses, pastPasses } = useMemo(
    () => derivePassesFromOrders(orders),
    [orders],
  );

  const offlineIds = useMemo(
    () => new Set(offlinePasses.map((p) => p.ticketId)),
    [offlinePasses],
  );

  const deviceOnlyPasses = useMemo(() => {
    const knownIds = new Set([
      ...activePasses.map((p) => p.ticketId),
      ...pastPasses.map((p) => p.ticketId),
    ]);
    return offlinePasses.filter((p) => Boolean(p.ticketId) && !knownIds.has(p.ticketId));
  }, [activePasses, pastPasses, offlinePasses]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== "All" && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.title.toLowerCase().includes(q) ||
        order.venueName.toLowerCase().includes(q)
      );
    });
  }, [orders, orderFilter, orderSearch]);

  async function handleSaveProfile(next: UserProfile, customToast?: string) {
    const token = session.isSignedIn ? await session.getToken() : null;
    if (clerkEnabled && session.isSignedIn) {
      await session.updateClerkMetadata({
        phone: next.phone,
        birthday: next.birthday ?? "",
        identity: next.identity ?? "",
        married: next.married ?? "",
        savedAddresses: next.savedAddresses ?? [],
        homeDistrict: next.homeDistrict,
      });
    }
    const saved = await persistUserProfile(next, token);
    setProfile(saved.profile);
    const { firstName: fName, lastName: lName } = splitDisplayName(
      saved.profile.fullName,
    );
    setFirstName(fName);
    setLastName(lName);
    setBirthday(saved.profile.birthday ?? "");
    setIdentity(saved.profile.identity ?? "");
    setMarried(saved.profile.married ?? "");
    if (saved.profile.homeDistrict !== district) {
      setDistrict(saved.profile.homeDistrict);
    }
    showToast(customToast ?? (saved.syncedToApi ? "Profile synced." : "Saved locally."));
  }

  async function handleSaveCroppedAvatar(file: File) {
    if (clerkEnabled && session.isSignedIn) {
      let cloudinaryUrl: string | null = null;
      const token = await session.getToken();
      if (token) {
        try {
          cloudinaryUrl = await uploadImageToCloudinary(file, token, "avatars");
        } catch {
          // Fall back to Clerk image CDN if Cloudinary is not configured yet
        }
      }

      const uploadedUrl = await session.updateClerkAvatar(file);
      const finalUrl = cloudinaryUrl ?? uploadedUrl;
      if (finalUrl) {
        await handleSaveProfile(
          { ...profile, avatarUrl: finalUrl },
          "Profile photo updated.",
        );
      }
      return;
    }

    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error("Could not read cropped image."));
      reader.readAsDataURL(file);
    });
    await handleSaveProfile(
      { ...profile, avatarUrl: dataUrl },
      "Profile photo saved locally.",
    );
  }

  async function handleRemoveAvatar() {
    if (clerkEnabled && session.isSignedIn) {
      await session.updateClerkAvatar(null);
    }
    const nextProfile: UserProfile = { ...profile };
    delete nextProfile.avatarUrl;
    await handleSaveProfile(nextProfile, "Profile photo removed.");
  }

  async function persistPersonalSnapshot(draft: typeof personalDraftRef.current) {
    const fName = draft.firstName.trim();
    const lName = draft.lastName.trim();
    if (fName.length < 1) {
      setPersonalSyncState("error");
      return;
    }
    const combinedName = `${fName} ${lName}`.trim();
    setPersonalSyncState("saving");
    try {
      const token = session.isSignedIn ? await session.getToken() : null;
      if (clerkEnabled && session.isSignedIn) {
        await Promise.all([
          session.updateClerkName(fName, lName),
          session.updateClerkMetadata({
            birthday: draft.birthday.trim(),
            identity: draft.identity,
            married: draft.married,
            savedAddresses: profile.savedAddresses ?? [],
            homeDistrict: profile.homeDistrict,
          }),
        ]);
      }
      const next: UserProfile = {
        ...profile,
        fullName: combinedName,
        birthday: draft.birthday.trim(),
        identity: draft.identity,
        married: draft.married,
      };
      const saved = await persistUserProfile(next, token);
      setProfile(saved.profile);
      setPersonalSyncState("saved");
      window.setTimeout(() => {
        setPersonalSyncState((cur) => (cur === "saved" ? "idle" : cur));
      }, 2000);
    } catch {
      setPersonalSyncState("error");
    }
  }

  function schedulePersonalAutoSave(
    overrides: Partial<typeof personalDraftRef.current>,
    immediate = false,
  ) {
    const merged = {
      ...personalDraftRef.current,
      ...overrides,
    };
    personalDraftRef.current = merged;
    if (personalSaveTimerRef.current !== null) {
      window.clearTimeout(personalSaveTimerRef.current);
      personalSaveTimerRef.current = null;
    }
    if (merged.firstName.trim().length < 1) {
      setPersonalSyncState("idle");
      return;
    }
    setPersonalSyncState("saving");
    if (immediate) {
      void persistPersonalSnapshot(merged);
      return;
    }
    personalSaveTimerRef.current = window.setTimeout(() => {
      personalSaveTimerRef.current = null;
      void persistPersonalSnapshot(personalDraftRef.current);
    }, 520);
  }

  function enterContactEdit(field: "phone" | "email") {
    setPhoneError(null);
    setEmailError(null);
    if (field === "phone") {
      // Strip +91 prefix so user only sees the bare 10-digit number in the box
      const stripped = profile.phone.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10);
      setPhoneDraft(stripped);
    } else {
      setEmailDraft(profile.email);
      setEmailVerifyId(null);
      setEmailOtpCode("");
    }
    setEditingContact(field);
  }

  async function handleSavePhoneInline() {
    const digits = phoneDraft.replace(/\D/g, "").slice(0, 10);
    if (digits.length !== 10) {
      setPhoneError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    const formatted = `+91${digits}`;
    setPhoneError(null);
    if (formatted === profile.phone) {
      setEditingContact(null);
      return;
    }
    setPhoneBusy(true);
    try {
      await handleSaveProfile({ ...profile, phone: formatted }, "Mobile number saved.");
      setEditingContact(null);
    } catch (err) {
      setPhoneError(err instanceof Error ? err.message : "Could not update mobile number.");
    } finally {
      setPhoneBusy(false);
    }
  }

  async function handleSaveEmailInline() {
    const clean = emailDraft.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) {
      setEmailError("Enter a valid email address.");
      return;
    }
    setEmailError(null);
    if (clean === profile.email.toLowerCase()) {
      setEditingContact(null);
      return;
    }
    setEmailBusy(true);
    try {
      if (clerkEnabled && session.isSignedIn && clean !== (session.email ?? "").toLowerCase()) {
        try {
          const id = await session.startEmailOtp(clean);
          setEmailDraft(clean);
          if (!id) {
            await handleSaveProfile({ ...profile, email: clean }, "Email address updated.");
            setEditingContact(null);
          } else {
            setEmailVerifyId(id);
            showToast(`Verification code sent to ${clean}.`);
          }
        } catch (clerkErr) {
          // Clerk email identifier not enabled in Dashboard — save directly to profile store.
          if (
            clerkErr instanceof Error &&
            (clerkErr.message.toLowerCase().includes("email_address is not a valid parameter") ||
              clerkErr.message.toLowerCase().includes("identifier not found"))
          ) {
            await handleSaveProfile({ ...profile, email: clean }, "Email address saved.");
            setEditingContact(null);
          } else {
            throw clerkErr;
          }
        }
      } else {
        await handleSaveProfile({ ...profile, email: clean }, "Email address saved.");
        setEditingContact(null);
      }
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Could not update email.");
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleConfirmEmailOtpInline() {
    if (!emailVerifyId || emailOtpCode.trim().length < 4) {
      setEmailError("Enter the email verification code.");
      return;
    }
    setEmailBusy(true);
    setEmailError(null);
    try {
      await session.verifyEmailOtp(emailVerifyId, emailOtpCode);
      await handleSaveProfile(
        { ...profile, email: emailDraft.trim().toLowerCase() },
        "Email address verified.",
      );
      setEmailVerifyId(null);
      setEmailOtpCode("");
      setEditingContact(null);
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : "Invalid verification code.");
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleUpdatePasswordInline() {
    if (newPassword.length < 8) {
      setPasswordNotice("New password must be at least 8 characters.");
      return;
    }
    setPasswordBusy(true);
    setPasswordNotice(null);
    try {
      await session.updateClerkPassword(
        newPassword,
        session.passwordEnabled ? currentPassword : undefined,
      );
      setCurrentPassword("");
      setNewPassword("");
      setShowPasswordBox(false);
      showToast("Account password updated.");
    } catch (err) {
      setPasswordNotice(err instanceof Error ? err.message : "Could not update password.");
    } finally {
      setPasswordBusy(false);
    }
  }

  async function handleAddAddress(event: React.FormEvent) {
    event.preventDefault();
    const cleanPin = addrPin.replace(/\D/g, "").slice(0, 6);
    if (addrLine.trim().length < 4 || !/^[1-9][0-9]{5}$/.test(cleanPin)) {
      setAddrError("Enter a valid street address and 6-digit Indian pin code.");
      return;
    }
    setAddrError(null);
    const nextAddr: SavedAddress = {
      id: `addr-${Date.now()}`,
      label: addrLabel.trim() || "Home / Campus",
      line: addrLine.trim(),
      pinCode: cleanPin,
    };
    const nextList = [nextAddr, ...(profile.savedAddresses ?? [])];
    await handleSaveProfile(
      { ...profile, savedAddresses: nextList },
      "Saved address added.",
    );
    setAddrLabel("");
    setAddrLine("");
    setAddrPin("");
    setAddingAddress(false);
  }

  async function handleRemoveAddress(id: string) {
    const nextList = (profile.savedAddresses ?? []).filter((a) => a.id !== id);
    await handleSaveProfile(
      { ...profile, savedAddresses: nextList },
      "Address removed.",
    );
  }

  async function handleVerifyStudent(institutionName: string, rollNo: string) {
    await handleSaveProfile(
      {
        ...profile,
        institutionName,
        studentRollNo: rollNo,
        studentVerificationStatus: "verified",
      },
      "Student verification updated.",
    );
  }

  async function handleDownloadDataArchive() {
    const payloadObject = {
      exportedAt: new Date().toISOString(),
      complianceStandard: "Digital Personal Data Protection Act, 2023 (India)",
      profile,
      orders: orders.map((order) => ({
        ...order,
        gstBreakdown: computeGstBreakdown(order),
      })),
      offlineVaultTicketIds: offlinePasses.map((p) => p.ticketId),
    };
    const serialized = JSON.stringify(payloadObject, null, 2);
    const sha256Checksum = await computeSha256Hex(serialized);
    const blob = new Blob(
      [JSON.stringify({ ...payloadObject, sha256Checksum }, null, 2)],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tick8s-dpdp-archive-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    showToast("Signed DPDP archive downloaded.");
  }

  async function handleConfirmErasure() {
    const token = session.isSignedIn ? await session.getToken() : null;
    const cert = await executeDpdpErasure(orders, token);
    await hydrate();
    return cert;
  }

  async function handleToggleNotification(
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
    await handleSaveProfile(
      next,
      `${label} ${next.notifications[key] ? "enabled" : "muted"}.`,
    );
  }

  function handleAddUpi(event: React.FormEvent) {
    event.preventDefault();
    const clean = upiInput.trim().toLowerCase();
    if (!UPI_REGEX.test(clean)) {
      setUpiError("Enter a valid UPI ID (example: aarav@okaxis or 9876543210@ybl).");
      return;
    }
    setUpiError(null);
    addSavedUpi(clean, upiApp);
    setUpiInput("");
    showToast(`Saved ${clean} for 1-tap UPI checkout.`);
  }

  function handleSelectTab(nextTab: AccountTab) {
    setTab(nextTab);
    setMobileView("detail");
    if (typeof window !== "undefined") {
      const nextUrl = `/profile?tab=${nextTab}`;
      if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
        window.history.pushState(null, "", nextUrl);
      }
      if (window.innerWidth <= 900) {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    }
  }

  function handleBackToHub() {
    setMobileView("hub");
    if (typeof window !== "undefined") {
      if (window.location.search) {
        window.history.pushState(null, "", "/profile");
      }
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  const liveFullName = `${firstName} ${lastName}`.trim();
  const displayName =
    liveFullName ||
    profile.fullName ||
    session.fullName ||
    (session.isSignedIn ? "Tick8's Member" : "Guest Attendee");
  const customAvatarUrl = session.avatarUrl || profile.avatarUrl || null;
  const avatarSrc = customAvatarUrl || "/assets/brand/user_avatar.png";
  const totalPasses =
    activePasses.length + pastPasses.length + deviceOnlyPasses.length;
  const savedAddresses = profile.savedAddresses ?? [];

  interface NavEntry {
    id: AccountTab;
    label: string;
    count?: number;
    badge?: string;
    danger?: boolean;
  }

  const navGroups: readonly {
    title: string;
    items: readonly NavEntry[];
  }[] = [
    {
      title: "Account",
      items: [
        { id: "profile", label: "Profile & Security" },
        {
          id: "devices",
          label: "Devices & Vault",
          count: deviceSessions.length > 0 ? deviceSessions.length : offlinePasses.length,
        },
      ],
    },
    {
      title: "Passes & Library",
      items: [
        { id: "orders", label: "Orders & Passes", count: orders.length + totalPasses },
        { id: "rewards", label: "Rewards & Perks" },
        { id: "following", label: "Following Artists", count: followedSlugs.length },
        { id: "wishlist", label: "Saved Wishlist", count: savedEventIds.length },
      ],
    },
    {
      title: "Booking & Checkout",
      items: [
        { id: "payments", label: "UPI & Billing", count: savedUpis.length },
        { id: "location", label: "Campus & Hub", badge: district },
      ],
    },
    {
      title: "Preferences & Privacy",
      items: [
        { id: "notifications", label: "Notifications" },
        {
          id: "language",
          label: "App Language",
          badge:
            language === "hi" ? "हिन्दी" : language === "hinglish" ? "Hinglish" : "English",
        },
        { id: "legal", label: "Legal & DPDP" },
      ],
    },
  ];

  const dangerNavItem: NavEntry = {
    id: "danger",
    label: "Delete Data",
    danger: true,
  };

  const allNavItems: readonly NavEntry[] = [
    ...navGroups.flatMap((group) => group.items),
    dangerNavItem,
  ];

  const activeTabItem = allNavItems.find((item) => item.id === tab);
  const activeTabLabel = activeTabItem?.label ?? "Profile & Security";

  function renderNavIcon(id: AccountTab) {
    if (id === "profile") {
      return (
        <Image
          src={avatarSrc}
          width={20}
          height={20}
          alt=""
          style={{
            width: 20,
            height: 20,
            borderRadius: "50%",
            objectFit: "cover",
          }}
        />
      );
    }
    if (id === "devices") return <DeviceMobile size={17} weight="regular" />;
    if (id === "orders") return <Receipt size={17} weight="regular" />;
    if (id === "rewards") return <Crown size={17} weight="regular" />;
    if (id === "following") return <Heart size={17} weight="regular" />;
    if (id === "wishlist") return <BookmarkSimple size={17} weight="regular" />;
    if (id === "payments") return <CreditCard size={17} weight="regular" />;
    if (id === "location") return <MapPin size={17} weight="regular" />;
    if (id === "notifications") return <Bell size={17} weight="regular" />;
    if (id === "language") return <Globe size={17} weight="regular" />;
    if (id === "legal") return <Scales size={17} weight="regular" />;
    return <Trash size={17} weight="regular" />;
  }

  if (clerkEnabled && !boneyardCapture && !session.isLoaded) {
    return <ProfileLedgerSkeleton />;
  }

  if (clerkEnabled && !boneyardCapture && !session.isSignedIn) {
    const requestedKey = (requestedTabParam ?? "profile").toLowerCase();
    const gateCopy = GUEST_TAB_COPY[requestedKey] ?? {
      title: "Sign in to access your Tick8's Account",
      description:
        "Manage your personal profile, orders & 15s QR passes, saved UPI methods, WhatsApp alerts, favourite venues, and personal rewards.",
    };
    const redirectTarget = requestedTabParam
      ? `/profile?tab=${encodeURIComponent(requestedTabParam)}`
      : "/profile";

    return (
      <div style={{ display: "grid", gap: 20 }}>
        <GuestLockGate
          title={gateCopy.title}
          description={gateCopy.description}
          redirectPath={redirectTarget}
          highlights={[
            {
              label: "Your Orders & 15s Rotating QR Passes",
              detail:
                "Access past & upcoming bookings, 0 kbps Offline Pass Vault sync, and SAC 9996 GST invoices.",
            },
            {
              label: "Accounts, Saved UPI & Devices",
              detail:
                "Manage 1-tap UPI handles, saved addresses, and active browser sessions.",
            },
            {
              label: "WhatsApp Pass Alerts & Personal Rewards",
              detail:
                "Control WhatsApp ticket delivery, Student ID perks (CAMPUS20), and Member loyalty rewards.",
            },
          ]}
          secondaryAction={{ label: "Browse live events", href: "/search" }}
        />
      </div>
    );
  }

  return (
    <Tick8sSkeleton
      name="profile-ledger"
      loading={false}
      select="viewport"
      snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
    >
      <div className="acc-shell" data-mobile-view={mobileView}>
        {toast && (
          <div className="acc-toast" role="status">
            <CheckCircle size={15} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
            <span>{toast}</span>
          </div>
        )}

        {/* Top Workspace Breadcrumb (Desktop) */}
        <nav className="acc-top-breadcrumb" aria-label="Breadcrumb">
          <Link href="/" className="muted acc-crumb-link">
            Home
          </Link>
          <span className="muted" aria-hidden="true">/</span>
          <button
            type="button"
            onClick={handleBackToHub}
            className="muted acc-crumb-btn"
          >
            My Account
          </button>
          <span className="muted" aria-hidden="true">/</span>
          <span style={{ color: "var(--ink)", fontWeight: 500 }}>{activeTabLabel}</span>
        </nav>

        {/* Mobile Section Detail Back Bar (<= 900px, shown when inside a section) */}
        <div className="acc-mobile-detail-bar">
          <button
            type="button"
            onClick={handleBackToHub}
            className="acc-mobile-back-btn"
          >
            <ArrowLeft size={16} weight="bold" aria-hidden="true" />
            <span>My Account</span>
          </button>
          <span className="acc-mobile-detail-title display">
            {activeTabLabel}
          </span>
        </div>

        {/* 2-Column Account & Settings Layout (Full-screen Hub <-> Section Detail on Mobile) */}
        <div className="acc-layout">
          {/* Categorized "My Account" Sidebar (Desktop) / Full-Screen Hub (Mobile) */}
          <aside className="acc-sidebar" aria-label="My Account navigation">
            <div className="acc-sidebar-head">
              <span className="display acc-sidebar-title">My Account</span>
              <Link
                href="/"
                className="acc-sidebar-close"
                aria-label="Close My Account and return to home"
                title="Back to discovery"
              >
                <X size={16} weight="regular" aria-hidden="true" />
              </Link>
            </div>

            <nav className="acc-nav-list" role="tablist" aria-label="Account sections">
              {navGroups.map((group) => (
                <div key={group.title} className="acc-nav-group">
                  <div className="acc-nav-group-label">{group.title}</div>
                  {group.items.map((item) => {
                    const active = tab === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        id={`acc-tab-${item.id}`}
                        aria-selected={active}
                        aria-controls={`acc-panel-${item.id}`}
                        onClick={() => handleSelectTab(item.id)}
                        className={`acc-nav-item ${active ? "is-active" : ""}`}
                      >
                        <span className="acc-nav-icon" aria-hidden="true">
                          {renderNavIcon(item.id)}
                        </span>
                        <span className="acc-nav-label">{item.label}</span>
                        {item.badge ? (
                          <span className="acc-nav-chip" title={item.badge}>
                            {item.badge}
                          </span>
                        ) : typeof item.count === "number" && item.count > 0 ? (
                          <span className="acc-nav-chip tabular">{item.count}</span>
                        ) : null}
                        <CaretRight size={15} weight="bold" className="acc-nav-chevron" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              ))}

              <div className="acc-nav-group acc-nav-group-danger">
                <button
                  type="button"
                  role="tab"
                  id="acc-tab-danger"
                  aria-selected={tab === "danger"}
                  aria-controls="acc-panel-danger"
                  onClick={() => handleSelectTab("danger")}
                  className={`acc-nav-item is-danger ${tab === "danger" ? "is-active" : ""}`}
                >
                  <span className="acc-nav-icon" aria-hidden="true">
                    <Trash size={17} weight="regular" />
                  </span>
                  <span className="acc-nav-label">{dangerNavItem.label}</span>
                  <CaretRight size={15} weight="bold" className="acc-nav-chevron" aria-hidden="true" />
                </button>
              </div>
            </nav>

            <div className="acc-sidebar-foot">
              <Button
                variant="outline"
                size="lg"
                className="w-full"
                render={<Link href="/host/dashboard" />}
              >
                <Storefront size={15} weight="bold" aria-hidden="true" />
                <span>Host Dashboard</span>
              </Button>
              {clerkEnabled && !session.isSignedIn ? (
                <Button
                  type="button"
                  variant="default"
                  size="lg"
                  className="w-full"
                  onClick={session.openSignIn}
                >
                  <SignIn size={15} weight="bold" aria-hidden="true" />
                  <span>Sign in to Tick8&apos;s</span>
                </Button>
              ) : clerkEnabled && session.isSignedIn ? (
                <Button
                  type="button"
                  variant="destructive-outline"
                  size="lg"
                  className="w-full"
                  onClick={() => void session.signOut()}
                >
                  <SignOut size={15} weight="bold" aria-hidden="true" />
                  <span>Sign out</span>
                </Button>
              ) : null}
            </div>
          </aside>

          {/* Right Content Sheet */}
          <div
            className="acc-main-sheet"
            role="tabpanel"
            id={`acc-panel-${tab}`}
            aria-labelledby={`acc-tab-${tab}`}
          >
            {tab === "profile" && (
              <div className="acc-profile-body">
                {/* Large Avatar + Display Name Header */}
                <div className="acc-profile-hero">
                  <button
                    type="button"
                    onClick={() => setPhotoModalOpen(true)}
                    className="acc-avatar-trigger"
                    aria-label="Adjust, change, or remove profile photo"
                    title="Adjust profile photo"
                  >
                    <Image
                      src={avatarSrc}
                      width={92}
                      height={92}
                      alt={displayName}
                      className="acc-hero-avatar"
                    />
                    <span className="acc-avatar-hover-mask" aria-hidden="true">
                      <Eye size={24} weight="bold" />
                    </span>
                  </button>
                  <div className="acc-hero-meta">
                    <h1 className="display acc-hero-name">{displayName}</h1>
                    <div className="acc-hero-sub">
                      <span>{profile.homeDistrict}, Bihar</span>
                      <span>·</span>
                      <button
                        type="button"
                        onClick={() => setStudentModalOpen(true)}
                        className="acc-inline-mint-btn"
                      >
                        <GraduationCap size={14} weight="bold" aria-hidden="true" />
                        <span>
                          {profile.studentVerificationStatus === "verified"
                            ? `Student Verified (${profile.institutionName})`
                            : "Verify Student ID"}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Account Details (True in-place click-to-edit + headless Clerk OTP) */}
                <section className="acc-section" aria-labelledby="sec-account-details">
                  <h2 id="sec-account-details" className="display acc-section-title">
                    Account Details
                  </h2>

                  <div className="acc-two-col">
                    {/* Mobile Number */}
                    <div className="acc-field-group">
                      <div className="acc-field-head">
                        <label htmlFor="acc-inline-phone" className="acc-field-label">
                          Mobile Number
                        </label>
                        {editingContact === "phone" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingContact(null);
                              setPhoneError(null);
                            }}
                            className="acc-edit-trigger"
                            style={{ color: "var(--muted)" }}
                          >
                            Cancel
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => enterContactEdit("phone")}
                            className="acc-edit-trigger"
                          >
                            <PencilSimple size={13} weight="bold" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>

                      {editingContact === "phone" ? (
                        <div className="acc-inline-edit-wrap">
                          <div style={{ display: "flex", gap: 8 }}>
                            <div className="acc-phone-prefix-wrap">
                              <span className="acc-phone-prefix" aria-hidden="true">+91</span>
                              <input
                                id="acc-inline-phone"
                                type="tel"
                                inputMode="numeric"
                                pattern="[0-9]{10}"
                                autoFocus
                                value={phoneDraft}
                                onChange={(e) => {
                                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                                  setPhoneDraft(digits);
                                  if (phoneError) setPhoneError(null);
                                }}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    void handleSavePhoneInline();
                                  } else if (e.key === "Escape") {
                                    setEditingContact(null);
                                    setPhoneError(null);
                                  }
                                }}
                                onBlur={() => {
                                  if (!phoneBusy && `+91${phoneDraft}` === profile.phone) {
                                    setEditingContact(null);
                                  }
                                }}
                                placeholder="98XXXXXXXX"
                                className="acc-input acc-input-editing tabular"
                              />
                            </div>
                            <Button
                              type="button"
                              variant="default"
                              size="lg"
                              loading={phoneBusy}
                              onClick={() => void handleSavePhoneInline()}
                            >
                              Save
                            </Button>
                          </div>

                          {phoneError && (
                            <span style={{ fontSize: 12, color: "#FF6B8F" }} role="alert">
                              {phoneError}
                            </span>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => enterContactEdit("phone")}
                          className="acc-readonly-box"
                          aria-label="Edit mobile number"
                        >
                          <span
                            className={profile.phone ? "tabular" : undefined}
                            style={!profile.phone ? { color: "var(--muted)" } : undefined}
                          >
                            {profile.phone
                              ? `+91 ${profile.phone.replace(/^\+91/, "").replace(/(\d{5})(\d{5})/, "$1 $2")}`
                              : "Click to add mobile number"}
                          </span>
                          {profile.phone && (
                            <Check size={14} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>

                    {/* Email Address */}
                    <div className="acc-field-group">
                      <div className="acc-field-head">
                        <label htmlFor="acc-inline-email" className="acc-field-label">
                          Email Address
                        </label>
                        {editingContact === "email" ? (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingContact(null);
                              setEmailVerifyId(null);
                              setEmailError(null);
                            }}
                            className="acc-edit-trigger"
                            style={{ color: "var(--muted)" }}
                          >
                            Cancel
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => enterContactEdit("email")}
                            className="acc-edit-trigger"
                          >
                            <PencilSimple size={13} weight="bold" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                        )}
                      </div>

                      {editingContact === "email" ? (
                        <div className="acc-inline-edit-wrap">
                          <div style={{ display: "flex", gap: 8 }}>
                            <input
                              id="acc-inline-email"
                              type="email"
                              autoFocus
                              value={emailDraft}
                              onChange={(e) => {
                                setEmailDraft(e.target.value);
                                if (emailError) setEmailError(null);
                              }}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  void handleSaveEmailInline();
                                } else if (e.key === "Escape") {
                                  setEditingContact(null);
                                  setEmailVerifyId(null);
                                  setEmailError(null);
                                }
                              }}
                              onBlur={() => {
                                if (
                                  !emailVerifyId &&
                                  !emailBusy &&
                                  emailDraft.trim().toLowerCase() === profile.email.toLowerCase()
                                ) {
                                  setEditingContact(null);
                                }
                              }}
                              placeholder="name@example.com"
                              className="acc-input acc-input-editing"
                            />
                            <Button
                              type="button"
                              variant="default"
                              size="lg"
                              loading={emailBusy}
                              onClick={() => void handleSaveEmailInline()}
                            >
                              {clerkEnabled &&
                                session.isSignedIn &&
                                emailDraft.trim().toLowerCase() !==
                                  (session.email ?? "").toLowerCase()
                                ? "Send OTP"
                                : "Save"}
                            </Button>
                          </div>

                          {emailVerifyId && (
                            <div style={{ display: "flex", gap: 8 }}>
                              <input
                                type="text"
                                autoFocus
                                value={emailOtpCode}
                                onChange={(e) => setEmailOtpCode(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                    void handleConfirmEmailOtpInline();
                                  }
                                }}
                                placeholder="Email verification code"
                                maxLength={6}
                                className="acc-input acc-input-editing tabular"
                                aria-label="Email OTP verification code"
                              />
                              <Button
                                type="button"
                                variant="default"
                                size="lg"
                                loading={emailBusy}
                                onClick={() => void handleConfirmEmailOtpInline()}
                              >
                                Confirm
                              </Button>
                            </div>
                          )}

                          {emailError && (
                            <span style={{ fontSize: 12, color: "#FF6B8F" }} role="alert">
                              {emailError}
                            </span>
                          )}
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => enterContactEdit("email")}
                          className="acc-readonly-box"
                          aria-label="Edit email address"
                        >
                          <span
                            className="acc-truncate"
                            style={!profile.email ? { color: "var(--muted)" } : undefined}
                          >
                            {profile.email || "Click to add email address"}
                          </span>
                          {profile.email && (
                            <Check size={14} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Sign-In & Security Summary Strip */}
                  <div className="acc-security-strip">
                    <div style={{ display: "grid", gap: 3 }}>
                      <div className="display" style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>
                        Sign-in &amp; Account Security
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        {clerkEnabled && session.isSignedIn
                          ? `Authenticated via Email and Google OAuth${session.passwordEnabled ? " · Password enabled" : ""}`
                          : "Authentication uses Email or Google sign-in. Mobile number is stored for gate passes and alerts only."}
                      </div>
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                      {clerkEnabled && session.isSignedIn ? (
                        <>
                          <button
                            type="button"
                            onClick={() => {
                              setShowPasswordBox((v) => !v);
                              setPasswordNotice(null);
                            }}
                            className="acc-edit-trigger"
                          >
                            <LockKey size={13} weight="bold" aria-hidden="true" />
                            <span>
                              {session.passwordEnabled ? "Change password" : "Set password"}
                            </span>
                          </button>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => handleSelectTab("devices")}
                          >
                            Active sessions
                          </Button>
                        </>
                      ) : clerkEnabled ? (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={session.openSignIn}
                        >
                          Sign in with Email or Google
                        </Button>
                      ) : null}
                    </div>
                  </div>

                  {clerkEnabled && session.isSignedIn && showPasswordBox && (
                    <div className="acc-addr-form">
                      <div className="acc-two-col">
                        {session.passwordEnabled && (
                          <div className="acc-field-group">
                            <label htmlFor="acc-cur-pw" className="acc-field-label">
                              Current Password
                            </label>
                            <input
                              id="acc-cur-pw"
                              type="password"
                              value={currentPassword}
                              onChange={(e) => setCurrentPassword(e.target.value)}
                              placeholder="Current password"
                              className="acc-input"
                            />
                          </div>
                        )}
                        <div className="acc-field-group">
                          <label htmlFor="acc-new-pw" className="acc-field-label">
                            New Password (8+ characters)
                          </label>
                          <input
                            id="acc-new-pw"
                            type="password"
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="New password"
                            className="acc-input"
                          />
                        </div>
                      </div>
                      {passwordNotice && (
                        <div style={{ fontSize: 12, color: "#FF6B8F" }}>{passwordNotice}</div>
                      )}
                      <div style={{ display: "flex", gap: 8, justifyContent: "flex-end" }}>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setShowPasswordBox(false)}
                        >
                          Cancel
                        </Button>
                        <Button
                          type="button"
                          variant="default"
                          size="sm"
                          loading={passwordBusy}
                          onClick={() => void handleUpdatePasswordInline()}
                        >
                          Update password
                        </Button>
                      </div>
                    </div>
                  )}
                </section>

                {/* Personal Details Form (Real-time live edit + automatic background sync) */}
                <section className="acc-section" aria-labelledby="sec-personal-details">
                  <div className="acc-field-head">
                    <h2 id="sec-personal-details" className="display acc-section-title">
                      Personal Details
                    </h2>
                    <span
                      className={`acc-sync-pill ${
                        personalSyncState === "saving"
                          ? "is-saving"
                          : personalSyncState === "saved"
                            ? "is-saved"
                            : personalSyncState === "error"
                              ? "is-error"
                              : ""
                      }`}
                      role="status"
                    >
                      {personalSyncState === "saving"
                        ? "Auto-saving..."
                        : personalSyncState === "saved"
                          ? "Saved"
                          : personalSyncState === "error"
                            ? "First name required"
                            : "Live auto-save active"}
                    </span>
                  </div>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      schedulePersonalAutoSave({}, true);
                    }}
                    className="acc-personal-form"
                  >
                    <div className="acc-two-col">
                      <div className="acc-field-group">
                        <label htmlFor="pf-first-name" className="acc-field-label">
                          First Name <span style={{ color: "var(--crimson)" }}>*</span>
                        </label>
                        <input
                          id="pf-first-name"
                          type="text"
                          value={firstName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFirstName(val);
                            schedulePersonalAutoSave({ firstName: val }, false);
                          }}
                          onBlur={() => {
                            if (firstName.trim().length >= 1) {
                              schedulePersonalAutoSave({ firstName }, true);
                            }
                          }}
                          placeholder="First Name"
                          className="acc-input"
                          required
                        />
                      </div>

                      <div className="acc-field-group">
                        <label htmlFor="pf-last-name" className="acc-field-label">
                          Last Name
                        </label>
                        <input
                          id="pf-last-name"
                          type="text"
                          value={lastName}
                          onChange={(e) => {
                            const val = e.target.value;
                            setLastName(val);
                            schedulePersonalAutoSave({ lastName: val }, false);
                          }}
                          onBlur={() => {
                            if (personalDraftRef.current.firstName.trim().length >= 1) {
                              schedulePersonalAutoSave({ lastName }, true);
                            }
                          }}
                          placeholder="Last Name"
                          className="acc-input"
                        />
                      </div>

                      <div className="acc-field-group">
                        <label htmlFor="pf-birthday" className="acc-field-label">
                          Birthday (Optional)
                        </label>
                        <CustomDatePicker
                          id="pf-birthday"
                          variant="field"
                          label="Birthday"
                          placeholder="Select your birthday"
                          presetMode="birthday"
                          maxDate={getTodayIsoDate()}
                          defaultViewDate="2000-01-01"
                          allowClear
                          value={birthday}
                          onChange={(val) => {
                            setBirthday(val);
                            schedulePersonalAutoSave({ birthday: val }, true);
                          }}
                        />
                      </div>

                      <div className="acc-field-group">
                        <span className="acc-field-label">Identity (Optional)</span>
                        <div className="acc-chip-row" role="group" aria-label="Identity">
                          {(["Woman", "Man"] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={identity === opt}
                              onClick={() => {
                                const nextVal = identity === opt ? "" : opt;
                                setIdentity(nextVal);
                                schedulePersonalAutoSave({ identity: nextVal }, true);
                              }}
                              className={`acc-option-chip ${identity === opt ? "is-selected" : ""}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="acc-field-group">
                        <span className="acc-field-label">Married? (Optional)</span>
                        <div className="acc-chip-row" role="group" aria-label="Married status">
                          {(["Yes", "No"] as const).map((opt) => (
                            <button
                              key={opt}
                              type="button"
                              aria-pressed={married === opt}
                              onClick={() => {
                                const nextVal = married === opt ? "" : opt;
                                setMarried(nextVal);
                                schedulePersonalAutoSave({ married: nextVal }, true);
                              }}
                              className={`acc-option-chip ${married === opt ? "is-selected" : ""}`}
                            >
                              {opt}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </form>
                </section>

                {/* Saved Addresses */}
                <section className="acc-section" aria-labelledby="sec-saved-addresses">
                  <div className="acc-addr-header">
                    <h2 id="sec-saved-addresses" className="display acc-section-title" style={{ margin: 0 }}>
                      Saved Addresses
                    </h2>
                    {!addingAddress && (
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          setAddrError(null);
                          setAddingAddress(true);
                        }}
                      >
                        <Plus size={14} weight="bold" aria-hidden="true" />
                        <span>New Address</span>
                      </Button>
                    )}
                  </div>

                  {addingAddress && (
                    <form onSubmit={(e) => void handleAddAddress(e)} className="acc-addr-form">
                      <div className="acc-two-col">
                        <div className="acc-field-group">
                          <label htmlFor="addr-label" className="acc-field-label">Label</label>
                          <input
                            id="addr-label"
                            type="text"
                            value={addrLabel}
                            onChange={(e) => setAddrLabel(e.target.value)}
                            placeholder="Home or Hostel"
                            className="acc-input"
                          />
                        </div>
                        <div className="acc-field-group">
                          <label htmlFor="addr-pin" className="acc-field-label">Indian Pin Code</label>
                          <input
                            id="addr-pin"
                            type="text"
                            inputMode="numeric"
                            value={addrPin}
                            onChange={(e) => {
                              setAddrPin(e.target.value.replace(/\D/g, "").slice(0, 6));
                              if (addrError) setAddrError(null);
                            }}
                            placeholder="821115"
                            maxLength={6}
                            className="acc-input tabular"
                            required
                          />
                        </div>
                      </div>
                      <div className="acc-field-group">
                        <label htmlFor="addr-line" className="acc-field-label">Street / Campus Address</label>
                        <input
                          id="addr-line"
                          type="text"
                          value={addrLine}
                          onChange={(e) => {
                            setAddrLine(e.target.value);
                            if (addrError) setAddrError(null);
                          }}
                          placeholder="Ward 5, Sasaram, Rohtas, Bihar"
                          className="acc-input"
                          required
                        />
                      </div>
                      {addrError && (
                        <div style={{ fontSize: 12.5, color: "#FF6B8F" }} role="alert">
                          {addrError}
                        </div>
                      )}
                      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            setAddingAddress(false);
                            setAddrError(null);
                          }}
                        >
                          Cancel
                        </Button>
                        <Button type="submit" variant="default" size="sm">
                          Save Address
                        </Button>
                      </div>
                    </form>
                  )}

                  {savedAddresses.length === 0 && !addingAddress ? (
                    <div className="acc-empty-box" style={{ padding: "22px 18px" }}>
                      <MapPin size={20} weight="regular" style={{ color: "var(--muted)" }} aria-hidden="true" />
                      <div style={{ fontSize: 14, fontWeight: 600, color: "var(--ink)" }}>
                        No saved delivery or campus addresses
                      </div>
                      <p className="muted" style={{ fontSize: 12.5, margin: 0 }}>
                        Add a home or hostel pin code for physical wristband drops and GST billing.
                      </p>
                    </div>
                  ) : null}

                  {savedAddresses.length > 0 && (
                    <div className="acc-addr-list">
                      {savedAddresses.map((addr) => (
                        <div key={addr.id} className="acc-addr-row">
                          <div>
                            <div className="display" style={{ fontSize: 14, fontWeight: 600 }}>
                              {addr.label}{" "}
                              <span className="tabular muted" style={{ fontSize: 12 }}>
                                · {addr.pinCode}
                              </span>
                            </div>
                            <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                              {addr.line}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => void handleRemoveAddress(addr.id)}
                            className="acc-addr-del"
                            aria-label={`Remove ${addr.label}`}
                          >
                            <Trash size={15} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="acc-info-strip">
                    <Info size={15} weight="regular" style={{ color: "var(--muted)", flexShrink: 0 }} aria-hidden="true" />
                    <span>Supports only Indian pin codes and mobile numbers.</span>
                  </div>
                </section>

                {/* Consent footer inside right sheet */}
                <div className="acc-consent-note">
                  By proceeding, I agree to{" "}
                  <Link href="/terms" className="acc-consent-link">
                    Terms &amp; Conditions
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="acc-consent-link">
                    Privacy Policy
                  </Link>
                  .
                </div>
              </div>
            )}

            {tab === "orders" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 16, flexWrap: "wrap" }}>
                  <div>
                    <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                      Orders &amp; Gate Passes
                    </h1>
                    <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                      Active 15s rotating QR gate passes and SAC 9996 GST invoices.
                    </p>
                  </div>

                  <div className="acc-seg-bar" role="tablist" aria-label="Orders view filter">
                    {(
                      [
                        { id: "all", label: "All" },
                        { id: "passes", label: `Passes (${totalPasses})` },
                        { id: "orders", label: `Invoices (${orders.length})` },
                      ] as const
                    ).map((seg) => (
                      <button
                        key={seg.id}
                        type="button"
                        role="tab"
                        aria-selected={ordersView === seg.id}
                        onClick={() => setOrdersView(seg.id)}
                        className={`acc-seg-btn ${ordersView === seg.id ? "is-active" : ""}`}
                      >
                        {seg.label}
                      </button>
                    ))}
                  </div>
                </div>

                <Tick8sSkeleton
                  name="profile-passes-list"
                  loading={boneyardCapture ? false : loading}
                  select="viewport"
                  fallback={<ProfilePassesFallback />}
                  snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
                  fixture={
                    <div style={{ display: "grid", gap: 24 }}>
                      <div>
                        <h2 className="display acc-section-title">
                          Active &amp; Cached Passes (2)
                        </h2>
                        <div className="acc-list-rows" style={{ marginTop: 10 }}>
                          {[0, 1].map((idx) => (
                            <div key={idx} className="acc-list-row">
                              <div className="acc-list-row-main">
                                <div className="tabular" style={{ fontSize: 11.5, color: "var(--mint)", fontWeight: 700 }}>
                                  #T8948{idx + 1} · OFFLINE CACHED
                                </div>
                                <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                                  Genesis Fest: Rohtas After Dark
                                </div>
                                <div className="muted" style={{ fontSize: 12.5 }}>
                                  Sasaram Sports Stadium · 16 Dec 2026 · Early Bird
                                </div>
                              </div>
                              <Button variant="default" size="lg">
                                Open pass
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div>
                        <h2 className="display acc-section-title" style={{ marginBottom: 12 }}>
                          Order History &amp; GST Invoices (1)
                        </h2>
                        <div className="acc-order-controls">
                          <div className="acc-input" style={{ flex: "1 1 220px", height: 42 }} />
                          <div style={{ display: "flex", gap: 6 }}>
                            <span className="acc-filter-pill is-active">All</span>
                            <span className="acc-filter-pill">Paid</span>
                            <span className="acc-filter-pill">Pending</span>
                          </div>
                        </div>
                        <div className="acc-list-rows" style={{ marginTop: 12 }}>
                          <div className="acc-list-row">
                            <div className="acc-list-row-main">
                              <div className="tabular" style={{ fontSize: 11.5, color: "var(--mint)", fontWeight: 700 }}>
                                #ORD-89481 · PAID · ₹998
                              </div>
                              <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                                Genesis Fest: Rohtas After Dark
                              </div>
                              <div className="muted" style={{ fontSize: 12.5 }}>
                                2 passes · SAC 9996 GST invoice ready
                              </div>
                            </div>
                            <Button variant="secondary" size="lg">
                              GST Invoice
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  }
                >
                  <div style={{ display: "grid", gap: 24 }}>
                    {/* Active & Offline Passes */}
                    {ordersView !== "orders" && (
                      <div>
                        <h2 className="display acc-section-title">
                          Active &amp; Cached Passes ({totalPasses})
                        </h2>
                        {totalPasses === 0 ? (
                          <div className="acc-empty-box" style={{ marginTop: 12 }}>
                            <QrCode size={24} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
                            <div className="display" style={{ fontSize: 16, fontWeight: 600 }}>
                              No passes yet
                            </div>
                            <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                              Your QR passes appear here immediately after UPI checkout.
                            </p>
                            <Button
                              variant="default"
                              size="lg"
                              style={{ marginTop: 6 }}
                              render={<Link href="/search" />}
                            >
                              Explore events
                            </Button>
                          </div>
                        ) : (
                          <div className="acc-list-rows" style={{ marginTop: 10 }}>
                            {deviceOnlyPasses.map((pass) => (
                              <div key={pass.ticketId} className="acc-list-row">
                                <div className="acc-list-row-main">
                                  <div className="tabular" style={{ fontSize: 11.5, color: "var(--mint)", fontWeight: 700 }}>
                                    #{pass.serial} · OFFLINE VAULT
                                  </div>
                                  <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                                    {pass.eventTitle}
                                  </div>
                                  <div className="muted" style={{ fontSize: 12.5 }}>
                                    {pass.venue} · {pass.tierName}
                                  </div>
                                </div>
                                <Button
                                  variant="default"
                                  size="lg"
                                  render={<Link href={`/tickets/${pass.ticketId}`} />}
                                >
                                  Open pass
                                </Button>
                              </div>
                            ))}

                            {activePasses.map((pass) => (
                              <div key={pass.ticketId} className="acc-list-row">
                                <div className="acc-list-row-main">
                                  <div className="tabular" style={{ fontSize: 11.5, color: "var(--mint)", fontWeight: 700 }}>
                                    #{pass.serial} · {offlineIds.has(pass.ticketId) ? "OFFLINE CACHED" : "ONLINE"}
                                  </div>
                                  <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                                    {pass.eventTitle}
                                  </div>
                                  <div className="muted" style={{ fontSize: 12.5 }}>
                                    {pass.venueName} · {pass.dateLabel} · {pass.tierName}
                                  </div>
                                </div>
                                <Button
                                  variant="default"
                                  size="lg"
                                  render={<Link href={`/tickets/${pass.ticketId}`} />}
                                >
                                  Open pass
                                </Button>
                              </div>
                            ))}

                            {pastPasses.map((pass) => (
                              <div key={pass.ticketId} className="acc-list-row" style={{ opacity: 0.8 }}>
                                <div className="acc-list-row-main">
                                  <div className="tabular muted" style={{ fontSize: 11.5 }}>
                                    #{pass.serial} · ATTENDED
                                  </div>
                                  <div className="display" style={{ fontSize: 15, fontWeight: 600, margin: "3px 0" }}>
                                    {pass.eventTitle}
                                  </div>
                                  <div className="muted" style={{ fontSize: 12.5 }}>
                                    {pass.venueName} · {pass.dateLabel}
                                  </div>
                                </div>
                                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setSelectedMemoryPass(pass)}
                                  >
                                    Gate archive
                                  </Button>
                                  <Button
                                    variant="secondary"
                                    size="sm"
                                    render={<Link href={`/tickets/${pass.ticketId}`} />}
                                  >
                                    View pass
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Order History & GST Invoices */}
                    {ordersView !== "passes" && (
                      <div>
                        <h2 className="display acc-section-title" style={{ marginBottom: 12 }}>
                          Order History &amp; GST Invoices ({orders.length})
                        </h2>

                        <div className="acc-order-controls">
                          <input
                            type="search"
                            value={orderSearch}
                            onChange={(e) => setOrderSearch(e.target.value)}
                            placeholder="Search order ID or event"
                            className="acc-input"
                            style={{ flex: "1 1 220px" }}
                            aria-label="Search orders"
                          />
                          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                            {(["All", "Paid", "Pending", "Refunded"] as const).map((status) => (
                              <button
                                key={status}
                                type="button"
                                onClick={() => setOrderFilter(status)}
                                className={`acc-filter-pill ${orderFilter === status ? "is-active" : ""}`}
                              >
                                {status}
                              </button>
                            ))}
                          </div>
                        </div>

                        {filteredOrders.length === 0 ? (
                          <div className="acc-empty-box">
                            <p className="muted" style={{ fontSize: 13.5, margin: 0 }}>
                              No orders match this filter.
                            </p>
                          </div>
                        ) : (
                          <div className="acc-list-rows">
                            {filteredOrders.map((order) => (
                              <div key={order.id} className="acc-list-row">
                                <div className="acc-list-row-main">
                                  <div className="tabular muted" style={{ fontSize: 11.5 }}>
                                    {order.id} · {order.status} · {order.paymentMode}
                                  </div>
                                  <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                                    {order.title}
                                  </div>
                                  <div className="muted tabular" style={{ fontSize: 12.5 }}>
                                    {order.quantity}× {order.tierName}
                                  </div>
                                </div>
                                <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                                  <span className="tabular" style={{ fontSize: 14, fontWeight: 700, color: "var(--ink)" }}>
                                    ₹{order.amountInr.toLocaleString("en-IN")}
                                  </span>
                                  {order.status === "Paid" && order.ticketId && (
                                    <Button
                                      variant="default"
                                      size="sm"
                                      render={
                                        <Link
                                          href={
                                            order.quantity > 1
                                              ? `/orders/${order.id}/passes`
                                              : `/tickets/${order.ticketId}`
                                          }
                                        />
                                      }
                                    >
                                      <QrCode size={15} weight="bold" aria-hidden="true" />
                                      <span>
                                        {order.quantity > 1
                                          ? `M-Tickets (${order.quantity})`
                                          : "Open M-Ticket"}
                                      </span>
                                    </Button>
                                  )}
                                  <Button
                                    type="button"
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => setInvoiceOrder(order)}
                                  >
                                    <Receipt size={15} aria-hidden="true" />
                                    <span>GST Invoice</span>
                                  </Button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </Tick8sSkeleton>
              </div>
            )}

            {tab === "devices" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Devices &amp; Offline Vault
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Manage active browser sessions and your 0 kbps IndexedDB pass vault.
                  </p>
                </div>

                {/* Sub-section 1: Active Signed-In Sessions */}
                <section style={{ display: "grid", gap: 12 }} aria-labelledby="sec-active-sessions">
                  <div className="acc-field-head">
                    <h2 id="sec-active-sessions" className="display acc-section-title">
                      Active Signed-In Sessions ({clerkEnabled && session.isSignedIn ? deviceSessions.length : 0})
                    </h2>
                    {clerkEnabled && session.isSignedIn && deviceSessions.filter((d) => !d.isCurrent).length > 0 && (
                      <button
                        type="button"
                        className="acc-edit-trigger"
                        style={{ color: "#FF6B8F" }}
                        onClick={() => {
                          const others = deviceSessions.filter((d) => !d.isCurrent);
                          void Promise.all(others.map((d) => session.revokeSessionById(d.id))).then(
                            async () => {
                              setDeviceSessions(await session.listActiveSessions());
                              showToast("All other device sessions signed out.");
                            },
                          );
                        }}
                      >
                        Sign out other devices
                      </button>
                    )}
                  </div>

                  {!clerkEnabled || !session.isSignedIn ? (
                    <div className="acc-empty-box">
                      <DeviceMobile size={24} weight="regular" style={{ color: "var(--muted)" }} aria-hidden="true" />
                      <div className="display" style={{ fontSize: 15.5, fontWeight: 600 }}>
                        Session tracking requires sign-in
                      </div>
                      <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                        Sign in with Email or Google to inspect logged-in browsers and revoke lost devices.
                      </p>
                      {clerkEnabled && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="lg"
                          onClick={session.openSignIn}
                          style={{ marginTop: 6 }}
                        >
                          Sign in with Email or Google
                        </Button>
                      )}
                    </div>
                  ) : deviceSessions.length === 0 ? (
                    <div className="acc-empty-box">
                      <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                        Only this active session was detected.
                      </p>
                    </div>
                  ) : (
                    <div className="acc-list-rows">
                      {deviceSessions.map((dev) => (
                        <div key={dev.id} className="acc-list-row">
                          <div className="acc-list-row-main">
                            <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                              {dev.browserName} · {dev.deviceType}{" "}
                              {dev.isCurrent && (
                                <span style={{ color: "var(--mint)", fontSize: 12, fontWeight: 600 }}>
                                  (This device)
                                </span>
                              )}
                            </div>
                            <div className="muted tabular" style={{ fontSize: 12 }}>
                              {dev.city} · Last active {dev.lastActiveAt}
                            </div>
                          </div>
                          {!dev.isCurrent && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                void session.revokeSessionById(dev.id).then(async () => {
                                  setDeviceSessions(await session.listActiveSessions());
                                  showToast("Device session signed out.");
                                });
                              }}
                            >
                              Sign out device
                            </Button>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* Sub-section 2: Offline Dexie.js Vault */}
                <section className="acc-section" aria-labelledby="sec-offline-vault">
                  <h2 id="sec-offline-vault" className="display acc-section-title">
                    0 kbps Offline QR Vault
                  </h2>
                  <div className="acc-addr-row">
                    <div style={{ display: "grid", gap: 3 }}>
                      <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                        Local IndexedDB Pass Storage (Dexie.js)
                      </div>
                      <div className="muted tabular" style={{ fontSize: 12.5 }}>
                        {offlinePasses.length} encrypted TOTP pass{offlinePasses.length === 1 ? "" : "es"} cached on this device
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => {
                          handleSelectTab("orders");
                          setOrdersView("passes");
                        }}
                      >
                        <Vault size={15} aria-hidden="true" />
                        <span>Open Vault</span>
                      </Button>
                      {offlinePasses.length > 0 && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => {
                            void clearAllOfflinePasses().then(async () => {
                              setOfflinePasses(await readAllOfflinePasses());
                              showToast("Offline pass cache cleared from this browser.");
                            });
                          }}
                        >
                          Clear Cache
                        </Button>
                      )}
                    </div>
                  </div>
                </section>
              </div>
            )}

            {tab === "following" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Following Artists ({followedSlugs.length})
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Regional acts and collectives you follow across Bihar.
                  </p>
                </div>

                {followedSlugs.length === 0 ? (
                  <div className="acc-empty-box">
                    <Heart size={24} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
                    <div className="display" style={{ fontSize: 16, fontWeight: 600 }}>
                      No followed artists
                    </div>
                    <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                      Tap Follow on any artist page to stay updated on upcoming shows.
                    </p>
                    <Button
                      variant="default"
                      size="lg"
                      style={{ marginTop: 6 }}
                      render={<Link href="/artists" />}
                    >
                      Browse artists
                    </Button>
                  </div>
                ) : (
                  <div className="acc-list-rows">
                    {followedSlugs.map((slug) => {
                      const artist = artistBySlug(slug);
                      if (!artist) return null;
                      return (
                        <div key={slug} className="acc-list-row">
                          <Link
                            href={`/artists/${slug}`}
                            className="acc-list-row-main"
                            style={{ textDecoration: "none", color: "inherit" }}
                          >
                            <div className="display" style={{ fontSize: 15.5, fontWeight: 600 }}>
                              {artist.name}
                            </div>
                            <div className="muted" style={{ fontSize: 12.5 }}>
                              {artist.roleTitle ?? artist.genre}
                            </div>
                          </Link>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <Button
                              variant="secondary"
                              size="sm"
                              render={<Link href={`/artists/${slug}`} />}
                            >
                              View
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                saveLocalArtistFollow(slug, false);
                                setFollowedSlugs((cur) => cur.filter((item) => item !== slug));
                                showToast(`Unfollowed ${artist.name}.`);
                              }}
                            >
                              Unfollow
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "wishlist" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Saved Wishlist ({savedEventIds.length})
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Bookmarked events in Sasaram, Dehri, Gaya, and Patna.
                  </p>
                </div>

                {savedEventIds.length === 0 ? (
                  <div className="acc-empty-box">
                    <BookmarkSimple size={24} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
                    <div className="display" style={{ fontSize: 16, fontWeight: 600 }}>
                      Your wishlist is empty
                    </div>
                    <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                      Save upcoming shows to track early-bird drops before passes sell out.
                    </p>
                    <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 6 }}>
                      <Button
                        variant="default"
                        size="lg"
                        render={<Link href="/search" />}
                      >
                        Explore events
                      </Button>
                      {demoEvents[0] && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="lg"
                          onClick={() => {
                            const firstId = demoEvents[0]!.id;
                            const next = [firstId];
                            saveSavedEventIds(next);
                            setSavedEventIds(next);
                            showToast(`Saved ${demoEvents[0]!.title} to wishlist.`);
                          }}
                        >
                          Save featured show
                        </Button>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="acc-list-rows">
                    {savedEventIds.map((eventId) => {
                      const ev = eventById(eventId);
                      if (!ev) return null;
                      return (
                        <div key={eventId} className="acc-list-row">
                          <div className="acc-list-row-main">
                            <div className="tabular" style={{ fontSize: 11.5, color: "var(--mint)", fontWeight: 700 }}>
                              {ev.dateLabel} · ₹{ev.priceInr} ONWARDS
                            </div>
                            <div className="display" style={{ fontSize: 15.5, fontWeight: 600, margin: "3px 0" }}>
                              {ev.title}
                            </div>
                            <div className="muted" style={{ fontSize: 12.5 }}>
                              {ev.venueName}, {ev.district}
                            </div>
                          </div>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <Button
                              variant="default"
                              size="lg"
                              render={<Link href={`/events/${ev.slug}`} />}
                            >
                              View event
                            </Button>
                            <Button
                              type="button"
                              variant="secondary"
                              size="lg"
                              onClick={() => {
                                const next = savedEventIds.filter((id) => id !== eventId);
                                saveSavedEventIds(next);
                                setSavedEventIds(next);
                                showToast("Removed from wishlist.");
                              }}
                            >
                              Remove
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === "rewards" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Rewards &amp; Member Perks
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Your Tick8&apos;s Regular status, verified Student ID perks, and account-linked offers.
                  </p>
                </div>

                {(() => {
                  const paidCount = orders.filter((o) => o.status === "Paid").length;
                  const tierLabel =
                    paidCount >= 5
                      ? "Regular"
                      : paidCount >= 2
                        ? "Priority"
                        : "Member";
                  const bookingsToRegular = Math.max(0, 5 - paidCount);
                  return (
                    <div style={{ display: "grid", gap: 16 }}>
                      <div className="acc-security-strip">
                        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                          <Crown
                            size={24}
                            weight="fill"
                            style={{ color: "var(--amber)", flexShrink: 0 }}
                            aria-hidden="true"
                          />
                          <div style={{ display: "grid", gap: 3 }}>
                            <div className="display" style={{ fontSize: 15, fontWeight: 700, color: "var(--ink)" }}>
                              Tick8&apos;s {tierLabel} Status
                            </div>
                            <div className="muted tabular" style={{ fontSize: 12.5 }}>
                              {paidCount} completed booking{paidCount === 1 ? "" : "s"} ·{" "}
                              {bookingsToRegular === 0
                                ? "Priority gate access & zero-fee squad perks active"
                                : `${bookingsToRegular} more booking${bookingsToRegular === 1 ? "" : "s"} to Regular tier`}
                            </div>
                          </div>
                        </div>
                        <Button
                          variant="default"
                          size="lg"
                          render={<Link href="/offers" />}
                        >
                          Browse offers
                        </Button>
                      </div>

                      <div className="acc-list-rows">
                        <div className="acc-list-row">
                          <div className="acc-list-row-main">
                            <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                              Student ID Perks (<span className="tabular">CAMPUS20</span>)
                            </div>
                            <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                              {profile.studentVerificationStatus === "verified"
                                ? `Verified for ${profile.institutionName} (${profile.studentRollNo}) · 20% off campus & fest passes`
                                : "Verify your college or coaching roll ID to activate 20% student discounts."}
                            </div>
                          </div>
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setStudentModalOpen(true)}
                          >
                            <GraduationCap size={15} weight="bold" aria-hidden="true" />
                            <span>
                              {profile.studentVerificationStatus === "verified"
                                ? "Verified"
                                : "Verify Roll ID"}
                            </span>
                          </Button>
                        </div>

                        <div className="acc-list-row">
                          <div className="acc-list-row-main">
                            <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                              Account UPI Cashback (<span className="tabular">UPI50</span>)
                            </div>
                            <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                              Flat ₹50 cashback on your first 2 monthly Razorpay Route UPI checkouts above ₹399.
                            </div>
                          </div>
                          <Button
                            variant="secondary"
                            size="sm"
                            render={<Link href="/offers" />}
                          >
                            Redeem
                          </Button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}

            {tab === "notifications" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Notifications
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    WhatsApp passes, push alerts &amp; hold reminders
                  </p>
                </div>

                {/* Delivery Channels Summary Strip */}
                <div className="acc-security-strip">
                  <div style={{ display: "grid", gap: 3 }}>
                    <div className="display" style={{ fontSize: 13.5, fontWeight: 600, color: "var(--ink)" }}>
                      Active Delivery Channels
                    </div>
                    <div className="muted" style={{ fontSize: 12.5 }}>
                      WhatsApp &amp; SMS:{" "}
                      <span className={profile.phone ? "tabular" : undefined} style={{ color: "var(--ink)" }}>
                        {profile.phone
                          ? `+91 ${profile.phone.replace(/^\+91/, "").replace(/(\d{5})(\d{5})/, "$1 $2")}`
                          : "Not added"}
                      </span>{" "}
                      · Email:{" "}
                      <span style={{ color: "var(--ink)" }}>
                        {profile.email || "Not added"}
                      </span>
                    </div>
                  </div>
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSelectTab("profile")}
                  >
                    Edit channels
                  </Button>
                </div>

                <div style={{ display: "grid", gap: 18 }}>
                  <div>
                    <h2 className="display acc-section-title" style={{ marginBottom: 8 }}>
                      Essential Gate &amp; Booking Alerts
                    </h2>
                    <div className="acc-list-rows">
                      {(
                        [
                          {
                            key: "whatsappPassDelivery",
                            title: "WhatsApp Ticket Pass Delivery",
                            desc: "Receive encrypted QR passes and gate updates on your mobile number.",
                          },
                          {
                            key: "smsFallbackAlerts",
                            title: "SMS Gate Fallback Alerts",
                            desc: "Backup offline PIN and gate number SMS 3 hours before doors open.",
                          },
                          {
                            key: "holdExpiryReminders",
                            title: "15-Min Seat Hold Reminders",
                            desc: "Alert before an active Redlock seat reservation expires during checkout.",
                          },
                        ] as const
                      ).map((item) => {
                        const enabled = profile.notifications[item.key];
                        return (
                          <div key={item.key} className="acc-list-row">
                            <div className="acc-list-row-main">
                              <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                                {item.title}
                              </div>
                              <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                                {item.desc}
                              </div>
                            </div>
                            <button
                              type="button"
                              role="switch"
                              aria-checked={enabled}
                              aria-label={item.title}
                              onClick={() => void handleToggleNotification(item.key, item.title)}
                              className={`acc-switch ${enabled ? "is-on" : ""}`}
                            >
                              <span className="acc-switch-thumb" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <h2 className="display acc-section-title" style={{ marginBottom: 8 }}>
                      Local Discovery &amp; Drops
                    </h2>
                    <div className="acc-list-rows">
                      <div className="acc-list-row">
                        <div className="acc-list-row-main">
                          <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                            {district} Weekend Drops
                          </div>
                          <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                            Curated live events, college fests, and stage shows in {district}.
                          </div>
                        </div>
                        <button
                          type="button"
                          role="switch"
                          aria-checked={profile.notifications.districtDropAlerts}
                          aria-label={`${district} Weekend Drops`}
                          onClick={() =>
                            void handleToggleNotification(
                              "districtDropAlerts",
                              `${district} Weekend Drops`,
                            )
                          }
                          className={`acc-switch ${profile.notifications.districtDropAlerts ? "is-on" : ""}`}
                        >
                          <span className="acc-switch-thumb" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {tab === "payments" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    UPI &amp; Billing
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    1-tap checkout UPI handles and SAC 9996 GST invoice defaults
                  </p>
                </div>

                <form onSubmit={handleAddUpi} className="acc-addr-form">
                  <div className="acc-two-col">
                    <div className="acc-field-group">
                      <label htmlFor="acc-upi-input" className="acc-field-label">
                        UPI ID / VPA <span style={{ color: "#FF6B8F" }}>*</span>
                      </label>
                      <input
                        id="acc-upi-input"
                        type="text"
                        value={upiInput}
                        onChange={(e) => {
                          setUpiInput(e.target.value);
                          if (upiError) setUpiError(null);
                        }}
                        placeholder="name@okaxis or 9876543210@ybl"
                        className="acc-input mono"
                      />
                    </div>
                    <div className="acc-field-group">
                      <label htmlFor="acc-upi-app" className="acc-field-label">
                        UPI App
                      </label>
                      <CustomSelect
                        id="acc-upi-app"
                        value={upiApp}
                        onChange={(val) => setUpiApp(val as SavedUpiMethod["appLabel"])}
                        className="acc-input"
                        ariaLabel="UPI App"
                        options={[
                          { value: "GPay", label: "Google Pay" },
                          { value: "PhonePe", label: "PhonePe" },
                          { value: "Paytm", label: "Paytm" },
                          { value: "BHIM", label: "BHIM UPI" },
                          { value: "Other", label: "Other UPI" },
                        ]}
                      />
                    </div>
                  </div>
                  {upiError && (
                    <div style={{ color: "#FF6B8F", fontSize: 12.5 }} role="alert">{upiError}</div>
                  )}
                  <div style={{ display: "flex", justifyContent: "flex-end" }}>
                    <Button type="submit" variant="default" size="lg">
                      <Plus size={14} weight="bold" aria-hidden="true" />
                      <span>Save UPI ID</span>
                    </Button>
                  </div>
                </form>

                {savedUpis.length === 0 ? (
                  <div className="acc-empty-box">
                    <CreditCard size={24} weight="regular" style={{ color: "var(--muted)" }} aria-hidden="true" />
                    <div className="display" style={{ fontSize: 16, fontWeight: 600 }}>
                      No saved UPI IDs
                    </div>
                    <p className="muted" style={{ fontSize: 13, margin: 0 }}>
                      Save a UPI handle above for instant 1-tap ticket checkout.
                    </p>
                  </div>
                ) : (
                  <div className="acc-addr-list">
                    {savedUpis.map((item) => (
                      <div key={item.id} className="acc-addr-row">
                        <div style={{ display: "grid", gap: 3 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                            <span className="mono" style={{ fontSize: 13.5, fontWeight: 600 }}>
                              {item.upiId}
                            </span>
                            <span
                              style={{
                                fontSize: 11,
                                fontWeight: 600,
                                padding: "2px 8px",
                                borderRadius: 6,
                                background: "rgba(255, 255, 255, 0.06)",
                                color: "var(--secondary)",
                              }}
                            >
                              {item.appLabel}
                            </span>
                            {item.isDefault && (
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 700,
                                  padding: "2px 8px",
                                  borderRadius: 6,
                                  background: "rgba(0, 255, 163, 0.14)",
                                  color: "var(--mint)",
                                }}
                              >
                                Default
                              </span>
                            )}
                          </div>
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                          {!item.isDefault && (
                            <Button
                              type="button"
                              variant="secondary"
                              size="sm"
                              onClick={() => {
                                setDefaultUpi(item.id);
                                showToast(`${item.upiId} set as default UPI.`);
                              }}
                            >
                              Set default
                            </Button>
                          )}
                          <button
                            type="button"
                            className="acc-addr-del"
                            aria-label={`Remove ${item.upiId}`}
                            onClick={() => {
                              removeSavedUpi(item.id);
                              showToast(`Removed ${item.upiId}.`);
                            }}
                          >
                            <Trash size={15} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Billing & Checkout Sub-Settings */}
                <section className="acc-section" aria-labelledby="sec-billing-prefs">
                  <h2 id="sec-billing-prefs" className="display acc-section-title">
                    Checkout &amp; GST Billing Defaults
                  </h2>
                  <div className="acc-list-rows">
                    <div className="acc-list-row">
                      <div className="acc-list-row-main">
                        <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                          Auto-select default UPI handle at checkout
                        </div>
                        <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                          Skip manual UPI entry during 15-minute Redlock ticket holds.
                        </div>
                      </div>
                      <button
                        type="button"
                        role="switch"
                        aria-checked={autoApplyDefaultUpi}
                        aria-label="Auto-select default UPI handle at checkout"
                        onClick={() => {
                          const next = !autoApplyDefaultUpi;
                          setAutoApplyDefaultUpi(next);
                          try {
                            window.localStorage.setItem("tick8s_checkout_autopay", next ? "1" : "0");
                          } catch {
                            // Ignore storage write errors
                          }
                          showToast(
                            next ? "Auto-select default UPI enabled." : "Manual UPI selection enabled.",
                          );
                        }}
                        className={`acc-switch ${autoApplyDefaultUpi ? "is-on" : ""}`}
                      >
                        <span className="acc-switch-thumb" />
                      </button>
                    </div>

                    <div className="acc-list-row">
                      <div className="acc-list-row-main">
                        <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                          SAC 9996 Tax Invoice Email
                        </div>
                        <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                          {profile.email || "Add an email in Profile & Security to receive PDF GST receipts."}
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => handleSelectTab("orders")}
                      >
                        View invoices
                      </Button>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {tab === "location" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Campus &amp; Hub
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Active region switcher · Currently set to {district}
                  </p>
                </div>

                <div className="acc-radio-grid">
                  {DISTRICTS.map((item) => {
                    const selected = district === item.name;
                    return (
                      <button
                        key={item.name}
                        type="button"
                        onClick={() => {
                          setDistrict(item.name);
                          void handleSaveProfile(
                            { ...profile, homeDistrict: item.name },
                            `Active region switched to ${item.name}.`,
                          );
                        }}
                        className={`acc-option-card ${selected ? "is-selected" : ""}`}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <MapPin
                              size={18}
                              weight={selected ? "fill" : "regular"}
                              style={{ color: selected ? "var(--mint)" : "var(--muted)" }}
                              aria-hidden="true"
                            />
                            <div style={{ textAlign: "left" }}>
                              <div className="display" style={{ fontSize: 14.5, fontWeight: 700 }}>
                                {item.name}, {item.state}
                              </div>
                              <div className="muted" style={{ fontSize: 12.5 }}>
                                {item.note}
                              </div>
                            </div>
                          </div>
                          {selected && (
                            <Check size={16} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Campus & Student Pricing Sub-Section */}
                <section className="acc-section" aria-labelledby="sec-campus-eligibility">
                  <h2 id="sec-campus-eligibility" className="display acc-section-title">
                    Campus &amp; Coaching Pricing Eligibility
                  </h2>
                  <div className="acc-addr-row">
                    <div style={{ display: "grid", gap: 3 }}>
                      <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                        {profile.studentVerificationStatus === "verified"
                          ? `${profile.institutionName} (${profile.studentRollNo})`
                          : "No student ID verified"}
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        {profile.studentVerificationStatus === "verified"
                          ? "Eligible for student pricing tiers and campus fest early drops."
                          : "Verify your college or coaching batch code to activate student pricing."}
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={() => setStudentModalOpen(true)}
                    >
                      <GraduationCap size={15} weight="bold" aria-hidden="true" />
                      <span>
                        {profile.studentVerificationStatus === "verified"
                          ? "Update Student ID"
                          : "Verify Student ID"}
                      </span>
                    </Button>
                  </div>
                </section>
              </div>
            )}

            {tab === "language" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    App Language
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    English, Hindi, Hinglish
                  </p>
                </div>

                <div className="acc-radio-grid">
                  {(
                    [
                      {
                        id: "en",
                        label: "English",
                        sample: "Book live concerts, college fests, and comedy nights in 10 seconds.",
                      },
                      {
                        id: "hi",
                        label: "हिन्दी (Hindi)",
                        sample: "अपने शहर के लाइव कॉन्सर्ट, कॉलेज फेस्ट और कॉमेडी शो तुरंत बुक करें।",
                      },
                      {
                        id: "hinglish",
                        label: "Hinglish",
                        sample: "Apne city ke live concerts aur college fests ke tickets 1-tap UPI se book karein.",
                      },
                    ] as Array<{ id: AppLanguage; label: string; sample: string }>
                  ).map((opt) => {
                    const selected = language === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setLanguage(opt.id);
                          showToast(`App language changed to ${opt.label}.`);
                        }}
                        className={`acc-option-card ${selected ? "is-selected" : ""}`}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10 }}>
                          <div style={{ textAlign: "left" }}>
                            <div className="display" style={{ fontSize: 14.5, fontWeight: 700 }}>
                              {opt.label}
                            </div>
                            <div className="muted" style={{ fontSize: 12.5, marginTop: 2 }}>
                              {opt.sample}
                            </div>
                          </div>
                          {selected && (
                            <Check size={16} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === "legal" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22 }}>
                    Legal &amp; DPDP Compliance
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    Terms, privacy policy &amp; statutory data retention
                  </p>
                </div>

                <div className="acc-security-strip">
                  <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    <ShieldCheck size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} aria-hidden="true" />
                    <div style={{ display: "grid", gap: 2 }}>
                      <div className="display" style={{ fontSize: 13.5, fontWeight: 600 }}>
                        DPDP Act 2023 Retention Rule
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        Gate check-in logs anonymize 90 days post-event. SAC 9996 tax rows stay pseudonymized for 8 years per Section 8(7).
                      </div>
                    </div>
                  </div>
                </div>

                <div className="acc-list-rows">
                  <Link href="/terms" className="acc-list-row acc-list-row-link" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="acc-list-row-main">
                      <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                        Terms of Service &amp; Ticketing Rules
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        Ed25519 QR pass validity, entry transfer limits, and SAC 9996 GST invoices.
                      </div>
                    </div>
                    <CaretRight size={16} weight="bold" className="acc-list-row-chev" aria-hidden="true" />
                  </Link>

                  <Link href="/privacy" className="acc-list-row acc-list-row-link" style={{ textDecoration: "none", color: "inherit" }}>
                    <div className="acc-list-row-main">
                      <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                        Privacy Policy (DPDP Act 2023)
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        Consent ledger, Clerk identity storage, and zero third-party ad tracking.
                      </div>
                    </div>
                    <CaretRight size={16} weight="bold" className="acc-list-row-chev" aria-hidden="true" />
                  </Link>

                  <Link
                    href="/terms#refunds"
                    className="acc-list-row acc-list-row-link"
                    style={{ textDecoration: "none", color: "inherit" }}
                  >
                    <div className="acc-list-row-main">
                      <div className="display" style={{ fontSize: 14.5, fontWeight: 600 }}>
                        Cancellation &amp; Refund Guidelines
                      </div>
                      <div className="muted" style={{ fontSize: 12.5 }}>
                        Automated source-UPI refunds within 5 business days on organizer cancellations.
                      </div>
                    </div>
                    <CaretRight size={16} weight="bold" className="acc-list-row-chev" aria-hidden="true" />
                  </Link>
                </div>

                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    onClick={() => void handleDownloadDataArchive()}
                  >
                    <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                    <span>Download DPDP JSON Archive</span>
                  </Button>
                </div>
              </div>
            )}

            {tab === "danger" && (
              <div className="acc-tab-body">
                <div className="acc-tab-head">
                  <h1 className="display acc-hero-name" style={{ fontSize: 22, color: "#FF6B8F" }}>
                    Delete Data
                  </h1>
                  <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
                    DPDP Act 2023 personal data erasure
                  </p>
                </div>

                <div
                  className="acc-addr-form"
                  style={{ borderColor: "rgba(255, 51, 102, 0.3)", background: "rgba(255, 51, 102, 0.05)" }}
                >
                  <div className="display" style={{ fontSize: 15, fontWeight: 700, color: "#FF8DA8" }}>
                    Permanent Personal Data Erasure
                  </div>
                  <p className="muted" style={{ fontSize: 13.5, margin: 0, lineHeight: 1.55 }}>
                    Under Section 12 of India&apos;s Digital Personal Data Protection Act 2023, you can erase your
                    profile details, saved addresses, UPI handles, and local offline pass vault.
                    Pseudonymised GST invoice rows (SAC 9996) are preserved for 8 years under Section 8(7) tax safe-harbor.
                  </p>
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap", paddingTop: 4 }}>
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      onClick={() => void handleDownloadDataArchive()}
                    >
                      <DownloadSimple size={15} weight="bold" aria-hidden="true" />
                      <span>Export JSON Before Deleting</span>
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="lg"
                      onClick={() => setErasureModalOpen(true)}
                    >
                      <Trash size={15} weight="bold" aria-hidden="true" />
                      <span>Request Data Erasure</span>
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Concise Privacy & DPDP Footer Note */}
        <div className="acc-footer-meta">
          <div className="acc-privacy-note">
            <div className="acc-privacy-head">
              <span className="display" style={{ fontSize: 13, fontWeight: 600, color: "var(--secondary)" }}>
                Privacy Note
              </span>
              <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
                <button
                  type="button"
                  onClick={() => void handleDownloadDataArchive()}
                  className="acc-dpdp-link"
                >
                  <DownloadSimple size={13} weight="bold" aria-hidden="true" />
                  <span>Download DPDP JSON</span>
                </button>
                <button
                  type="button"
                  onClick={() => setErasureModalOpen(true)}
                  className="acc-dpdp-link acc-dpdp-danger"
                >
                  <Trash size={13} weight="bold" aria-hidden="true" />
                  <span>Erase personal data</span>
                </button>
              </div>
            </div>
            <p className="muted" style={{ fontSize: 12, lineHeight: 1.55, margin: 0 }}>
              By using Tick8&apos;s, you agree to the{" "}
              <Link href="/privacy" className="acc-consent-link">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/terms" className="acc-consent-link">
                Terms &amp; Conditions
              </Link>{" "}
              governing access to passes, 0 kbps offline vault storage, and DPDP Act 2023 controls.
            </p>
          </div>
        </div>

        {selectedMemoryPass && (
          <EventMemoryModal
            pass={selectedMemoryPass}
            onClose={() => setSelectedMemoryPass(null)}
          />
        )}

        <AvatarCropModal
          open={photoModalOpen}
          currentAvatarUrl={customAvatarUrl}
          hasCustomPhoto={Boolean(customAvatarUrl)}
          onClose={() => setPhotoModalOpen(false)}
          onSaveCropped={handleSaveCroppedAvatar}
          onRemovePhoto={handleRemoveAvatar}
        />

        {studentModalOpen && (
          <StudentVerifyModal
            profile={profile}
            onVerify={handleVerifyStudent}
            onClose={() => setStudentModalOpen(false)}
          />
        )}

        {erasureModalOpen && (
          <DpdpErasureModal
            orders={orders}
            onConfirmErase={handleConfirmErasure}
            onClose={() => setErasureModalOpen(false)}
          />
        )}

        {invoiceOrder && (
          <GstInvoiceModal
            order={invoiceOrder}
            profile={profile}
            onCached={(id) => {
              markInvoiceCached(id);
            }}
            onClose={() => setInvoiceOrder(null)}
          />
        )}

        <style>{`
          .acc-shell {
            display: grid;
            gap: 18px;
          }
          .acc-toast {
            position: fixed;
            bottom: 24px;
            right: 24px;
            z-index: 250;
            display: inline-flex;
            align-items: center;
            gap: 8px;
            padding: 12px 16px;
            border-radius: 8px;
            font-size: 13px;
            font-weight: 500;
            background: #0C121E;
            border: 1px solid rgba(0, 255, 163, 0.4);
          }
          .acc-top-breadcrumb {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            font-size: 12.5px;
          }
          .acc-crumb-link,
          .acc-crumb-btn {
            font-size: 12.5px;
            cursor: pointer;
            transition: color 140ms ease;
          }
          .acc-crumb-link:hover,
          .acc-crumb-btn:hover {
            color: var(--ink);
          }
          .acc-layout {
            display: grid;
            grid-template-columns: 272px minmax(0, 1fr);
            gap: 24px;
            align-items: start;
          }
          .acc-sidebar {
            background: #0C121E;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 10px;
            overflow: hidden;
          }
          .acc-sidebar-head {
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 15px 16px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-sidebar-title {
            font-size: 16px;
            font-weight: 700;
            color: var(--ink);
          }
          .acc-sidebar-close {
            width: 44px;
            height: 44px;
            display: grid;
            place-items: center;
            border-radius: 6px;
            color: var(--muted);
            cursor: pointer;
          }
          .acc-sidebar-close:hover {
            color: var(--ink);
            background: rgba(255, 255, 255, 0.06);
          }
          .acc-nav-list {
            display: grid;
            gap: 10px;
            padding: 10px 8px;
          }
          .acc-nav-group {
            display: grid;
            gap: 2px;
          }
          .acc-nav-group-label {
            font-size: 11.5px;
            font-weight: 600;
            color: var(--muted);
            padding: 6px 10px 4px;
          }
          .acc-nav-group-danger {
            margin-top: 4px;
            padding-top: 8px;
            border-top: 1px solid rgba(255, 255, 255, 0.07);
          }
          .acc-nav-item {
            width: 100%;
            min-height: 40px;
            padding: 8px 10px;
            border-radius: 7px;
            display: flex;
            align-items: center;
            gap: 10px;
            text-align: left;
            font-size: 13.5px;
            font-weight: 500;
            color: var(--secondary);
            cursor: pointer;
            transition: background 140ms ease, color 140ms ease;
          }
          .acc-nav-item:hover {
            background: rgba(255, 255, 255, 0.04);
            color: var(--ink);
          }
          .acc-nav-item.is-active {
            background: rgba(255, 255, 255, 0.07);
            color: var(--ink);
            font-weight: 600;
          }
          .acc-nav-item.is-active .acc-nav-icon {
            color: var(--mint);
          }
          .acc-nav-item.is-danger {
            color: #FCA5A5;
          }
          .acc-nav-item.is-danger.is-active {
            background: rgba(255, 51, 102, 0.12);
            color: #FF4D79;
          }
          .acc-nav-icon {
            width: 20px;
            display: grid;
            place-items: center;
            flex-shrink: 0;
            color: inherit;
          }
          .acc-nav-label {
            flex: 1;
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .acc-nav-chip {
            flex-shrink: 0;
            max-width: 82px;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
            font-size: 11px;
            font-weight: 500;
            padding: 2px 7px;
            border-radius: 5px;
            background: rgba(255, 255, 255, 0.06);
            color: var(--secondary);
          }
          .acc-nav-chevron {
            display: none;
            color: var(--muted);
            flex-shrink: 0;
          }
          .acc-mobile-detail-bar {
            display: none;
          }
          .acc-mobile-back-btn {
            min-height: 44px;
            padding: 0 12px 0 10px;
            border-radius: 8px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: #0C121E;
            color: var(--ink);
            font-size: 13.5px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            gap: 6px;
            cursor: pointer;
            flex-shrink: 0;
            transition: border-color 140ms ease, color 140ms ease;
          }
          .acc-mobile-back-btn:hover {
            border-color: var(--mint);
            color: var(--mint);
          }
          .acc-mobile-detail-title {
            font-size: 16px;
            font-weight: 700;
            color: var(--ink);
            min-width: 0;
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .acc-sidebar-foot {
            padding: 10px 12px 14px;
            border-top: 1px solid rgba(255, 255, 255, 0.07);
            display: grid;
            gap: 8px;
          }
          .acc-sidebar-foot:empty {
            display: none;
          }
          .acc-side-auth-btn {
            width: 100%;
            min-height: 44px;
            border-radius: 8px;
            border: 1px solid rgba(255, 255, 255, 0.16);
            background: rgba(255, 255, 255, 0.03);
            color: var(--ink);
            font-size: 12.5px;
            font-weight: 600;
            display: inline-flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
            cursor: pointer;
            transition: border-color 140ms ease, background 140ms ease;
          }
          .acc-side-auth-btn:hover {
            border-color: var(--mint);
            background: rgba(0, 255, 163, 0.08);
            color: var(--mint);
          }
          .acc-side-signout {
            border-color: rgba(255, 51, 102, 0.4);
            color: #FF6B8F;
          }
          .acc-side-signout:hover {
            border-color: #FF3366;
            background: rgba(255, 51, 102, 0.12);
            color: #FF8DA8;
          }
          .acc-main-sheet {
            background: #0C121E;
            border: 1px solid rgba(255, 255, 255, 0.08);
            border-radius: 10px;
            padding: 28px 32px;
            min-width: 0;
          }
          .acc-profile-body {
            display: grid;
            gap: 26px;
          }
          .acc-profile-hero {
            display: flex;
            align-items: center;
            gap: 20px;
            flex-wrap: wrap;
          }
          .acc-avatar-trigger {
            position: relative;
            width: 92px;
            height: 92px;
            padding: 0;
            border-radius: 50%;
            overflow: hidden;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: #090D16;
            flex-shrink: 0;
            cursor: pointer;
          }
          .acc-hero-avatar {
            width: 100%;
            height: 100%;
            display: block;
            object-fit: cover;
            transition: filter 180ms ease, transform 180ms ease;
          }
          .acc-avatar-hover-mask {
            position: absolute;
            inset: 0;
            border-radius: 50%;
            background: rgba(148, 163, 184, 0.34);
            backdrop-filter: grayscale(45%) blur(1.5px);
            -webkit-backdrop-filter: grayscale(45%) blur(1.5px);
            color: #F8FAFC;
            display: grid;
            place-items: center;
            opacity: 0;
            transition: opacity 160ms ease;
            filter: drop-shadow(0 2px 6px rgba(0, 0, 0, 0.55));
          }
          .acc-avatar-trigger:hover .acc-hero-avatar,
          .acc-avatar-trigger:focus-visible .acc-hero-avatar {
            filter: grayscale(45%) brightness(0.76);
            transform: scale(1.03);
          }
          .acc-avatar-trigger:hover .acc-avatar-hover-mask,
          .acc-avatar-trigger:focus-visible .acc-avatar-hover-mask {
            opacity: 1;
          }
          .acc-hero-meta {
            display: grid;
            gap: 6px;
          }
          .acc-hero-name {
            font-size: clamp(1.45rem, 2.6vw, 1.9rem);
            font-weight: 700;
            color: var(--ink);
            margin: 0;
            letter-spacing: -0.02em;
            text-wrap: balance;
          }
          .acc-hero-sub {
            display: flex;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
            font-size: 13px;
            color: var(--muted);
          }
          .acc-inline-mint-btn {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            color: var(--mint);
            font-weight: 600;
            font-size: 12.5px;
            cursor: pointer;
          }
          .acc-section {
            display: grid;
            gap: 14px;
            padding-top: 22px;
            border-top: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-section-title {
            font-size: 16px;
            font-weight: 600;
            color: var(--ink);
            margin: 0;
          }
          .acc-two-col {
            display: grid;
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 16px 24px;
          }
          .acc-field-group {
            display: grid;
            gap: 7px;
            align-content: start;
          }
          .acc-field-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 8px;
            flex-wrap: wrap;
          }
          .acc-field-label {
            font-size: 12.5px;
            font-weight: 500;
            color: var(--secondary);
          }
          .acc-edit-trigger {
            display: inline-flex;
            align-items: center;
            gap: 5px;
            font-size: 12.5px;
            font-weight: 600;
            color: var(--mint);
            cursor: pointer;
          }
          .acc-security-strip {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            flex-wrap: wrap;
            padding: 12px 14px;
            border-radius: 8px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-readonly-box {
            width: 100%;
            min-height: 44px;
            padding: 0 14px;
            border-radius: 7px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.12);
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 10px;
            font-size: 13.5px;
            color: var(--ink);
            text-align: left;
            cursor: pointer;
            transition: border-color 140ms ease, background 140ms ease;
          }
          .acc-readonly-box:hover {
            border-color: rgba(0, 255, 163, 0.45);
            background: #0D1524;
          }
          .acc-inline-edit-wrap {
            display: grid;
            gap: 8px;
          }
          .acc-inline-save-btn {
            min-height: 44px;
            padding: 0 14px;
            border-radius: 7px;
            background: var(--mint);
            color: var(--void);
            font-size: 12.5px;
            font-weight: 700;
            white-space: nowrap;
            flex-shrink: 0;
            cursor: pointer;
          }
          .acc-inline-save-btn:disabled {
            opacity: 0.55;
            cursor: not-allowed;
          }
          .acc-sync-pill {
            font-size: 11.5px;
            font-weight: 600;
            color: var(--muted);
            padding: 3px 9px;
            border-radius: 6px;
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-sync-pill.is-saving {
            color: #FFB800;
            border-color: rgba(255, 184, 0, 0.3);
            background: rgba(255, 184, 0, 0.08);
          }
          .acc-sync-pill.is-saved {
            color: var(--mint);
            border-color: rgba(0, 255, 163, 0.3);
            background: rgba(0, 255, 163, 0.08);
          }
          .acc-sync-pill.is-error {
            color: #FF6B8F;
            border-color: rgba(255, 51, 102, 0.35);
            background: rgba(255, 51, 102, 0.1);
          }
          .acc-truncate {
            overflow: hidden;
            text-overflow: ellipsis;
            white-space: nowrap;
          }
          .acc-personal-form {
            display: grid;
            gap: 18px;
          }
          .acc-input {
            width: 100%;
            min-height: 44px;
            padding: 0 14px;
            border-radius: 7px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.14);
            font-size: 13.5px;
            color: var(--ink);
            outline: none;
            transition: border-color 140ms ease, box-shadow 140ms ease, background 140ms ease;
          }
          .acc-input:hover {
            border-color: rgba(255, 255, 255, 0.28);
          }
          .acc-input:focus,
          .acc-input-editing {
            border-color: var(--mint);
            background: #0D1524;
            box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.12);
          }
          /* Unified select alignment --------------------------------------- */
          .acc-select-wrap {
            position: relative;
            width: 100%;
          }
          select.acc-input.acc-select {
            appearance: none !important;
            -webkit-appearance: none !important;
            -moz-appearance: none !important;
            background-image: none;
            height: 44px;
            line-height: 42px;
            padding: 0 38px 0 14px;
            cursor: pointer;
          }
          .acc-select option {
            background: #0C121E;
            color: #F0F4F8;
          }
          .acc-select-caret {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            color: var(--muted);
            pointer-events: none;
          }
          /* Phone prefix composite ----------------------------------------- */
          .acc-phone-prefix-wrap {
            display: flex;
            align-items: center;
            flex: 1;
            border-radius: 7px;
            border: 1px solid var(--mint);
            background: #0D1524;
            overflow: hidden;
            box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.12);
          }
          .acc-phone-prefix-wrap.acc-phone-prefix-neutral {
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: #090D16;
            box-shadow: none;
          }
          .acc-phone-prefix-wrap.acc-phone-prefix-neutral:focus-within {
            border-color: var(--mint);
            background: #0D1524;
            box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.12);
          }
          .acc-phone-prefix {
            padding: 0 12px;
            height: 44px;
            display: inline-flex;
            align-items: center;
            font-family: "JetBrains Mono", monospace;
            font-size: 13.5px;
            font-weight: 600;
            color: var(--mint);
            border-right: 1px solid rgba(0, 255, 163, 0.25);
            background: rgba(0, 255, 163, 0.07);
            flex-shrink: 0;
            user-select: none;
          }
          .acc-phone-prefix-wrap .acc-input {
            border: none;
            border-radius: 0;
            box-shadow: none;
            background: transparent;
            flex: 1;
          }
          .acc-phone-prefix-wrap .acc-input:focus,
          .acc-phone-prefix-wrap .acc-input-editing {
            border: none;
            box-shadow: none;
          }
          .acc-chip-row {
            display: flex;
            gap: 10px;
            flex-wrap: wrap;
          }
          .acc-option-chip {
            min-height: 40px;
            min-width: 78px;
            padding: 0 16px;
            border-radius: 7px;
            border: 1px solid rgba(255, 255, 255, 0.14);
            background: #090D16;
            font-size: 13px;
            font-weight: 500;
            color: var(--secondary);
            cursor: pointer;
          }
          .acc-option-chip.is-selected {
            border-color: var(--mint);
            background: rgba(0, 255, 163, 0.1);
            color: var(--mint);
            font-weight: 600;
          }
          .acc-addr-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            flex-wrap: wrap;
          }
          .acc-new-addr-btn {
            min-height: 44px;
            padding: 0 14px;
            border-radius: 0;
            clip-path: var(--chamfer);
            background: var(--mint);
            color: var(--void);
            font-size: 12.5px;
            font-weight: 700;
            display: inline-flex;
            align-items: center;
            gap: 5px;
            cursor: pointer;
          }
          .acc-addr-form {
            display: grid;
            gap: 12px;
            padding: 16px;
            border-radius: 8px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-addr-list {
            display: grid;
            gap: 8px;
          }
          .acc-addr-row {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 12px;
            padding: 12px 14px;
            border-radius: 7px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-addr-del {
            width: 36px;
            height: 36px;
            border-radius: 6px;
            display: grid;
            place-items: center;
            color: #F87171;
            cursor: pointer;
          }
          .acc-addr-del:hover {
            background: rgba(248, 113, 113, 0.12);
          }
          .acc-info-strip {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 10px 14px;
            border-radius: 7px;
            background: rgba(255, 255, 255, 0.04);
            font-size: 12.5px;
            color: var(--muted);
          }
          .acc-consent-note {
            text-align: center;
            font-size: 12px;
            color: var(--muted);
            padding-top: 8px;
          }
          .acc-consent-link {
            color: var(--mint);
            text-decoration: underline;
          }
          .acc-tab-body {
            display: grid;
            gap: 20px;
          }
          .acc-tab-head {
            padding-bottom: 14px;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-seg-bar {
            display: inline-flex;
            padding: 3px;
            border-radius: 8px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
            gap: 3px;
          }
          .acc-seg-btn {
            min-height: 44px;
            padding: 0 12px;
            border-radius: 6px;
            font-size: 12px;
            font-weight: 600;
            color: var(--muted);
            cursor: pointer;
            transition: background 140ms ease, color 140ms ease;
          }
          .acc-seg-btn.is-active {
            background: rgba(255, 255, 255, 0.09);
            color: var(--ink);
          }
          .acc-empty-box {
            padding: 28px 20px;
            text-align: center;
            border-radius: 8px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
            display: grid;
            gap: 8px;
            justify-items: center;
          }
          .acc-list-rows {
            border-top: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-list-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 16px;
            padding: 14px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          }
          .acc-list-row-main {
            flex: 1;
            min-width: 0;
          }
          .acc-list-row-link {
            transition: background 140ms ease;
          }
          .acc-list-row-link:hover .acc-list-row-chev {
            color: var(--mint);
          }
          .acc-list-row-chev {
            color: var(--muted);
            flex-shrink: 0;
            transition: color 140ms ease;
          }
          .acc-action-btn {
            display: inline-flex;
            align-items: center;
            gap: 8px;
            cursor: pointer;
          }
          .acc-order-controls {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
            margin-bottom: 14px;
          }
          .acc-filter-pill {
            min-height: 44px;
            padding: 0 14px;
            border-radius: 8px;
            font-size: 12.5px;
            font-weight: 600;
            border: 1px solid rgba(255, 255, 255, 0.12);
            color: var(--muted);
            cursor: pointer;
          }
          .acc-filter-pill.is-active {
            border-color: var(--mint);
            color: var(--mint);
            background: rgba(0, 255, 163, 0.08);
          }
          .acc-footer-meta {
            display: grid;
            gap: 12px;
            padding-top: 4px;
          }
          .acc-privacy-note {
            display: grid;
            gap: 6px;
            padding-top: 14px;
            border-top: 1px solid rgba(255, 255, 255, 0.07);
          }
          .acc-privacy-head {
            display: flex;
            justify-content: space-between;
            align-items: center;
            gap: 12px;
            flex-wrap: wrap;
          }
          .acc-dpdp-link {
            display: inline-flex;
            align-items: center;
            min-height: 44px;
            gap: 6px;
            font-size: 12px;
            font-weight: 600;
            color: var(--mint);
            cursor: pointer;
          }
          .acc-dpdp-danger {
            color: #FF6B8F;
          }
          .acc-switch {
            width: 44px;
            height: 24px;
            border-radius: 999px;
            padding: 2px;
            background: rgba(255, 255, 255, 0.14);
            border: 1px solid rgba(255, 255, 255, 0.14);
            display: inline-flex;
            align-items: center;
            flex-shrink: 0;
            cursor: pointer;
            transition: background 180ms ease, border-color 180ms ease;
          }
          .acc-switch.is-on {
            background: rgba(0, 255, 163, 0.25);
            border-color: var(--mint);
          }
          .acc-switch-thumb {
            width: 18px;
            height: 18px;
            border-radius: 50%;
            background: var(--secondary);
            transform: translateX(0);
            transition: transform 180ms ease, background 180ms ease;
          }
          .acc-switch.is-on .acc-switch-thumb {
            background: var(--mint);
            transform: translateX(20px);
          }
          .acc-radio-grid {
            display: grid;
            gap: 10px;
          }
          .acc-option-card {
            width: 100%;
            padding: 14px 16px;
            border-radius: 8px;
            background: #090D16;
            border: 1px solid rgba(255, 255, 255, 0.08);
            color: var(--text);
            cursor: pointer;
            transition: border-color 140ms ease, background 140ms ease;
          }
          .acc-option-card:hover {
            border-color: rgba(255, 255, 255, 0.22);
          }
          .acc-option-card.is-selected {
            border-color: var(--mint);
            background: rgba(0, 255, 163, 0.06);
          }
          .acc-shell button:focus-visible,
          .acc-shell a:focus-visible,
          .acc-shell select:focus-visible {
            outline: 2px solid var(--mint);
            outline-offset: 2px;
          }
          @media (max-width: 900px) {
            .acc-shell {
              padding-bottom: calc(68px + var(--safe-bottom, 0px));
            }
            .acc-top-breadcrumb {
              display: none;
            }
            .acc-layout {
              grid-template-columns: 1fr;
            }
            .acc-shell[data-mobile-view="hub"] .acc-sidebar {
              display: block;
              width: 100%;
            }
            .acc-shell[data-mobile-view="hub"] .acc-main-sheet,
            .acc-shell[data-mobile-view="hub"] .acc-mobile-detail-bar {
              display: none;
            }
            .acc-shell[data-mobile-view="hub"] .acc-nav-item.is-active {
              background: transparent;
              color: var(--secondary);
              font-weight: 500;
            }
            .acc-shell[data-mobile-view="hub"] .acc-nav-item.is-active .acc-nav-icon {
              color: inherit;
            }
            .acc-shell[data-mobile-view="hub"] .acc-nav-item.is-danger.is-active {
              background: transparent;
              color: #FCA5A5;
            }
            .acc-shell[data-mobile-view="detail"] .acc-sidebar {
              display: none;
            }
            .acc-shell[data-mobile-view="detail"] .acc-main-sheet {
              display: block;
            }
            .acc-shell[data-mobile-view="detail"] .acc-mobile-detail-bar {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }
            .acc-nav-item {
              min-height: 48px;
              padding: 10px 12px;
              font-size: 14.5px;
            }
            .acc-nav-chevron {
              display: inline-flex;
            }
            .acc-main-sheet {
              padding: 20px 18px;
            }
          }
          @media (max-width: 600px) {
            .acc-two-col {
              grid-template-columns: 1fr;
            }
            .acc-list-row {
              flex-direction: column;
              align-items: flex-start;
              gap: 10px;
            }
            .acc-list-row-link {
              flex-direction: row;
              align-items: center;
            }
            .acc-avatar-trigger {
              width: 72px;
              height: 72px;
            }
          }
          @media (prefers-reduced-motion: reduce) {
            .acc-shell * {
              transition-duration: 0ms !important;
            }
          }
        `}</style>
      </div>
    </Tick8sSkeleton>
  );
}
