"use client";

import Image from "next/image";
import { useMemo, useState, type ReactNode } from "react";
import QRCode from "qrcode";
import {
  CheckCircle,
  DeviceMobile,
  Lightning,
  MapPin,
  Pause,
  Play,
  QrCode,
  WifiSlash,
} from "@phosphor-icons/react";

type PosterCardData = {
  kind: "poster" | "wide";
  id: string;
  title: string;
  dateLabel: string;
  venue: string;
  district: string;
  priceInr: number;
  image: string;
  tag: string;
};

type FeatureCardData =
  | { kind: "access-pass"; id: string }
  | { kind: "squad-split"; id: string }
  | { kind: "gate-mesh"; id: string }
  | { kind: "route-payout"; id: string };

type ShowcaseCard = PosterCardData | FeatureCardData;

const COLUMN_ONE_CARDS: ShowcaseCard[] = [
  {
    kind: "poster",
    id: "col1-genesis",
    title: "Genesis Fest: Rohtas After Dark",
    dateLabel: "16 DEC · 6:30 PM",
    venue: "Sasaram Sports Stadium",
    district: "Sasaram",
    priceInr: 499,
    image: "/assets/events/genesis.png",
    tag: "Music",
  },
  {
    kind: "squad-split",
    id: "col1-split",
  },
  {
    kind: "wide",
    id: "col1-holi",
    title: "Chai, Vinyl & Open Decks",
    dateLabel: "18 DEC · 5:00 PM",
    venue: "Boring Road Courtyard",
    district: "Patna",
    priceInr: 99,
    image: "/assets/hero/gemini-s0ms.png",
    tag: "Social",
  },
  {
    kind: "poster",
    id: "col1-carnival",
    title: "Aurangabad Youth Carnival",
    dateLabel: "31 DEC · 7:00 PM",
    venue: "Gandhi Maidan Pavilion",
    district: "Aurangabad",
    priceInr: 599,
    image: "/assets/events/world-tour.png",
    tag: "Fests",
  },
];

const COLUMN_TWO_CARDS: ShowcaseCard[] = [
  {
    kind: "poster",
    id: "col2-monsoon",
    title: "The Lost Monsoon Play",
    dateLabel: "24 DEC · 5:00 PM",
    venue: "Raidas Rangmanch",
    district: "Gaya",
    priceInr: 199,
    image: "/assets/events/world-tour.png",
    tag: "Theatre",
  },
  {
    kind: "access-pass",
    id: "col2-pass",
  },
  {
    kind: "wide",
    id: "col2-garba",
    title: "Electro Dusk: Bassline Yard",
    dateLabel: "26 DEC · 8:00 PM",
    venue: "Sher Shah Maidan",
    district: "Sasaram",
    priceInr: 449,
    image: "/assets/hero/gemini-1tee.png",
    tag: "Nightlife",
  },
  {
    kind: "route-payout",
    id: "col2-payout",
  },
];

const COLUMN_THREE_CARDS: ShowcaseCard[] = [
  {
    kind: "poster",
    id: "col3-comedy",
    title: "Campus Laugh Circuit",
    dateLabel: "18 DEC · 7:00 PM",
    venue: "R-Mall Amphitheatre",
    district: "Sasaram",
    priceInr: 299,
    image: "/assets/events/lmf.png",
    tag: "Comedy",
  },
  {
    kind: "gate-mesh",
    id: "col3-mesh",
  },
  {
    kind: "poster",
    id: "col3-unifyd",
    title: "Dandiya On The Maidan",
    dateLabel: "20 OCT · 6:00 PM",
    venue: "Mali Ram Ground",
    district: "Dehri-on-Sone",
    priceInr: 199,
    image: "/assets/events/unifyd.png",
    tag: "Fests",
  },
  {
    kind: "wide",
    id: "col3-rohtas-live",
    title: "Rohtas Live Stadium Drop",
    dateLabel: "15 DEC · 7:00 PM",
    venue: "Main Arena Ground",
    district: "Sasaram",
    priceInr: 399,
    image: "/assets/hero/world-tour-crop.png",
    tag: "Live",
  },
];

const MOBILE_STRIP_CARDS: ShowcaseCard[] = [
  COLUMN_ONE_CARDS[0]!,
  COLUMN_TWO_CARDS[1]!,
  COLUMN_THREE_CARDS[0]!,
  COLUMN_ONE_CARDS[1]!,
  COLUMN_TWO_CARDS[3]!,
  COLUMN_THREE_CARDS[2]!,
];

const BARCODE_WEIGHTS = [
  3, 1, 2, 1, 4, 1, 2, 3, 1, 2, 1, 3, 2, 1, 4, 1, 2, 1, 3, 2, 1, 2, 4, 1, 2, 1,
  3,
];

function MintQrVector() {
  const { size, rects } = useMemo(() => {
    const qr = QRCode.create("https://tick8s.in/tickets/t8-2026-9481", {
      errorCorrectionLevel: "M",
    });
    const dim = qr.modules.size;
    const cells: Array<{ x: number; y: number }> = [];
    for (let y = 0; y < dim; y += 1) {
      for (let x = 0; x < dim; x += 1) {
        if (qr.modules.get(x, y)) {
          cells.push({ x, y });
        }
      }
    }
    return { size: dim, rects: cells };
  }, []);

  return (
    <svg
      viewBox={`-1 -1 ${size + 2} ${size + 2}`}
      width={112}
      height={112}
      role="img"
      aria-label="Sample offline TOTP gate QR pass"
      style={{ display: "block" }}
    >
      {rects.map((cell) => (
        <rect
          key={`${cell.x}-${cell.y}`}
          x={cell.x}
          y={cell.y}
          width={0.92}
          height={0.92}
          rx={0.14}
          fill="#00FFA3"
        />
      ))}
    </svg>
  );
}

function AccessPassShowcaseCard() {
  return (
    <article className="auth-card auth-card--chamfer auth-pass-card">
      <div className="auth-pass-head">
        <div className="auth-pass-status">
          <span className="auth-pass-kicker tabular">
            <WifiSlash
              size={11}
              weight="bold"
              style={{ display: "inline", verticalAlign: "-1px", marginRight: 4 }}
              aria-hidden="true"
            />
            0 kbps Vault
          </span>
          <span className="auth-pass-sub">Gate 01 · TOTP 15s</span>
        </div>
        <span className="auth-pass-badge">Access Pass</span>
      </div>

      <div className="auth-qr-box">
        <MintQrVector />
      </div>

      <div className="auth-pass-barcode" aria-hidden="true">
        {BARCODE_WEIGHTS.map((weight, index) => (
          <span
            key={index}
            style={{
              width: weight >= 3 ? 3 : weight === 2 ? 2 : 1,
              height: index % 4 === 0 ? "100%" : "82%",
              background: "#F0F4F8",
              borderRadius: 1,
            }}
          />
        ))}
      </div>

      <div className="auth-pass-foot tabular">
        <span>#T8-9481</span>
        <span style={{ color: "var(--mint)", fontWeight: 700 }}>GENESIS · SASARAM</span>
      </div>
    </article>
  );
}

function SquadSplitShowcaseCard() {
  return (
    <article className="auth-card auth-split-card">
      <div className="auth-split-head">
        <span
          className="display"
          style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}
        >
          Squad UPI Split
        </span>
        <span className="auth-split-pill tabular">20% OFF</span>
      </div>

      <div className="auth-split-rows">
        <div className="auth-split-row">
          <span style={{ color: "var(--ink)", fontWeight: 600 }}>Pass 01 · Lead</span>
          <span
            className="tabular"
            style={{
              color: "var(--mint)",
              display: "inline-flex",
              alignItems: "center",
              gap: 4,
              fontWeight: 700,
            }}
          >
            <CheckCircle size={12} weight="fill" aria-hidden="true" />
            ₹168.75
          </span>
        </div>
        <div className="auth-split-row">
          <span style={{ color: "var(--secondary)" }}>Pass 02 · Squad</span>
          <span className="tabular" style={{ color: "var(--mint)", fontWeight: 700 }}>
            PAID · UPI
          </span>
        </div>
        <div className="auth-split-row">
          <span style={{ color: "var(--secondary)" }}>Pass 03 · Squad</span>
          <span className="tabular" style={{ color: "var(--amber)", fontWeight: 700 }}>
            HOLD 29:42
          </span>
        </div>
      </div>

      <div
        className="tabular"
        style={{
          fontSize: 10.5,
          color: "var(--muted)",
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 2,
        }}
      >
        <span>PhonePe · GPay · Paytm</span>
        <span style={{ color: "var(--ink)", fontWeight: 700 }}>4 SEATS LOCKED</span>
      </div>
    </article>
  );
}

function GateMeshShowcaseCard() {
  return (
    <article className="auth-card auth-split-card">
      <div className="auth-split-head">
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            fontSize: 12.5,
            fontWeight: 700,
            color: "var(--ink)",
          }}
        >
          <DeviceMobile size={15} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
          P2P Gate Mesh
        </span>
        <span className="tabular" style={{ fontSize: 10.5, color: "var(--mint)", fontWeight: 700 }}>
          &lt;150ms
        </span>
      </div>
      <p style={{ margin: 0, fontSize: 12, lineHeight: 1.5, color: "var(--muted)" }}>
        Encrypted passes verify offline across turnstiles even during stadium network blackouts.
      </p>
      <div
        className="tabular"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "7px 10px",
          borderRadius: 7,
          background: "rgba(0, 255, 163, 0.08)",
          border: "1px solid rgba(0, 255, 163, 0.22)",
          fontSize: 11,
          color: "var(--mint)",
          fontWeight: 700,
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 5 }}>
          <QrCode size={13} weight="bold" aria-hidden="true" />
          Ed25519 Signed
        </span>
        <span>BLE SYNC</span>
      </div>
    </article>
  );
}

function RoutePayoutShowcaseCard() {
  return (
    <article className="auth-card auth-split-card">
      <div className="auth-split-head">
        <span
          className="display"
          style={{ fontSize: 13.5, fontWeight: 700, color: "var(--ink)" }}
        >
          Instant UPI Split
        </span>
        <span className="auth-split-pill tabular">2% FEE</span>
      </div>

      <div className="auth-split-rows">
        <div className="auth-split-row">
          <span style={{ color: "var(--secondary)" }}>Host Settlement</span>
          <span className="tabular" style={{ color: "var(--mint)", fontWeight: 700 }}>
            98% DIRECT
          </span>
        </div>
        <div className="auth-split-row">
          <span style={{ color: "var(--secondary)" }}>Route Rail</span>
          <span className="tabular" style={{ color: "var(--ink)", fontWeight: 700 }}>
            UPI · T+0
          </span>
        </div>
      </div>

      <div
        className="tabular"
        style={{
          fontSize: 10.5,
          color: "var(--muted)",
          display: "flex",
          justifyContent: "space-between",
          paddingTop: 2,
        }}
      >
        <span>SAC 9996 · GST</span>
        <span style={{ color: "var(--mint)", fontWeight: 700 }}>ZERO LOCK-IN</span>
      </div>
    </article>
  );
}

function PosterShowcaseCard({ card }: { card: PosterCardData }) {
  return (
    <article
      className={`auth-card ${
        card.kind === "wide" ? "auth-card--wide" : "auth-card--poster"
      }`}
    >
      <div className="auth-card-media">
        <Image
          src={card.image}
          alt={card.title}
          fill
          sizes="(max-width: 1023px) 200px, 240px"
          style={{ objectFit: "cover" }}
        />
        <div className="auth-card-scrim" aria-hidden="true" />
        <div className="auth-card-overlay-top">
          <span className="auth-card-chip">{card.tag}</span>
          <span className="auth-card-chip tabular" style={{ color: "var(--mint)" }}>
            {card.district}
          </span>
        </div>
        <div className="auth-card-overlay-bottom">
          <span className="auth-card-date tabular">{card.dateLabel}</span>
          <h3 className="auth-card-title">{card.title}</h3>
          <div className="auth-card-meta-row">
            <span className="auth-card-venue">{card.venue}</span>
            <span className="auth-card-price tabular">₹{card.priceInr}</span>
          </div>
        </div>
      </div>
    </article>
  );
}

function renderShowcaseCard(card: ShowcaseCard): ReactNode {
  if (card.kind === "access-pass") return <AccessPassShowcaseCard />;
  if (card.kind === "squad-split") return <SquadSplitShowcaseCard />;
  if (card.kind === "gate-mesh") return <GateMeshShowcaseCard />;
  if (card.kind === "route-payout") return <RoutePayoutShowcaseCard />;
  return <PosterShowcaseCard card={card} />;
}

function MarqueeColumn({
  cards,
  directionClass,
  colClass = "",
}: {
  cards: ShowcaseCard[];
  directionClass: string;
  colClass?: string;
}) {
  return (
    <div className={`auth-marquee-col ${colClass}`.trim()}>
      <div className={`auth-marquee-track ${directionClass}`}>
        <div className="auth-marquee-group">
          {cards.map((card) => (
            <div key={`a-${card.id}`}>{renderShowcaseCard(card)}</div>
          ))}
        </div>
        <div className="auth-marquee-group" aria-hidden="true">
          {cards.map((card) => (
            <div key={`b-${card.id}`}>{renderShowcaseCard(card)}</div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AuthShowcaseStage() {
  const [paused, setPaused] = useState(false);

  return (
    <aside
      className="auth-stage-col"
      aria-label="Live event passes and regional highlights"
      data-paused={paused ? "true" : undefined}
    >
      <div className="auth-stage-ambient" aria-hidden="true" />

      {/* Desktop 3-column angled kinetic marquee (top-right -> bottom-left, flowing down) */}
      <div className="auth-stage-desktop-tracks">
        <MarqueeColumn
          cards={COLUMN_ONE_CARDS}
          directionClass="auth-marquee-track--down-slow"
        />
        <MarqueeColumn
          cards={COLUMN_TWO_CARDS}
          directionClass="auth-marquee-track--down-mid"
          colClass="auth-marquee-col--stagger-mid"
        />
        <MarqueeColumn
          cards={COLUMN_THREE_CARDS}
          directionClass="auth-marquee-track--down-fast"
          colClass="auth-marquee-col--stagger-right"
        />
      </div>

      {/* Mobile / tablet horizontal continuous marquee */}
      <div className="auth-stage-mobile-wrap">
        <div className="auth-mobile-track">
          <div className="auth-mobile-group">
            {MOBILE_STRIP_CARDS.map((card) => (
              <div key={`m-a-${card.id}`} className="auth-mobile-slot">
                {renderShowcaseCard(card)}
              </div>
            ))}
          </div>
          <div className="auth-mobile-group" aria-hidden="true">
            {MOBILE_STRIP_CARDS.map((card) => (
              <div key={`m-b-${card.id}`} className="auth-mobile-slot">
                {renderShowcaseCard(card)}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Optical perimeter blur & vignette overlays */}
      <div className="auth-edge-blur auth-edge-blur--top" aria-hidden="true" />
      <div className="auth-edge-blur auth-edge-blur--bottom" aria-hidden="true" />
      <div className="auth-edge-blur auth-edge-blur--left" aria-hidden="true" />
      <div className="auth-edge-blur auth-edge-blur--right" aria-hidden="true" />

      <div className="auth-stage-footer">
        <div className="auth-stage-pills">
          <div className="auth-stage-pill">
            <Lightning size={14} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
            <span>Instant UPI splits</span>
          </div>
          <div className="auth-stage-pill">
            <MapPin size={14} weight="fill" style={{ color: "var(--mint)" }} aria-hidden="true" />
            <span>Sasaram · Patna · Gaya</span>
          </div>
        </div>

        <button
          type="button"
          className="auth-pause-btn"
          aria-pressed={paused}
          aria-label={paused ? "Resume card motion" : "Pause card motion"}
          onClick={() => setPaused((prev) => !prev)}
        >
          {paused ? (
            <>
              <Play size={13} weight="fill" aria-hidden="true" />
              <span>Play</span>
            </>
          ) : (
            <>
              <Pause size={13} weight="fill" aria-hidden="true" />
              <span>Pause</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
