"use client";

import imageCompression from "browser-image-compression";

export interface CompressedImageResult {
  fileName: string;
  originalKb: number;
  compressedKb: number;
  previewDataUrl: string;
  mimeType: string;
}

export async function compressImageClientSide(
  file: File,
  options: { maxSizeMb?: number; maxWidthOrHeight?: number } = {},
): Promise<CompressedImageResult> {
  const maxSizeMB = options.maxSizeMb ?? 0.2;
  const maxWidthOrHeight = options.maxWidthOrHeight ?? 1400;

  let outputFile: File = file;
  try {
    outputFile = await imageCompression(file, {
      maxSizeMB,
      maxWidthOrHeight,
      useWebWorker: true,
      fileType: "image/webp",
    });
  } catch {
    outputFile = file;
  }

  const previewDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result ?? ""));
    reader.onerror = () => reject(new Error("Could not read image preview"));
    reader.readAsDataURL(outputFile);
  });

  return {
    fileName: outputFile.name || file.name,
    originalKb: Math.max(1, Math.round(file.size / 1024)),
    compressedKb: Math.max(1, Math.round(outputFile.size / 1024)),
    previewDataUrl,
    mimeType: outputFile.type || "image/webp",
  };
}
