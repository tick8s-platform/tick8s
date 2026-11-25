import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#090D16",
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-start",
          justifyContent: "flex-end",
          padding: "60px 72px",
          position: "relative",
          fontFamily: "'Inter', sans-serif",
        }}
      >
        {/* Mint glow gradient */}
        <div
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            width: 600,
            height: 400,
            background:
              "radial-gradient(ellipse at top right, rgba(0,255,163,0.14), transparent 70%)",
          }}
        />

        {/* Top badge */}
        <div
          style={{
            position: "absolute",
            top: 48,
            left: 72,
            display: "flex",
            alignItems: "center",
            gap: 10,
            background: "rgba(0,255,163,0.12)",
            border: "1px solid rgba(0,255,163,0.35)",
            borderRadius: 8,
            padding: "6px 14px",
          }}
        >
          <div
            style={{
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "#00FFA3",
            }}
          />
          <span style={{ color: "#00FFA3", fontSize: 14, fontWeight: 700 }}>
            Live events across Bihar
          </span>
        </div>

        {/* Main heading */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: 16,
            fontSize: 68,
            fontWeight: 800,
            color: "#F0F4F8",
            lineHeight: 1.05,
            letterSpacing: "-0.03em",
            marginBottom: 20,
            maxWidth: 820,
          }}
        >
          <span>Your district,</span>
          <span style={{ color: "#00FFA3" }}>live.</span>
        </div>

        {/* Subtitle */}
        <div
          style={{
            fontSize: 22,
            color: "#8B9BB4",
            marginBottom: 36,
            maxWidth: 680,
          }}
        >
          Offline gate passes · 2.5% flat commission · Zero markup · UPI squad
          splits
        </div>

        {/* Pills */}
        <div style={{ display: "flex", gap: 12 }}>
          {["Sasaram", "Dehri", "Gaya", "Patna"].map((d) => (
            <div
              key={d}
              style={{
                background: "rgba(18,26,43,0.9)",
                border: "1px solid rgba(255,255,255,0.14)",
                borderRadius: 8,
                padding: "8px 16px",
                color: "#CBD5E1",
                fontSize: 15,
                fontWeight: 600,
              }}
            >
              {d}
            </div>
          ))}
        </div>

        {/* Bottom brand */}
        <div
          style={{
            position: "absolute",
            bottom: 48,
            right: 72,
            fontSize: 20,
            fontWeight: 800,
            color: "#00FFA3",
            letterSpacing: "-0.02em",
          }}
        >
          tick8's
        </div>
      </div>
    ),
    { ...size }
  );
}
