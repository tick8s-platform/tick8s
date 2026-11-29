"use client";

import { Crown, DeviceMobile, ShieldCheck, Tag, UsersThree } from "@phosphor-icons/react";

export interface PassHighlightItem {
  id: string;
  label: string;
  detail: string;
  tone?: "mint" | "warm";
}

function HighlightIcon({ id, tone }: { id: string; tone: "mint" | "warm" }) {
  const className =
    tone === "warm" ? "pass-highlight-icon--warm" : "pass-highlight-icon";

  if (id === "squad") {
    return <UsersThree size={16} weight="fill" className={className} aria-hidden="true" />;
  }
  if (id === "offer") {
    return <Tag size={16} weight="fill" className={className} aria-hidden="true" />;
  }
  if (id === "noc") {
    return <ShieldCheck size={16} weight="fill" className={className} aria-hidden="true" />;
  }
  if (id === "offline-gate") {
    return <DeviceMobile size={16} weight="fill" className={className} aria-hidden="true" />;
  }
  return <Crown size={16} weight="fill" className={className} aria-hidden="true" />;
}

export function PassHighlightCards({
  items,
  layout = "rail",
  compact = false,
}: {
  items: PassHighlightItem[];
  layout?: "rail" | "grid";
  compact?: boolean;
}) {
  if (items.length === 0) return null;

  return (
    <div
      className={`pass-highlights-rail ${
        layout === "grid" ? "pass-highlights-rail--grid" : ""
      }`.trim()}
    >
      {items.map((item, idx) => {
        const tone = item.tone ?? (idx % 2 === 1 ? "warm" : "mint");
        return (
          <div
            key={item.id}
            className="pass-highlight-card"
            style={compact ? { width: 252, padding: 14 } : undefined}
          >
            <svg
              className="pass-highlight-ribbon"
              viewBox="0 0 112 112"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M20 0C36 42 70 76 112 92"
                stroke="currentColor"
                strokeOpacity="0.22"
                strokeWidth="1.2"
              />
              <path
                d="M42 0C55 34 78 58 112 72"
                stroke="currentColor"
                strokeOpacity="0.14"
                strokeWidth="1.2"
              />
            </svg>
            <div className="pass-highlight-head">
              <HighlightIcon id={item.id} tone={tone} />
              <span>{item.label}</span>
            </div>
            <p className="pass-highlight-copy">{item.detail}</p>
          </div>
        );
      })}
    </div>
  );
}
