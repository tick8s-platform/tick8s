"use client";

import { useEffect, useRef, useState } from "react";
import {
  MagnifyingGlassMinus,
  MagnifyingGlassPlus,
  PencilSimple,
  Trash,
  UploadSimple,
  X,
} from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";

const OUTPUT_SIZE = 512;
const CROP_RATIO = 0.8;

interface AvatarCropModalProps {
  open: boolean;
  currentAvatarUrl: string | null;
  hasCustomPhoto: boolean;
  onClose: () => void;
  onSaveCropped: (file: File) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
}

interface PanOffset {
  x: number;
  y: number;
}

/** Interactive circular avatar crop, upload, and removal modal. */
export function AvatarCropModal({
  open,
  currentAvatarUrl,
  hasCustomPhoto,
  onClose,
  onSaveCropped,
  onRemovePhoto,
}: AvatarCropModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origPanX: number;
    origPanY: number;
  }>({ active: false, startX: 0, startY: 0, origPanX: 0, origPanY: 0 });
  const objectUrlRef = useRef<string | null>(null);

  const [stageSize, setStageSize] = useState(340);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState<{ w: number; h: number } | null>(
    null,
  );
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<PanOffset>({ x: 0, y: 0 });
  const [dirty, setDirty] = useState(false);
  const [markedRemoved, setMarkedRemoved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function revokeTempUrl() {
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
  }

  // Measure crop stage dynamically so desktop and mobile stay pixel-exact
  useEffect(() => {
    if (!open) return;
    const node = stageRef.current;
    if (!node) return;
    const updateSize = () => {
      const rect = node.getBoundingClientRect();
      if (rect.width > 0) setStageSize(rect.width);
    };
    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(node);
    return () => ro.disconnect();
  }, [open]);

  // Reset modal state on open and resolve a CORS-safe blob URL for canvas export when possible
  useEffect(() => {
    if (!open) {
      revokeTempUrl();
      return;
    }
    let cancelled = false;
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setDirty(false);
    setMarkedRemoved(false);
    setError(null);
    setNaturalSize(null);

    if (!currentAvatarUrl) {
      setSourceUrl(null);
      return;
    }

    if (currentAvatarUrl.startsWith("data:") || currentAvatarUrl.startsWith("blob:")) {
      setSourceUrl(currentAvatarUrl);
      return;
    }

    void (async () => {
      try {
        const res = await fetch(currentAvatarUrl, { mode: "cors" });
        if (!res.ok) throw new Error("Fetch failed");
        const blob = await res.blob();
        if (cancelled) return;
        const objUrl = URL.createObjectURL(blob);
        revokeTempUrl();
        objectUrlRef.current = objUrl;
        setSourceUrl(objUrl);
      } catch {
        // Preview fallback when remote server denies CORS headers
        if (!cancelled) {
          setSourceUrl(currentAvatarUrl);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [open, currentAvatarUrl]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !busy) {
        onClose();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const cropDiameter = stageSize * CROP_RATIO;
  const baseScale =
    naturalSize && naturalSize.w > 0 && naturalSize.h > 0
      ? cropDiameter / Math.min(naturalSize.w, naturalSize.h)
      : 1;
  const totalScale = baseScale * zoom;
  const dispW = naturalSize ? naturalSize.w * totalScale : cropDiameter;
  const dispH = naturalSize ? naturalSize.h * totalScale : cropDiameter;
  const maxPanX = Math.max(0, (dispW - cropDiameter) / 2);
  const maxPanY = Math.max(0, (dispH - cropDiameter) / 2);

  function clampPan(nextX: number, nextY: number, z = zoom): PanOffset {
    if (!naturalSize) return { x: 0, y: 0 };
    const s = (cropDiameter / Math.min(naturalSize.w, naturalSize.h)) * z;
    const mx = Math.max(0, (naturalSize.w * s - cropDiameter) / 2);
    const my = Math.max(0, (naturalSize.h * s - cropDiameter) / 2);
    return {
      x: Math.max(-mx, Math.min(mx, nextX)),
      y: Math.max(-my, Math.min(my, nextY)),
    };
  }

  function handleZoomChange(nextZoom: number) {
    const clampedZ = Math.max(1, Math.min(3, Number(nextZoom.toFixed(2))));
    setZoom(clampedZ);
    setPan((cur) => clampPan(cur.x, cur.y, clampedZ));
    setDirty(true);
  }

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    if (!sourceUrl || markedRemoved || !naturalSize) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origPanX: pan.x,
      origPanY: pan.y,
    };
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    const dy = e.clientY - dragRef.current.startY;
    setPan(clampPan(dragRef.current.origPanX + dx, dragRef.current.origPanY + dy));
    if (Math.abs(dx) > 1 || Math.abs(dy) > 1) {
      setDirty(true);
    }
  }

  function handlePointerUp() {
    dragRef.current.active = false;
  }

  function handlePickNewFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Please select a PNG, JPG, or WebP image.");
      return;
    }
    const objUrl = URL.createObjectURL(file);
    revokeTempUrl();
    objectUrlRef.current = objUrl;
    setError(null);
    setNaturalSize(null);
    setSourceUrl(objUrl);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMarkedRemoved(false);
    setDirty(true);
  }

  function handleClickRemove() {
    if (!hasCustomPhoto && !sourceUrl) return;
    setError(null);
    setMarkedRemoved(true);
    setDirty(true);
  }

  async function handleSaveClick() {
    if (!dirty || busy) return;
    setBusy(true);
    setError(null);
    try {
      if (markedRemoved || !sourceUrl) {
        await onRemovePhoto();
        onClose();
        return;
      }

      if (!naturalSize) {
        throw new Error("Image is still loading.");
      }

      const img = await new Promise<HTMLImageElement>((resolve, reject) => {
        const loader = new window.Image();
        if (!sourceUrl.startsWith("blob:") && !sourceUrl.startsWith("data:")) {
          loader.crossOrigin = "anonymous";
        }
        loader.onload = () => resolve(loader);
        loader.onerror = () =>
          reject(
            new Error(
              "Could not export existing remote photo. Click Change to upload a new photo.",
            ),
          );
        loader.src = sourceUrl;
      });

      const canvas = document.createElement("canvas");
      canvas.width = OUTPUT_SIZE;
      canvas.height = OUTPUT_SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Canvas context unavailable.");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";

      const clamped = clampPan(pan.x, pan.y, zoom);
      const imgLeft = stageSize / 2 + clamped.x - dispW / 2;
      const imgTop = stageSize / 2 + clamped.y - dispH / 2;
      const cropLeft = (stageSize - cropDiameter) / 2;
      const cropTop = (stageSize - cropDiameter) / 2;

      const sx = Math.max(0, (cropLeft - imgLeft) / totalScale);
      const sy = Math.max(0, (cropTop - imgTop) / totalScale);
      const sSize = cropDiameter / totalScale;

      ctx.drawImage(img, sx, sy, sSize, sSize, 0, 0, OUTPUT_SIZE, OUTPUT_SIZE);

      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (result) => {
            if (result) resolve(result);
            else reject(new Error("Could not encode cropped image."));
          },
          "image/jpeg",
          0.92,
        );
      });

      const croppedFile = new File([blob], "avatar-cropped.jpg", {
        type: "image/jpeg",
      });
      await onSaveCropped(croppedFile);
      onClose();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save profile photo.",
      );
    } finally {
      setBusy(false);
    }
  }

  const canRemove = (hasCustomPhoto || Boolean(sourceUrl)) && !markedRemoved;
  const showImageInStage = Boolean(sourceUrl) && !markedRemoved;

  return (
    <div
      className="profile-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="avatar-crop-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget && !busy) onClose();
      }}
    >
      <div
        className="profile-modal-panel"
        style={{
          maxWidth: 420,
          padding: "20px 22px 22px",
          gap: 16,
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <h2
            id="avatar-crop-modal-title"
            className="display"
            style={{ margin: 0, fontSize: 18, fontWeight: 700, color: "#F0F4F8" }}
          >
            Adjust photo
          </h2>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close photo editor"
            style={{
              width: 30,
              height: 30,
              borderRadius: "50%",
              background: "rgba(255, 255, 255, 0.08)",
              border: "1px solid rgba(255, 255, 255, 0.1)",
              color: "#CBD5E1",
              display: "grid",
              placeItems: "center",
              cursor: "pointer",
            }}
          >
            <X size={15} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {/* Crop Viewport */}
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onWheel={(e) => {
            if (!showImageInStage) return;
            e.preventDefault();
            handleZoomChange(zoom + (e.deltaY < 0 ? 0.12 : -0.12));
          }}
          style={{
            position: "relative",
            width: "100%",
            aspectRatio: "1 / 1",
            borderRadius: 10,
            overflow: "hidden",
            background: "#090D16",
            border: "1px solid rgba(255, 255, 255, 0.09)",
            touchAction: "none",
            userSelect: "none",
            cursor: showImageInStage ? "grab" : "default",
            display: "grid",
            placeItems: "center",
          }}
        >
          {showImageInStage && sourceUrl ? (
            <>
              <img
                src={sourceUrl}
                alt="Crop preview"
                draggable={false}
                onLoad={(e) => {
                  const target = e.currentTarget;
                  if (target.naturalWidth && target.naturalHeight) {
                    setNaturalSize({
                      w: target.naturalWidth,
                      h: target.naturalHeight,
                    });
                  }
                }}
                style={{
                  position: "absolute",
                  left: "50%",
                  top: "50%",
                  width: dispW,
                  height: dispH,
                  maxWidth: "none",
                  maxHeight: "none",
                  transform: `translate(calc(-50% + ${Math.max(-maxPanX, Math.min(maxPanX, pan.x))}px), calc(-50% + ${Math.max(-maxPanY, Math.min(maxPanY, pan.y))}px))`,
                  pointerEvents: "none",
                }}
              />

              {/* Circular spotlight vignette + 3x3 rule-of-thirds grid */}
              <div
                aria-hidden="true"
                style={{
                  position: "relative",
                  width: `${CROP_RATIO * 100}%`,
                  height: `${CROP_RATIO * 100}%`,
                  borderRadius: "50%",
                  boxShadow: "0 0 0 9999px rgba(9, 13, 22, 0.72)",
                  border: "1.5px solid rgba(255, 255, 255, 0.58)",
                  overflow: "hidden",
                  pointerEvents: "none",
                }}
              >
                <span
                  style={{
                    position: "absolute",
                    left: "33.333%",
                    top: 0,
                    bottom: 0,
                    width: 1,
                    background: "rgba(255, 255, 255, 0.28)",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    left: "66.666%",
                    top: 0,
                    bottom: 0,
                    width: 1,
                    background: "rgba(255, 255, 255, 0.28)",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "33.333%",
                    left: 0,
                    right: 0,
                    height: 1,
                    background: "rgba(255, 255, 255, 0.28)",
                  }}
                />
                <span
                  style={{
                    position: "absolute",
                    top: "66.666%",
                    left: 0,
                    right: 0,
                    height: 1,
                    background: "rgba(255, 255, 255, 0.28)",
                  }}
                />
              </div>
            </>
          ) : (
            <div
              style={{
                display: "grid",
                placeItems: "center",
                gap: 10,
                padding: 24,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  width: 84,
                  height: 84,
                  borderRadius: "50%",
                  border: "1px dashed rgba(255, 255, 255, 0.22)",
                  background: "rgba(255, 255, 255, 0.04)",
                  display: "grid",
                  placeItems: "center",
                  color: "#8B9BB4",
                }}
              >
                <UploadSimple size={28} weight="regular" aria-hidden="true" />
              </div>
              <p style={{ margin: 0, fontSize: 13.5, color: "#94A3B8" }}>
                {markedRemoved
                  ? "Photo cleared. Click Save to apply removal."
                  : "Upload a profile photo to crop."}
              </p>
            </div>
          )}
        </div>

        {/* Zoom Slider + Hint */}
        {showImageInStage && (
          <div style={{ display: "grid", gap: 6 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
              }}
            >
              <button
                type="button"
                aria-label="Zoom out"
                disabled={zoom <= 1}
                onClick={() => handleZoomChange(zoom - 0.15)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  background: "rgba(255, 255, 255, 0.04)",
                  color: zoom <= 1 ? "#64748B" : "#E2E8F0",
                  display: "grid",
                  placeItems: "center",
                  cursor: zoom <= 1 ? "not-allowed" : "pointer",
                }}
              >
                <MagnifyingGlassMinus size={14} weight="bold" aria-hidden="true" />
              </button>
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                onChange={(e) => handleZoomChange(Number(e.target.value))}
                aria-label="Crop zoom level"
                style={{
                  flex: 1,
                  accentColor: "#00FFA3",
                  cursor: "pointer",
                }}
              />
              <button
                type="button"
                aria-label="Zoom in"
                disabled={zoom >= 3}
                onClick={() => handleZoomChange(zoom + 0.15)}
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 6,
                  border: "1px solid rgba(255, 255, 255, 0.14)",
                  background: "rgba(255, 255, 255, 0.04)",
                  color: zoom >= 3 ? "#64748B" : "#E2E8F0",
                  display: "grid",
                  placeItems: "center",
                  cursor: zoom >= 3 ? "not-allowed" : "pointer",
                }}
              >
                <MagnifyingGlassPlus size={14} weight="bold" aria-hidden="true" />
              </button>
              <span
                className="tabular"
                style={{
                  minWidth: 38,
                  textAlign: "right",
                  fontSize: 12,
                  color: "#94A3B8",
                }}
              >
                {zoom.toFixed(1)}×
              </span>
            </div>
            <p style={{ margin: 0, fontSize: 12, color: "#8B9BB4" }}>
              Drag photo to reposition. Scroll wheel or slider to zoom.
            </p>
          </div>
        )}

        {error && (
          <p className="profile-form-error" style={{ margin: 0 }} role="alert">
            {error}
          </p>
        )}

        {/* Hidden file input triggered by Change */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handlePickNewFile}
          style={{ display: "none" }}
          aria-label="Choose new profile photo"
        />

        {/* Footer Actions: Change / Remove (left) + Save (right) */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            paddingTop: 4,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="text-[#FF4D79] hover:text-[#FF6B8F]"
            >
              <PencilSimple size={15} weight="bold" aria-hidden="true" />
              <span>Change</span>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={busy || !canRemove}
              onClick={handleClickRemove}
              className={canRemove ? "text-[#FF4D79] hover:text-[#FF6B8F]" : "text-muted-foreground"}
            >
              <Trash size={15} weight="bold" aria-hidden="true" />
              <span>Remove</span>
            </Button>
          </div>

          <Button
            type="button"
            variant={dirty ? "default" : "secondary"}
            size="lg"
            disabled={!dirty}
            loading={busy}
            onClick={() => void handleSaveClick()}
          >
            Save
          </Button>
        </div>
      </div>
    </div>
  );
}
