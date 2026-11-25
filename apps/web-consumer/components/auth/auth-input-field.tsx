"use client";

import { useEffect, useRef, useState, type InputHTMLAttributes, type ReactNode } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";

export interface AuthInputFieldProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  id: string;
  label: string;
  value: string;
  onChange: (next: string) => void;
  error?: string | null | undefined;
  hint?: string | undefined;
  prefixChip?: string | undefined;
  labelAction?: ReactNode | undefined;
  shakeCount?: number | undefined;
  passwordToggle?: boolean | undefined;
}

export function AuthInputField({
  id,
  label,
  value,
  onChange,
  error,
  hint,
  prefixChip,
  labelAction,
  shakeCount = 0,
  passwordToggle = false,
  type = "text",
  className = "",
  ...rest
}: AuthInputFieldProps) {
  const [revealed, setRevealed] = useState(false);
  const shellRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!shakeCount || !shellRef.current) return;
    const node = shellRef.current;
    node.classList.remove("is-shaking");
    void node.offsetWidth;
    node.classList.add("is-shaking");
    const timer = window.setTimeout(() => {
      node.classList.remove("is-shaking");
    }, 320);
    return () => window.clearTimeout(timer);
  }, [shakeCount]);

  const effectiveType = passwordToggle ? (revealed ? "text" : "password") : type;
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className="auth-field-group">
      <div className="auth-label-row">
        <label htmlFor={id} className="auth-label">
          {label}
        </label>
        {labelAction}
      </div>

      <div
        ref={shellRef}
        className={`auth-input-shell ${error ? "is-error" : ""}`}
      >
        {prefixChip && (
          <span className="auth-prefix-chip tabular" aria-hidden="true">
            {prefixChip}
          </span>
        )}
        <input
          {...rest}
          id={id}
          type={effectiveType}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`auth-input ${className}`.trim()}
        />
        {passwordToggle && (
          <button
            type="button"
            className="auth-eye-btn"
            onClick={() => setRevealed((prev) => !prev)}
            aria-label={revealed ? "Hide password" : "Show password"}
            aria-pressed={revealed}
          >
            {revealed ? (
              <EyeSlash size={18} weight="bold" aria-hidden="true" />
            ) : (
              <Eye size={18} weight="bold" aria-hidden="true" />
            )}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className="auth-field-error" role="alert">
          {error}
        </p>
      )}
      {hint && !error && (
        <p id={hintId} className="auth-field-hint">
          {hint}
        </p>
      )}
    </div>
  );
}
