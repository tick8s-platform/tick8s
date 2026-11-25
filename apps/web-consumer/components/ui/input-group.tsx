import * as React from "react";

export type InputGroupProps = React.HTMLAttributes<HTMLDivElement>;

export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className = "", style, children, ...props }, ref) => {
    return (
      <div
        ref={ref}
        suppressHydrationWarning
        className={`input-group-container ${className}`}
        style={{
          position: "relative",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          width: "100%",
          height: 38,
          borderRadius: 8,
          border: "1px solid rgba(255, 255, 255, 0.14)",
          background: "rgba(14, 22, 36, 0.85)",
          backdropFilter: "blur(12px)",
          padding: "0 8px",
          boxSizing: "border-box",
          transition: "border-color 150ms ease",
          ...style,
        }}
        {...props}
      >
        {children}
        <style>{`
          .input-group-container:focus-within {
            border-color: var(--mint, #00FFA3) !important;
            box-shadow: 0 0 0 3px rgba(0, 255, 163, 0.14);
          }
          .input-group-container:hover {
            border-color: rgba(255, 255, 255, 0.24);
          }
        `}</style>
      </div>
    );
  }
);
InputGroup.displayName = "InputGroup";

export type InputGroupInputProps = React.InputHTMLAttributes<HTMLInputElement>;

export const InputGroupInput = React.forwardRef<
  HTMLInputElement,
  InputGroupInputProps
>(({ className = "", style, ...props }, ref) => {
  return (
    <>
      <input
        ref={ref}
        suppressHydrationWarning
        autoComplete="off"
        className={`input-group-inner-input ${className}`}
        style={{
          order: 0,
          flex: "1 1 0%",
          minWidth: 0,
          height: "100%",
          background: "transparent",
          backgroundColor: "transparent",
          border: "none",
          outline: "none",
          boxShadow: "none",
          color: "var(--ink)",
          fontFamily: "var(--font-body, 'Inter', sans-serif)",
          fontSize: 13,
          padding: "0 8px",
          boxSizing: "border-box",
          ...style,
        }}
        {...props}
      />
      <style>{`
        .input-group-inner-input::placeholder {
          color: var(--muted) !important;
          opacity: 1 !important;
        }
        .input-group-inner-input:focus,
        .input-group-inner-input:focus-visible {
          outline: none !important;
          border: none !important;
          box-shadow: none !important;
        }
      `}</style>
    </>
  );
});
InputGroupInput.displayName = "InputGroupInput";

export interface InputGroupAddonProps
  extends React.HTMLAttributes<HTMLDivElement> {
  align?: "inline-start" | "inline-end" | "block-start" | "block-end";
}

export const InputGroupAddon = React.forwardRef<
  HTMLDivElement,
  InputGroupAddonProps
>(({ align = "inline-start", className = "", style, children, ...props }, ref) => {
  const isEnd = align === "inline-end";

  return (
    <div
      ref={ref}
      className={`input-group-addon ${isEnd ? "addon-end" : "addon-start"} ${className}`}
      style={{
        display: "flex",
        alignItems: "center",
        flexShrink: 0,
        color: "var(--muted)",
        order: isEnd ? 1 : -1,
        marginLeft: isEnd ? "auto" : undefined,
        paddingLeft: isEnd ? 4 : 2,
        paddingRight: isEnd ? 2 : 4,
        gap: isEnd ? 4 : 0,
        ...style,
      }}
      {...props}
    >
      {children}
      <style>{`
        .input-group-addon svg {
          width: 15px;
          height: 15px;
          stroke: #8B9BB4;
          display: block;
        }
      `}</style>
    </div>
  );
});
InputGroupAddon.displayName = "InputGroupAddon";
