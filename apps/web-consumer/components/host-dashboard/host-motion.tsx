"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type Variants,
} from "framer-motion";
import { CircleNotch } from "@phosphor-icons/react";
import { cn } from "@/lib/utils";

/* ----------------------------------------------------------------- easing */

export const E_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
export const E_P4: [number, number, number, number] = [0.16, 1, 0.3, 1];
export const E_IN: [number, number, number, number] = [0.4, 0, 1, 1];
export const E_INOUT: [number, number, number, number] = [0.65, 0, 0.35, 1];

/* --------------------------------------------------------------- variants */

export const viewV: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06, delayChildren: 0.08 } },
  exit: { opacity: 0, y: 12, transition: { duration: 0.2, ease: E_IN } },
};

export const cardV: Variants = {
  hidden: { opacity: 0, y: 28, scale: 0.985 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.72, ease: E_OUT },
  },
};

export const fileV: Variants = {
  hidden: { opacity: 0, y: 10 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease: E_OUT } },
};

export const rowV: Variants = {
  hidden: { opacity: 0, x: 14 },
  show: (i: number) => ({
    opacity: 1,
    x: 0,
    transition: { duration: 0.45, ease: E_OUT, delay: 0.35 + i * 0.04 },
  }),
};

/* ------------------------------------------------------------------ atoms */

export function Avatar({
  name,
  tint = "#cdeccf",
  size = 42,
  ring,
}: {
  name: string;
  tint?: string;
  size?: number;
  ring?: string;
}) {
  const letters = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <span
      aria-hidden="true"
      className="grid flex-none place-items-center rounded-full font-mono font-semibold tracking-[0.02em] text-[#131a15]"
      style={{
        width: size,
        height: size,
        background: tint,
        fontSize: Math.round(size * 0.32),
        boxShadow: ring ? `0 0 0 2px ${ring}` : undefined,
      }}
    >
      {letters || "T8"}
    </span>
  );
}

/** Pulled a quarter of the way toward the pointer on hover. */
export function Magnetic({
  children,
  className = "",
  onClick,
  label,
  disabled,
  loading = false,
}: {
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  label?: string;
  disabled?: boolean;
  loading?: boolean;
}) {
  const reduce = useReducedMotion();
  const isDisabled = Boolean(disabled || loading);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const x = useSpring(mx, { stiffness: 260, damping: 26, mass: 0.6 });
  const y = useSpring(my, { stiffness: 260, damping: 26, mass: 0.6 });

  return (
    <motion.button
      type="button"
      aria-label={label}
      aria-busy={loading || undefined}
      disabled={isDisabled}
      onClick={onClick}
      style={{ x, y }}
      {...(reduce || isDisabled ? {} : { whileTap: { scale: 0.97 } })}
      onPointerMove={(e) => {
        if (reduce || isDisabled || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left - r.width / 2) * 0.22);
        my.set((e.clientY - r.top - r.height / 2) * 0.28);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 whitespace-nowrap rounded-full px-5 text-[14px] font-semibold transition-[background-color,box-shadow,color,opacity] duration-200 disabled:opacity-45 disabled:cursor-not-allowed",
        loading && "cursor-wait",
        className,
      )}
    >
      {loading && (
        <CircleNotch size={15} weight="bold" className="animate-spin shrink-0" aria-hidden="true" />
      )}
      {children}
    </motion.button>
  );
}

export function RiseTitle({ text, id }: { text: string; id: string }) {
  const reduce = useReducedMotion();
  const words = text.split(" ");
  let n = 0;

  if (reduce) {
    return (
      <h1
        id={id}
        className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.035em] text-[var(--host-text-primary)] sm:text-[34px]"
      >
        {text}
      </h1>
    );
  }

  return (
    <h1
      id={id}
      aria-label={text}
      className="font-display text-[28px] font-bold leading-[1.1] tracking-[-0.035em] text-[var(--host-text-primary)] sm:text-[34px]"
    >
      {words.map((w, wi) => (
        <span key={wi}>
          {wi > 0 ? " " : null}
          <span
            aria-hidden="true"
            className="-mb-[0.08em] inline-block overflow-hidden pb-[0.08em] align-top"
          >
            {[...w].map((c, ci) => {
              const i = n++;
              return (
                <motion.span
                  key={ci}
                  className="inline-block"
                  initial={{ y: "115%" }}
                  animate={{ y: "0%" }}
                  transition={{
                    duration: 0.78,
                    ease: E_P4,
                    delay: 0.04 + i * 0.02,
                  }}
                >
                  {c}
                </motion.span>
              );
            })}
          </span>
        </span>
      ))}
    </h1>
  );
}

export function ViewHead({
  title,
  sub,
  id,
  children,
}: {
  title: string;
  sub: ReactNode;
  id: string;
  children?: ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-4 sm:mb-6">
      <div className="min-w-0">
        <RiseTitle text={title} id={id} />
        <motion.div
          variants={fileV}
          className="mt-1.5 text-[14px] text-[var(--host-text-muted)]"
        >
          {sub}
        </motion.div>
      </div>
      {children ? (
        <motion.div
          variants={fileV}
          className="flex w-full flex-wrap gap-2.5 sm:w-auto [&>*]:flex-1 sm:[&>*]:flex-none"
        >
          {children}
        </motion.div>
      ) : null}
    </div>
  );
}

export function useCountUp(
  to: number,
  { duration = 1.15, delay = 0.25 }: { duration?: number; delay?: number } = {},
) {
  const reduce = useReducedMotion();
  // Always start at 0 on SSR + initial client render so reduced-motion browsers don't trigger React hydration mismatch (#418); useEffect snaps immediately when reduce is true.
  const [v, setV] = useState(0);
  const cur = useRef(0);
  const first = useRef(true);

  useEffect(() => {
    if (reduce) {
      cur.current = to;
      setV(to);
      return;
    }
    const c = animate(cur.current, to, {
      duration,
      delay: first.current ? delay : 0,
      ease: E_OUT,
      onUpdate: (x) => {
        cur.current = x;
        setV(x);
      },
    });
    first.current = false;
    return () => c.stop();
  }, [to, reduce, duration, delay]);

  return v;
}

export function CountUp({
  value,
  prefix = "",
  suffix = "",
  indianFormat = false,
}: {
  value: number;
  prefix?: string;
  suffix?: string;
  indianFormat?: boolean;
}) {
  const v = useCountUp(value);
  const rounded = Math.round(v);
  const formatted = indianFormat
    ? rounded.toLocaleString("en-IN")
    : String(rounded);

  return (
    <>
      {prefix}
      {formatted}
      {suffix}
    </>
  );
}

export function MotionCard({
  children,
  className = "",
  area,
  label,
  lift,
  interactive,
  selected,
  as = "section",
}: {
  children: ReactNode;
  className?: string;
  area?: string;
  label?: string;
  lift?: boolean;
  interactive?: boolean;
  selected?: boolean;
  as?: "section" | "article";
}) {
  const Comp = as === "article" ? motion.article : motion.section;
  return (
    <Comp
      variants={cardV}
      data-selected={selected ? "true" : undefined}
      {...(label ? { "aria-label": label } : {})}
      {...(lift ? { whileHover: { y: -4, transition: { duration: 0.4, ease: E_OUT } } } : {})}
      {...(area ? { style: { gridArea: area } } : {})}
      className={cn(
        "relative min-w-0 rounded-[20px] bg-[var(--host-bg-card)] border border-[var(--host-border-card)] p-[18px] shadow-[var(--fy-shadow)] sm:p-5 transition-[border-color,background-color,box-shadow] duration-200",
        interactive && "host-card-interactive",
        className,
      )}
    >
      {children}
    </Comp>
  );
}

export function CardTitle({
  children,
  id,
}: {
  children: ReactNode;
  id?: string;
}) {
  return (
    <h2
      id={id}
      className="font-display text-[17px] font-semibold tracking-[-0.02em] text-[var(--host-text-primary)]"
    >
      {children}
    </h2>
  );
}

export function Seg<T extends string>({
  options,
  value,
  onChange,
  label,
  id,
}: {
  options: { id: T; label: string; disabled?: boolean }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  id: string;
}) {
  return (
    <div
      role="group"
      aria-label={label}
      className="relative inline-flex max-w-full gap-0.5 overflow-x-auto rounded-full bg-[var(--host-bg-raised)] border border-[var(--host-border-card)] p-1"
    >
      {options.map((o) => {
        const on = o.id === value;
        return (
          <button
            key={o.id}
            type="button"
            disabled={o.disabled}
            aria-pressed={on}
            onClick={() => onChange(o.id)}
            className={cn(
              "relative h-8 flex-none whitespace-nowrap rounded-full px-3.5 text-[12.5px] font-semibold transition-[color,transform,opacity] duration-150 active:not-disabled:scale-[0.96] disabled:opacity-40 disabled:cursor-not-allowed",
              on
                ? "text-[var(--host-mint-ink)]"
                : "text-[var(--host-text-muted)] hover:not-disabled:text-[var(--host-text-primary)]",
            )}
          >
            {on ? (
              <motion.span
                layoutId={`${id}-pill`}
                className="host-fy-primary absolute inset-0 rounded-full"
                transition={{ type: "spring", bounce: 0, duration: 0.42 }}
              />
            ) : null}
            <span className="relative">{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function Digit({ d }: { d: number }) {
  return (
    <span className="inline-block h-[1.15em] overflow-hidden leading-[1.15]">
      <motion.span
        className="grid"
        initial={{ y: "0%" }}
        animate={{ y: `${-d * 10}%` }}
        transition={{ duration: 0.55, ease: E_OUT }}
      >
        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <span key={n} className="h-[1.15em]">
            {n}
          </span>
        ))}
      </motion.span>
    </span>
  );
}
