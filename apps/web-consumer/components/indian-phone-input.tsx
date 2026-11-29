"use client";

import { extractIndianMobileDigits } from "../lib/phone";

/**
 * Locked +91 10-digit Indian mobile input styled in Cyber-Hyperlocal tokens.
 */
export function IndianPhoneInput({
  id,
  valueDigits,
  onChangeDigits,
  placeholder = "9876543210",
  required = false,
  ariaLabel,
}: {
  id: string;
  valueDigits: string;
  onChangeDigits: (digits: string) => void;
  placeholder?: string;
  required?: boolean;
  ariaLabel?: string;
}) {
  return (
    <div className="t8-phone-wrap">
      <span className="t8-phone-prefix tabular" aria-hidden="true">
        +91
      </span>
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="tel-national"
        maxLength={10}
        value={valueDigits}
        onChange={(e) => onChangeDigits(extractIndianMobileDigits(e.target.value))}
        placeholder={placeholder}
        required={required}
        aria-label={ariaLabel}
        className="t8-phone-field tabular"
      />
      <style>{phoneInputStyles}</style>
    </div>
  );
}

const phoneInputStyles = `
  .t8-phone-wrap {
    display: flex;
    align-items: center;
    min-height: 46px;
    border-radius: 8px;
    overflow: hidden;
    background: rgba(9, 13, 22, 0.8);
    border: 1px solid rgba(255, 255, 255, 0.14);
    transition: border-color 150ms ease;
  }
  .t8-phone-wrap:focus-within {
    border-color: var(--mint);
    box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.14);
  }
  .t8-phone-prefix {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    padding: 0 12px;
    min-height: 46px;
    font-size: 13.5px;
    font-weight: 700;
    color: var(--mint);
    background: rgba(0, 255, 163, 0.08);
    border-right: 1px solid rgba(255, 255, 255, 0.12);
    user-select: none;
    flex-shrink: 0;
  }
  .t8-phone-field {
    width: 100%;
    min-width: 0;
    min-height: 46px;
    padding: 0 12px;
    border: 0;
    background: transparent;
    color: var(--ink);
    font-size: 14px;
  }
  .t8-phone-field:focus {
    outline: none;
  }
  @media (max-width: 768px) {
    .t8-phone-field {
      font-size: 16px;
    }
  }
`;
