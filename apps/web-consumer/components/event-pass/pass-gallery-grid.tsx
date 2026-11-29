"use client";

export interface PassGalleryImage {
  src: string;
  alt: string;
}

export function PassGalleryGrid({
  images,
  onSelectIndex,
  compact = false,
}: {
  images: PassGalleryImage[];
  onSelectIndex?: (index: number) => void;
  compact?: boolean;
}) {
  if (images.length === 0) return null;

  const visible = images.slice(0, 4);
  const extraCount = Math.max(0, images.length - 4);
  const singleMode = visible.length === 1;

  return (
    <div
      className={`pass-gallery-grid ${
        singleMode ? "pass-gallery-grid--single" : ""
      }`.trim()}
      style={compact ? { gap: 10 } : undefined}
    >
      {visible.map((img, idx) => {
        const showOverflowBadge = idx === 3 && extraCount > 0;
        const inner = (
          <>
            <img
              src={img.src}
              alt={img.alt}
              className="pass-gallery-img"
              loading="lazy"
            />
            {showOverflowBadge && (
              <div className="pass-gallery-more">
                <span className="pass-gallery-more-num">+{extraCount}</span>
                <span className="pass-gallery-more-lbl">more</span>
              </div>
            )}
          </>
        );

        if (onSelectIndex) {
          return (
            <button
              key={`${img.src}-${idx}`}
              type="button"
              onClick={() => onSelectIndex(idx)}
              className="pass-gallery-tile"
              aria-label={`Open gallery photo ${idx + 1} of ${images.length}`}
            >
              {inner}
            </button>
          );
        }

        return (
          <div key={`${img.src}-${idx}`} className="pass-gallery-tile">
            {inner}
          </div>
        );
      })}
    </div>
  );
}
