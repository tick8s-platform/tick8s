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
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={joinClasses("theme-switch relative z-10 shrink-0 select-none", className)}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
    >
      <input
        id={id}
        type="checkbox"
        checked={isDark}
        aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        className="theme-switch__checkbox"
        onChange={toggleTheme}
      />
      <div className="theme-switch__container">
        <div className="theme-switch__clouds" />
        <div className="theme-switch__stars-container" aria-hidden="true">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 144 55" fill="none">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M135.831 3.00688C135.055 3.85027 134.111 4.29946 133 4.35447C134.111 4.40947 135.055 4.85867 135.831 5.71123C136.607 6.55462 136.996 7.56303 136.996 8.72727C136.996 7.95722 137.172 7.25134 137.525 6.59129C137.886 5.93124 138.372 5.39954 138.98 5.00535C139.598 4.60199 140.268 4.39114 141 4.35447C139.88 4.2903 138.936 3.85027 138.16 3.00688C137.384 2.16348 136.996 1.16425 136.996 0C136.996 1.16425 136.607 2.16348 135.831 3.00688ZM31 23.3545C32.1114 23.2995 33.0551 22.8503 33.8313 22.0069C34.6075 21.1635 34.9956 20.1642 34.9956 19C34.9956 20.1642 35.3837 21.1635 36.1599 22.0069C36.9361 22.8503 37.8798 23.2903 39 23.3545C38.2679 23.3911 37.5976 23.602 36.9802 24.0053C36.3716 24.3995 35.8864 24.9312 35.5248 25.5913C35.172 26.2513 34.9956 26.9572 34.9956 27.7273C34.9956 26.563 34.6075 25.5546 33.8313 24.7112C33.0551 23.8587 32.1114 23.4095 31 23.3545ZM56.8313 24.0069C56.0551 24.8503 55.1114 25.2995 54 25.3545C55.1114 25.4095 56.0551 25.8587 56.8313 26.7112C57.6075 27.5546 57.9956 28.563 57.9956 29.7273C57.9956 28.9572 58.172 28.2513 58.5248 27.5913C58.8864 26.9312 59.3716 26.3995 59.9802 26.0053C60.5976 25.602 61.2679 25.3911 62 25.3545C60.8798 25.2903 59.9361 24.8503 59.1599 24.0069C58.3837 23.1635 57.9956 22.1642 57.9956 21C57.9956 22.1642 57.6075 23.1635 56.8313 24.0069ZM101.831 49.0069C101.055 49.8503 100.111 50.2995 99 50.3545C100.111 50.4095 101.055 50.8587 101.831 51.7112C102.607 52.5546 102.996 53.563 102.996 54.7273C102.996 53.9572 103.172 53.2513 103.525 52.5913C103.886 51.9312 104.372 51.3995 104.98 51.0053C105.598 50.602 106.268 50.3911 107 50.3545C105.88 50.2903 104.936 49.8503 104.16 49.0069C103.384 48.1635 102.996 47.1642 102.996 46C102.996 47.1642 102.607 48.1635 101.831 49.0069Z"
              fill="currentColor"
            />
          </svg>
        </div>
        <div className="theme-switch__circle-container">
          <div className="theme-switch__sun-moon-container">
            <div className="theme-switch__moon">
              <div className="theme-switch__spot" />
              <div className="theme-switch__spot" />
              <div className="theme-switch__spot" />
            </div>
          </div>
        </div>
      </div>
    </label>
  );
}

export function HostViewHead({
  title,
  sub,
  right,
  className,
}: {
  title: string;
  sub?: string;
  right?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={joinClasses(
        "flex flex-wrap items-end justify-between gap-2.5 sm:gap-3 mb-4 sm:mb-5",
        className,
      )}
    >
      <div className="min-w-0">
        <h2 className="font-display text-[22px] sm:text-[28px] font-bold leading-[1.12] tracking-[-0.025em] text-[var(--host-text-primary)] text-balance">
          {title}
        </h2>
        {sub && (
          <p className="mt-1 text-[12.5px] sm:text-[13px] font-medium text-[var(--host-text-muted)]">
            {sub}
          </p>
        )}
      </div>
      {right && <div className="flex flex-wrap items-center gap-2 shrink-0">{right}</div>}
    </div>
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
        hero
          ? "host-fy-hero rounded-[20px] sm:rounded-[22px] p-4 sm:p-[22px]"
          : "host-card rounded-[18px] sm:rounded-[20px] p-4 sm:p-5",
        "flex flex-col justify-between gap-2.5 sm:gap-3 min-w-0 relative overflow-hidden",
        className,
      )}
    >
      <div className="relative z-[1] flex items-center justify-between gap-2">
        <span
          className={joinClasses(
            "text-[12px] sm:text-[13px] font-semibold tracking-[-0.005em] truncate",
            hero ? "text-white/85" : "text-[var(--host-text-secondary)]",
          )}
        >
          {label}
        </span>
        <span
          className={joinClasses(
            "grid h-8 w-8 sm:h-[34px] sm:w-[34px] shrink-0 place-items-center rounded-full",
            hero
              ? "bg-white/15 text-white"
              : "border border-[var(--host-border-card)] bg-[var(--host-bg-raised)] text-[var(--host-text-primary)]",
          )}
        >
          {icon}
        </span>
      </div>
      <div
        className={joinClasses(
          "relative z-[1] font-display text-[26px] sm:text-[34px] font-bold leading-none tracking-[-0.03em] host-tabular truncate",
          hero ? "text-white" : "text-[var(--host-text-primary)]",
        )}
      >
        {value}
      </div>
      <div className="relative z-[1] flex flex-wrap items-center justify-between gap-1.5">
        {subtext && (
          <span
            className={joinClasses(
              "text-[11px] sm:text-[11.5px] font-medium truncate",
              hero ? "text-white/75" : "text-[var(--host-text-muted)]",
            )}
          >
            {subtext}
          </span>
        )}
        {badge}
      </div>
    </div>
  );
}

export interface HostDockItem<T extends string = string> {
  id: T;
  label: string;
  icon: ReactNode;
}

export function HostFloatingDock<T extends string>({
  items,
  activeId,
  onSelect,
  ariaLabel = "Quick mobile navigation",
}: {
  items: ReadonlyArray<HostDockItem<T>>;
  activeId: T;
  onSelect: (id: T) => void;
  ariaLabel?: string;
}) {
  return (
    <nav
      aria-label={ariaLabel}
      className="lg:hidden fixed inset-x-0 bottom-3 z-40 flex justify-center px-3 pb-[env(safe-area-inset-bottom,0px)] pointer-events-none"
    >
      <div
        className="pointer-events-auto grid w-full max-w-[390px] gap-1 rounded-full bg-[var(--host-bg-card)]/95 backdrop-blur-md border border-[var(--host-border-card)] p-1.5 shadow-[0_18px_40px_-14px_rgb(0_0_0/0.45)]"
        style={{ gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` }}
      >
        {items.map((item) => {
          const active = item.id === activeId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-current={active ? "page" : undefined}
              className={joinClasses(
                "relative flex h-12 w-full flex-col items-center justify-center gap-0.5 rounded-full text-[11px] font-display font-semibold leading-none cursor-pointer transition-colors",
                active
                  ? "host-fy-primary text-[var(--host-mint-ink)]"
                  : "text-[var(--host-text-muted)] hover:text-[var(--host-text-primary)]",
              )}
            >
              <span className="relative" aria-hidden="true">
                {item.icon}
              </span>
              <span className="relative truncate max-w-full px-1">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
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
