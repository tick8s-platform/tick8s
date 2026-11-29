"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { X, ZoomIn, ZoomOut, Move, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PosterCropperModalProps {
  imageSrc: string;
  isOpen: boolean;
  onClose: () => void;
  onCropComplete: (croppedDataUrl: string, blob: Blob) => void;
  aspectRatio?: "3:4" | "16:9";
  title?: string;
  subtitle?: string;
}

export function PosterCropperModal({
  imageSrc,
  isOpen,
  onClose,
  onCropComplete,
  aspectRatio = "3:4",
  title,
  subtitle,
}: PosterCropperModalProps) {
  const isWide = aspectRatio === "16:9";
  const viewportWidth = isWide ? 352 : 270;
  const viewportHeight = isWide ? 198 : 360;
  const outputWidth = isWide ? 1600 : 900;
  const outputHeight = isWide ? 900 : 1200;
  const targetRatio = isWide ? 16 / 9 : 3 / 4;
  const [zoom, setZoom] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [imageLoaded, setImageLoaded] = useState(false);

  const imgRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!imageSrc) return;
    let active = true;
    const img = new Image();
    img.src = imageSrc;
    img.onload = () => {
      if (!active) return;
      imgRef.current = img;
      setImageLoaded(true);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
    };
    return () => {
      active = false;
    };
  }, [imageSrc]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    setDragStart({ x: e.clientX - offset.x, y: e.clientY - offset.y });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    setOffset({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (e.touches.length === 1 && touch) {
      setIsDragging(true);
      setDragStart({
        x: touch.clientX - offset.x,
        y: touch.clientY - offset.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    if (!isDragging || e.touches.length !== 1 || !touch) return;
    setOffset({
      x: touch.clientX - dragStart.x,
      y: touch.clientY - dragStart.y,
    });
  };

  const handleConfirmCrop = useCallback(() => {
    if (!imgRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = outputWidth;
    canvas.height = outputHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#090D16";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const img = imgRef.current;
    const scaleFactor = outputWidth / viewportWidth;

    ctx.save();
    ctx.translate(
      canvas.width / 2 + offset.x * scaleFactor,
      canvas.height / 2 + offset.y * scaleFactor,
    );
    ctx.scale(zoom, zoom);

    const imgRatio = img.naturalWidth / img.naturalHeight;
    let drawW: number;
    let drawH: number;

    if (imgRatio > targetRatio) {
      drawH = canvas.height;
      drawW = drawH * imgRatio;
    } else {
      drawW = canvas.width;
      drawH = drawW / imgRatio;
    }

    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    canvas.toBlob(
      (blob) => {
        if (blob) {
          const dataUrl = canvas.toDataURL("image/webp", 0.9);
          onCropComplete(dataUrl, blob);
          onClose();
        }
      },
      "image/webp",
      0.9,
    );
  }, [
    offset,
    zoom,
    onCropComplete,
    onClose,
    outputWidth,
    outputHeight,
    viewportWidth,
    targetRatio,
  ]);

  if (!isOpen) return null;

  return (
    <div
      className="qc-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qc-crop-heading"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="qc-modal-card">
        <div className="qc-modal-head">
          <div>
            <h3 id="qc-crop-heading" className="qc-modal-title">
              {title ?? (isWide ? "Position your wide banner" : "Position your cover")}
            </h3>
            <p className="qc-modal-sub">
              {subtitle ??
                `Drag to move and zoom to fill. Saved at ${outputWidth}×${outputHeight} WebP.`}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cropper"
            className="qc-icon-close"
          >
            <X size={18} />
          </button>
        </div>

        <div
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleMouseUp}
          className="qc-crop-stage"
          style={{ width: `${viewportWidth}px`, height: `${viewportHeight}px` }}
        >
          {imageLoaded && imgRef.current && (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                pointerEvents: "none",
                transform: `translate(${offset.x}px, ${offset.y}px) scale(${zoom})`,
                transformOrigin: "center center",
              }}
            >
              <img
                src={imageSrc}
                alt="Crop preview"
                style={{
                  width: `${viewportWidth}px`,
                  height: "auto",
                  minHeight: `${viewportHeight}px`,
                  objectFit: "cover",
                  maxWidth: "none",
                  maxHeight: "none",
                  userSelect: "none",
                  pointerEvents: "none",
                }}
              />
            </div>
          )}

          <div className="qc-crop-grid" aria-hidden="true">
            {Array.from({ length: 9 }).map((_, idx) => (
              <div key={idx} className="qc-crop-cell" />
            ))}
          </div>

          <div className="qc-crop-hint">
            <Move size={11} aria-hidden="true" />
            <span>Drag to align</span>
          </div>
        </div>

        <div className="qc-zoom-row">
          <ZoomOut size={16} />
          <input
            type="range"
            aria-label="Zoom cover image"
            min="0.8"
            max="2.5"
            step="0.05"
            value={zoom}
            onChange={(e) => setZoom(parseFloat(e.target.value))}
            className="qc-zoom-slider"
          />
          <ZoomIn size={16} />
        </div>

        <div className="qc-modal-actions">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            className="flex-1"
            onClick={onClose}
          >
            Cancel
          </Button>
          <Button
            type="button"
            variant="default"
            size="lg"
            className="flex-1"
            onClick={handleConfirmCrop}
          >
            <Check size={16} />
            <span>Use this cover</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
