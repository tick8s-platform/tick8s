"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";
import { CaretDown, Check } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

export interface CustomSelectOption {
  value: string;
  label: string;
  hint?: string;
}

/**
 * Cyber-Hyperlocal custom dropdown replacing native browser <select> elements
 * across consumer, profile, and social views.
 */
export function CustomSelect({
  id,
  value,
  onChange,
  options,
  placeholder = "Select option",
  ariaLabel,
  className,
  disabled = false,
}: {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
  disabled?: boolean;
}) {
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

  const selected = options.find((o) => o.value === value);

  const updatePosition = useCallback(() => {
    const btn = btnRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom - 12;
    const spaceAbove = rect.top - 12;
    const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
    const available = Math.max(140, Math.min(260, openUp ? spaceAbove : spaceBelow));
    const width = Math.min(window.innerWidth - 24, Math.max(rect.width, 180));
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
      if (!wrapRef.current?.contains(target) && !menuRef.current?.contains(target)) {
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
    <div ref={wrapRef} className="relative w-full">
      <button
        ref={btnRef}
        id={id}
        type="button"
        disabled={disabled}
        aria-haspopup="listbox"
        aria-expanded={open && !disabled}
        aria-controls={open && !disabled ? listId : undefined}
        aria-label={ariaLabel}
        onClick={() => {
          if (!disabled) setOpen((o) => !o);
        }}
        className={cn(
          "flex w-full items-center justify-between gap-2 text-left cursor-pointer transition-colors disabled:opacity-45 disabled:cursor-not-allowed",
          className,
          open && !disabled && "!border-[#00FFA3] shadow-[0_0_0_3px_rgba(0,255,163,0.12)]",
        )}
      >
        <span className={cn("truncate", !selected && "text-[#8B9BB4]")}>
          {selected ? selected.label : placeholder}
        </span>
        <CaretDown
          size={14}
          weight="bold"
          aria-hidden="true"
          className={cn(
            "shrink-0 text-[#8B9BB4] transition-transform duration-150",
            open && "rotate-180 text-[#00FFA3]",
          )}
        />
      </button>

      {typeof document !== "undefined" &&
        open &&
        menuPos &&
        createPortal(
          <div
            ref={menuRef}
            id={listId}
            role="listbox"
            onKeyDown={onMenuKeyDown}
            style={{
              position: "fixed",
              left: menuPos.left,
              width: menuPos.width,
              maxHeight: menuPos.maxHeight,
              ...(menuPos.openUp
                ? { bottom: window.innerHeight - menuPos.top }
                : { top: menuPos.top }),
              background: "#10192B",
              border: "1px solid rgba(255, 255, 255, 0.14)",
              boxShadow: "0 16px 40px rgba(3, 6, 12, 0.72)",
              backdropFilter: "blur(16px)",
            }}
            className="z-[200] overflow-y-auto rounded-xl p-1.5"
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
                    "flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-[13px] transition-colors outline-none cursor-pointer",
                    isSelected
                      ? "bg-[#00FFA3]/12 font-semibold text-[#F0F4F8]"
                      : "font-medium text-[#CBD5E1] hover:bg-white/[0.06] focus-visible:bg-white/[0.06]",
                  )}
                >
                  <span className="min-w-0 truncate">
                    <span className="block truncate">{opt.label}</span>
                    {opt.hint && (
                      <span className="block truncate font-mono text-[11px] text-[#8B9BB4]">
                        {opt.hint}
                      </span>
                    )}
                  </span>
                  {isSelected && (
                    <Check
                      size={14}
                      weight="bold"
                      className="shrink-0 text-[#00FFA3]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )}
    </div>
  );
}
