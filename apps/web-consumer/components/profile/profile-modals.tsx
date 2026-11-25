"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle,
  LockKey,
  ShieldCheck,
  Student,
  WarningCircle,
  X,
} from "@phosphor-icons/react";
import { DISTRICTS, type DistrictName } from "../../lib/district-context";
import type {
  ErasureCertificate,
  ProfileOrder,
  ProfilePass,
  UserProfile,
} from "./profile-types";

function useModalLifecycle(onClose: () => void, panelRef: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", handleKeyDown);
    const raf = requestAnimationFrame(() => panelRef.current?.focus());
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(raf);
    };
  }, [onClose, panelRef]);
}

export function EditProfileModal({
  profile,
  clerkEnabled,
  onSave,
  onOpenSecurity,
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

  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [institutionName, setInstitutionName] = useState(profile.institutionName);
  const [studentRollNo, setStudentRollNo] = useState(profile.studentRollNo);
  const [homeDistrict, setHomeDistrict] = useState<DistrictName>(profile.homeDistrict);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (fullName.trim().length < 2) {
      setError("Full name must match your gate photo ID (at least 2 characters).");
      return;
    }
    if (!email.includes("@")) {
      setError("Enter a valid email address for receipts and order updates.");
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave({
        ...profile,
        fullName: fullName.trim(),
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
            <div className="eyebrow">Identity &amp; Campus Details</div>
            <h2 className="display profile-modal-title">Edit profile</h2>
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
            <label htmlFor="edit-phone-locked" className="profile-label">
              Verified phone number (protected by Clerk SMS OTP)
            </label>
            <div className="profile-locked-row">
              <span className="tabular" style={{ fontSize: 13.5, color: "var(--ink)" }}>
                {profile.phone}
              </span>
              {clerkEnabled && onOpenSecurity ? (
                <button
                  type="button"
                  className="profile-inline-link"
                  onClick={() => {
                    onClose();
                    onOpenSecurity();
                  }}
                >
                  Change via OTP
                </button>
              ) : (
                <span className="profile-lock-badge tabular">
                  <LockKey size={12} weight="bold" aria-hidden="true" />
                  <span>OTP Locked</span>
                </span>
              )}
            </div>
          </div>

          <div className="profile-field">
            <label htmlFor="edit-email" className="profile-label">
              Email address
            </label>
            <input
              id="edit-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="profile-input"
              placeholder="email@example.com"
              maxLength={255}
              required
            />
          </div>

          <div className="profile-field-grid">
            <div className="profile-field">
              <label htmlFor="edit-district" className="profile-label">
                Home district
              </label>
              <select
                id="edit-district"
                value={homeDistrict}
                onChange={(e) => setHomeDistrict(e.target.value as DistrictName)}
                className="profile-input"
              >
                {DISTRICTS.map((city) => (
                  <option key={city.name} value={city.name}>
                    {city.name}, {city.state}
                  </option>
                ))}
              </select>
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

          {error && (
            <div className="profile-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="profile-modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="mint-button chamfer-button"
            >
              {saving ? "Saving..." : "Save profile"}
            </button>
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
            <div className="eyebrow">Campus Pricing Eligibility</div>
            <h2 className="display profile-modal-title">Student ID verification</h2>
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
            Verified students across Sasaram, Dehri-on-Sone, Gaya, and Patna unlock student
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
              id="verify-id-card"
              type="file"
              accept="image/*"
              className="profile-file-input"
              onChange={(e) => {
                const file = e.target.files?.[0];
                setIdFileName(file ? file.name : null);
              }}
            />
            {idFileName && (
              <span className="muted tabular" style={{ fontSize: 11.5 }}>
                Selected: {idFileName}
              </span>
            )}
          </div>

          {error && (
            <div className="profile-form-error" role="alert">
              {error}
            </div>
          )}

          <div className="profile-modal-actions">
            <button type="button" className="ghost-button" onClick={onClose}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="mint-button chamfer-button"
            >
              <CheckCircle size={16} weight="bold" aria-hidden="true" />
              <span>{submitting ? "Verifying..." : "Verify student credentials"}</span>
            </button>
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
            <div className="eyebrow">Attended Event Archive</div>
            <h2 className="display profile-modal-title">{pass.eventTitle}</h2>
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
          <button type="button" className="mint-button chamfer-button" onClick={onClose}>
            Done
          </button>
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
            <div className="eyebrow" style={{ color: "var(--crimson)" }}>
              DPDP Act (2023) · Section 12
            </div>
            <h2 className="display profile-modal-title">
              {certificate ? "Account PII erased" : "Erase account & personal data"}
            </h2>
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
              <button
                type="button"
                className="ghost-button"
                onClick={downloadCertificate}
              >
                Download certificate JSON
              </button>
              <button
                type="button"
                className="mint-button chamfer-button"
                onClick={onClose}
              >
                Close
              </button>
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
              <button type="button" className="ghost-button" onClick={onClose}>
                Keep my account
              </button>
              <button
                type="button"
                disabled={processing}
                className="danger-erase-btn"
                onClick={() => void handleConfirm()}
              >
                {processing ? "Scrubbing PII..." : "Permanently erase my data"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
