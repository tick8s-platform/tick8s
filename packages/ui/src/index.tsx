"use client";

import type {
  ButtonHTMLAttributes,
  CSSProperties,
  PropsWithChildren,
  ReactElement,
  ReactNode,
} from "react";
import { useEffect, useId, useRef } from "react";
import type { RefObject } from "react";

export {
  HostThemeProvider,
  useHostTheme,
  HostPortalShell,
  HostThemeSwitch,
  HostStatusBadge,
  HostButton,
  HostErrorBanner,
  HostEmptyState,
  HostSelect,
  HostMetricCard,
  HostViewHead,
  HostFloatingDock,
  formatInr,
  formatInrCompact,
  type HostTheme,
  type HostBadgeTone,
  type HostButtonVariant,
  type HostButtonSize,
  type HostSelectOption,
  type HostDockItem,
} from "./host-os.js";

export const tick8sTokens = {
  background: "#090D16",
  accent: "#00FFA3",
  accentHover: "#1AFFAD",
  surface: "rgba(18, 26, 43, 0.75)",
  border: "rgba(255, 255, 255, 0.08)",
  text: "#F0F4F8",
  muted: "#8B9BB4",
  warning: "#FFB800",
  danger: "#FF3366",
} as const;

export const chamferedClipPath =
  "polygon(0 0, calc(100% - 12px) 0, 100% 12px, 100% 100%, 0 100%)";

export const chamferCardClipPath =
  "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 0 100%)";

export const chamferPillClipPath =
  "polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px)";

export interface GlassCardProps extends PropsWithChildren {
  className?: string;
  /** Elevation level: 1 = resting card, 2 = elevated / popover surface. */
  level?: 1 | 2;
  /** Render the 45° chamfered silhouette instead of soft rounded corners. */
  chamfer?: boolean;
  /** Subtle mint glow + stronger border on hover. */
  hoverGlow?: boolean;
  style?: CSSProperties;
}
export function glassCardClassName(className = ""): string {
  return `tick8s-glass-card ${className}`.trim();
}
export function formatTabularPrice(amountInr: number): string {
  return `₹${amountInr.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
}

const levelBackground: Record<1 | 2, string> = {
  1: "rgba(14, 22, 36, 0.85)",
  2: "rgba(22, 33, 54, 0.92)",
};

export function GlassCard({
  children,
  className,
  level = 1,
  chamfer = false,
  hoverGlow = false,
  style,
}: GlassCardProps): ReactElement {
  const style2: CSSProperties = {
    background: levelBackground[level],
    border: `1px solid ${tick8sTokens.border}`,
    borderRadius: chamfer ? undefined : 12,
    clipPath: chamfer ? chamferCardClipPath : undefined,
    color: tick8sTokens.text,
    transition: "border-color 180ms ease",
    ...style,
  };
  return (
    <div
      className={glassCardClassName(className)}
      style={{
        ...style2,
        ...(hoverGlow
          ? { ["--tick8s-hover-border" as string]: "rgba(0, 255, 163, 0.35)" }
          : null),
      }}
      data-hover-glow={hoverGlow ? "" : undefined}
    >
      {children}
    </div>
  );
}

export type ChamferButtonVariant =
  | "primary"
  | "secondary"
  | "ghost"
  | "danger";
export type ChamferButtonSize = "sm" | "md" | "lg";

export interface ChamferedButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: ChamferButtonVariant;
  size?: ChamferButtonSize;
  /** Shows a spinner and disables interaction. */
  loading?: boolean;
}

const variantStyles: Record<ChamferButtonVariant, CSSProperties> = {
  primary: {
    background: tick8sTokens.accent,
    color: tick8sTokens.background,
  },
  secondary: {
    background: "rgba(18, 26, 43, 0.85)",
    color: tick8sTokens.text,
    boxShadow: `inset 0 0 0 1px rgba(255, 255, 255, 0.16)`,
  },
  ghost: {
    background: "transparent",
    color: tick8sTokens.text,
    boxShadow: `inset 0 0 0 1px rgba(255, 255, 255, 0.14)`,
  },
  danger: {
    background: tick8sTokens.danger,
    color: "#FFFFFF",
  },
};

const sizeStyles: Record<ChamferButtonSize, CSSProperties> = {
  sm: { minHeight: 38, paddingInline: 14, fontSize: 13 },
  md: { minHeight: 44, paddingInline: 20, fontSize: 14 },
  lg: { minHeight: 48, paddingInline: 24, fontSize: 15 },
};

export function ChamferedButton({
  children,
  style,
  variant = "primary",
  size = "md",
  loading = false,
  disabled,
  onClick,
  ...props
}: ChamferedButtonProps): ReactElement {
  return (
    <button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      style={{
        clipPath: chamferCardClipPath,
        borderRadius: 0,
        fontFamily: "var(--font-plus-jakarta, 'Plus Jakarta Sans'), sans-serif",
        fontWeight: 700,
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 8,
        cursor: disabled || loading ? "not-allowed" : "pointer",
        opacity: disabled || loading ? 0.6 : 1,
        transition:
          "transform 120ms ease, background-color 150ms ease, opacity 150ms ease",
        ...variantStyles[variant],
        ...sizeStyles[size],
        ...style,
      }}
      onClick={(event) => {
        if (!disabled && !loading) onClick?.(event);
      }}
    >
      {loading ? (
        <span
          aria-hidden="true"
          style={{
            width: 14,
            height: 14,
            borderRadius: "50%",
            border: `2px solid currentColor`,
            borderTopColor: "transparent",
            animation: "tick8s-spin 700ms linear infinite",
          }}
        />
      ) : null}
      {children}
    </button>
  );
}

export type StatusTone =
  | "upcoming"
  | "live"
  | "doors_open"
  | "paid"
  | "valid"
  | "holding"
  | "refunded"
  | "expired";

export interface StatusBadgeProps {
  status: StatusTone;
  label?: string;
}

const statusStyles: Record<StatusTone, CSSProperties> = {
  upcoming: { color: "#CBD5E1", background: "rgba(18, 26, 43, 0.85)", boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.16)" },
  live: { color: "#00FFA3", background: "rgba(0, 255, 163, 0.12)", boxShadow: "inset 0 0 0 1px rgba(0, 255, 163, 0.35)" },
  doors_open: { color: "#00FFA3", background: "rgba(0, 255, 163, 0.12)", boxShadow: "inset 0 0 0 1px rgba(0, 255, 163, 0.35)" },
  paid: { color: "#00FFA3", background: "rgba(0, 255, 163, 0.12)", boxShadow: "inset 0 0 0 1px rgba(0, 255, 163, 0.35)" },
  valid: { color: "#00FFA3", background: "rgba(0, 255, 163, 0.12)", boxShadow: "inset 0 0 0 1px rgba(0, 255, 163, 0.35)" },
  holding: { color: "#FFB800", background: "rgba(255, 184, 0, 0.12)", boxShadow: "inset 0 0 0 1px rgba(255, 184, 0, 0.3)" },
  refunded: { color: "#FF3366", background: "rgba(255, 51, 102, 0.12)", boxShadow: "inset 0 0 0 1px rgba(255, 51, 102, 0.35)" },
  expired: { color: "#8B9BB4", background: "rgba(18, 26, 43, 0.85)", boxShadow: "inset 0 0 0 1px rgba(255, 255, 255, 0.1)" },
};

const statusLabels: Record<StatusTone, string> = {
  upcoming: "Upcoming",
  live: "Live",
  doors_open: "Doors open",
  paid: "Paid",
  valid: "Valid",
  holding: "Holding",
  refunded: "Refunded",
  expired: "Expired",
};

export function StatusBadge({ status, label }: StatusBadgeProps): ReactElement {
  const resolved = label ?? statusLabels[status];
  return (
    <span
      className="tick8s-status-badge"
      style={{
        ...statusStyles[status],
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        minHeight: 26,
        padding: "0 10px",
        borderRadius: 6,
        fontFamily: "var(--font-jetbrains-mono, 'JetBrains Mono'), monospace",
        fontVariantNumeric: "tabular-nums",
        fontSize: 11,
        fontWeight: 700,
        whiteSpace: "nowrap",
      }}
    >
      {status === "live" || status === "doors_open" ? (
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "currentColor",
          }}
        />
      ) : null}
      {resolved}
    </span>
  );
}

export interface TabularPriceProps {
  amountInr: number;
  /** Optional suffix such as "onwards" or "/person". */
  suffix?: string;
  size?: number;
}
export function TabularPrice({
  amountInr,
  suffix,
  size = 16,
}: TabularPriceProps): ReactElement {
  return (
    <span className="tick8s-tabular" style={{ display: "inline-flex", alignItems: "baseline", gap: 5 }}>
      <span
        style={{
          fontFamily: "var(--font-jetbrains-mono, 'JetBrains Mono'), monospace",
          fontVariantNumeric: "tabular-nums",
          fontWeight: 700,
          fontSize: size,
        }}
      >
        {formatTabularPrice(amountInr)}
      </span>
      {suffix ? (
        <span style={{ fontSize: Math.max(10, size - 5), fontWeight: 500, color: tick8sTokens.muted }}>
          {suffix}
        </span>
      ) : null}
    </span>
  );
}

export interface MetricDialProps {
  label: string;
  value: number;
  max: number;
}
export function MetricDial({
  label,
  value,
  max,
}: MetricDialProps): ReactElement {
  const safeMax = Math.max(max, 1);
  const percentage = Math.min(Math.max(value / safeMax, 0), 1) * 100;
  return (
    <div aria-label={`${label}: ${value} of ${max}`}>
      <div className="tick8s-display">{label}</div>
      <progress
        max={safeMax}
        value={value}
        style={{ accentColor: tick8sTokens.accent, width: "100%" }}
      />
      <span className="tick8s-tabular">{Math.round(percentage)}%</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Overlay primitives: ModalDialog & DrawerSheet                       */
/* Accessible: Escape dismiss, focus trap, backdrop blur, scroll lock. */
/* ------------------------------------------------------------------ */

export interface OverlayBaseProps extends PropsWithChildren {
  open: boolean;
  onClose: () => void;
  /** Accessible name for the dialog. */
  label: string;
}

function useOverlayBehaviour(open: boolean, onClose: () => void, panelRef: RefObject<HTMLDivElement | null>) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        onCloseRef.current();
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
    const raf = requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const firstField = panel.querySelector<HTMLElement>(
        'input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled])',
      );
      const target = panel.querySelector<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      (firstField ?? target ?? panel).focus();
    });

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      cancelAnimationFrame(raf);
    };
  }, [open, panelRef]);
}

const backdropStyle: CSSProperties = {
  position: "fixed",
  inset: 0,
  zIndex: 200,
  background: "rgba(4, 7, 13, 0.7)",
  backdropFilter: "blur(8px)",
  WebkitBackdropFilter: "blur(8px)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 20,
};

export interface ModalDialogProps extends OverlayBaseProps {
  /** Max width of the modal panel in px. */
  maxWidth?: number;
}

export function ModalDialog({
  open,
  onClose,
  label,
  maxWidth = 520,
  children,
}: ModalDialogProps): ReactElement | null {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlayBehaviour(open, onClose, panelRef);

  if (!open) return null;

  return (
    <div
      style={backdropStyle}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{
          width: "100%",
          maxWidth,
          maxHeight: "min(84vh, 720px)",
          overflowY: "auto",
          background: "rgba(22, 33, 54, 0.96)",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          backdropFilter: "blur(20px)",
          clipPath: chamferCardClipPath,
          color: tick8sTokens.text,
          padding: 24,
          boxShadow: "0 32px 80px rgba(0, 0, 0, 0.7)",
          outline: "none",
        }}
      >
        <div id={titleId} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {label}
        </div>
        {children}
      </div>
    </div>
  );
}

export interface DrawerSheetProps extends OverlayBaseProps {
  /** Which edge the sheet slides in from. */
  side?: "bottom" | "right";
}

export function DrawerSheet({
  open,
  onClose,
  label,
  side = "bottom",
  children,
}: DrawerSheetProps): ReactElement | null {
  const panelRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useOverlayBehaviour(open, onClose, panelRef);

  if (!open) return null;

  const isBottom = side === "bottom";

  return (
    <div
      style={{
        ...backdropStyle,
        alignItems: isBottom ? "flex-end" : "stretch",
        justifyContent: isBottom ? "stretch" : "flex-end",
        padding: 0,
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={titleId}
        tabIndex={-1}
        style={{
          width: isBottom ? "100%" : "min(420px, 92vw)",
          maxHeight: isBottom ? "86vh" : "100vh",
          overflowY: "auto",
          background: "rgba(9, 13, 22, 0.97)",
          backdropFilter: "blur(20px)",
          borderTop: isBottom ? "1px solid rgba(255, 255, 255, 0.14)" : undefined,
          borderLeft: isBottom ? undefined : "1px solid rgba(255, 255, 255, 0.14)",
          color: tick8sTokens.text,
          padding: "20px 20px max(20px, env(safe-area-inset-bottom, 0px))",
          boxShadow: "0 -16px 48px rgba(0, 0, 0, 0.8)",
          outline: "none",
        }}
      >
        <div id={titleId} style={{ position: "absolute", width: 1, height: 1, overflow: "hidden", clip: "rect(0 0 0 0)" }}>
          {label}
        </div>
        <div
          aria-hidden="true"
          style={
            isBottom
              ? {
                  width: 38,
                  height: 4,
                  borderRadius: 2,
                  background: "rgba(255, 255, 255, 0.25)",
                  margin: "0 auto 14px",
                }
              : undefined
          }
        />
        {children}
      </div>
    </div>
  );
}
