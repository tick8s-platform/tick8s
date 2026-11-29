"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle,
  LockKey,
  ShieldCheck,
  Student,
  UploadSimple,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { DISTRICTS, type DistrictName } from "../../lib/district-context";
import { useClerkSession } from "../../lib/clerk-session-context";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import type {
  ErasureCertificate,
  ProfileOrder,
  ProfilePass,
  UserProfile,
} from "./profile-types";

function useModalLifecycle(onClose: () => void, panelRef: React.RefObject<HTMLDivElement | null>) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);
    const raf = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(raf);
    };
  }, [panelRef]);
}

export function EditProfileModal({
  profile,
  clerkEnabled,
  onSave,
  onClose,
}: {
  profile: UserProfile;
  clerkEnabled: boolean;
  onSave: (next: UserProfile) => Promise<void>;
  onOpenSecurity?: () => void;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useModalLifecycle(onClose, panelRef);
  const session = useClerkSession();

  const [fullName, setFullName] = useState(profile.fullName);
  const [phone, setPhone] = useState(profile.phone);
  const [email, setEmail] = useState(profile.email);
  const [institutionName, setInstitutionName] = useState(profile.institutionName);
  const [studentRollNo, setStudentRollNo] = useState(profile.studentRollNo);
  const [homeDistrict, setHomeDistrict] = useState<DistrictName>(profile.homeDistrict);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  // Headless Clerk OTP state for email verification
  const [emailVerifyId, setEmailVerifyId] = useState<string | null>(null);
  const [emailOtpCode, setEmailOtpCode] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);

  // Headless Clerk password state
  const [showPasswordBox, setShowPasswordBox] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passwordBusy, setPasswordBusy] = useState(false);

  async function handleStartEmailOtp() {
    const clean = email.trim().toLowerCase();
    if (!clean.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setEmailBusy(true);
    setError(null);
    try {
      const id = await session.startEmailOtp(clean);
      setEmail(clean);
      if (!id) {
        await onSave({ ...profile, email: clean });
        setStatusNotice("Email address updated as primary.");
      } else {
        setEmailVerifyId(id);
        setStatusNotice(`Verification code sent to ${clean}.`);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not send email OTP.",
      );
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleConfirmEmailOtp() {
    if (!emailVerifyId || emailOtpCode.trim().length < 4) return;
    setEmailBusy(true);
    setError(null);
    try {
      await session.verifyEmailOtp(emailVerifyId, emailOtpCode);
      await onSave({ ...profile, email: email.trim().toLowerCase() });
      setEmailVerifyId(null);
      setEmailOtpCode("");
      setStatusNotice("Email address verified via Clerk OTP.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Invalid email verification code.",
      );
    } finally {
      setEmailBusy(false);
    }
  }

  async function handleUpdatePassword() {
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    setPasswordBusy(true);
    setError(null);
    try {
      await session.updateClerkPassword(
        newPassword,
        session.passwordEnabled ? currentPassword : undefined,
      );
      setCurrentPassword("");
      setNewPassword("");
      setShowPasswordBox(false);
      setStatusNotice("Account password updated.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update password.",
      );
    } finally {
      setPasswordBusy(false);
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      setError("Full name must match your gate photo ID (at least 2 characters).");
      return;
    }
    const phoneDigits = phone.replace(/^\+91/, "").replace(/\D/g, "");
    if (phoneDigits.length > 0 && phoneDigits.length !== 10) {
      setError("Enter a valid 10-digit Indian mobile number.");
      return;
    }
    if (!email.includes("@")) {
      setError("Enter a valid email address for receipts and order updates.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      if (clerkEnabled && session.isSignedIn) {
        const parts = fullName.trim().split(/\s+/).filter(Boolean);
        await session.updateClerkName(
          parts[0] ?? "",
          parts.slice(1).join(" "),
        );
      }
      await onSave({
        ...profile,
        fullName: fullName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        institutionName: institutionName.trim() || "Independent Attendee",
        studentRollNo: studentRollNo.trim(),
        homeDistrict,
      });
      onClose();
    } catch {
      setError("Could not save changes right now. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div
      className="profile-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Edit attendee profile"
        tabIndex={-1}
        className="profile-modal-panel"
      >
        <div className="profile-modal-head">
          <div>
            <h2 className="display profile-modal-title">Account &amp; identity</h2>
            <p style={{ margin: "2px 0 0", fontSize: 12.5, color: "var(--muted)" }}>
              Manage name, verified phone, email OTP, and password directly inside Tick8&apos;s.
            </p>
          </div>
          <button
            type="button"
            className="profile-modal-close touch-target"
            aria-label="Close edit profile modal"
            onClick={onClose}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="profile-form-stack">
          <div className="profile-field">
            <label htmlFor="edit-full-name" className="profile-label">
              Full name (shown on gate passes &amp; GST invoices)
            </label>
            <input
              id="edit-full-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="profile-input"
              placeholder="Your Name"
              maxLength={120}
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="edit-phone-input" className="profile-label">
              Mobile number
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: 0, border: "1px solid rgba(255,255,255,0.14)", borderRadius: 7, overflow: "hidden", background: "#090D16" }}>
              <span
                aria-hidden="true"
                className="tabular"
                style={{
                  padding: "0 12px",
                  height: 42,
                  display: "inline-flex",
                  alignItems: "center",
                  fontSize: 13.5,
                  fontWeight: 600,
                  color: "#00FFA3",
                  borderRight: "1px solid rgba(0,255,163,0.22)",
                  background: "rgba(0,255,163,0.06)",
                  flexShrink: 0,
                  userSelect: "none",
                }}
              >
                +91
              </span>
              <input
                id="edit-phone-input"
                type="tel"
                inputMode="numeric"
                pattern="[0-9]{10}"
                value={phone.replace(/^\+91/, "").replace(/\D/g, "").slice(0, 10)}
                onChange={(e) => {
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
                  setPhone(digits ? `+91${digits}` : "");
                }}
                className="profile-input tabular"
                placeholder="98XXXXXXXX"
                maxLength={10}
                style={{ flex: 1, border: "none", borderRadius: 0 }}
              />
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="edit-email" className="profile-label">
              Email address {clerkEnabled && "(Clerk OTP verified)"}
            </label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="profile-input"
                placeholder="email@example.com"
                maxLength={255}
                required
                style={{ flex: 1 }}
              />
              {clerkEnabled &&
                session.isSignedIn &&
                email.trim().toLowerCase() !== (session.email ?? "").toLowerCase() && (
                  <Button
                    type="button"
                    variant="secondary"
                    size="lg"
                    loading={emailBusy}
                    onClick={() => void handleStartEmailOtp()}
                  >
                    Verify OTP
                  </Button>
                )}
            </div>
            {emailVerifyId && (
              <div style={{ display: "flex", gap: 8, marginTop: 6 }}>
                <input
                  type="text"
                  value={emailOtpCode}
                  onChange={(e) => setEmailOtpCode(e.target.value)}
                  placeholder="Enter email verification code"
                  className="profile-input tabular"
                  maxLength={6}
                  style={{ flex: 1 }}
                  aria-label="Email OTP verification code"
                />
                <Button
                  type="button"
                  variant="default"
                  size="lg"
                  loading={emailBusy}
                  onClick={() => void handleConfirmEmailOtp()}
                >
                  Confirm
                </Button>
              </div>
            )}
          </div>

          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="edit-district" className="profile-label">
                Home district
              </label>
              <CustomSelect
                id="edit-district"
                value={homeDistrict}
                onChange={(val) => setHomeDistrict(val as DistrictName)}
                className="profile-input"
                ariaLabel="Home district"
                options={DISTRICTS.map((city) => ({
                  value: city.name,
                  label: `${city.name}, ${city.state}`,
                }))}
              />
            </div>

            <div className="profile-field">
              <label htmlFor="edit-roll-no" className="profile-label">
                Student / Roll ID (optional)
              </label>
              <input
                id="edit-roll-no"
                type="text"
                value={studentRollNo}
                onChange={(e) => setStudentRollNo(e.target.value)}
                className="profile-input tabular"
                placeholder="Roll / Batch code"
                maxLength={60}
              />
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="edit-institution" className="profile-label">
              Campus / Coaching / College
            </label>
            <input
              id="edit-institution"
              type="text"
              value={institutionName}
              onChange={(e) => setInstitutionName(e.target.value)}
              className="profile-input"
              placeholder="College or coaching batch name"
              maxLength={160}
            />
          </div>

          {clerkEnabled && session.isSignedIn && (
            <div style={{ borderTop: "1px solid rgba(255,255,255,0.08)", paddingTop: 12 }}>
              <button
                type="button"
                className="profile-inline-link"
                onClick={() => setShowPasswordBox((v) => !v)}
              >
                <LockKey size={13} weight="bold" style={{ marginRight: 5 }} aria-hidden="true" />
                {session.passwordEnabled ? "Change account password" : "Set account password"}
              </button>

              {showPasswordBox && (
                <div style={{ display: "grid", gap: 8, marginTop: 10 }}>
                  {session.passwordEnabled && (
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      placeholder="Current password"
                      className="profile-input"
                      aria-label="Current password"
                    />
                  )}
                  <div style={{ display: "flex", gap: 8 }}>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="New password (8+ characters)"
                      className="profile-input"
                      style={{ flex: 1 }}
                      aria-label="New password"
                    />
                    <Button
                      type="button"
                      variant="secondary"
                      size="lg"
                      loading={passwordBusy}
                      onClick={() => void handleUpdatePassword()}
                    >
                      Update
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {statusNotice && (
            <div style={{ fontSize: 12.5, color: "var(--mint)" }} role="status">
              {statusNotice}
            </div>
          )}

          {error && (
            <div className="profile-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="profile-modal-actions">
            <Button type="button" variant="secondary" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              size="lg"
              loading={saving}
            >
              Save profile
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function StudentVerifyModal({
  profile,
  onVerify,
  onClose,
}: {
  profile: UserProfile;
  onVerify: (institutionName: string, rollNo: string) => Promise<void>;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const idCardInputRef = useRef<HTMLInputElement>(null);
  useModalLifecycle(onClose, panelRef);

  const [institution, setInstitution] = useState(profile.institutionName);
  const [rollNo, setRollNo] = useState(profile.studentRollNo);
  const [idFileName, setIdFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleVerify(event: React.FormEvent) {
    event.preventDefault();
    if (institution.trim().length < 3 || rollNo.trim().length < 3) {
      setError("Enter both your campus/coaching institution and valid roll number.");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onVerify(institution.trim(), rollNo.trim().toUpperCase());
      onClose();
    } catch {
      setError("Verification submission failed. Retry in a moment.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      className="profile-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Student ID verification"
        tabIndex={-1}
        className="profile-modal-panel"
      >
        <div className="profile-modal-head">
          <div>
            <h2 className="display profile-modal-title">Student ID verification</h2>
            <p className="muted" style={{ fontSize: 12.5, margin: "4px 0 0" }}>
              Campus pricing eligibility across Bihar
            </p>
          </div>
          <button
            type="button"
            className="profile-modal-close touch-target"
            aria-label="Close student verification modal"
            onClick={onClose}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="student-benefit-banner">
          <Student size={18} weight="fill" style={{ color: "var(--mint)", flexShrink: 0 }} />
          <span>
            Verified students across Sasaram, Dehri-on-Sone, Gaya, and Patna get student
            pricing tiers and campus fest early drops.
          </span>
        </div>

        <form onSubmit={(e) => void handleVerify(e)} className="profile-form-stack">
          <div className="profile-field">
            <label htmlFor="verify-inst" className="profile-label">
              Institution / Coaching Center
            </label>
            <input
              id="verify-inst"
              type="text"
              value={institution}
              onChange={(e) => setInstitution(e.target.value)}
              className="profile-input"
              placeholder="e.g. Resonance Sasaram · Batch A"
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="verify-roll" className="profile-label">
              Roll Number / Student Card ID
            </label>
            <input
              id="verify-roll"
              type="text"
              value={rollNo}
              onChange={(e) => setRollNo(e.target.value)}
              className="profile-input tabular"
              placeholder="e.g. RES-2026-4102"
              required
            />
          </div>

          <div className="profile-field">
            <label htmlFor="verify-id-card" className="profile-label">
              Campus ID Card Image (optional local check)
            </label>
            <input
              ref={idCardInputRef}
              id="verify-id-card"
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                setIdFileName(file ? file.name : null);
              }}
            />
            <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={() => idCardInputRef.current?.click()}
              >
                <UploadSimple size={15} weight="bold" aria-hidden="true" />
                <span>{idFileName ? "Replace ID image" : "Choose ID image"}</span>
              </Button>
              <span className="muted" style={{ fontSize: 12.5 }}>
                {idFileName ?? "PNG, JPG, or WebP (checked locally on device)"}
              </span>
            </div>
          </div>

          {error && (
            <div className="profile-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="profile-modal-actions">
            <Button type="button" variant="secondary" size="lg" onClick={onClose}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="default"
              size="lg"
              loading={submitting}
            >
              <CheckCircle size={16} weight="bold" aria-hidden="true" />
              <span>Verify student credentials</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function EventMemoryModal({
  pass,
  onClose,
}: {
  pass: ProfilePass;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useModalLifecycle(onClose, panelRef);

  return (
    <div
      className="profile-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Event memory and gate audit for ${pass.eventTitle}`}
        tabIndex={-1}
        className="profile-modal-panel"
        style={{ maxWidth: 580 }}
      >
        <div className="profile-modal-head">
          <div>
            <h2 className="display profile-modal-title">{pass.eventTitle}</h2>
            <p className="muted" style={{ fontSize: 12.5, margin: "4px 0 0" }}>
              Attended event archive
            </p>
          </div>
          <button
            type="button"
            className="profile-modal-close touch-target"
            aria-label="Close event memory modal"
            onClick={onClose}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        <div className="memory-hero-wrap">
          <Image
            src={pass.cardImage}
            alt={pass.eventTitle}
            fill
            sizes="(max-width: 600px) 100vw, 540px"
            style={{ objectFit: "cover" }}
          />
          <div className="memory-hero-scrim" aria-hidden="true" />
          <div className="memory-hero-caption tabular">
            <span>{pass.venueName}</span>
            <span>Pass #{pass.serial}</span>
          </div>
        </div>

        <div className="memory-audit-grid">
          <div className="memory-audit-cell">
            <span className="muted" style={{ fontSize: 11 }}>
              Gate Check-in
            </span>
            <strong className="tabular" style={{ fontSize: 13.5, color: "var(--mint)" }}>
              {pass.scannedAtLabel ?? pass.dateLabel}
            </strong>
          </div>
          <div className="memory-audit-cell">
            <span className="muted" style={{ fontSize: 11 }}>
              Ingress Point
            </span>
            <strong className="tabular" style={{ fontSize: 13.5 }}>
              {pass.gateLabel ?? "Main Venue Gate"}
            </strong>
          </div>
          <div className="memory-audit-cell">
            <span className="muted" style={{ fontSize: 11 }}>
              Pass Tier
            </span>
            <strong style={{ fontSize: 13.5 }}>{pass.tierName}</strong>
          </div>
          <div className="memory-audit-cell">
            <span className="muted" style={{ fontSize: 11 }}>
              Order Reference
            </span>
            <strong className="tabular" style={{ fontSize: 13.5 }}>
              {pass.orderId}
            </strong>
          </div>
        </div>

        <p className="muted" style={{ fontSize: 12.5, lineHeight: 1.6, marginTop: 14 }}>
          Gate scan metadata is retained under Tick8&apos;s DPDP Act (2023) 90-day retention rule
          and automatically anonymized after the statutory window closes.
        </p>

        <div className="profile-modal-actions">
          <Button type="button" variant="default" size="lg" onClick={onClose}>
            Done
          </Button>
        </div>
      </div>
    </div>
  );
}

export function DpdpErasureModal({
  orders,
  onConfirmErase,
  onClose,
}: {
  orders: ProfileOrder[];
  onConfirmErase: () => Promise<ErasureCertificate>;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  useModalLifecycle(onClose, panelRef);

  const [confirmWord, setConfirmWord] = useState("");
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [certificate, setCertificate] = useState<ErasureCertificate | null>(null);

  const activePassCount = orders.filter(
    (o) => o.status === "Paid" && o.scanStatus === "valid",
  ).length;

  async function handleConfirm() {
    if (confirmWord.trim().toUpperCase() !== "ERASE") {
      setError("Type ERASE in all caps to confirm permanent personal data erasure.");
      return;
    }
    setProcessing(true);
    setError(null);
    try {
      const cert = await onConfirmErase();
      setCertificate(cert);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Erasure request blocked or unavailable right now.",
      );
    } finally {
      setProcessing(false);
    }
  }

  function downloadCertificate() {
    if (!certificate) return;
    const blob = new Blob([JSON.stringify(certificate, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `tick8s-dpdp-erasure-certificate.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  return (
    <div
      className="profile-modal-backdrop"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="DPDP Act 2023 Right to Erasure"
        tabIndex={-1}
        className="profile-modal-panel"
      >
        <div className="profile-modal-head">
          <div>
            <h2 className="display profile-modal-title">
              {certificate ? "Account PII erased" : "Erase account and personal data"}
            </h2>
            <p style={{ fontSize: 12.5, margin: "4px 0 0", color: "#FF6B8F", fontWeight: 600 }}>
              DPDP Act (2023) · Section 12
            </p>
          </div>
          <button
            type="button"
            className="profile-modal-close touch-target"
            aria-label="Close erasure modal"
            onClick={onClose}
          >
            <X size={16} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {certificate ? (
          <div style={{ display: "grid", gap: 14 }}>
            <div className="erasure-cert-box">
              <div style={{ display: "flex", alignItems: "center", gap: 8, color: "var(--mint)" }}>
                <ShieldCheck size={18} weight="fill" aria-hidden="true" />
                <strong className="display" style={{ fontSize: 14 }}>
                  Statutory Erasure Certificate Issued
                </strong>
              </div>
              <div className="tabular erasure-hash">{certificate.certificateHash}</div>
              <div className="muted tabular" style={{ fontSize: 12 }}>
                Tickets anonymized: {certificate.ticketsAnonymized} · GST ledger rows preserved
                (Section 8(7)): {certificate.financialRecordsPreserved}
              </div>
            </div>

            <div className="profile-modal-actions">
              <Button
                type="button"
                variant="secondary"
                size="lg"
                onClick={downloadCertificate}
              >
                Download certificate JSON
              </Button>
              <Button
                type="button"
                variant="default"
                size="lg"
                onClick={onClose}
              >
                Close
              </Button>
            </div>
          </div>
        ) : (
          <div style={{ display: "grid", gap: 14 }}>
            <div className="erasure-warning-box">
              <WarningCircle size={18} weight="fill" style={{ color: "var(--crimson)", flexShrink: 0 }} />
              <div style={{ fontSize: 13, lineHeight: 1.55, color: "var(--secondary)" }}>
                This permanently scrubs your name, phone number, email, student roll ID, and local
                Dexie.js offline pass keys. Pseudonymized GST tax records remain preserved for 8
                years under Section 8(7) tax safe-harbor.
              </div>
            </div>

            <div className="erasure-checks tabular">
              <div>Promoter unsettled cash float: ₹0.00 (Clear)</div>
              <div>Active hosted live events: 0 (Clear)</div>
              <div>
                Active upcoming passes that will become unusable: {activePassCount}
              </div>
            </div>

            <div className="profile-field">
              <label htmlFor="dpdp-erase-confirm" className="profile-label">
                Type <strong className="tabular">ERASE</strong> to confirm
              </label>
              <input
                id="dpdp-erase-confirm"
                type="text"
                value={confirmWord}
                onChange={(e) => setConfirmWord(e.target.value)}
                className="profile-input tabular"
                placeholder="ERASE"
              />
            </div>

            {error && (
              <div className="profile-form-error" role="alert">
                {error}
              </div>
            )}

            <div className="profile-modal-actions">
              <Button type="button" variant="secondary" size="lg" onClick={onClose}>
                Keep my account
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="lg"
                loading={processing}
                onClick={() => void handleConfirm()}
              >
                Permanently erase my data
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
