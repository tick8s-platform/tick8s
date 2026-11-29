/**
 * Normalizes any Indian mobile string (e.g. "+91 98765 43210", "09876543210", "9876543210")
 * into at most 10 national digits for clean fixed +91 entry.
 */
export function extractIndianMobileDigits(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length > 10 && digits.startsWith("91")) {
    return digits.slice(2, 12);
  }
  if (digits.length > 10 && digits.startsWith("0")) {
    return digits.slice(1, 11);
  }
  return digits.slice(0, 10);
}

/**
 * Formats 10 national digits as +91XXXXXXXXXX, returning "" when incomplete or invalid.
 */
export function toIndianE164(rawOrDigits: string): string {
  const digits = extractIndianMobileDigits(rawOrDigits);
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) {
    return "";
  }
  return `+91${digits}`;
}
