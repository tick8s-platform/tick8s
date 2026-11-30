"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";

export type HostTheme = "dark" | "light";

const THEME_STORAGE_KEY = "tick8s-host-theme";

interface HostThemeContextValue {
  theme: HostTheme;
  setTheme: (theme: HostTheme) => void;
  toggleTheme: () => void;
}

const HostThemeContext = createContext<HostThemeContextValue>({
  theme: "dark",
  setTheme: () => undefined,
  toggleTheme: () => undefined,
});

export function useHostTheme(): HostThemeContextValue {
  return useContext(HostThemeContext);
}

export function HostThemeProvider({
  children,
  defaultTheme = "dark",
}: {
  children: ReactNode;
  defaultTheme?: HostTheme;
}) {
  const [theme, setThemeState] = useState<HostTheme>(defaultTheme);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "light" || saved === "dark") {
        setThemeState(saved);
      }
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }, []);

  const setTheme = useCallback((next: HostTheme) => {
    setThemeState(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      // Ignore storage failures
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  return (
    <HostThemeContext.Provider value={{ theme, setTheme, toggleTheme }}>
      {children}
    </HostThemeContext.Provider>
  );
}

function joinClasses(...parts: Array<string | false | null | undefined>): string {
  return parts.filter(Boolean).join(" ");
}

/**
 * Format INR cleanly with Indian numbering and zero NaN/undefined leaks.
 */
export function formatInr(amount: number | null | undefined): string {
  const safe = typeof amount === "number" && Number.isFinite(amount) ? amount : 0;
  return `₹${Math.round(safe).toLocaleString("en-IN")}`;
}

/**
 * Format compact INR for tight axes or badges (e.g. ₹4.8L, ₹95k).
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
      className={joinClasses(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap transition-colors duration-150",
        TONE_CLASSES[tone],
        className,
      )}
    >
      {dot && (
        <span
          aria-hidden="true"
          className={joinClasses("h-1.5 w-1.5 rounded-full bg-current", pulse && "host-pulse-dot")}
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
      className={joinClasses(
        "inline-flex shrink-0 items-center justify-center font-display font-semibold whitespace-nowrap cursor-pointer transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-150 disabled:opacity-45 disabled:cursor-not-allowed",
        HOST_BUTTON_VARIANTS[variant],
        HOST_BUTTON_SIZES[size],
        loading && "cursor-wait",
        className,
      )}
    >
      {loading && (
        <svg
          width={size === "xs" ? 12 : 14}
          height={size === "xs" ? 12 : 14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="animate-spin shrink-0"
          aria-hidden="true"
        >
          <path d="M21 12a9 9 0 1 1-6.219-8.56" strokeLinecap="round" />
        </svg>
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
      className={joinClasses(
        "flex flex-wrap items-center justify-between gap-3 rounded-[18px] border border-[var(--host-crimson-border)] bg-[var(--host-crimson-soft)] px-4 py-3 text-[13px] text-[var(--host-text-primary)]",
        className,
      )}
    >
      <div className="flex items-start gap-2.5 min-w-0">
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="mt-0.5 shrink-0 text-[var(--host-crimson-text)]"
          aria-hidden="true"
        >
          <path d="M12 2a10 10 0 1 0 10 10A10.011 10.011 0 0 0 12 2Zm0 15a1.15 1.15 0 1 1 1.15-1.15A1.15 1.15 0 0 1 12 17Zm1-4.5a1 1 0 0 1-2 0V7.5a1 1 0 0 1 2 0Z" />
        </svg>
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
          <span>{retrying ? "Retrying…" : "Try again"}</span>
        </HostButton>
      )}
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
      className={joinClasses(
        "flex flex-col items-center justify-center gap-2.5 rounded-2xl border border-dashed border-[var(--host-border-strong)] bg-[var(--host-bg-raised)]/65 px-6 py-10 text-center",
        className,
      )}
    >
      {icon && (
        <div
          aria-hidden="true"
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--host-border-card)] bg-[var(--host-bg-card)] text-[var(--host-text-muted)]"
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
  const { theme } = useHostTheme();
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
    <div ref={wrapRef} className={joinClasses("relative", className)}>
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
        className={joinClasses(
          "flex w-full items-center justify-between gap-2 rounded-xl border-[1.5px] border-[var(--host-border-card)] bg-[var(--host-bg-input)] text-left text-[var(--host-text-primary)] cursor-pointer transition-[border-color,box-shadow,background-color,transform,opacity] duration-150 hover:not-disabled:border-[var(--host-border-strong)] active:not-disabled:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed",
          open && !disabled && "border-[var(--fy-600)] shadow-[0_0_0_3px_color-mix(in_srgb,var(--fy-600)_20%,transparent)]",
          error && "border-[var(--host-crimson)] shadow-[0_0_0_3px_var(--host-crimson-soft)]",
          size === "xs"
            ? "h-7 rounded-lg px-2 text-[11px] font-medium"
            : size === "sm"
              ? "h-9 px-3 text-[12.5px] font-semibold"
              : "h-11 px-3.5 text-[14px] font-medium",
        )}
      >
        <span className={joinClasses("truncate", !selected && "text-[var(--host-text-dim)]")}>
          {selected ? selected.label : placeholder}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          aria-hidden="true"
          className={joinClasses(
            "shrink-0 text-[var(--host-text-dim)] transition-transform duration-200",
            open && "rotate-180 text-[var(--fy-mark)]",
          )}
        >
          <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && menuPos && (
        <div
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
                className={joinClasses(
                  "flex w-full items-center justify-between gap-2 rounded-[11px] px-3 py-2 text-left text-[13px] cursor-pointer transition-colors outline-none",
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
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                    className="shrink-0 text-[var(--fy-mark)]"
                    aria-hidden="true"
                  >
                    <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-[11.5px] font-medium text-[var(--host-crimson-text)]">
          {error}
        </p>
      )}
    </div>
  );
}

export function HostThemeSwitch({ className }: { className?: string }) {
  const { theme, toggleTheme } = useHostTheme();
  const isDark = theme === "dark";
  return (
    <button
      type="button"
      onClick={toggleTheme}
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className={joinClasses(
        "inline-flex h-8 items-center gap-1.5 rounded-full border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] px-2.5 text-[11.5px] font-medium text-[var(--host-text-secondary)] cursor-pointer transition-colors hover:border-[var(--host-border-strong)] hover:text-[var(--host-text-primary)]",
        className,
      )}
    >
      {isDark ? (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-[var(--host-mint)]">
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-[var(--host-amber)]">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" strokeLinecap="round" />
        </svg>
      )}
      <span className="hidden sm:inline">{isDark ? "Dark" : "Light"}</span>
    </button>
  );
}

export function HostMetricCard({
  label,
  value,
  subtext,
  badge,
  icon,
  hero = false,
  className,
}: {
  label: string;
  value: string;
  subtext?: string;
  badge?: ReactNode;
  icon?: ReactNode;
  hero?: boolean;
  className?: string;
}) {
  return (
    <div
      className={joinClasses(
        hero ? "host-bento-hero" : "host-card",
        "rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-2.5 min-w-0 relative overflow-hidden",
        className,
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[var(--host-text-secondary)]">
          {icon}
          <span className="truncate">{label}</span>
        </span>
        {badge}
      </div>
      <div
        className={joinClasses(
          "font-mono text-[24px] sm:text-[26px] font-bold tracking-tight host-tabular truncate",
          hero ? "text-[var(--host-mint)]" : "text-[var(--host-text-primary)]",
        )}
      >
        {value}
      </div>
      {subtext && (
        <div className="text-[11.5px] text-[var(--host-text-muted)] truncate">
          {subtext}
        </div>
      )}
    </div>
  );
}

export function HostPortalShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  return (
    <HostThemeProvider>
      <HostPortalShellInner className={className}>{children}</HostPortalShellInner>
    </HostThemeProvider>
  );
}

function HostPortalShellInner({
  children,
  className,
}: {
  children: ReactNode;
  className?: string | undefined;
}) {
  const { theme } = useHostTheme();
  return (
    <div
      data-host-theme={theme}
      className={joinClasses(
        "host-os-shell min-h-[100dvh] bg-[var(--host-bg-outer)] text-[var(--host-text-primary)] transition-colors duration-200",
        className,
      )}
    >
      {children}
    </div>
  );
}
