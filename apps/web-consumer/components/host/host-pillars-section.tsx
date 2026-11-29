"use client";

import * as React from "react";
import "./host-pillars.css";

export type BentoFeatureKey = "connect" | "performance" | "action" | "assets" | "flow";

export interface BentoFeatureCopy {
  title: string;
  description: string;
}

export interface BentoFeaturesProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  heading?: React.ReactNode;
  features?: Partial<Record<BentoFeatureKey, BentoFeatureCopy>>;
  accent?: string;
  logo?: React.ReactNode;
  liveLabel?: string;
  actionLabel?: string;
  flowLabels?: [string, string, string, string, string];
  fontFamily?: string;
}

const DEFAULT_COPY: Record<BentoFeatureKey, BentoFeatureCopy> = {
  connect: {
    title: "Offline gate sync without 4G",
    description: "When 2,000 attendees crowd venue towers, volunteer scanner phones form an encrypted Bluetooth and Wi-Fi Direct mesh, verifying 40 passes per minute at 0 kbps.",
  },
  performance: {
    title: "Fast local QR verification",
    description: "Scanners verify Ed25519 signatures locally in 0.18s and reject duplicate screenshots on the spot.",
  },
  action: {
    title: "Police NOC in one click",
    description: "Export formatted Police NOC applications, sound permission slips, and fire safety compliance documents in a single click.",
  },
  assets: {
    title: "Every pass tier in one system",
    description: "VIP, Early Bird, Squad Passes, and custom student roll ID forms, side by side in a single unified entry system.",
  },
  flow: {
    title: "Real-time campus cash ledger",
    description: "Student ambassadors issue instant WhatsApp passes for cash while every rupee reconciles automatically into an immutable double-entry ledger.",
  },
};

const mix = (pct: number, other: string) =>
  `color-mix(in srgb, var(--bf-accent) ${pct}%, ${other})`;

function DefaultLogo() {
  return (
    <svg viewBox="0 0 24 24" style={{ width: "52%", height: "52%" }} aria-hidden="true">
      <g fill={mix(28, "#03130a")}>
        <rect x="3.5" y="13" width="4.4" height="7.5" rx="2.2" />
        <rect x="9.8" y="8.5" width="4.4" height="12" rx="2.2" />
        <rect x="16.1" y="3.5" width="4.4" height="17" rx="2.2" />
      </g>
    </svg>
  );
}

function AccentTile({
  size,
  radius,
  children,
}: {
  size: number;
  radius: number;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: radius,
        background: `linear-gradient(150deg, ${mix(72, "#fff")}, var(--bf-accent) 55%, ${mix(88, "#000")})`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,.55), inset 0 -2px 6px ${mix(60, "#000")}, 0 10px 24px -8px ${mix(70, "transparent")}`,
      }}
    >
      {children}
    </div>
  );
}

/* ------------------------------- 1 · connected accounts ------------------------------- */

const APP_GLYPHS: React.ReactNode[] = [
  <svg key="a" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <path d="M14 5 23 21H5z" fill="none" stroke="#fb923c" strokeWidth="2.6" strokeLinejoin="round" />
  </svg>,
  <svg key="b" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <circle cx="11" cy="14" r="6.5" fill="#00ffa3" />
    <circle cx="17" cy="14" r="6.5" fill="#00a3ff" fillOpacity=".85" />
  </svg>,
  <svg key="c" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <path d="M4 17c3.5-9 6.5-9 10 0s6.5 9 10 0" fill="none" stroke="#38bdf8" strokeWidth="2.8" strokeLinecap="round" />
  </svg>,
  <svg key="d" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <circle cx="14" cy="14" r="8.5" fill="none" stroke="#fbbf24" strokeWidth="2.4" />
    <circle cx="14" cy="14" r="3.4" fill="#fbbf24" />
  </svg>,
  <svg key="e" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <path d="M14 5v18M5 14h18" stroke="#2dd4bf" strokeWidth="3.2" strokeLinecap="round" />
  </svg>,
  <svg key="f" viewBox="0 0 28 28" style={{ width: 28, height: 28 }} aria-hidden="true">
    <rect x="6" y="6" width="7" height="7" rx="2" fill="#f87171" />
    <rect x="15" y="6" width="7" height="7" rx="2" fill="#f87171" fillOpacity=".55" />
    <rect x="6" y="15" width="7" height="7" rx="2" fill="#f87171" fillOpacity=".55" />
    <rect x="15" y="15" width="7" height="7" rx="2" fill="#f87171" />
  </svg>,
];

const TILE = 52;
const STEP = 92;

function ConnectArt({ logo }: { logo: React.ReactNode }) {
  const n = APP_GLYPHS.length;
  const keyframes = React.useMemo(() => {
    let kf = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 100;
      const b = ((i + 0.6) / n) * 100;
      kf += `${a.toFixed(3)}%, ${b.toFixed(3)}% { transform: translateX(${-i * STEP}px); } `;
    }
    kf += `100% { transform: translateX(${-n * STEP}px); }`;
    return `@keyframes bf-track { ${kf} }`;
  }, [n]);
  const tiles = [...APP_GLYPHS, ...APP_GLYPHS, ...APP_GLYPHS, ...APP_GLYPHS];
  const mask =
    "linear-gradient(90deg, transparent 0%, #000 18%, #000 calc(50% - 68px), transparent calc(50% - 58px), transparent calc(50% + 58px), #000 calc(50% + 68px), #000 82%, transparent 100%)";

  return (
    <div className="bf-connect-root" aria-hidden="true">
      <style>{keyframes}</style>
      <div className="bf-connect-track-wrap" style={{ maskImage: mask, WebkitMaskImage: mask }}>
        <div
          className="bf-connect-track-anchor"
          style={{ marginLeft: -(n * STEP + TILE / 2), marginTop: -TILE / 2 }}
        >
          <div
            data-bf-anim
            className="bf-connect-track-inner"
            style={{
              gap: STEP - TILE,
              animation: `bf-track ${n * 1.9}s cubic-bezier(.7,0,.25,1) infinite`,
            }}
          >
            {tiles.map((glyph, i) => (
              <div
                key={i}
                className="bf-connect-tile"
                style={{ width: TILE, height: TILE }}
              >
                {glyph}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bf-center-tile-wrap">
        <AccentTile size={84} radius={24}>
          {logo}
        </AccentTile>
      </div>
    </div>
  );
}

/* ----------------------------------- 2 · live gauge ----------------------------------- */

const GAUGE = { cx: 130, cy: 132, r: 92, segments: 5 };

const roundCoord = (n: number) => Number(n.toFixed(3));

function gaugePoint(deg: number, r: number) {
  const a = (deg * Math.PI) / 180;
  return [
    roundCoord(GAUGE.cx + r * Math.cos(a)),
    roundCoord(GAUGE.cy + r * Math.sin(a)),
  ] as const;
}

function useTween(target: number, ms = 1000) {
  const [value, setValue] = React.useState(target);
  const current = React.useRef(target);
  React.useEffect(() => {
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min((now - start) / ms, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from + (target - from) * eased;
      setValue(current.current);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, ms]);
  return value;
}

function GaugeArt({ value, liveLabel }: { value: number; liveLabel: string }) {
  useTween(value);
  const span = 180 / GAUGE.segments;
  const fade = "linear-gradient(to bottom, #000 62%, transparent 98%)";
  const shades = [mix(62, "#052e16"), mix(80, "#052e16"), "var(--bf-accent)", mix(82, "#fff"), mix(62, "#fff")];

  return (
    <div style={{ position: "absolute", inset: 0 }} aria-hidden="true">
      <div className="bf-gauge-top-left">
        <span className="bf-gauge-beacon">
          <span className="bf-gauge-beacon-dot" />
        </span>
        {liveLabel}
      </div>
      <div className="bf-gauge-top-right">
        0.18s verify
      </div>

      <div
        className="bf-gauge-svg-wrap"
        style={{ maskImage: fade, WebkitMaskImage: fade }}
      >
        <svg viewBox="0 0 260 150" className="bf-gauge-svg" aria-hidden="true">
          {shades.map((color, i) => {
            const a0 = 180 + i * span + 1.2;
            const a1 = 180 + (i + 1) * span - 1.2;
            const [x0, y0] = gaugePoint(a0, GAUGE.r);
            const [x1, y1] = gaugePoint(a1, GAUGE.r);
            const lit = value * GAUGE.segments > i + 0.15;
            return (
              <path
                key={i}
                d={`M${x0} ${y0} A${GAUGE.r} ${GAUGE.r} 0 0 1 ${x1} ${y1}`}
                fill="none"
                strokeWidth="30"
                style={{
                  stroke: color,
                  opacity: lit ? 1 : 0.26,
                  transition: "opacity .7s ease",
                }}
              />
            );
          })}

          <path
            d={`M${GAUGE.cx - 70} ${GAUGE.cy} A70 70 0 0 1 ${GAUGE.cx + 70} ${GAUGE.cy} Z`}
            className="fill-muted stroke-border"
            strokeWidth="1"
          />
          {Array.from({ length: 13 }, (_, i) => {
            const [x0, y0] = gaugePoint(180 + i * 15, 62);
            const [x1, y1] = gaugePoint(180 + i * 15, i % 3 === 0 ? 54 : 58);
            return (
              <line
                key={i}
                x1={x0}
                y1={y0}
                x2={x1}
                y2={y1}
                stroke="currentColor"
                strokeOpacity={i % 3 === 0 ? 0.35 : 0.18}
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            );
          })}
          <path
            d={`M${GAUGE.cx - 36} ${GAUGE.cy} A36 36 0 0 1 ${GAUGE.cx + 36} ${GAUGE.cy} Z`}
            className="fill-card stroke-border"
            strokeWidth="1"
          />

          <g transform={`translate(${GAUGE.cx} ${GAUGE.cy})`}>
            <g
              style={{
                transform: `rotate(${-90 + value * 180}deg)`,
                transition: "transform 1.25s cubic-bezier(.3,1.5,.5,1)",
                filter: "drop-shadow(0 2px 3px rgba(0,0,0,.28))",
              }}
            >
              <path d="M-4.5 0 L-1 -84 Q0 -87 1 -84 L4.5 0 Z" fill="currentColor" fillOpacity=".88" />
            </g>
            <circle r="9" className="fill-card" stroke="currentColor" strokeOpacity=".8" strokeWidth="3" />
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ---------------------------------- 3 · one-click action ---------------------------------- */

function ActionArt({ label }: { label: string }) {
  return (
    <div className="bf-action-wrap" aria-hidden="true">
      <div className="bf-action-center">
        <div
          className="bf-action-btn"
          style={{
            background: "var(--bf-accent)",
            color: "#090d16",
          }}
        >
          <svg
            viewBox="0 0 20 20"
            className="bf-action-btn-svg"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <rect x="3.5" y="2.5" width="13" height="15" rx="2.5" />
            <path d="M7 7h6M7 10.500h6M7 14h3.5" strokeLinecap="round" />
          </svg>
          <span>{label}</span>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------ 4 · asset box ------------------------------------ */

const COINS: Array<{ x: number; y: number; size: number; color: string; glyph: string; r: number; d: number }> = [
  { x: -136, y: -86, size: 40, color: "#f59e0b", glyph: "₹", r: -12, d: 4.6 },
  { x: -84, y: -138, size: 34, color: "#0ea5e9", glyph: "VIP", r: 8, d: 5.4 },
  { x: -26, y: -124, size: 46, color: "accent", glyph: "T8", r: -4, d: 5 },
  { x: 36, y: -154, size: 38, color: "#ef4444", glyph: "ID", r: 10, d: 4.2 },
  { x: 88, y: -120, size: 42, color: "#00a3ff", glyph: "5X", r: -8, d: 5.8 },
  { x: 140, y: -96, size: 34, color: "#475569", glyph: "#", r: 14, d: 4.9 },
];

function AssetsArt({ seen, font }: { seen: boolean; font: string }) {
  const shadeId = React.useId();
  const fade = "linear-gradient(to bottom, #000 70%, transparent 100%)";
  return (
    <div style={{ position: "absolute", inset: 0, maskImage: fade, WebkitMaskImage: fade }} aria-hidden="true">
      <div
        style={{
          position: "absolute",
          inset: 0,
          transformOrigin: "50% 100%",
        }}
      >
        <span className="bf-assets-circle-1" />
        <span className="bf-assets-circle-2" />
        <span className="bf-assets-circle-3" />
      </div>

      <div className="bf-assets-coins-anchor">
        {COINS.map((coin, i) => {
          const color = coin.color === "accent" ? "var(--bf-accent)" : coin.color;
          return (
            <div
              key={i}
              data-bf-enter
              className="bf-assets-coin-item"
              style={{
                left: coin.x - coin.size / 2,
                top: coin.y - coin.size / 2,
                width: coin.size,
                height: coin.size,
                opacity: seen ? 1 : 0,
                transform: seen
                  ? "translate(0, 0) scale(1)"
                  : `translate(${-coin.x * 0.8}px, ${-coin.y - 10}px) scale(.25)`,
                transition: `transform .75s cubic-bezier(.3,1.2,.5,1) ${0.2 + i * 0.07}s, opacity .35s ease ${0.2 + i * 0.07}s`,
              }}
            >
              <div
                className="bf-assets-coin-inner"
                style={{
                  ["--bf-r" as string]: `${coin.r}deg`,
                  fontFamily: font,
                  fontSize: coin.size * (coin.glyph.length > 2 ? 0.35 : 0.44),
                  background: color,
                  color: coin.color === "accent" ? "#090d16" : "#ffffff",
                  transform: `rotate(${coin.r}deg)`,
                }}
              >
                {coin.glyph}
              </div>
            </div>
          );
        })}
      </div>

      <svg
        viewBox="0 0 240 132"
        className="bf-assets-box-svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={shadeId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity=".015" />
            <stop offset="1" stopColor="currentColor" stopOpacity=".1" />
          </linearGradient>
        </defs>
        {/* inside of the box */}
        <path d="M52 30h136l10 18H42z" className="fill-card" />
        <path d="M52 30h136l10 18H42z" fill="#000" fillOpacity=".14" />
        {/* flaps */}
        <path d="M42 48 16 40l12-20 24 10z" className="fill-card" />
        <path d="M42 48 16 40l12-20 24 10z" fill="currentColor" fillOpacity=".04" />
        <path d="M198 48l28-14-14-20-24 16z" className="fill-card" />
        <path d="M198 48l28-14-14-20-24 16z" fill="currentColor" fillOpacity=".03" />
        {/* front */}
        <rect x="42" y="48" width="156" height="86" className="fill-card" />
        <rect x="42" y="48" width="156" height="86" fill={`url(#${shadeId})`} />
      </svg>
    </div>
  );
}

/* ------------------------------------ 5 · data flow ------------------------------------ */

const FLOW: Array<{ chip?: { x: number; y: number; w: number; color: string }; d: string; dot: [number, number] }> = [
  { chip: { x: 26, y: 50, w: 100, color: "#f59e0b" }, d: "M126 62H150Q160 62 160 72V84Q160 94 170 94H196", dot: [126, 62] },
  { chip: { x: 316, y: 26, w: 108, color: "#f97316" }, d: "M316 38H300Q290 38 290 48V78Q290 88 280 88H264", dot: [316, 38] },
  { chip: { x: 352, y: 96, w: 84, color: "#22c55e" }, d: "M352 108H264", dot: [352, 108] },
  { chip: { x: 328, y: 160, w: 86, color: "#00a3ff" }, d: "M328 172H300Q290 172 290 162V138Q290 128 280 128H264", dot: [328, 172] },
  { chip: { x: 58, y: 150, w: 66, color: "#ef4444" }, d: "M124 162H150Q160 162 160 152V132Q160 122 170 122H196", dot: [124, 162] },
  { d: "M150 20H220Q230 20 230 30V74", dot: [150, 20] },
  { d: "M84 108H196", dot: [84, 108] },
];

function FlowArt({ labels, logo }: { labels: string[]; logo: React.ReactNode }) {
  const tileId = React.useId();
  return (
    <div className="bf-flow-wrap" aria-hidden="true">
      <svg viewBox="0 0 460 210" className="bf-flow-svg" aria-hidden="true">
        <defs>
          <linearGradient id={tileId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" style={{ stopColor: mix(72, "#fff") }} />
            <stop offset=".55" style={{ stopColor: "var(--bf-accent)" }} />
            <stop offset="1" style={{ stopColor: mix(88, "#000") }} />
          </linearGradient>
        </defs>

        {FLOW.map((item, i) => (
          <g key={i}>
            <path d={item.d} fill="none" stroke="currentColor" strokeOpacity=".16" strokeWidth="1.5" strokeLinecap="round" />
            <path
              data-bf-anim
              d={item.d}
              fill="none"
              pathLength={100}
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray="11 100"
              style={{
                stroke: "var(--bf-accent)",
                animation: `bf-dash ${2.6 + (i % 3) * 0.5}s linear ${-i * 0.55}s infinite`,
              }}
            />
            <circle cx={item.dot[0]} cy={item.dot[1]} r="3" className="fill-card" stroke="currentColor" strokeOpacity=".3" strokeWidth="1.5" />
          </g>
        ))}

        {FLOW.map((item, i) =>
          item.chip ? (
            <g key={`chip-${i}`}>
              <rect
                x={item.chip.x}
                y={item.chip.y}
                width={item.chip.w}
                height="24"
                rx="6"
                className="fill-card"
              />
              <rect
                x={item.chip.x}
                y={item.chip.y}
                width={item.chip.w}
                height="24"
                rx="6"
                fill={item.chip.color}
                fillOpacity=".16"
              />
              <text
                x={item.chip.x + item.chip.w / 2}
                y={item.chip.y + 12.5}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="11.5"
                fontWeight="500"
                style={{ fill: `color-mix(in srgb, ${item.chip.color} 76%, currentColor)` }}
              >
                {labels[i]}
              </text>
            </g>
          ) : null
        )}

        <rect x="196" y="74" width="68" height="68" rx="19" fill={`url(#${tileId})`} />
        <rect x="196.5" y="74.5" width="67" height="67" rx="18.5" fill="none" stroke="#fff" strokeOpacity=".4" />
        <foreignObject x="196" y="74" width="68" height="68">
          <div style={{ display: "flex", height: "100%", width: "100%", alignItems: "center", justifyContent: "center" }}>
            {logo}
          </div>
        </foreignObject>
      </svg>
    </div>
  );
}

/* -------------------------------------- Main Component -------------------------------------- */

const GAUGE_SEQUENCE: readonly number[] = [0.74, 0.52, 0.88, 0.63];

export function HostPillarsSection({
  heading = (
    <div className="host-section-header">
      <h2 className="host-section-title">
        The event operating system{" "}
        <span className="host-section-accent">under the hood</span>
      </h2>
      <p className="host-section-desc">
        Engineered specifically for Tier-2 and Tier-3 Indian grounds. Eliminate cell network collapses, promoter cash leakage, and legal paperwork chaos.
      </p>
    </div>
  ),
  features,
  accent = "#00ffa3",
  logo,
  liveLabel = "Mesh active • 0 kbps",
  actionLabel = "Generate Police NOC",
  flowLabels = ["Cash Float", "WhatsApp Passes", "Direct UPI", "Promoters", "Fests"],
  fontFamily = 'var(--font-display), "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif',
  className,
  style,
  ...props
}: BentoFeaturesProps) {
  const ref = React.useRef<HTMLElement>(null);
  const [inView, setInView] = React.useState(false);
  const [seen, setSeen] = React.useState(false);
  const [gauge, setGauge] = React.useState(0.12);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) setSeen(true);
      },
      { threshold: 0.12 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  React.useEffect(() => {
    if (!inView) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let i = 0;
    const first = window.setTimeout(() => setGauge(GAUGE_SEQUENCE[0] ?? 0.74), 350);
    if (still) return () => window.clearTimeout(first);
    const id = window.setInterval(() => {
      i = (i + 1) % GAUGE_SEQUENCE.length;
      setGauge(GAUGE_SEQUENCE[i] ?? 0.74);
    }, 2700);
    return () => {
      window.clearTimeout(first);
      window.clearInterval(id);
    };
  }, [inView]);

  const copy = { ...DEFAULT_COPY, ...features };
  const mark = logo ?? <DefaultLogo />;

  const enter = (index: number): React.HTMLAttributes<HTMLElement> & { "data-bf-enter": true } => ({
    "data-bf-enter": true,
    style: {
      opacity: seen ? 1 : 0,
      transform: seen ? "none" : "translateY(18px)",
      filter: seen ? "none" : "blur(6px)",
      transition: `opacity .7s ease ${index * 0.08}s, transform .8s cubic-bezier(.2,.7,.2,1) ${index * 0.08}s, filter .7s ease ${index * 0.08}s`,
    },
  });

  const cards: Array<{ key: BentoFeatureKey; wide: boolean; art: React.ReactNode }> = [
    { key: "connect", wide: false, art: <ConnectArt logo={mark} /> },
    { key: "performance", wide: false, art: <GaugeArt value={gauge} liveLabel={liveLabel} /> },
    { key: "action", wide: false, art: <ActionArt label={actionLabel} /> },
    { key: "assets", wide: true, art: <AssetsArt seen={seen} font={fontFamily} /> },
    { key: "flow", wide: true, art: <FlowArt labels={flowLabels} logo={mark} /> },
  ];

  return (
    <section
      id="pillars"
      ref={ref}
      data-inview={inView}
      className={`bf-root ${className || ""}`}
      style={{ ["--bf-accent" as string]: accent, ...style }}
      {...props}
    >
      <div className="bf-container">
        <header {...enter(0)}>
          {heading}
        </header>

        <div className="bf-grid">
          {cards.map((card, i) => (
            <article
              key={card.key}
              {...enter(i + 1)}
              tabIndex={0}
              className={`bf-card ${card.wide ? "bf-card--span-3" : "bf-card--span-2"}`}
            >
              <span aria-hidden="true" className="bf-card-inner-ring" />
              <div className={`bf-card-art ${card.wide ? "bf-card-art--wide" : ""}`}>
                {card.art}
              </div>
              <div className="bf-card-body">
                <h3 className="host-card-title">
                  {copy[card.key].title}
                </h3>
                <p className="host-card-desc">
                  {copy[card.key].description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

export default HostPillarsSection;
