export function sanitizeRedirectUrl(raw: string | null | undefined): string {
  if (!raw) return "/";
  const trimmed = raw.trim();
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return trimmed;
  }
  return "/";
}

export function normalizeIdentifier(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return "";

  // Leave emails and usernames containing letters untouched
  if (trimmed.includes("@") || /[a-zA-Z]/.test(trimmed)) {
    return trimmed;
  }

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return `+91${digits}`;
  }
  if (digits.length === 12 && digits.startsWith("91") && /^[6-9]/.test(digits.slice(2))) {
    return `+${digits}`;
  }
  if (trimmed.startsWith("+") && digits.length >= 8) {
    return `+${digits}`;
  }
  return trimmed;
}

export function normalizeIndianPhoneInput(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }
  return digits.slice(0, 10);
}

export function toIndianE164(tenDigits: string): string | null {
  const clean = tenDigits.replace(/\D/g, "");
  if (clean.length === 10 && /^[6-9]/.test(clean)) {
    return `+91${clean}`;
  }
  return null;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function splitFullName(fullName: string): {
  firstName: string;
  lastName?: string;
} {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  const firstName = parts[0] ?? "";
  const rest = parts.slice(1).join(" ");
  return rest ? { firstName, lastName: rest } : { firstName };
}

interface ClerkErrorLike {
  code?: string;
  message?: string;
  longMessage?: string;
  errors?: Array<{ code?: string; message?: string; longMessage?: string }>;
}

export function extractClerkError(
  err: unknown,
  fallback = "Could not complete authentication. Please verify your details and retry.",
): string {
  if (!err) return fallback;
  if (typeof err === "string") return err;

  const obj = err as ClerkErrorLike;
  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    const first = obj.errors[0];
    if (first?.longMessage) return first.longMessage;
    if (first?.message) return first.message;
  }
  if (obj.longMessage) return obj.longMessage;
  if (obj.message) return obj.message;
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export function hasClerkErrorCode(err: unknown, code: string): boolean {
  if (!err || typeof err !== "object") return false;
  const obj = err as ClerkErrorLike;
  if (obj.code === code) return true;
  if (Array.isArray(obj.errors)) {
    return obj.errors.some((item) => item.code === code);
  }
  return false;
}
