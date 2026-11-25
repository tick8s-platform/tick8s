import * as React from "react";

export type KbdProps = React.HTMLAttributes<HTMLElement>;

export const Kbd = React.forwardRef<HTMLElement, KbdProps>(
  ({ className = "", style, children, ...props }, ref) => {
    return (
      <kbd
        ref={ref}
        className={`shadcn-kbd ${className}`}
        style={{
          pointerEvents: "none",
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
          height: 20,
          minWidth: 20,
          padding: "0 5px",
          borderRadius: 4,
          border: "1px solid rgba(255, 255, 255, 0.18)",
          background: "rgba(255, 255, 255, 0.08)",
          color: "var(--muted)",
          fontFamily: "var(--font-mono, 'JetBrains Mono', monospace)",
          fontSize: 10,
          fontWeight: 600,
          lineHeight: 1,
          userSelect: "none",
          boxSizing: "border-box",
          ...style,
        }}
        {...props}
      >
        {children}
      </kbd>
    );
  }
);
Kbd.displayName = "Kbd";
