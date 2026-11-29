import { createHash } from "node:crypto";

export interface CloudinaryConfig {
  cloudName: string;
  apiKey: string;
  apiSecret: string;
}

export interface SignedUploadPayload {
  signature: string;
  timestamp: number;
  cloudName: string;
  apiKey: string;
  folder: string;
  allowedFormats: string;
}

const ALLOWED_IMAGE_FORMATS = "webp,png,jpg,jpeg";

function cleanEnvValue(raw: string | undefined): string | undefined {
  if (!raw) return undefined;
  const trimmed = raw.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

export function resolveCloudinaryConfig(): CloudinaryConfig {
  const cloudName = cleanEnvValue(process.env.CLOUDINARY_CLOUD_NAME);
  const apiKey = cleanEnvValue(process.env.CLOUDINARY_API_KEY);
  const apiSecret = cleanEnvValue(process.env.CLOUDINARY_API_SECRET);

  if (!cloudName || !apiKey || !apiSecret) {
    throw Object.assign(
      new Error("Cloudinary upload credentials are not configured"),
      { statusCode: 503 },
    );
  }

  return { cloudName, apiKey, apiSecret };
}

/**
 * Generates an authenticated Cloudinary direct-upload signature (SHA-1) so
 * compressed client images upload straight to Cloudinary without buffering in API RAM.
 */
export function signCloudinaryUpload(
  folderName: "events" | "avatars" | "artists",
  nowSeconds: number = Math.floor(Date.now() / 1000),
): SignedUploadPayload {
  const { cloudName, apiKey, apiSecret } = resolveCloudinaryConfig();
  const folder = `tick8s/${folderName}`;

  const paramsToSign: Record<string, string | number> = {
    allowed_formats: ALLOWED_IMAGE_FORMATS,
    folder,
    timestamp: nowSeconds,
  };

  const serialized = Object.keys(paramsToSign)
    .sort()
    .map((key) => `${key}=${paramsToSign[key]}`)
    .join("&");

  const signature = createHash("sha1")
    .update(`${serialized}${apiSecret}`)
    .digest("hex");

  return {
    signature,
    timestamp: nowSeconds,
    cloudName,
    apiKey,
    folder,
    allowedFormats: ALLOWED_IMAGE_FORMATS,
  };
}
