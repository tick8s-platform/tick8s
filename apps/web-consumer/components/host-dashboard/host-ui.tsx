"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowsClockwise, CaretDown, Check, CircleNotch, WarningCircle, X } from "@phosphor-icons/react";
import { useHostDashboard } from "./host-dashboard-context";
import { E_OUT } from "./host-motion";
import { cn } from "@/lib/utils";

/**
 * Format INR cleanly with Indian numbering and zero NaN/undefined leaks.
 */
export function formatInr(amount: number | null | undefined): string {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `₹${Math.round(safe).toLocaleString("en-IN")}`;
}

/**
 * Format compact INR for tight chart axes (e.g. ₹4.8L, ₹95k).
 */
export function formatInrCompact(amount: number): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (safe >= 10000000) return `₹${(safe / 10000000).toFixed(1)}Cr`;
  if (safe >= 100000) return `₹${(safe / 100000).toFixed(1)}L`;
  if (safe >= 1000) return `₹${Math.round(safe / 1000)}k`;
  return `₹${Math.round(safe)}`;
}

export type HostBadgeTone = "mint" | "amber" | "crimson" | "blue" | "neutral";

const TONE_CLASSES: Record<HostBadgeTone, string> = {
  mint: "border-[var(--host-mint-border)] bg-[var(--host-mint-soft)] text-[var(--host-mint)]",
  amber: "border-[var(--host-amber-border)] bg-[var(--host-amber-soft)] text-[var(--host-amber)]",
  crimson: "border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)]",
  blue: "border-[var(--host-blue-border)] bg-[var(--host-blue-soft)] text-[var(--host-blue)]",
  neutral: "border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-secondary)]",
};

export function HostStatusBadge({
  tone = "neutral",
  dot = false,
  pulse = false,
  children,
  className,
}: {
  tone?: HostBadgeTone;
  dot?: boolean;
  pulse?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={cn("h-1.5 w-1.5 rounded-full bg-current", pulse && "host-pulse-dot")}
        />
      )}
      <span className="inline-flex items-center gap-1.5">{children}</span>
    </span>
  );
}

export type HostButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "subtle";
export type HostButtonSize = "xs" | "sm" | "md" | "lg";

const HOST_BUTTON_VARIANTS: Record<HostButtonVariant, string> = {
  primary: "host-fy-primary font-semibold",
  secondary:
    "border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-primary)] hover:border-[var(--host-border-strong)] hover:bg-[var(--host-bg-hover)] active:scale-[0.975]",
  ghost: "host-fy-ghost font-semibold",
  danger:
    "border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] text-[var(--host-crimson-text)] hover:bg-[var(--host-crimson)] hover:text-white active:scale-[0.975]",
  subtle:
    "text-[var(--host-text-muted)] hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)] active:scale-[0.97]",
};

const HOST_BUTTON_SIZES: Record<HostButtonSize, string> = {
  xs: "h-7 px-2.5 text-[11.5px] gap-1 rounded-lg",
  sm: "h-8 px-3 text-[12px] gap-1.5 rounded-full",
  md: "h-10 px-4 text-[13px] gap-2 rounded-full",
  lg: "h-11 px-5 text-[14px] gap-2 rounded-full",
};

export function HostButton({
  variant = "secondary",
  size = "md",
  loading = false,
  disabled,
  className,
  children,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: HostButtonVariant;
  size?: HostButtonSize;
  loading?: boolean;
}) {
  const isDisabled = Boolean(disabled || loading);
  return (
    <button
      {...props}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      className={cn(
        "inline-flex shrink-0 items-center justify-center font-display font-semibold whitespace-nowrap transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-150 disabled:opacity-45 disabled:cursor-not-allowed",
        HOST_BUTTON_VARIANTS[variant],
        HOST_BUTTON_SIZES[size],
        loading && "cursor-wait",
        className,
      )}
    >
      {loading && (
        <CircleNotch
          size={size === "xs" ? 12 : 14}
          weight="bold"
          className="animate-spin shrink-0"
          aria-hidden="true"
        />
      )}
      {children}
    </button>
  );
}

export function HostErrorBanner({
  title = "Couldn't sync latest data",
  message,
  onRetry,
  retrying = false,
  className,
}: {
  title?: string;
  message: string;
  onRetry?: () => void | Promise<void>;
  retrying?: boolean;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-4 py-3 text-[13px] text-[var(--host-text-primary)]",
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <WarningCircle
          size={18}
          weight="fill"
          className="mt-0.5 shrink-0 text-[var(--host-crimson-text)]"
          aria-hidden="true"
        />
        <div className="min-w-0">
          <p className="font-display text-[13px] font-semibold text-[var(--host-text-primary)]">
            {title}
          </p>
          <p className="text-[12px] text-[var(--host-text-secondary)] break-words">
            {message}
          </p>
        </div>
      </div>
      {onRetry && (
        <HostButton
          variant="danger"
          size="sm"
          loading={retrying}
          onClick={() => void onRetry()}
          className="bg-[var(--host-bg-card)]"
        >
          {!retrying && <ArrowsClockwise size={13} weight="bold" aria-hidden="true" />}
          <span>{retrying ? "Retrying…" : "Try again"}</span>
        </HostButton>
      )}
    </div>
  );
}

export function HostOverviewSkeleton() {
  return (
    <div className="host-fy-grid" aria-busy="true" aria-label="Loading event overview">
      {(["s1", "s2", "s3", "s4"] as const).map((area) => (
        <div
          key={area}
          style={{ gridArea: area }}
          className="flex min-h-[150px] xl:min-h-[164px] flex-col justify-between rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-[18px] sm:p-5"
        >
          <div className="flex items-center justify-between gap-3">
            <div className="h-4 w-24 rounded-md bg-[var(--host-bg-raised)] tick8s-sk-bar" />
            <div className="h-8 w-8 rounded-full bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          </div>
          <div className="h-9 w-32 rounded-lg bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          <div className="h-3.5 w-36 rounded-md bg-[var(--host-bg-raised)] tick8s-sk-bar" />
        </div>
      ))}
      <div
        style={{ gridArea: "an" }}
        className="flex min-h-[260px] flex-col justify-between rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-[18px] sm:p-5"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="h-5 w-32 rounded-md bg-[var(--host-bg-raised)] tick8s-sk-bar" />
          <div className="h-9 w-36 rounded-full bg-[var(--host-bg-raised)] tick8s-sk-bar" />
        </div>
        <div className="mt-6 grid h-[160px] grid-cols-7 items-end gap-3">
          {[42, 65, 52, 86, 74, 58, 70].map((h, idx) => (
            <div
              key={idx}
              style={{ height: `${h}%` }}
              className="w-full rounded-full bg-[var(--host-bg-raised)] tick8s-sk-bar"
            />
          ))}
        </div>
      </div>
      <div className="host-fy-side">
        <div className="host-fy-grow min-h-[240px] rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-[18px] sm:p-5 tick8s-sk-bar" />
        <div className="min-h-[200px] rounded-[20px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-[18px] sm:p-5 tick8s-sk-bar" />
      </div>
    </div>
  );
}

export function HostEmptyState({
  icon,
  title,
  description,
  action,
  className,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center gap-2.5 rounded-xl border border-dashed border-[var(--host-border-strong)] bg-[var(--host-bg-raised)]/65 px-6 py-10 text-center",
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)] shadow-2xs"
        >
          {icon}
        </div>
      )}
      <div className="space-y-1 max-w-sm">
        <p className="font-display text-[14px] font-semibold text-[var(--host-text-primary)] text-balance">
          {title}
        </p>
        <p className="text-[12.5px] leading-relaxed text-[var(--host-text-muted)] text-pretty">
          {description}
        </p>
      </div>
      {action && <div className="pt-1">{action}</div>}
    </div>
  );
}

export interface HostSelectOption {
  value: string;
  label: string;
  hint?: string;
}

export function HostSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Select option",
  ariaLabel,
  className,
  size = "md",
  disabled = false,
  error,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: HostSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  size?: "xs" | "sm" | "md";
  disabled?: boolean;
  error?: string;
}) {
  const { theme } = useHostDashboard();
  const [open, setOpen] = useState(false);
  const [menuPos, setMenuPos] = useState<{
    top: number;
    left: number;
    width: number;
    openUp: boolean;
    maxHeight: number;
  } | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listId = useId();
  const errorId = useId();

  const selected = options.find((o) => o.value === value);

  const updatePosition = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
    const available = Math.max(140, Math.min(240, openUp ? spaceAbove : spaceBelow));
    const width = Math.min(window.innerWidth - 24, Math.max(rect.width, 168));
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    setMenuPos({
      top: openUp ? rect.top - 6 : rect.bottom + 6,
      left,
      width,
      openUp,
      maxHeight: available,
    });
  }, []);

  useLayoutEffect(() => {
    if (!open || disabled) {
      setMenuPos(null);
      return;
    }
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, disabled, updatePosition]);

  useEffect(() => {
    if (!open || disabled) return;
    const away = (e: PointerEvent) => {
      const target = e.target as Node;
      if (
        !wrapRef.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open, disabled]);

  const onMenuKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    const btns = [...(menuRef.current?.querySelectorAll<HTMLButtonElement>("[role=option]") ?? [])];
    if (btns.length === 0) return;
    const idx = btns.indexOf(document.activeElement as HTMLButtonElement);
    const next = idx < 0 ? 0 : (idx + (e.key === "ArrowDown" ? 1 : btns.length - 1)) % btns.length;
    btns[next]?.focus();
  };

  return (
    <div ref={wrapRef} className={cn("relative", className)}>
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open && !disabled}
        aria-controls={open && !disabled ? listId : undefined}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        aria-label={ariaLabel}
        onClick={() => {
          if (!disabled) setOpen((o) => !o);
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2 rounded-xl border-[1.5px] border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-left text-[var(--host-text-primary)] transition-[border-color,box-shadow,background-color,transform,opacity] duration-150 hover:not-disabled:border-[var(--host-border-strong)] active:not-disabled:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed",
          open && !disabled && "border-[var(--fy-600)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--fy-600)_20%,transparent)]",
          error && "border-[var(--host-crimson)] shadow-[0_0_0_3px_var(--host-crimson-soft)]",
          size === "xs"
            ? "h-7 rounded-lg px-2 text-[11px] font-medium"
            : size === "sm"
              ? "h-9 px-3 text-[12.5px] font-semibold"
              : "h-11 px-3.5 text-[14px] font-medium",
        )}
      >
        <span className={cn("truncate", !selected && "text-[var(--host-text-dim)]")}>
          {selected ? selected.label : placeholder}
        </span>
        <CaretDown
          size={14}
          weight="bold"
          aria-hidden="true"
          className={cn(
            "shrink-0 text-[var(--host-text-dim)] transition-transform duration-200",
            open && "rotate-180 text-[var(--fy-mark)]",
          )}
        />
      </button>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && menuPos && (
              <motion.div
                ref={menuRef}
                id={listId}
                role="listbox"
                data-host-theme={theme}
                onKeyDown={onMenuKeyDown}
                style={{
                  position: "fixed",
                  left: menuPos.left,
                  width: menuPos.width,
                  maxHeight: menuPos.maxHeight,
                  ...(menuPos.openUp
                    ? { bottom: window.innerHeight - menuPos.top }
                    : { top: menuPos.top }),
                }}
                initial={{ opacity: 0, y: menuPos.openUp ? 6 : -6, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: menuPos.openUp ? 4 : -4, scale: 0.98, transition: { duration: 0.14 } }}
                transition={{ type: "spring", bounce: 0, duration: 0.35 }}
                className="host-os-shell z-[100] overflow-y-auto rounded-[16px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-1.5 shadow-[var(--fy-pop)]"
              >
                {options.map((opt) => {
                  const isSelected = opt.value === value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        onChange(opt.value);
                        setOpen(false);
                        btnRef.current?.focus();
                      }}
                      className={cn(
                        "flex w-full items-center justify-between gap-2 rounded-[11px] px-3 py-2 text-left text-[13px] transition-colors outline-none",
                        isSelected
                          ? "bg-[var(--fy-soft)] font-semibold text-[var(--host-text-primary)]"
                          : "font-medium text-[var(--host-text-secondary)] hover:bg-[var(--host-bg-raised)] focus-visible:bg-[var(--host-bg-raised)]",
                      )}
                    >
                      <span className="min-w-0 truncate">
                        <span className="block truncate">{opt.label}</span>
                        {opt.hint && (
                          <span className="block truncate font-mono text-[11px] text-[var(--fy-faint)]">
                            {opt.hint}
                          </span>
                        )}
                      </span>
                      {isSelected && (
                        <Check
                          size={14}
                          weight="bold"
                          className="shrink-0 text-[var(--fy-mark)]"
                          aria-hidden="true"
                        />
                      )}
                    </button>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-[11.5px] font-medium text-[var(--host-crimson-text)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function HostDialog({
  open,
  onClose,
  title,
  subtitle,
  icon,
  variant = "modal",
  maxWidthClass = "max-w-md",
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  variant?: "modal" | "drawer";
  maxWidthClass?: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    openerRef.current =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const panel = panelRef.current;
      if (!panel) return;
      // Prefer form fields over the header close button, which appears earlier in DOM order.
      const firstField = panel.querySelector<HTMLElement>(
        'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])',
      );
      const firstAction = panel.querySelector<HTMLElement>(
        'button:not([disabled]):not([data-dialog-close="true"])',
      );
      const fallback = panel.querySelector<HTMLElement>('button:not([disabled])');
      (firstField ?? firstAction ?? fallback ?? panel).focus();
    }, 20);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onCloseRef.current();
        return;
      }
      if (e.key === "Tab" && panelRef.current) {
        const els = [
          ...panelRef.current.querySelectorAll<HTMLElement>(
            'a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), button:not([disabled])',
          ),
        ];
        if (els.length === 0) return;
        const first = els[0]!;
        const last = els[els.length - 1]!;
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = prevOverflow;
      openerRef.current?.focus();
    };
  }, [open]);

  return (
    <AnimatePresence>
      {open ? (
        variant === "drawer" ? (
          <motion.div
            key="host-drawer-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[4px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={onClose}
          >
            <motion.div
              ref={panelRef}
              onClick={(e) => e.stopPropagation()}
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.32, ease: E_OUT }}
              className={cn(
                "w-full rounded-l-[24px] bg-[var(--host-bg-card)] border-l border-[var(--host-border-card)] flex flex-col justify-between max-h-dvh overflow-y-auto shadow-[var(--fy-pop)]",
                maxWidthClass,
              )}
            >
              <div className="p-5 sm:p-6 space-y-5 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    {subtitle && (
                      <div className="font-mono text-[11.5px] font-semibold text-[var(--fy-text)]">
                        {subtitle}
                      </div>
                    )}
                    <h2
                      id={titleId}
                      className="mt-0.5 font-display text-[20px] font-bold tracking-[-0.02em] text-[var(--host-text-primary)] text-balance break-words"
                    >
                      {title}
                    </h2>
                  </div>
                  <button
                    type="button"
                    data-dialog-close="true"
                    onClick={onClose}
                    aria-label="Close panel"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--host-text-muted)] transition-colors hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                  >
                    <X size={17} weight="bold" aria-hidden="true" />
                  </button>
                </div>
                {children}
              </div>

              {footer && (
                <div className="border-t border-[var(--host-border-subtle)] bg-[var(--host-bg-raised)] px-5 py-4 sm:px-6">
                  {footer}
                </div>
              )}
            </motion.div>
          </motion.div>
        ) : (
          <motion.div
            key="host-modal-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 p-0 sm:p-4 backdrop-blur-[4px]"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={onClose}
          >
            <motion.div
              ref={panelRef}
              onClick={(e) => e.stopPropagation()}
              initial={{ opacity: 0, y: 16, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98, transition: { duration: 0.15 } }}
              transition={{ duration: 0.3, ease: E_OUT }}
              className={cn(
                "w-full rounded-t-[24px] sm:rounded-[24px] border border-[var(--host-border-card)] bg-[var(--host-bg-card)] p-5 sm:p-6 shadow-[var(--fy-pop)] max-h-[90dvh] overflow-y-auto",
                maxWidthClass,
              )}
            >
              <div className="flex items-start justify-between gap-3 mb-5">
                <div className="flex items-start gap-3 min-w-0">
                  {icon && (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[var(--fy-soft)] border border-[var(--host-border-card)]">
                      {icon}
                    </span>
                  )}
                  <div className="min-w-0">
                    <h2
                      id={titleId}
                      className="font-display text-[19px] font-bold tracking-[-0.02em] text-[var(--host-text-primary)] text-balance"
                    >
                      {title}
                    </h2>
                    {subtitle && (
                      <p className="mt-0.5 text-[12.5px] text-[var(--host-text-muted)]">
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  data-dialog-close="true"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[var(--host-text-muted)] transition-colors hover:bg-[var(--host-bg-raised)] hover:text-[var(--host-text-primary)]"
                >
                  <X size={17} weight="bold" aria-hidden="true" />
                </button>
              </div>

              {children}

              {footer && (
                <div className="mt-5 border-t border-[var(--host-border-subtle)] pt-4">
                  {footer}
                </div>
              )}
            </motion.div>
          </motion.div>
        )
      ) : null}
    </AnimatePresence>
  );
}

export function HostDashboardShell({ children }: { children: ReactNode }) {
  const { theme } = useHostDashboard();
  return (
    <MotionConfig reducedMotion="user">
      <div
        data-host-theme={theme}
        className="host-os-shell min-h-[100dvh] bg-[var(--host-bg-outer)] text-[var(--host-text-primary)] transition-colors duration-200"
      >
        <div className="mx-auto flex min-h-[100dvh] w-full max-w-[100rem] gap-3 p-2.5 sm:gap-[14px] sm:p-[14px] lg:h-[100dvh] lg:min-h-0 lg:overflow-hidden">
          {children}
        </div>
      </div>
    </MotionConfig>
  );
}
