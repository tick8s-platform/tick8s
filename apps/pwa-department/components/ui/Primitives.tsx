"use client";

import type { ReactNode } from "react";
import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";
import { AlertTriangle, Phone, RefreshCw, ShieldAlert, X } from "lucide-react";
import { PREBUILT_DEPARTMENTS, type CanonicalDepartmentSlug } from "@tick8s/types";
import {
  HostButton,
  HostEmptyState,
  HostStatusBadge,
  type HostBadgeTone,
} from "@tick8s/ui";

export function SectionCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-4 sm:p-5 ${className}`}
    >
      {children}
    </section>
  );
}

export function PageHeader({
  title,
  subtitle,
  badge,
  badgeTone = "neutral",
  actions,
}: {
  title: string;
  subtitle?: string | undefined;
  badge?: string | undefined;
  badgeTone?: HostBadgeTone | undefined;
  actions?: ReactNode | undefined;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="font-display text-[22px] font-semibold leading-tight tracking-tight text-[var(--host-text-primary)] sm:text-[26px]">
            {title}
          </h1>
          {badge ? (
            <HostStatusBadge tone={badgeTone}>{badge}</HostStatusBadge>
          ) : null}
        </div>
        {subtitle ? (
          <p className="mt-1 text-sm text-[var(--host-text-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}

export interface KpiCell {
  label: string;
  value: string | number;
  caption?: string;
  tone?: "default" | "mint" | "amber" | "crimson";
}

const VALUE_TONE_CLASSES: Record<NonNullable<KpiCell["tone"]>, string> = {
  default: "text-[var(--host-text-primary)]",
  mint: "text-[var(--host-mint)]",
  amber: "text-[var(--host-amber)]",
  crimson: "text-[var(--host-crimson-text)]",
};

export function KpiStrip({ items }: { items: KpiCell[] }) {
  const colsClass =
    items.length === 2
      ? "grid-cols-2"
      : items.length === 3
        ? "grid-cols-2 md:grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4";

  return (
    <div className={`grid gap-3 ${colsClass}`}>
      {items.map((item) => (
        <div
          key={item.label}
          className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] px-4 py-3.5"
        >
          <p className="text-[13px] font-medium text-[var(--host-text-muted)]">
            {item.label}
          </p>
          <div className="mt-1">
            <code
              className={`text-xl font-semibold leading-tight sm:text-2xl ${VALUE_TONE_CLASSES[item.tone ?? "default"]}`}
            >
              {item.value}
            </code>
          </div>
          {item.caption ? (
            <p className="mt-1 text-xs text-[var(--host-text-dim)]">
              {item.caption}
            </p>
          ) : null}
        </div>
      ))}
    </div>
  );
}

export function CardHeaderRow({
  title,
  subtitle,
  badge,
  action,
}: {
  title: string;
  subtitle?: string;
  badge?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="font-display text-base font-semibold tracking-tight text-[var(--host-text-primary)]">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle ? (
          <p className="mt-0.5 text-[13px] text-[var(--host-text-muted)]">
            {subtitle}
          </p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

export function FieldGroup({
  htmlFor,
  label,
  hint,
  error,
  children,
}: {
  htmlFor: string;
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label
        htmlFor={htmlFor}
        className="block text-xs font-semibold text-[var(--host-text-secondary)]"
      >
        {label}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-[var(--host-crimson-text)]">
          {error}
        </p>
      ) : hint ? (
        <p className="text-xs text-[var(--host-text-dim)]">{hint}</p>
      ) : null}
    </div>
  );
}

export function GsmCallButton({
  phone,
  label = "GSM Call",
}: {
  phone?: string | null;
  label?: string;
}) {
  if (!phone) {
    return (
      <HostButton
        variant="secondary"
        className="min-h-[44px]"
        disabled
        title="No phone assigned"
      >
        <Phone className="h-4 w-4" aria-hidden="true" />
        <span>No phone</span>
      </HostButton>
    );
  }
  return (
    <a
      href={`tel:${phone}`}
      aria-label={`${label}: ${phone}`}
      className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--host-border-strong)] bg-[var(--host-bg-raised)] px-3.5 text-xs font-semibold text-[var(--host-text-primary)] transition-colors hover:bg-[var(--host-bg-hover)]"
    >
      <Phone className="h-4 w-4 text-[var(--host-mint)]" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

export function BentoModal({
  open,
  title,
  onClose,
  children,
  alert = false,
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  alert?: boolean;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const focusTimer = window.setTimeout(() => {
      const container = panelRef.current;
      if (!container) return;
      const firstFocusable = container.querySelector<HTMLElement>(
        "input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled]), [href], [tabindex]:not([tabindex='-1'])",
      );
      if (firstFocusable) firstFocusable.focus();
      else container.focus();
    }, 10);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = Array.from(
        panelRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])",
        ),
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4"
      role={alert ? "alertdialog" : "dialog"}
      aria-modal="true"
      aria-labelledby={titleId}
      onMouseDown={(e) => {
        if (!alert && e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        tabIndex={-1}
        data-ui="modal"
        className="dept-modal-panel max-h-[90dvh] w-full overflow-y-auto rounded-t-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-5 sm:max-w-lg sm:rounded-2xl"
      >
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3
            id={titleId}
            className="font-display text-lg font-semibold text-[var(--host-text-primary)]"
          >
            {title}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${title}`}
            className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--host-border-card)] text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PortalStateView({
  state,
  errorMessage,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  onRetry,
}: {
  state: "loading" | "error" | "empty";
  errorMessage?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry?: () => void;
}) {
  if (state === "loading") {
    return (
      <div className="space-y-3" aria-busy="true" aria-label="Loading portal workspace">
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[0, 1, 2, 3].map((slot) => (
            <div
              key={slot}
              className="h-24 rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)]"
            />
          ))}
        </div>
        <div className="h-44 rounded-2xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)]" />
      </div>
    );
  }

  if (state === "error") {
    return (
      <SectionCard className="border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertTriangle
              className="mt-0.5 h-5 w-5 shrink-0 text-[var(--host-crimson-text)]"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-semibold text-[var(--host-crimson-text)]">
                Could not sync workspace data
              </p>
              <p className="mt-0.5 text-xs text-[var(--host-text-secondary)]">
                {errorMessage ?? "Offline cache remains available while connection recovers."}
              </p>
            </div>
          </div>
          {onRetry ? (
            <HostButton variant="secondary" className="min-h-[44px]" onClick={onRetry}>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry sync</span>
            </HostButton>
          ) : null}
        </div>
      </SectionCard>
    );
  }

  return (
    <HostEmptyState
      title={emptyTitle ?? "No active items in this view"}
      description={
        emptyDescription ??
        "All operational items in this view have been cleared or assigned."
      }
      action={
        emptyActionLabel && onEmptyAction ? (
          <HostButton variant="primary" className="min-h-[44px]" onClick={onEmptyAction}>
            {emptyActionLabel}
          </HostButton>
        ) : undefined
      }
    />
  );
}

export function AccessLockoutView({
  eventSlug,
  reason,
  allowedDepartments,
  onRetry,
}: {
  eventSlug: string;
  reason: string;
  allowedDepartments: readonly CanonicalDepartmentSlug[];
  onRetry: () => void;
}) {
  return (
    <SectionCard className="border-[var(--host-crimson-border)] bg-[var(--host-bg-card)] p-5 sm:p-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]">
              <ShieldAlert className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold text-[var(--host-text-primary)]">
                Team Invite Needed
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[var(--host-text-muted)]">
                {reason ||
                  "This Google account is not assigned to this team yet. Ask your organizer to add your Google email in Host Dashboard."}
              </p>
            </div>
          </div>
          <UserButton />
        </div>

        {allowedDepartments.length > 0 ? (
          <div className="rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] p-3.5 space-y-2.5">
            <p className="text-xs font-semibold text-[var(--host-text-primary)]">
              Teams assigned to your Google account:
            </p>
            <div className="flex flex-wrap gap-2">
              {allowedDepartments.map((slug) => {
                const meta = PREBUILT_DEPARTMENTS.find((d) => d.slug === slug);
                return (
                  <Link
                    key={slug}
                    href={`/${eventSlug}/${slug}`}
                    className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] px-3.5 text-xs font-semibold text-[var(--host-mint)] no-underline hover:opacity-90"
                  >
                    Open {meta?.name ?? slug}
                  </Link>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2.5">
          <HostButton variant="primary" className="min-h-[44px]" onClick={onRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Check Again</span>
          </HostButton>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-4 text-xs font-semibold text-[var(--host-text-primary)] no-underline hover:bg-[var(--host-bg-hover)]"
          >
            Back to Hub
          </Link>
        </div>
      </div>
    </SectionCard>
  );
}
