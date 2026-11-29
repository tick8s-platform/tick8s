"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { CSSProperties, RefObject } from "react";

export type PopoverOrigin =
  | "top-left"
  | "top-right"
  | "bottom-left"
  | "bottom-right";

interface PopoverLayout {
  isMobile: boolean;
  style: CSSProperties;
  origin: PopoverOrigin;
}

const CLOSE_ANIMATION_MS = 150;
const MOBILE_BREAKPOINT_PX = 640;
const VIEWPORT_GUTTER_PX = 12;

export function usePickerPopover({
  triggerRef,
  popoverRef,
  panelWidth,
  panelHeightEstimate,
  onAfterOpen,
}: {
  triggerRef: RefObject<HTMLElement | null>;
  popoverRef: RefObject<HTMLElement | null>;
  panelWidth: number;
  panelHeightEstimate: number;
  onAfterOpen?: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const [isRendered, setIsRendered] = useState(false);
  const [layout, setLayout] = useState<PopoverLayout>({
    isMobile: false,
    style: {},
    origin: "top-left",
  });
  const closeTimerRef = useRef<number | null>(null);

  const computeLayout = useCallback((): PopoverLayout => {
    if (typeof window === "undefined") {
      return { isMobile: false, style: {}, origin: "top-left" };
    }
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    if (vw < MOBILE_BREAKPOINT_PX) {
      return { isMobile: true, style: {}, origin: "bottom-left" };
    }

    const trigger = triggerRef.current;
    if (!trigger) {
      return { isMobile: false, style: {}, origin: "top-left" };
    }

    const rect = trigger.getBoundingClientRect();
    const effectiveWidth = Math.min(panelWidth, vw - VIEWPORT_GUTTER_PX * 2);
    const spaceBelow = vh - rect.bottom - VIEWPORT_GUTTER_PX;
    const spaceAbove = rect.top - VIEWPORT_GUTTER_PX;
    const openAbove =
      spaceBelow < panelHeightEstimate && spaceAbove > spaceBelow;

    const top = openAbove
      ? Math.max(VIEWPORT_GUTTER_PX, rect.top - panelHeightEstimate - 8)
      : Math.min(
          vh - panelHeightEstimate - VIEWPORT_GUTTER_PX,
          rect.bottom + 8,
        );

    const alignRight =
      rect.left + effectiveWidth > vw - VIEWPORT_GUTTER_PX &&
      rect.right - effectiveWidth >= VIEWPORT_GUTTER_PX;

    const rawLeft = alignRight ? rect.right - effectiveWidth : rect.left;
    const left = Math.max(
      VIEWPORT_GUTTER_PX,
      Math.min(vw - effectiveWidth - VIEWPORT_GUTTER_PX, rawLeft),
    );

    const origin: PopoverOrigin = `${openAbove ? "bottom" : "top"}-${
      alignRight ? "right" : "left"
    }`;

    return {
      isMobile: false,
      origin,
      style: {
        position: "fixed",
        top: Math.round(top),
        left: Math.round(left),
        width: effectiveWidth,
        maxHeight: `calc(100dvh - ${VIEWPORT_GUTTER_PX * 2}px)`,
      },
    };
  }, [panelHeightEstimate, panelWidth, triggerRef]);

  const open = useCallback(() => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setLayout(computeLayout());
    setIsClosing(false);
    setIsRendered(true);
    setIsOpen(true);
    onAfterOpen?.();
  }, [computeLayout, onAfterOpen]);

  const close = useCallback(
    (restoreFocus = false) => {
      if (!isOpen && !isRendered) return;
      setIsOpen(false);
      setIsClosing(true);
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
      closeTimerRef.current = window.setTimeout(() => {
        setIsClosing(false);
        setIsRendered(false);
        closeTimerRef.current = null;
      }, CLOSE_ANIMATION_MS);

      if (restoreFocus) {
        requestAnimationFrame(() => {
          triggerRef.current?.focus();
        });
      }
    },
    [isOpen, isRendered, triggerRef],
  );

  const toggle = useCallback(() => {
    if (isOpen) {
      close(false);
    } else {
      open();
    }
  }, [close, isOpen, open]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!isRendered) return;

    const updatePosition = () => {
      setLayout(computeLayout());
    };

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (popoverRef.current?.contains(target)) return;
      close(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        close(true);
      }
    };

    window.addEventListener("resize", updatePosition, { passive: true });
    window.addEventListener("scroll", updatePosition, {
      passive: true,
      capture: true,
    });
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, { capture: true });
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [close, computeLayout, isRendered, popoverRef, triggerRef]);

  useEffect(() => {
    if (!isRendered || !layout.isMobile) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isRendered, layout.isMobile]);

  return {
    isOpen,
    isClosing,
    isRendered,
    layout,
    open,
    close,
    toggle,
  };
}
