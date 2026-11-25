"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { ArrowLeft, MapPin, WarningCircle } from "@phosphor-icons/react";
import { useDistrict } from "../../lib/district-context";
import { sanitizeRedirectUrl } from "./auth-helpers";
import { AuthInputField } from "./auth-input-field";
import { AuthShowcaseStage } from "./auth-showcase-stage";
import { ClerkAuthPanel, type AuthMode } from "./clerk-auth-panel";
import { GoogleMark } from "./google-mark";
import "./auth-screen.css";

function FallbackAuthPanel({ mode }: { mode: AuthMode }) {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setNotice(
      "Clerk authentication keys are not configured in this environment. Set NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY to sign in live.",
    );
  }

  return (
    <form onSubmit={handleSubmit} className="auth-form" noValidate>
      {notice && (
        <div className="auth-alert auth-alert--info" role="status">
          <WarningCircle
            size={18}
            weight="fill"
            style={{ color: "var(--mint)", flexShrink: 0, marginTop: 1 }}
            aria-hidden="true"
          />
          <span>{notice}</span>
        </div>
      )}

      {mode === "sign-in" ? (
        <>
          <AuthInputField
            id="fallback-signin-id"
            label="Email, phone number or username"
            value={identifier}
            onChange={setIdentifier}
            placeholder="you@example.com, 98XXXXXXXX, or username"
          />
          <AuthInputField
            id="fallback-signin-pw"
            label="Password"
            value={password}
            onChange={setPassword}
            passwordToggle
            placeholder="Enter your password"
          />
          <button type="submit" className="auth-primary-btn">
            Continue
          </button>
        </>
      ) : (
        <>
          <div className="auth-two-col-row">
            <AuthInputField
              id="fallback-signup-name"
              label="Full name"
              value={fullName}
              onChange={setFullName}
              placeholder="Full name on ID"
            />
            <AuthInputField
              id="fallback-signup-phone"
              label="Mobile number"
              value={phoneDigits}
              onChange={setPhoneDigits}
              prefixChip="+91"
              className="tabular"
              placeholder="98XXXXXXXX"
            />
          </div>
          <AuthInputField
            id="fallback-signup-email"
            label="Email address"
            value={email}
            onChange={setEmail}
            placeholder="you@example.com"
          />
          <AuthInputField
            id="fallback-signup-pw"
            label="Password"
            value={password}
            onChange={setPassword}
            passwordToggle
            placeholder="Minimum 8 characters"
          />
          <button type="submit" className="auth-primary-btn">
            Create Tick8&apos;s account
          </button>
        </>
      )}

      <div className="auth-divider" aria-hidden="true">
        <span>or</span>
      </div>

      <button type="submit" className="auth-oauth-btn">
        <GoogleMark />
        <span>Continue with Google</span>
      </button>
    </form>
  );
}

function AuthShellInner({
  initialMode,
  clerkEnabled,
}: {
  initialMode: AuthMode;
  clerkEnabled: boolean;
}) {
  const searchParams = useSearchParams();
  const { district } = useDistrict();
  const [mode, setMode] = useState<AuthMode>(initialMode);

  const tabsRef = useRef<HTMLDivElement>(null);
  const pillRef = useRef<HTMLSpanElement>(null);
  const signInTabRef = useRef<HTMLButtonElement>(null);
  const signUpTabRef = useRef<HTMLButtonElement>(null);

  const redirectTarget = sanitizeRedirectUrl(searchParams.get("redirect_url"));

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const positionPill = useCallback((targetMode: AuthMode, animate: boolean) => {
    const pill = pillRef.current;
    const tab =
      targetMode === "sign-in" ? signInTabRef.current : signUpTabRef.current;
    if (!pill || !tab) return;

    if (!animate) {
      const prev = pill.style.transition;
      pill.style.transition = "none";
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.width = `${tab.offsetWidth}px`;
      void pill.offsetWidth;
      pill.style.transition = prev;
    } else {
      pill.style.transform = `translateX(${tab.offsetLeft}px)`;
      pill.style.width = `${tab.offsetWidth}px`;
    }
  }, []);

  useLayoutEffect(() => {
    positionPill(mode, false);
  }, [positionPill, mode]);

  useEffect(() => {
    const bar = tabsRef.current;
    if (!bar) return;
    const ro = new ResizeObserver(() => positionPill(mode, false));
    ro.observe(bar);
    return () => ro.disconnect();
  }, [mode, positionPill]);

  function switchMode(next: AuthMode) {
    if (next === mode) return;
    setMode(next);
    positionPill(next, true);
    const query =
      redirectTarget && redirectTarget !== "/"
        ? `?redirect_url=${encodeURIComponent(redirectTarget)}`
        : "";
    const targetPath = next === "sign-in" ? `/sign-in${query}` : `/sign-up${query}`;
    window.history.replaceState(null, "", targetPath);
  }

  return (
    <div className="auth-page">
      <section className="auth-form-col" aria-label="Account authentication">
        <div className="auth-topbar">
          <Link href="/" className="auth-back-link">
            <ArrowLeft size={15} weight="bold" aria-hidden="true" />
            <span>Back to discovery</span>
          </Link>

          <div className="auth-district-tag">
            <MapPin
              size={13}
              weight="fill"
              style={{ color: "var(--mint)" }}
              aria-hidden="true"
            />
            <span>{district}, BR</span>
          </div>
        </div>

        <div className="auth-center-wrap">
          <div className="auth-brand-block">
            <Link
              href="/"
              aria-label="tick8's home"
              className="auth-logo-link"
            >
              <Image
                src="/assets/brand/logo-teal.svg"
                alt="tick8's"
                width={152}
                height={56}
                priority
                className="auth-logo-img"
              />
            </Link>

            <h1 className="auth-heading">
              {mode === "sign-in"
                ? "Sign in to your district"
                : "Create your Tick8's pass"}
            </h1>
            <p className="auth-subtitle">Your district, live</p>
          </div>

          <div
            ref={tabsRef}
            className="t-tabs auth-tabs"
            role="tablist"
            aria-label="Authentication mode"
          >
            <span
              ref={pillRef}
              className="t-tabs-pill auth-tabs-pill"
              aria-hidden="true"
            />
            <button
              ref={signInTabRef}
              type="button"
              role="tab"
              id="auth-tab-signin"
              aria-selected={mode === "sign-in"}
              aria-controls="auth-panel-body"
              className="t-tab auth-tab"
              onClick={() => switchMode("sign-in")}
            >
              Sign In
            </button>
            <button
              ref={signUpTabRef}
              type="button"
              role="tab"
              id="auth-tab-signup"
              aria-selected={mode === "sign-up"}
              aria-controls="auth-panel-body"
              className="t-tab auth-tab"
              onClick={() => switchMode("sign-up")}
            >
              Sign Up
            </button>
          </div>

          <div
            id="auth-panel-body"
            role="tabpanel"
            aria-labelledby={
              mode === "sign-in" ? "auth-tab-signin" : "auth-tab-signup"
            }
          >
            {clerkEnabled ? (
              <ClerkAuthPanel
                mode={mode}
                redirectTarget={redirectTarget}
                onSwitchMode={switchMode}
              />
            ) : (
              <FallbackAuthPanel mode={mode} />
            )}
          </div>
        </div>

        <footer className="auth-legal-footer">
          <div className="auth-legal-links">
            <Link href="/terms" className="auth-legal-link">
              Terms of Service
            </Link>
            <Link href="/privacy" className="auth-legal-link">
              Privacy Policy
            </Link>
          </div>
          <p className="auth-legal-note">
            Tick8&apos;s hyperlocal ticketing across Rohtas, Patna, and Gaya.
          </p>
        </footer>
      </section>

      <AuthShowcaseStage />
    </div>
  );
}

export function AuthShell({
  initialMode,
  clerkEnabled,
}: {
  initialMode: AuthMode;
  clerkEnabled: boolean;
}) {
  return (
    <Suspense
      fallback={
        <div
          className="auth-page"
          style={{
            minHeight: "100dvh",
            background: "#090D16",
          }}
        />
      }
    >
      <AuthShellInner initialMode={initialMode} clerkEnabled={clerkEnabled} />
    </Suspense>
  );
}
