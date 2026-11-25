"use client";

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import "./stageshow/kit/stageshow.css";
import "./stageshow/tick8s-look.css";
import "./platform-bento-grid.css";
import {
  Avatar,
  Badge,
  Bar,
  Count,
  Icon,
  Meter,
  Roll,
  Stage,
  States,
  Text,
  Window,
  useReducedMotion,
  type Act,
  type Layout,
} from "./stageshow/kit";

const STEP = 110;
const LEAD = 380;

type Beat = { on: boolean; fill?: boolean };
const BEFORE: Beat = { on: false };
const AFTER: Beat = { on: true, fill: true };

const beat = (i: number) => async (a: Act<Beat>) => {
  await a.wait(LEAD + i * STEP);
  await a.set({ on: true });
};

const totpBeat = async (a: Act<Beat>) => {
  await a.wait(LEAD + 3 * STEP);
  await a.set({ on: true, fill: true });
};

function usePictureWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);

  useLayoutEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setWidth(Math.max(1, Math.round(node.getBoundingClientRect().width)));
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return [ref, width] as const;
}

function useInView<T extends Element>(delay: number) {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        timer = window.setTimeout(() => setSeen(true), delay);
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, [delay]);

  return [ref, seen] as const;
}

function Tile({
  area,
  title,
  children,
  picture,
}: {
  area: string;
  title: ReactNode;
  children?: ReactNode;
  picture?: ReactNode;
}) {
  return (
    <section className={`tb-cell tb-cell--${area}`} data-crop="">
      {title ? (
        <p className="tb-copy">
          {title} {children}
        </p>
      ) : (
        children
      )}
      {picture}
    </section>
  );
}

/* ---------------- Tile 1 (2x1 Hero UI): Instant UPI Split ---------------- */

const LEDGER_ROWS = [
  { name: 76, amount: 46 },
  { real: true },
  { name: 62, amount: 40 },
  { name: 88, amount: 48 },
] as const;

function SplitLedger({ on, layout }: { on: boolean; layout: Layout }) {
  const wide = layout === "wide";
  const rows = (
    <div className="tb-ledger">
      {LEDGER_ROWS.map((row, idx) =>
        "real" in row ? (
          <div key={idx} className="tb-row" data-real="">
            <span className="tb-pass-icon" aria-hidden="true">
              #
            </span>
            <Text className="tb-row-name">Genesis Fest · 2x</Text>
            <States
              value={on ? "paid" : "hold"}
              align={wide ? "start" : "end"}
              states={{
                hold: (
                  <Badge tone="warning" dot>
                    Hold 14:58
                  </Badge>
                ),
                paid: (
                  <Badge tone="success" icon={<Icon name="check" size={12} />}>
                    Paid · UPI
                  </Badge>
                ),
              }}
            />
            <Text className="tb-row-amount">₹998</Text>
            <span className="tb-row-rest">
              <Avatar name="Aarav" size={20} tone="accent" />
              <Bar w={54} h={6} tone={2} />
            </span>
          </div>
        ) : (
          <div key={idx} className="tb-row">
            <Bar w={26} h={26} r={6} tone={2} />
            <Bar w={row.name} h={6} tone={3} />
            <Bar w={84} h={20} r={10} tone={1} />
            <Bar w={row.amount} h={6} tone={3} className="tb-row-amount" />
            <span className="tb-row-rest">
              <Bar w={20} h={20} r={10} tone={2} />
              <Bar w={48 + ((idx * 11) % 18)} h={6} tone={2} />
            </span>
          </div>
        )
      )}
    </div>
  );

  return (
    <>
      {wide ? (
        <Window
          title="Payouts"
          lights="grey"
          className="tb-window"
          body={{ "data-crop": "" }}
          sidebarWidth={148}
          sidebar={
            <nav className="tb-side" aria-label="Organizer sidebar">
              <div className="tb-brand-pill">
                <span className="tb-brand-dot" aria-hidden="true" />
                <span>tick8&apos;s OS</span>
              </div>
              {[58, 72, 48, 64].map((w, i) => (
                <span key={i} className="tb-nav" data-active={i === 1 || undefined}>
                  <Bar w={12} h={12} r={3} tone={i === 1 ? 4 : 2} />
                  <Bar w={w} h={6} tone={i === 1 ? 4 : 2} />
                </span>
              ))}
            </nav>
          }
        >
          {rows}
        </Window>
      ) : (
        <Window
          title="Payouts"
          lights="grey"
          className="tb-window tb-window--compact"
          body={{ "data-crop": "" }}
        >
          {rows}
        </Window>
      )}

      {/* Satellite straddling the sidebar edge */}
      {wide && (
        <div className="tb-satellite" data-on={on || undefined}>
          <div className="tb-sat-top">
            <span>Host share</span>
            <span style={{ color: "var(--accent)", fontWeight: 700 }}>97.5%</span>
          </div>
          <div className="tb-sat-val">+₹973.05</div>
          <div className="tb-sat-sub">2.5% fee · instant</div>
        </div>
      )}
    </>
  );
}

function PayoutHeroTile() {
  const [pictureRef, width] = usePictureWidth();
  const layout: Layout = width < 560 ? "compact" : "wide";

  return (
    <Tile
      area="hero"
      title={<b>Instant UPI splits.</b>}
      picture={
        <div ref={pictureRef} className="tb-picture tb-picture--hero">
          <Stage<Beat>
            width={width}
            height={layout === "compact" ? 290 : 284}
            theme="dark"
            initial={BEFORE}
            poster={AFTER}
            play="once"
            script={beat(0)}
            className="tb-stage tick8s-ss-look"
          >
            {(s, _rect, stageLayout) => (
              <SplitLedger on={s.on} layout={stageLayout} />
            )}
          </Stage>
        </div>
      }
    >
      Ticket revenue routes straight to organizers at checkout—never locked for weeks.
    </Tile>
  );
}

/* ---------------- Tile 2 (1x1 Stat): 2.5% Commission ---------------- */

function CommissionStatTile() {
  const reduced = useReducedMotion();
  const [ref, seen] = useInView<HTMLDivElement>(LEAD + STEP);

  return (
    <Tile area="stat" title={null}>
      <div ref={ref} className="tb-stat">
        <span className="tb-stat-lead">
          <Icon name="bolt" filled size={16} className="tb-bolt" />
          Platform split
        </span>
        <span className="tb-stat-number">
          <Count
            value={seen || reduced ? 2.5 : 15}
            format={(n) => `${n.toFixed(1)}%`}
            duration={1200}
          />
        </span>
        <span className="tb-stat-label">
          flat micro-commission, down from 15% aggregator markups.
        </span>
      </div>
    </Tile>
  );
}

/* ---------------- Tile 3 (1x1 Diagram): 0 kbps BLE Mesh ---------------- */

const GATE_PRIMARY = { id: "GATE-01", x: 130, y: 102 };
const GATE_PEERS = [
  { id: "NORTH", x: 66, y: 46 },
  { id: "VIP", x: 218, y: 42 },
  { id: "STAGE", x: 266, y: 112 },
  { id: "SOUTH", x: 224, y: 184 },
  { id: "EXIT-B", x: 86, y: 176 },
] as const;

function arcPath(a: { x: number; y: number }, b: { x: number; y: number }) {
  const mx = (a.x + b.x) / 2;
  const my = (a.y + b.y) / 2;
  const dist = Math.hypot(b.x - a.x, b.y - a.y);
  return `M${a.x} ${a.y} Q${mx} ${my - dist * 0.2} ${b.x} ${b.y}`;
}

function MeshDiagramTile() {
  const [ref, width] = usePictureWidth();
  const point = (p: { x: number; y: number }) => ({
    x:
      width < 360
        ? 44 + ((p.x - 66) / 200) * (width - 104)
        : p.x + (width - 340) / 2,
    y: p.y,
  });

  const primary = point(GATE_PRIMARY);
  const peers = GATE_PEERS.map((p) => ({ ...p, ...point(p) }));

  return (
    <Tile
      area="mesh"
      title={<b>0 kbps gate mesh.</b>}
      picture={
        <div ref={ref} className="tb-picture tb-picture--mesh">
          <Stage<Beat>
            width={width}
            height={226}
            theme="dark"
            initial={BEFORE}
            poster={AFTER}
            play="once"
            script={beat(2)}
            className="tb-stage tick8s-ss-look"
          >
            {(s) => (
              <div className="tb-map" data-on={s.on || undefined}>
                <svg className="tb-map__lines" width={width} height={226} aria-hidden="true">
                  {peers.map((peer, i) => (
                    <g key={peer.id} style={{ ["--i" as string]: i }}>
                      <path d={arcPath(primary, peer)} className="tb-arc" />
                      <path
                        d={arcPath(primary, peer)}
                        className="tb-arc tb-arc--lit"
                        pathLength={1}
                      />
                    </g>
                  ))}
                </svg>
                <span
                  className="tb-node"
                  data-primary=""
                  style={{ left: primary.x, top: primary.y }}
                >
                  <span className="tb-node__dot" />
                  {GATE_PRIMARY.id}
                </span>
                {peers.map((peer, i) => (
                  <span
                    key={peer.id}
                    className="tb-node"
                    style={{ left: peer.x, top: peer.y, ["--i" as string]: i }}
                  >
                    <span className="tb-node__dot" />
                    {peer.id}
                  </span>
                ))}
              </div>
            )}
          </Stage>
        </div>
      }
    >
      Scanners sync verified tickets peer-to-peer when venue cellular drops out.
    </Tile>
  );
}

/* ---------------- Tile 4 (2x1 Component): 15s Rotating Pass ---------------- */

const WAVE_HEIGHTS = Array.from({ length: 30 }, (_, i) => {
  const wave = 0.35 + 0.35 * Math.sin(i * 0.45) + 0.2 * Math.cos(i * 1.15);
  return Math.max(0.2, Math.min(1, wave));
});

function TotpPassTile() {
  const [ref, width] = usePictureWidth();
  const count = width < 480 ? 18 : 30;
  const bars = WAVE_HEIGHTS.slice(0, count);

  return (
    <Tile
      area="totp"
      title={<b>15s rotating QR passes.</b>}
      picture={
        <div ref={ref} className="tb-picture tb-picture--totp">
          <Stage<Beat>
            width={width}
            height={196}
            theme="dark"
            initial={BEFORE}
            poster={AFTER}
            play="once"
            script={totpBeat}
            className="tb-stage tick8s-ss-look"
          >
            {(s) => (
              <div className="tb-totp" data-on={s.on || undefined}>
                <div className="tb-totp__head">
                  <div className="tb-totp__id">
                    <span className="tb-totp__serial">PASS #894102</span>
                    <span className="tb-totp__hash">
                      <Roll variant="fade">
                        {s.on ? "ed25519 · 3c8e" : "ed25519 · 9f4a"}
                      </Roll>
                    </span>
                  </div>
                  <States
                    value={s.on ? "verified" : "rotating"}
                    align="end"
                    states={{
                      rotating: (
                        <Badge tone="warning" dot>
                          Rotating 15s
                        </Badge>
                      ),
                      verified: (
                        <Badge tone="success" icon={<Icon name="check" size={12} />}>
                          Gate verified
                        </Badge>
                      ),
                    }}
                  />
                </div>

                <div
                  className="tb-totp__bars"
                  style={{ gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` }}
                  aria-hidden="true"
                >
                  {bars.map((h, i) => (
                    <span
                      key={i}
                      className="tb-totp__bar"
                      data-lit={i < Math.round(count * 0.78) || undefined}
                      style={{
                        height: `${Math.round(h * 100)}%`,
                        ["--i" as string]: i,
                      }}
                    />
                  ))}
                </div>

                <div className="tb-totp__meter-row">
                  <span>Dexie Vault</span>
                  <Meter value={s.fill ? 1 : 0.25} className="tb-totp__meter" />
                  <span>{s.on ? "0 kbps" : "Sync…"}</span>
                </div>
              </div>
            )}
          </Stage>
        </div>
      }
    >
      Ed25519 signatures refresh locally in IndexedDB—screenshots fail at the gate.
    </Tile>
  );
}

/* ---------------- Tile 5 (3x1 Collection): Regional Districts ---------------- */

const DISTRICT_ROWS = [
  [
    "Sasaram · Sports Stadium",
    "Dehri-on-Sone · Anicut",
    "Gaya · Raidas Rangmanch",
    "Patna · Boring Road",
    "Aurangabad · Gandhi Maidan",
    "Bodh Gaya · Cultural Lawn",
  ],
  [
    "Kaimur Brew House",
    "R-Mall Amphitheatre",
    "Sher Shah Maidan",
    "Buxar · Ganga Ghat",
    "Nalanda · Campus Arena",
    "Rohtas · Heritage Stage",
  ],
] as const;

function DistrictsCollectionTile() {
  return (
    <Tile
      area="districts"
      title={<b>Hyperlocal across Bihar.</b>}
      picture={
        <div className="tb-picture tb-picture--districts">
          <Stage<Beat>
            width={1200}
            height={120}
            theme="dark"
            initial={BEFORE}
            poster={AFTER}
            play="once"
            script={beat(4)}
            className="tb-stage tick8s-ss-look"
          >
            {(s) => (
              <div className="tb-rows" data-on={s.on || undefined}>
                {DISTRICT_ROWS.map((row, rIdx) => (
                  <div
                    key={rIdx}
                    className="tb-drift-row"
                    style={{
                      ["--dir" as string]: rIdx % 2 === 0 ? -1 : 1,
                      ["--off" as string]: `${rIdx === 0 ? -36 : -88}px`,
                    }}
                  >
                    {row.map((item) => (
                      <span key={item} className="tb-chip">
                        <span className="tb-chip__dot" aria-hidden="true" />
                        <span>{item}</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            )}
          </Stage>
        </div>
      }
    >
      Built for Tier-2 and Tier-3 venues where cash lists and slow networks fail.
    </Tile>
  );
}

export function PlatformBentoGrid() {
  return (
    <section
      className="section"
      style={{ padding: "28px 0 44px" }}
      aria-label="How tick8's works"
    >
      <div className="page-frame">
        <div style={{ marginBottom: 20 }}>
          <div className="eyebrow" style={{ marginBottom: 4 }}>
            Built for regional gates
          </div>
          <h2
            className="display"
            style={{
              fontSize: "clamp(1.65rem, 3.2vw, 2.3rem)",
              fontWeight: 700,
              color: "#FFFFFF",
              letterSpacing: "-0.025em",
              margin: 0,
              lineHeight: 1.15,
            }}
          >
            Checkout to gate scan, engineered for 0 kbps
          </h2>
        </div>

        <div className="tick8s-bento">
          <div className="tb-grid">
            <PayoutHeroTile />
            <CommissionStatTile />
            <MeshDiagramTile />
            <TotpPassTile />
            <DistrictsCollectionTile />
          </div>
        </div>
      </div>
    </section>
  );
}
