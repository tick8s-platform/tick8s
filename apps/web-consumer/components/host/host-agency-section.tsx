"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Plus } from "@phosphor-icons/react";
import "./host-agency.css";

interface AgencyCardItem {
  idx: number;
  id: string;
  wordmark: string;
  tag: string;
  title: string;
  summary: string;
  img: string;
  imgAlt: string;
  objectPosition: string;
  ctaLabel: string;
  ctaHref: string;
}

const AGENCY_CARDS: readonly AgencyCardItem[] = [
  {
    idx: 1,
    id: "wristbands",
    wordmark: "Wristbands",
    tag: "RFID · NFC · QR Hardware",
    title: "Custom RFID, NFC & QR entry wristbands",
    summary:
      "Woven bands powered by Tick8's across RFID, tap-to-enter NFC, and serialized QR plates for fast gate admission.",
    img: "/assets/host/agency/wristbands.webp",
    imgAlt:
      "Three woven Fiesta Nocturna 2026 event wristbands powered by Tick8's featuring RFID, NFC, and QR code plates",
    objectPosition: "center center",
    ctaLabel: "Order wristbands",
    ctaHref: "/help#concierge",
  },
  {
    idx: 2,
    id: "cinema-crew",
    wordmark: "Cinema Crew",
    tag: "4K 60fps · ProRes 422 HQ",
    title: "Concert cinema & FPV drone crews",
    summary:
      "Gyro-stabilized FPV aerial sweeps above live crowds and stage pyrotechnics with multi-channel audio in 4K 60fps ProRes.",
    img: "/assets/host/agency/fpv-cinema-drone.webp",
    imgAlt:
      "FPV cinema drone recording 4K 60fps ProRes footage above a night concert crowd with stage pyrotechnics and laser beams",
    objectPosition: "center center",
    ctaLabel: "Book cinema crew",
    ctaHref: "/help#concierge",
  },
  {
    idx: 3,
    id: "whatsapp-suite",
    wordmark: "WhatsApp",
    tag: "1.2s Automated Pass Delivery",
    title: "WhatsApp pass & broadcast suite",
    summary:
      "Auto-deliver QR entry passes in 1.2 seconds, send venue maps 2 hours before doors, and push live gate rerouting alerts.",
    img: "/assets/host/agency/whatsapp-broadcast-suite.webp",
    imgAlt:
      "Tick8's WhatsApp Pass and Broadcast Suite dashboard displaying automated delivery triggers, 1.2 second delivery speed, and live attendee phone QR ticket preview",
    objectPosition: "center top",
    ctaLabel: "Launch pass suite",
    ctaHref: "/sign-up?intent=host",
  },
  {
    idx: 4,
    id: "sponsors",
    wordmark: "Sponsors",
    tag: "Brand & Local Matchmaking",
    title: "Direct brand & local sponsor matchmaking",
    summary:
      "Match your audience with national brands and neighborhood businesses, send pitch decks in one click, and track sponsor ROI.",
    img: "/assets/host/agency/sponsors-matchmaking.webp",
    imgAlt:
      "Tick8's Sponsors organizer dashboard showing direct national brand and local business matchmaking with match percentages and pitch actions",
    objectPosition: "center top",
    ctaLabel: "Explore sponsor pool",
    ctaHref: "/sign-up?intent=host",
  },
  {
    idx: 5,
    id: "vendors",
    wordmark: "Vendors",
    tag: "0% Broker Markup · Escrow",
    title: "Verified local vendor & escrow network",
    summary:
      "Book pre-screened sound rigs, beam lighting, and licensed gate marshals directly at zero broker markup with escrow protection.",
    img: "/assets/host/agency/vendor-network.webp",
    imgAlt:
      "Tick8's Vendor Network organizer dashboard showing verified sound systems, stage lighting rigs, licensed marshals, and direct escrow ledger",
    objectPosition: "center top",
    ctaLabel: "Browse vendor roster",
    ctaHref: "/sign-up?intent=host",
  },
];

export function HostAgencySection() {
  const [activeIdx, setActiveIdx] = React.useState<number>(1);
  const triggerRefs = React.useRef<Array<HTMLButtonElement | null>>([]);

  const handleCardKeyDown = (
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number
  ) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (index + 1) % AGENCY_CARDS.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (index - 1 + AGENCY_CARDS.length) % AGENCY_CARDS.length;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = AGENCY_CARDS.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      const targetCard = AGENCY_CARDS[nextIndex];
      if (targetCard) {
        setActiveIdx(targetCard.idx);
        triggerRefs.current[nextIndex]?.focus();
      }
    }
  };

  return (
    <section
      id="agency"
      className="host-agency-root"
      aria-labelledby="host-agency-heading"
    >
      <div className="host-agency-inner">
        <header className="host-section-header host-agency-section-header">
          <h2 id="host-agency-heading" className="host-section-title">
            Need hands on ground?{" "}
            <span className="host-section-accent">
              Tick8&rsquo;s agency network.
            </span>
          </h2>

          <p className="host-section-desc">
            Equip your event end to end with custom RFID wristbands, 4K FPV
            cinema crews, automated WhatsApp passes, sponsor matchmaking, and
            zero-markup local vendors.
          </p>
        </header>

        <div
          className="host-cc-cards"
          role="region"
          aria-label="Tick8's production and agency capabilities"
        >
          {AGENCY_CARDS.map((card, arrayIdx) => {
            const isActive = activeIdx === card.idx;

            return (
              <article
                key={card.id}
                className={`host-cc-card ${isActive ? "is-active" : ""}`}
                onMouseEnter={() => setActiveIdx(card.idx)}
              >
                <button
                  ref={(el) => {
                    triggerRefs.current[arrayIdx] = el;
                  }}
                  type="button"
                  className="host-cc-trigger"
                  aria-expanded={isActive}
                  aria-controls={`host-cc-panel-${card.id}`}
                  aria-label={`${card.wordmark}: ${card.title}`}
                  onClick={() => setActiveIdx(card.idx)}
                  onFocus={() => setActiveIdx(card.idx)}
                  onKeyDown={(e) => handleCardKeyDown(e, arrayIdx)}
                />

                <div className="host-cc-media" aria-hidden="true">
                  <Image
                    src={card.img}
                    alt={card.imgAlt}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 72vw, 840px"
                    className="host-cc-img"
                    style={{ objectPosition: card.objectPosition }}
                    priority={card.idx === 1}
                  />
                  <span className="host-cc-scrim host-cc-scrim--collapsed" />
                  <span className="host-cc-scrim host-cc-scrim--active" />
                </div>

                <div className="host-cc-v-title" aria-hidden="true">
                  {card.wordmark}
                </div>

                <div
                  id={`host-cc-panel-${card.id}`}
                  className="host-cc-content"
                >
                  <div className="host-cc-top">
                    <span className="host-cc-mobile-wordmark" aria-hidden="true">
                      {card.wordmark}
                    </span>

                    <span className="host-cc-mobile-plus" aria-hidden="true">
                      <Plus size={16} weight="bold" />
                    </span>
                  </div>

                  <div className="host-cc-meta">
                    <div className="host-cc-text">
                      <span className="host-cc-tag">{card.tag}</span>
                      <h3 className="host-cc-title">{card.title}</h3>
                      <p className="host-cc-summary">{card.summary}</p>
                    </div>

                    <Link
                      href={card.ctaHref}
                      className="host-cc-cta"
                      tabIndex={isActive ? 0 : -1}
                      aria-hidden={!isActive}
                    >
                      <span>{card.ctaLabel}</span>
                      <ArrowUpRight
                        size={15}
                        weight="bold"
                        aria-hidden="true"
                      />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
