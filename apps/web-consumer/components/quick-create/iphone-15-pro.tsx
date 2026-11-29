"use client";

import React, { type HTMLAttributes } from "react";

export interface Iphone15ProProps extends HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode;
  width?: number | string;
  height?: number | string;
  isScrolled?: boolean;
  onViewportScroll?: (scrollTop: number) => void;
}

export function Iphone15Pro({
  className = "",
  children,
  width = 372,
  height = 758,
  isScrolled = false,
  onViewportScroll,
  ...props
}: Iphone15ProProps) {
  return (
    <div
      className={`qc-phone-outer ${className}`.trim()}
      style={{
        width: typeof width === "number" ? `${width}px` : width,
        height: typeof height === "number" ? `${height}px` : height,
      }}
      {...props}
    >
      <div className="qc-phone-chassis">
        <div className="qc-phone-screen">
          {/* Overlaid iOS Status Bar + Dynamic Island (Cover art bleeds behind) */}
          <div
            className={`qc-phone-statusbar ${isScrolled ? "qc-phone-statusbar--scrolled" : ""}`}
            aria-hidden="true"
          >
            <span className="qc-phone-time">10:30</span>

            <div className="qc-phone-island" />

            <div className="qc-phone-icons">
              <svg width="14" height="11" fill="currentColor" viewBox="0 0 18 12">
                <rect x="0" y="8" width="3" height="4" rx="1" />
                <rect x="4.5" y="5.5" width="3" height="6.5" rx="1" />
                <rect x="9" y="3" width="3" height="9" rx="1" />
                <rect x="13.5" y="0" width="3" height="12" rx="1" />
              </svg>
              <svg width="14" height="11" fill="currentColor" viewBox="0 0 16 12">
                <path d="M8 9.6a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8Zm-3.9-2.2a5.5 5.5 0 0 1 7.8 0 .75.75 0 0 1-1.06 1.06 4 4 0 0 0-5.68 0 .75.75 0 0 1-1.06-1.06Zm-2.7-2.7a9.3 9.3 0 0 1 13.2 0 .75.75 0 1 1-1.06 1.06 7.8 7.8 0 0 0-11.08 0 .75.75 0 0 1-1.06-1.06Z" />
              </svg>
              <div className="qc-phone-battery">
                <div className="qc-phone-battery-fill" />
              </div>
            </div>
          </div>

          {/* Full-Bleed Scrollable Screen Viewport */}
          <div
            className="qc-phone-viewport"
            onScroll={(e) => onViewportScroll?.(e.currentTarget.scrollTop)}
          >
            {children}
          </div>

          {/* Floating iOS Home Indicator */}
          <div className="qc-phone-homebar-wrap" aria-hidden="true">
            <div className="qc-phone-homebar" />
          </div>
        </div>
      </div>
    </div>
  );
}
