export interface GstinInspectionResult {
  valid: boolean;
  formatted: string;
  stateCode?: string;
  stateName?: string;
  entityType?: string;
  sacCode: "999652" | "998397";
  reason: string;
}

const GSTIN_ALPHABET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const GSTIN_REGEX =
  /^([0-2][0-9]|[3][0-8])[A-Z]{3}[ABCFGHLJPTK][A-Z]\d{4}[A-Z][A-Z0-9][Z][A-Z0-9]$/;

const STATE_NAMES: Record<string, string> = {
  "01": "Jammu and Kashmir",
  "02": "Himachal Pradesh",
  "03": "Punjab",
  "04": "Chandigarh",
  "05": "Uttarakhand",
  "06": "Haryana",
  "07": "Delhi",
  "08": "Rajasthan",
  "09": "Uttar Pradesh",
  "10": "Bihar",
  "11": "Sikkim",
  "12": "Arunachal Pradesh",
  "13": "Nagaland",
  "14": "Manipur",
  "15": "Mizoram",
  "16": "Tripura",
  "17": "Meghalaya",
  "18": "Assam",
  "19": "West Bengal",
  "20": "Jharkhand",
  "21": "Odisha",
  "22": "Chhattisgarh",
  "23": "Madhya Pradesh",
  "24": "Gujarat",
  "26": "Dadra and Nagar Haveli",
  "27": "Maharashtra",
  "28": "Andhra Pradesh",
  "29": "Karnataka",
  "30": "Goa",
  "31": "Lakshadweep",
  "32": "Kerala",
  "33": "Tamil Nadu",
  "34": "Puducherry",
  "35": "Andaman and Nicobar Islands",
  "36": "Telangana",
  "37": "Andhra Pradesh",
  "38": "Ladakh",
};

const PAN_TYPES: Record<string, string> = {
  C: "Company",
  P: "Proprietor / Person",
  H: "HUF",
  F: "Partnership Firm",
  A: "Association of Persons",
  T: "Trust",
  B: "Body of Individuals",
  L: "Local Authority",
  J: "Artificial Juridical Person",
  G: "Government",
};

export function computeGstinChecksum(prefix14: string): string {
  const upper = prefix14.toUpperCase();
  const mod = GSTIN_ALPHABET.length;
  let factor = 2;
  let sum = 0;

  for (let i = upper.length - 1; i >= 0; i -= 1) {
    const codePoint = GSTIN_ALPHABET.indexOf(upper[i] ?? "");
    if (codePoint < 0) return "";
    const product = factor * codePoint;
    factor = factor === 2 ? 1 : 2;
    sum += Math.floor(product / mod) + (product % mod);
  }
  const checkPoint = (mod - (sum % mod)) % mod;
  return GSTIN_ALPHABET[checkPoint] ?? "";
}

export function verifyGstin(
  rawInput: string,
  sacCode: "999652" | "998397" = "999652",
): GstinInspectionResult {
  const cleaned = rawInput.trim().toUpperCase().replace(/\s+/g, "");
  if (cleaned.length !== 15) {
    return {
      valid: false,
      formatted: cleaned,
      sacCode,
      reason: "Enter a 15-character GSTIN.",
    };
  }
  if (!GSTIN_REGEX.test(cleaned)) {
    return {
      valid: false,
      formatted: cleaned,
      sacCode,
      reason: "Format mismatch against Indian PAN-linked GSTIN pattern.",
    };
  }
  const stateCode = cleaned.slice(0, 2);
  const stateName = STATE_NAMES[stateCode];
  if (!stateName) {
    return {
      valid: false,
      formatted: cleaned,
      sacCode,
      reason: `Unknown GST state code ${stateCode}.`,
    };
  }
  const expectedChecksum = computeGstinChecksum(cleaned.slice(0, 14));
  if (cleaned[14] !== expectedChecksum) {
    return {
      valid: false,
      formatted: cleaned,
      stateCode,
      stateName,
      sacCode,
      reason: `Checksum character invalid (expected ${expectedChecksum}).`,
    };
  }
  return {
    valid: true,
    formatted: cleaned,
    stateCode,
    stateName,
    entityType: PAN_TYPES[cleaned[5] ?? ""] ?? "Registered Entity",
    sacCode,
    reason: `Verified ${stateName} GSTIN (SAC ${sacCode})`,
  };
}
