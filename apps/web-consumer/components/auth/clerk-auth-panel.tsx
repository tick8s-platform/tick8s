"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth, useSignIn, useSignUp } from "@clerk/nextjs";
import {
  ArrowLeft,
  DeviceMobile,
  Key,
  WarningCircle,
} from "@phosphor-icons/react";
import { AuthInputField } from "./auth-input-field";
import { GoogleMark } from "./google-mark";
import {
  extractClerkError,
  hasClerkErrorCode,
  isValidEmail,
  normalizeIdentifier,
  normalizeIndianPhoneInput,
  splitFullName,
  toIndianE164,
} from "./auth-helpers";

export type AuthMode = "sign-in" | "sign-up";

type SignInMethod = "password" | "otp";
type SignInStep =
  | "credentials"
  | "otp-email"
  | "otp-phone"
  | "mfa-phone"
  | "mfa-email"
  | "mfa-totp"
  | "reset-email"
  | "reset-phone"
  | "reset-new-password";

type SignUpStep = "form" | "verify-phone" | "verify-email" | "username";

export function ClerkAuthPanel({
  mode,
  redirectTarget,
  onSwitchMode,
}: {
  mode: AuthMode;
  redirectTarget: string;
  onSwitchMode: (next: AuthMode) => void;
}) {
  const router = useRouter();
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const { signIn, errors: signInErrors, fetchStatus: signInFetchStatus } =
    useSignIn();
  const { signUp, errors: signUpErrors, fetchStatus: signUpFetchStatus } =
    useSignUp();

  // Sign-In state
  const [signInMethod, setSignInMethod] = useState<SignInMethod>("password");
  const [signInStep, setSignInStep] = useState<SignInStep>("credentials");
  const [identifier, setIdentifier] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [newResetPassword, setNewResetPassword] = useState("");
  const [resetStrategy, setResetStrategy] = useState<"email" | "phone">("email");

  // Sign-Up state
  const [signUpStep, setSignUpStep] = useState<SignUpStep>("form");
  const [fullName, setFullName] = useState("");
  const [phoneDigits, setPhoneDigits] = useState("");
  const [email, setEmail] = useState("");
  const [signUpPassword, setSignUpPassword] = useState("");
  const [username, setUsername] = useState("");
  const [signUpOtp, setSignUpOtp] = useState("");

  // Shared UI feedback state
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string | null>>(
    {},
  );
  const [shakeCounters, setShakeCounters] = useState<Record<string, number>>(
    {},
  );
  const [resendCooldown, setResendCooldown] = useState(0);
  const [oauthPending, setOauthPending] = useState(false);

  const isSubmitting =
    oauthPending ||
    signInFetchStatus === "fetching" ||
    signUpFetchStatus === "fetching";

  // Redirect automatically if already signed in
  useEffect(() => {
    if (authLoaded && isSignedIn) {
      router.replace(redirectTarget);
    }
  }, [authLoaded, isSignedIn, router, redirectTarget]);

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const id = window.setInterval(() => {
      setResendCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [resendCooldown]);

  // Reset transient errors when switching Sign In / Sign Up tabs
  useEffect(() => {
    setFormError(null);
    setFieldErrors({});
  }, [mode]);

  function bumpShake(fieldKey: string) {
    setShakeCounters((prev) => ({
      ...prev,
      [fieldKey]: (prev[fieldKey] ?? 0) + 1,
    }));
  }

  function clearFieldError(fieldKey: string) {
    if (fieldErrors[fieldKey]) {
      setFieldErrors((prev) => ({ ...prev, [fieldKey]: null }));
    }
    if (formError) {
      setFormError(null);
    }
  }

  function navigateAfterAuth(decorateUrl: (url: string) => string) {
    const decorated = decorateUrl(redirectTarget);
    if (decorated.startsWith("http")) {
      window.location.href = decorated;
      return;
    }
    router.replace(decorated);
    router.refresh();
  }

  async function finalizeSignIn(): Promise<boolean> {
    if (!signIn) return false;
    const { error } = await signIn.finalize({
      navigate: ({ decorateUrl }) => navigateAfterAuth(decorateUrl),
    });
    if (error) {
      setFormError(extractClerkError(error));
      return false;
    }
    return true;
  }

  async function finalizeSignUp(): Promise<boolean> {
    if (!signUp) return false;
    const { error } = await signUp.finalize({
      navigate: ({ decorateUrl }) => navigateAfterAuth(decorateUrl),
    });
    if (error) {
      setFormError(extractClerkError(error));
      return false;
    }
    return true;
  }

  async function handleSecondFactorTransition(): Promise<boolean> {
    if (!signIn) return false;
    const factors = signIn.supportedSecondFactors ?? [];
    if (factors.some((f) => f.strategy === "phone_code")) {
      const { error } = await signIn.mfa.sendPhoneCode();
      if (error) {
        setFormError(extractClerkError(error));
        return false;
      }
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("mfa-phone");
      return true;
    }
    if (factors.some((f) => f.strategy === "email_code")) {
      const { error } = await signIn.mfa.sendEmailCode();
      if (error) {
        setFormError(extractClerkError(error));
        return false;
      }
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("mfa-email");
      return true;
    }
    if (factors.some((f) => f.strategy === "totp")) {
      setOtpCode("");
      setSignInStep("mfa-totp");
      return true;
    }
    setFormError(
      "Additional verification is required for this account. Please sign in with Google or contact support.",
    );
    return false;
  }

  async function handleSignInSubmit(e: FormEvent) {
    e.preventDefault();
    if (!signIn || isSubmitting) return;
    setFormError(null);

    const normalized = normalizeIdentifier(identifier);
    if (!normalized) {
      setFieldErrors({ identifier: "Enter your email, +91 phone number, or username." });
      bumpShake("identifier");
      return;
    }

    if (signInMethod === "password") {
      if (!signInPassword) {
        setFieldErrors({ signInPassword: "Enter your password." });
        bumpShake("signInPassword");
        return;
      }

      const { error } = await signIn.password({
        identifier: normalized,
        password: signInPassword,
      });

      if (error) {
        const msg = extractClerkError(error);
        setFormError(msg);
        if (signInErrors?.fields?.identifier) {
          bumpShake("identifier");
        } else {
          bumpShake("signInPassword");
        }
        return;
      }

      if (signIn.status === "complete") {
        await finalizeSignIn();
        return;
      }

      if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await handleSecondFactorTransition();
        return;
      }

      if (signIn.status === "needs_first_factor") {
        // Account exists without password or prefers OTP
        const firsts = signIn.supportedFirstFactors ?? [];
        if (firsts.some((f) => f.strategy === "phone_code")) {
          const { error: otpErr } = await signIn.phoneCode.sendCode();
          if (!otpErr) {
            setOtpCode("");
            setResendCooldown(30);
            setSignInStep("otp-phone");
            return;
          }
        }
        if (firsts.some((f) => f.strategy === "email_code")) {
          const { error: otpErr } = await signIn.emailCode.sendCode();
          if (!otpErr) {
            setOtpCode("");
            setResendCooldown(30);
            setSignInStep("otp-email");
            return;
          }
        }
        setFormError("Try signing in with OTP or Google for this account.");
        return;
      }

      setFormError("Unable to finish sign-in. Please try OTP or Google.");
      return;
    }

    // OTP sign-in initiation
    if (normalized.includes("@")) {
      const { error } = await signIn.emailCode.sendCode({
        emailAddress: normalized,
      });
      if (error) {
        setFormError(extractClerkError(error));
        bumpShake("identifier");
        return;
      }
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("otp-email");
      return;
    }

    if (normalized.startsWith("+")) {
      const { error } = await signIn.phoneCode.sendCode({
        phoneNumber: normalized,
      });
      if (error) {
        setFormError(extractClerkError(error));
        bumpShake("identifier");
        return;
      }
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("otp-phone");
      return;
    }

    setFieldErrors({
      identifier: "Enter a 10-digit mobile number or email address for OTP.",
    });
    bumpShake("identifier");
  }

  async function handleStartForgotPassword() {
    if (!signIn || isSubmitting) return;
    setFormError(null);

    const normalized = normalizeIdentifier(identifier);
    if (!normalized) {
      setFieldErrors({
        identifier: "Enter your email or +91 phone number first to reset your password.",
      });
      bumpShake("identifier");
      return;
    }

    const { error: createErr } = await signIn.create({ identifier: normalized });
    if (createErr) {
      setFormError(extractClerkError(createErr));
      bumpShake("identifier");
      return;
    }

    const firsts = signIn.supportedFirstFactors ?? [];
    if (firsts.some((f) => f.strategy === "reset_password_email_code")) {
      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      if (error) {
        setFormError(extractClerkError(error));
        return;
      }
      setResetStrategy("email");
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("reset-email");
      return;
    }

    if (firsts.some((f) => f.strategy === "reset_password_phone_code")) {
      const { error } = await signIn.resetPasswordPhoneCode.sendCode(
        normalized.startsWith("+") ? { phoneNumber: normalized } : undefined,
      );
      if (error) {
        setFormError(extractClerkError(error));
        return;
      }
      setResetStrategy("phone");
      setOtpCode("");
      setResendCooldown(30);
      setSignInStep("reset-phone");
      return;
    }

    setFormError(
      "Password reset is not available for this account. Try signing in with OTP or Google.",
    );
  }

  async function handleSignInVerificationSubmit(e: FormEvent) {
    e.preventDefault();
    if (!signIn || isSubmitting) return;
    setFormError(null);

    if (signInStep === "reset-new-password") {
      if (newResetPassword.length < 8) {
        setFieldErrors({
          newResetPassword: "New password must be at least 8 characters.",
        });
        bumpShake("newResetPassword");
        return;
      }
      const { error } =
        resetStrategy === "phone"
          ? await signIn.resetPasswordPhoneCode.submitPassword({
              password: newResetPassword,
            })
          : await signIn.resetPasswordEmailCode.submitPassword({
              password: newResetPassword,
            });
      if (error) {
        setFormError(extractClerkError(error));
        bumpShake("newResetPassword");
        return;
      }
      if (signIn.status === "complete") {
        await finalizeSignIn();
      } else if (
        signIn.status === "needs_second_factor" ||
        signIn.status === "needs_client_trust"
      ) {
        await handleSecondFactorTransition();
      }
      return;
    }

    const cleanCode = otpCode.replace(/\s+/g, "");
    if (cleanCode.length < 6) {
      setFieldErrors({ otpCode: "Enter the 6-digit verification code." });
      bumpShake("otpCode");
      return;
    }

    let verifyRes: { error: unknown | null };
    if (signInStep === "otp-email") {
      verifyRes = await signIn.emailCode.verifyCode({ code: cleanCode });
    } else if (signInStep === "otp-phone") {
      verifyRes = await signIn.phoneCode.verifyCode({ code: cleanCode });
    } else if (signInStep === "mfa-phone") {
      verifyRes = await signIn.mfa.verifyPhoneCode({ code: cleanCode });
    } else if (signInStep === "mfa-email") {
      verifyRes = await signIn.mfa.verifyEmailCode({ code: cleanCode });
    } else if (signInStep === "mfa-totp") {
      verifyRes = await signIn.mfa.verifyTOTP({ code: cleanCode });
    } else if (signInStep === "reset-email") {
      verifyRes = await signIn.resetPasswordEmailCode.verifyCode({
        code: cleanCode,
      });
    } else {
      verifyRes = await signIn.resetPasswordPhoneCode.verifyCode({
        code: cleanCode,
      });
    }

    if (verifyRes.error) {
      setFormError(extractClerkError(verifyRes.error));
      bumpShake("otpCode");
      return;
    }

    if (signIn.status === "complete") {
      await finalizeSignIn();
      return;
    }

    if (signIn.status === "needs_new_password") {
      setNewResetPassword("");
      setSignInStep("reset-new-password");
      return;
    }

    if (
      signIn.status === "needs_second_factor" ||
      signIn.status === "needs_client_trust"
    ) {
      await handleSecondFactorTransition();
    }
  }

  async function handleResendSignInCode() {
    if (!signIn || resendCooldown > 0 || isSubmitting) return;
    setFormError(null);
    let res: { error: unknown | null } = { error: null };
    if (signInStep === "otp-email") {
      res = await signIn.emailCode.sendCode();
    } else if (signInStep === "otp-phone") {
      res = await signIn.phoneCode.sendCode();
    } else if (signInStep === "mfa-phone") {
      res = await signIn.mfa.sendPhoneCode();
    } else if (signInStep === "mfa-email") {
      res = await signIn.mfa.sendEmailCode();
    } else if (signInStep === "reset-email") {
      res = await signIn.resetPasswordEmailCode.sendCode();
    } else if (signInStep === "reset-phone") {
      res = await signIn.resetPasswordPhoneCode.sendCode();
    }
    if (res.error) {
      setFormError(extractClerkError(res.error));
    } else {
      setResendCooldown(30);
    }
  }

  async function advanceSignUpRequirements() {
    if (!signUp) return;

    if (signUp.status === "complete") {
      await finalizeSignUp();
      return;
    }

    if (signUp.missingFields.includes("username")) {
      setSignUpStep("username");
      return;
    }

    if (signUp.unverifiedFields.includes("phone_number")) {
      const { error } = await signUp.verifications.sendPhoneCode();
      if (error) {
        setFormError(extractClerkError(error));
        return;
      }
      setSignUpOtp("");
      setResendCooldown(30);
      setSignUpStep("verify-phone");
      return;
    }

    if (signUp.unverifiedFields.includes("email_address")) {
      const { error } = await signUp.verifications.sendEmailCode();
      if (error) {
        setFormError(extractClerkError(error));
        return;
      }
      setSignUpOtp("");
      setResendCooldown(30);
      setSignUpStep("verify-email");
      return;
    }

    setFormError("Please complete the remaining required account fields.");
  }

  async function handleSignUpSubmit(e: FormEvent) {
    e.preventDefault();
    if (!signUp || isSubmitting) return;
    setFormError(null);

    const { firstName, lastName } = splitFullName(fullName);
    if (firstName.length < 2) {
      setFieldErrors({ fullName: "Enter your full name as on your photo ID." });
      bumpShake("fullName");
      return;
    }

    const e164Phone = toIndianE164(phoneDigits);
    if (!e164Phone) {
      setFieldErrors({
        phoneDigits: "Enter a valid 10-digit Indian mobile number.",
      });
      bumpShake("phoneDigits");
      return;
    }

    if (!isValidEmail(email)) {
      setFieldErrors({ email: "Enter a valid email address." });
      bumpShake("email");
      return;
    }

    if (signUpPassword.length < 8) {
      setFieldErrors({
        signUpPassword: "Password must be at least 8 characters.",
      });
      bumpShake("signUpPassword");
      return;
    }

    let result = await signUp.password({
      firstName,
      ...(lastName ? { lastName } : {}),
      emailAddress: email.trim(),
      phoneNumber: e164Phone,
      password: signUpPassword,
    });

    // If phone_number is not enabled as a Clerk identifier in this instance, preserve phone in unsafeMetadata
    if (
      result.error &&
      hasClerkErrorCode(result.error, "form_param_unknown")
    ) {
      result = await signUp.password({
        firstName,
        ...(lastName ? { lastName } : {}),
        emailAddress: email.trim(),
        password: signUpPassword,
        unsafeMetadata: { phone: e164Phone },
      });
    }

    if (result.error) {
      setFormError(extractClerkError(result.error));
      if (signUpErrors?.fields?.emailAddress) bumpShake("email");
      else if (signUpErrors?.fields?.phoneNumber) bumpShake("phoneDigits");
      else if (signUpErrors?.fields?.password) bumpShake("signUpPassword");
      else bumpShake("fullName");
      return;
    }

    await advanceSignUpRequirements();
  }

  async function handleSignUpStepSubmit(e: FormEvent) {
    e.preventDefault();
    if (!signUp || isSubmitting) return;
    setFormError(null);

    if (signUpStep === "username") {
      const cleanUsername = username.trim();
      if (cleanUsername.length < 3) {
        setFieldErrors({ username: "Username must be at least 3 characters." });
        bumpShake("username");
        return;
      }
      const { error } = await signUp.update({ username: cleanUsername });
      if (error) {
        setFormError(extractClerkError(error));
        bumpShake("username");
        return;
      }
      await advanceSignUpRequirements();
      return;
    }

    const cleanCode = signUpOtp.replace(/\s+/g, "");
    if (cleanCode.length < 6) {
      setFieldErrors({ signUpOtp: "Enter the 6-digit verification code." });
      bumpShake("signUpOtp");
      return;
    }

    const { error } =
      signUpStep === "verify-phone"
        ? await signUp.verifications.verifyPhoneCode({ code: cleanCode })
        : await signUp.verifications.verifyEmailCode({ code: cleanCode });

    if (error) {
      setFormError(extractClerkError(error));
      bumpShake("signUpOtp");
      return;
    }

    await advanceSignUpRequirements();
  }

  async function handleResendSignUpCode() {
    if (!signUp || resendCooldown > 0 || isSubmitting) return;
    setFormError(null);
    const { error } =
      signUpStep === "verify-phone"
        ? await signUp.verifications.sendPhoneCode()
        : await signUp.verifications.sendEmailCode();
    if (error) {
      setFormError(extractClerkError(error));
    } else {
      setResendCooldown(30);
    }
  }

  async function handleGoogleSso() {
    if (isSubmitting) return;
    setFormError(null);
    setOauthPending(true);
    try {
      sessionStorage.setItem("tick8s:auth_redirect", redirectTarget);
    } catch {
      // Ignore storage access errors in private browsing modes
    }

    const res =
      mode === "sign-up" && signUp
        ? await signUp.sso({
            strategy: "oauth_google",
            redirectUrl: redirectTarget,
            redirectCallbackUrl: "/sso-callback",
          })
        : signIn
          ? await signIn.sso({
              strategy: "oauth_google",
              redirectUrl: redirectTarget,
              redirectCallbackUrl: "/sso-callback",
            })
          : { error: new Error("Authentication client is still loading.") };

    if (res.error) {
      setOauthPending(false);
      setFormError(extractClerkError(res.error));
    }
  }

  const clerkBannerError =
    formError ||
    (mode === "sign-in"
      ? signInErrors?.global?.[0]?.longMessage ?? signInErrors?.global?.[0]?.message ?? null
      : signUpErrors?.global?.[0]?.longMessage ?? signUpErrors?.global?.[0]?.message ?? null);

  /* ---------------- RENDER: SIGN IN ---------------- */
  if (mode === "sign-in") {
    if (signInStep !== "credentials") {
      const isResetNewPw = signInStep === "reset-new-password";
      const channelLabel =
        signInStep === "otp-phone" || signInStep === "mfa-phone" || signInStep === "reset-phone"
          ? "your mobile number"
          : signInStep === "mfa-totp"
            ? "your authenticator app"
            : "your email";

      return (
        <form onSubmit={(e) => void handleSignInVerificationSubmit(e)} className="auth-form" noValidate>
          <div className="auth-otp-header">
            <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)" }}>
              {isResetNewPw ? "SET NEW PASSWORD" : "VERIFICATION REQUIRED"}
            </span>
            <p style={{ margin: 0, fontSize: 13.5, color: "var(--secondary)", lineHeight: 1.5 }}>
              {isResetNewPw
                ? "Choose a new password for your Tick8's account."
                : `Enter the 6-digit code sent to ${channelLabel}.`}
            </p>
          </div>

          {clerkBannerError && (
            <div className="auth-alert auth-alert--error" role="alert">
              <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
              <span>{clerkBannerError}</span>
            </div>
          )}

          {isResetNewPw ? (
            <AuthInputField
              id="signin-reset-password"
              label="New password"
              value={newResetPassword}
              onChange={(val) => {
                clearFieldError("newResetPassword");
                setNewResetPassword(val);
              }}
              error={fieldErrors.newResetPassword}
              shakeCount={shakeCounters.newResetPassword}
              passwordToggle
              autoComplete="new-password"
              placeholder="Minimum 8 characters"
              hint="Minimum 8 characters"
              required
            />
          ) : (
            <AuthInputField
              id="signin-otp-code"
              label="6-digit verification code"
              value={otpCode}
              onChange={(val) => {
                clearFieldError("otpCode");
                setOtpCode(val.replace(/\D/g, "").slice(0, 6));
              }}
              error={fieldErrors.otpCode}
              shakeCount={shakeCounters.otpCode}
              className="auth-otp-input tabular"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              maxLength={6}
              required
            />
          )}

          <button type="submit" className="auth-primary-btn" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <span className="auth-spinner" aria-hidden="true" />
                <span>Verifying...</span>
              </>
            ) : isResetNewPw ? (
              "Update password & sign in"
            ) : (
              "Verify & sign in"
            )}
          </button>

          <div className="auth-otp-actions">
            <button
              type="button"
              className="auth-mode-btn"
              onClick={() => {
                void signIn?.reset();
                setSignInStep("credentials");
                setOtpCode("");
                setFormError(null);
              }}
            >
              <ArrowLeft size={14} weight="bold" aria-hidden="true" />
              <span>Back to sign in</span>
            </button>

            {!isResetNewPw && signInStep !== "mfa-totp" && (
              <button
                type="button"
                className="auth-inline-action tabular"
                disabled={resendCooldown > 0 || isSubmitting}
                onClick={() => void handleResendSignInCode()}
              >
                {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
              </button>
            )}
          </div>
        </form>
      );
    }

    return (
      <form onSubmit={(e) => void handleSignInSubmit(e)} className="auth-form" noValidate>
        {clerkBannerError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              <span>{clerkBannerError}</span>
              {clerkBannerError.toLowerCase().includes("couldn't find") && (
                <button
                  type="button"
                  className="auth-inline-action"
                  style={{ alignSelf: "flex-start", paddingLeft: 0 }}
                  onClick={() => onSwitchMode("sign-up")}
                >
                  Create a new account instead
                </button>
              )}
            </div>
          </div>
        )}

        <AuthInputField
          id="signin-identifier"
          label={
            signInMethod === "otp"
              ? "Email or 10-digit mobile number"
              : "Email, phone number or username"
          }
          value={identifier}
          onChange={(val) => {
            clearFieldError("identifier");
            setIdentifier(val);
          }}
          error={
            fieldErrors.identifier ||
            signInErrors?.fields?.identifier?.longMessage ||
            signInErrors?.fields?.identifier?.message ||
            null
          }
          shakeCount={shakeCounters.identifier}
          type="text"
          autoComplete="username"
          placeholder={
            signInMethod === "otp"
              ? "you@example.com or 98XXXXXXXX"
              : "Email, +91 phone, or username"
          }
          required
        />

        {signInMethod === "password" && (
          <AuthInputField
            id="signin-password"
            label="Password"
            value={signInPassword}
            onChange={(val) => {
              clearFieldError("signInPassword");
              setSignInPassword(val);
            }}
            error={
              fieldErrors.signInPassword ||
              signInErrors?.fields?.password?.longMessage ||
              signInErrors?.fields?.password?.message ||
              null
            }
            shakeCount={shakeCounters.signInPassword}
            passwordToggle
            autoComplete="current-password"
            placeholder="Enter your password"
            labelAction={
              <button
                type="button"
                className="auth-inline-action"
                onClick={() => void handleStartForgotPassword()}
              >
                Forgot password?
              </button>
            }
            required
          />
        )}

        <div className="auth-mode-switch-row">
          <button
            type="button"
            className="auth-mode-btn"
            onClick={() => {
              setFormError(null);
              setFieldErrors({});
              setSignInMethod((prev) => (prev === "password" ? "otp" : "password"));
            }}
          >
            {signInMethod === "password" ? (
              <>
                <DeviceMobile size={15} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                <span>Use phone or email OTP</span>
              </>
            ) : (
              <>
                <Key size={15} weight="bold" style={{ color: "var(--mint)" }} aria-hidden="true" />
                <span>Use password instead</span>
              </>
            )}
          </button>
        </div>

        <button type="submit" className="auth-primary-btn" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="auth-spinner" aria-hidden="true" />
              <span>{signInMethod === "otp" ? "Sending code..." : "Signing in..."}</span>
            </>
          ) : signInMethod === "otp" ? (
            "Send OTP code"
          ) : (
            "Continue"
          )}
        </button>

        <div className="auth-divider" aria-hidden="true">
          <span>or</span>
        </div>

        <button
          type="button"
          className="auth-oauth-btn"
          disabled={isSubmitting}
          onClick={() => void handleGoogleSso()}
        >
          <GoogleMark />
          <span>Continue with Google</span>
        </button>
      </form>
    );
  }

  /* ---------------- RENDER: SIGN UP ---------------- */
  if (signUpStep !== "form") {
    const isUsernameStep = signUpStep === "username";
    return (
      <form onSubmit={(e) => void handleSignUpStepSubmit(e)} className="auth-form" noValidate>
        <div className="auth-otp-header">
          <span className="tabular" style={{ fontSize: 11, fontWeight: 700, color: "var(--mint)" }}>
            {isUsernameStep
              ? "CHOOSE USERNAME"
              : signUpStep === "verify-phone"
                ? "VERIFY MOBILE NUMBER"
                : "VERIFY EMAIL ADDRESS"}
          </span>
          <p style={{ margin: 0, fontSize: 13.5, color: "var(--secondary)", lineHeight: 1.5 }}>
            {isUsernameStep
              ? "Pick a unique handle for your Tick8's pass ledger."
              : signUpStep === "verify-phone"
                ? `Enter the 6-digit SMS OTP sent to +91 ${phoneDigits}.`
                : `Enter the 6-digit verification code sent to ${email}.`}
          </p>
        </div>

        {clerkBannerError && (
          <div className="auth-alert auth-alert--error" role="alert">
            <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
            <span>{clerkBannerError}</span>
          </div>
        )}

        {isUsernameStep ? (
          <AuthInputField
            id="signup-username"
            label="Username"
            value={username}
            onChange={(val) => {
              clearFieldError("username");
              setUsername(val.replace(/\s+/g, "").toLowerCase());
            }}
            error={fieldErrors.username}
            shakeCount={shakeCounters.username}
            autoComplete="username"
            placeholder="rahul_sasaram"
            hint="Letters, numbers, and underscores only."
            required
          />
        ) : (
          <AuthInputField
            id="signup-otp-code"
            label="6-digit verification code"
            value={signUpOtp}
            onChange={(val) => {
              clearFieldError("signUpOtp");
              setSignUpOtp(val.replace(/\D/g, "").slice(0, 6));
            }}
            error={fieldErrors.signUpOtp}
            shakeCount={shakeCounters.signUpOtp}
            className="auth-otp-input tabular"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            required
          />
        )}

        <button type="submit" className="auth-primary-btn" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <span className="auth-spinner" aria-hidden="true" />
              <span>Completing...</span>
            </>
          ) : isUsernameStep ? (
            "Finish account setup"
          ) : (
            "Verify & continue"
          )}
        </button>

        <div className="auth-otp-actions">
          <button
            type="button"
            className="auth-mode-btn"
            onClick={() => {
              void signUp?.reset();
              setSignUpStep("form");
              setSignUpOtp("");
              setFormError(null);
            }}
          >
            <ArrowLeft size={14} weight="bold" aria-hidden="true" />
            <span>Edit sign-up details</span>
          </button>

          {!isUsernameStep && (
            <button
              type="button"
              className="auth-inline-action tabular"
              disabled={resendCooldown > 0 || isSubmitting}
              onClick={() => void handleResendSignUpCode()}
            >
              {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
            </button>
          )}
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => void handleSignUpSubmit(e)} className="auth-form" noValidate>
      {clerkBannerError && (
        <div className="auth-alert auth-alert--error" role="alert">
          <WarningCircle size={18} weight="fill" style={{ flexShrink: 0, marginTop: 1 }} aria-hidden="true" />
          <span>{clerkBannerError}</span>
        </div>
      )}

      <div className="auth-two-col-row">
        <AuthInputField
          id="signup-fullname"
          label="Full name"
          value={fullName}
          onChange={(val) => {
            clearFieldError("fullName");
            setFullName(val);
          }}
          error={
            fieldErrors.fullName ||
            signUpErrors?.fields?.firstName?.longMessage ||
            signUpErrors?.fields?.firstName?.message ||
            null
          }
          shakeCount={shakeCounters.fullName}
          autoComplete="name"
          placeholder="Full name on ID"
          required
        />

        <AuthInputField
          id="signup-phone"
          label="Mobile number"
          value={phoneDigits}
          onChange={(val) => {
            clearFieldError("phoneDigits");
            setPhoneDigits(normalizeIndianPhoneInput(val));
          }}
          error={
            fieldErrors.phoneDigits ||
            signUpErrors?.fields?.phoneNumber?.longMessage ||
            signUpErrors?.fields?.phoneNumber?.message ||
            null
          }
          shakeCount={shakeCounters.phoneDigits}
          prefixChip="+91"
          className="tabular"
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          placeholder="98XXXXXXXX"
          maxLength={10}
          required
        />
      </div>

      <AuthInputField
        id="signup-email"
        label="Email address"
        value={email}
        onChange={(val) => {
          clearFieldError("email");
          setEmail(val);
        }}
        error={
          fieldErrors.email ||
          signUpErrors?.fields?.emailAddress?.longMessage ||
          signUpErrors?.fields?.emailAddress?.message ||
          null
        }
        shakeCount={shakeCounters.email}
        type="email"
        autoComplete="email"
        placeholder="you@example.com"
        required
      />

      <AuthInputField
        id="signup-password"
        label="Password"
        value={signUpPassword}
        onChange={(val) => {
          clearFieldError("signUpPassword");
          setSignUpPassword(val);
        }}
        error={
          fieldErrors.signUpPassword ||
          signUpErrors?.fields?.password?.longMessage ||
          signUpErrors?.fields?.password?.message ||
          null
        }
        shakeCount={shakeCounters.signUpPassword}
        passwordToggle
        autoComplete="new-password"
        placeholder="Create a strong password"
        hint="Minimum 8 characters"
        required
      />

      {/* Clerk Smart Bot / Captcha mount point */}
      <div id="clerk-captcha" />

      <button type="submit" className="auth-primary-btn" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <span className="auth-spinner" aria-hidden="true" />
            <span>Creating account...</span>
          </>
        ) : (
          "Create Tick8's account"
        )}
      </button>

      <div className="auth-divider" aria-hidden="true">
        <span>or</span>
      </div>

      <button
        type="button"
        className="auth-oauth-btn"
        disabled={isSubmitting}
        onClick={() => void handleGoogleSso()}
      >
        <GoogleMark />
        <span>Continue with Google</span>
      </button>
    </form>
  );
}
