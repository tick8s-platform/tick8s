"use client";

import Link from "next/link";
import { LockSimple, SignIn } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { buildSignInUrl } from "../lib/clerk-session-context";

export interface GuestLockHighlight {
  label: string;
  detail: string;
}

export interface GuestLockGateProps {
  title: string;
  description: string;
  eyebrow?: string;
  redirectPath?: string;
  ctaLabel?: string;
  highlights?: readonly GuestLockHighlight[];
  secondaryAction?: {
    label: string;
    href: string;
  };
  compact?: boolean;
}

/**
 * Reusable sign-in gate displayed when a guest user navigates to an
 * account-bound section (Orders, Pass Vault, Account & Settings, Personal Rewards).
 */
export function GuestLockGate({
  title,
  description,
  eyebrow,
  redirectPath,
  ctaLabel = "Login / Register",
  highlights,
  secondaryAction,
  compact = false,
}: GuestLockGateProps) {
  const signInHref = buildSignInUrl(redirectPath);

  return (
    <section
      className={`t8-lock-gate ${compact ? "is-compact" : ""}`}
      aria-label={title}
    >
      <div className="t8-lock-top">
        <span className="t8-lock-badge" aria-hidden="true">
          <LockSimple size={compact ? 18 : 20} weight="fill" />
        </span>
        {eyebrow ? (
          <span className="t8-lock-eyebrow">{eyebrow}</span>
        ) : (
          <span className="t8-lock-eyebrow">Sign-in required</span>
        )}
      </div>

      <h2 className="display t8-lock-title">{title}</h2>
      <p className="muted t8-lock-desc">{description}</p>

      {highlights && highlights.length > 0 && (
        <ul className="t8-lock-list">
          {highlights.map((item) => (
            <li key={item.label} className="t8-lock-item">
              <LockSimple
                size={14}
                weight="bold"
                style={{ color: "var(--mint)", flexShrink: 0, marginTop: 3 }}
                aria-hidden="true"
              />
              <div>
                <div className="display t8-lock-item-label">{item.label}</div>
                <div className="muted t8-lock-item-detail">{item.detail}</div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="t8-lock-actions">
        <Button variant="default" size="lg" render={<Link href={signInHref} />}>
          <SignIn size={16} weight="bold" aria-hidden="true" />
          <span>{ctaLabel}</span>
        </Button>

        {secondaryAction && (
          <Button
            variant="secondary"
            size="lg"
            render={<Link href={secondaryAction.href} />}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>

      <style>{`
        .t8-lock-gate {
          background: #0e1626;
          border: 1px solid rgba(255, 255, 255, 0.08);
          border-radius: 12px;
          padding: 28px;
          display: grid;
          gap: 14px;
          width: 100%;
          min-width: 0;
          max-width: 720px;
        }
        .t8-lock-gate.is-compact {
          padding: 20px;
          gap: 10px;
          max-width: none;
        }
        .t8-lock-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }
        .t8-lock-badge {
          width: 36px;
          height: 36px;
          border-radius: 8px;
          display: grid;
          place-items: center;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.28);
          color: var(--mint, #00FFA3);
          flex-shrink: 0;
        }
        .t8-lock-gate.is-compact .t8-lock-badge {
          width: 32px;
          height: 32px;
        }
        .t8-lock-eyebrow {
          font-size: 13px;
          font-weight: 600;
          color: var(--mint, #00FFA3);
        }
        .t8-lock-title {
          margin: 0;
          font-size: clamp(1.25rem, 2.4vw, 1.6rem);
          font-weight: 700;
          line-height: 1.2;
          color: var(--ink, #F0F4F8);
        }
        .t8-lock-gate.is-compact .t8-lock-title {
          font-size: 1.1rem;
        }
        .t8-lock-desc {
          margin: 0;
          font-size: 14px;
          line-height: 1.6;
          color: var(--muted, #8B9BB4);
          max-width: 60ch;
        }
        .t8-lock-list {
          list-style: none;
          margin: 4px 0 0;
          padding: 14px 16px;
          background: rgba(9, 13, 22, 0.55);
          border: 1px solid rgba(255, 255, 255, 0.07);
          border-radius: 8px;
          display: grid;
          gap: 12px;
        }
        .t8-lock-item {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          min-width: 0;
        }
        .t8-lock-item > div {
          min-width: 0;
        }
        .t8-lock-item-label {
          font-size: 13.5px;
          font-weight: 600;
          color: var(--ink, #F0F4F8);
        }
        .t8-lock-item-detail {
          font-size: 12.5px;
          line-height: 1.45;
          margin-top: 2px;
        }
        .t8-lock-actions {
          display: flex;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 6px;
        }
        .t8-lock-cta {
          min-height: 48px;
          padding: 0 22px;
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }
        .t8-lock-secondary {
          min-height: 48px;
          padding: 0 18px;
        }
      `}</style>
    </section>
  );
}
