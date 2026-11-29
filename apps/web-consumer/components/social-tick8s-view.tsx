"use client";

import Image from "next/image";
import { useState } from "react";
import { Check } from "@phosphor-icons/react";
import { Button } from "@/components/ui/button";
import { CustomSelect } from "@/components/ui/custom-select";
import { DISTRICTS, useDistrict } from "../lib/district-context";
import { usePreferences, type SocialCause } from "../lib/preferences-context";

const CAUSES: readonly {
  id: SocialCause;
  title: string;
  partner: string;
  detail: string;
}[] = [
  {
    id: "children",
    title: "Evening study and art kits for children",
    partner: "Rohtas Community Learning Circles",
    detail:
      "Round-up contributions fund notebooks, solar study lamps, and community theatre workshops near event grounds.",
  },
  {
    id: "animals",
    title: "Street animal care and vaccination drives",
    partner: "Sasaram and Gaya Volunteer Paws Collective",
    detail:
      "Supports post-event venue cleanups, reflective night collars, anti-rabies drives, and water stations outside stadiums.",
  },
  {
    id: "both",
    title: "Split equally between children and street animals",
    partner: "50 / 50 regional community pool",
    detail:
      "Your checkout round-up is divided equally between children's learning kits and district animal care.",
  },
];

const MEMORY_POSTERS = [
  { label: "Genesis Fest", image: "/assets/events/genesis.png" },
  { label: "Folk Collective", image: "/assets/events/lmf.png" },
  { label: "Unifyd Night", image: "/assets/events/unifyd.png" },
  { label: "Tour Live", image: "/assets/events/world-tour.png" },
] as const;

export function SocialTick8sView() {
  const { district } = useDistrict();
  const { socialImpact, updateSocialImpact, memories, addMemory } = usePreferences();

  const [author, setAuthor] = useState("");
  const [eventTitle, setEventTitle] = useState("");
  const [caption, setCaption] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState<string>(district);
  const [posterIdx, setPosterIdx] = useState(0);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  function handlePostMemory(event: React.FormEvent) {
    event.preventDefault();
    if (author.trim().length < 2 || caption.trim().length < 6) {
      setStatusMsg("Add your squad name and a short memory caption (at least 6 characters).");
      return;
    }
    addMemory({
      author: author.trim(),
      district: selectedDistrict,
      eventTitle: eventTitle.trim() || `${selectedDistrict} Live Night`,
      caption: caption.trim(),
      imageUrl: MEMORY_POSTERS[posterIdx]?.image ?? "/assets/events/genesis.png",
    });
    setAuthor("");
    setEventTitle("");
    setCaption("");
    setStatusMsg("Memory pinned to your community wall.");
    window.setTimeout(() => setStatusMsg(null), 3000);
  }

  return (
    <div className="soc-root">
      <header className="soc-header">
        <h1 className="display soc-h1">Social Tick8&apos;s</h1>
        <p className="muted soc-lead">
          Opt into optional ₹5 or ₹10 checkout round-ups for local children&apos;s learning circles and street animal care in Bihar, and pin group memories from your nights out.
        </p>
      </header>

      {/* Editorial 2-Column Split: Impact Controls */}
      <section className="soc-split" aria-label="Checkout micro-donation settings">
        <div className="soc-split-left">
          <h2 className="display soc-h2">Checkout round-up</h2>
          <p className="muted soc-copy">
            Optional per booking with zero platform commission deducted. Toggle your default pledge and choose which local cause receives it.
          </p>

          <div className="soc-controls-row">
            <button
              type="button"
              role="switch"
              aria-checked={socialImpact.checkoutRoundUp}
              onClick={() =>
                updateSocialImpact({ checkoutRoundUp: !socialImpact.checkoutRoundUp })
              }
              className="soc-toggle-line"
            >
              <span>Enable checkout round-up</span>
              <span className="tabular" style={{ color: socialImpact.checkoutRoundUp ? "var(--mint)" : "var(--muted)" }}>
                {socialImpact.checkoutRoundUp ? "On" : "Off"}
              </span>
            </button>

            <div className="soc-amt-group" role="group" aria-label="Round-up amount">
              {([5, 10] as const).map((amt) => {
                const active = socialImpact.roundUpAmountInr === amt && socialImpact.checkoutRoundUp;
                return (
                  <button
                    key={amt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => updateSocialImpact({ roundUpAmountInr: amt, checkoutRoundUp: true })}
                    className={`soc-amt-btn tabular ${active ? "is-active" : ""}`}
                  >
                    +₹{amt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="soc-causes-list">
          {CAUSES.map((cause) => {
            const active = socialImpact.preferredCause === cause.id;
            return (
              <button
                key={cause.id}
                type="button"
                aria-pressed={active}
                onClick={() => updateSocialImpact({ preferredCause: cause.id })}
                className="soc-cause-row"
              >
                <div style={{ flex: 1 }}>
                  <div className="display soc-cause-title">{cause.title}</div>
                  <div className="soc-cause-partner">{cause.partner}</div>
                  <p className="muted soc-cause-desc">{cause.detail}</p>
                </div>
                <span className={`soc-radio ${active ? "is-active" : ""}`} aria-hidden="true">
                  {active && <Check size={13} weight="bold" />}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Shared Group Memories */}
      <section className="soc-memories-section" aria-label="Shared group memories">
        <div className="soc-memories-head">
          <div>
            <h2 className="display soc-h2">Shared group memories</h2>
            <p className="muted" style={{ fontSize: 13.5, margin: "4px 0 0" }}>
              Moments from college squads and district nights across Rohtas, Gaya, and Patna.
            </p>
          </div>
        </div>

        <div className="soc-memories-grid">
          {memories.map((item) => (
            <article key={item.id} className="soc-memory-item">
              <div className="soc-memory-media">
                <Image
                  src={item.imageUrl}
                  alt={item.eventTitle}
                  fill
                  sizes="(max-width: 768px) 100vw, 320px"
                  style={{ objectFit: "cover" }}
                />
              </div>
              <div className="soc-memory-meta">
                <div className="muted tabular" style={{ fontSize: 12 }}>
                  {item.district} · {item.postedAt}
                </div>
                <h3 className="display soc-memory-title">{item.eventTitle}</h3>
                <p className="muted soc-memory-caption">{item.caption}</p>
                <div className="soc-memory-author">By {item.author}</div>
              </div>
            </article>
          ))}
        </div>

        {/* Pin a Memory Form */}
        <form onSubmit={handlePostMemory} className="soc-form">
          <h3 className="display" style={{ fontSize: 17, fontWeight: 600, margin: 0 }}>
            Pin a group memory
          </h3>

          <div className="soc-form-grid">
            <div className="soc-field">
              <label htmlFor="soc-author" className="soc-label">Squad or attendee name</label>
              <input
                id="soc-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Hostel Wing C"
                className="soc-input"
                maxLength={80}
                required
              />
            </div>

            <div className="soc-field">
              <label htmlFor="soc-event" className="soc-label">Event name</label>
              <input
                id="soc-event"
                type="text"
                value={eventTitle}
                onChange={(e) => setEventTitle(e.target.value)}
                placeholder="Genesis Fest"
                className="soc-input"
                maxLength={90}
              />
            </div>

            <div className="soc-field">
              <label htmlFor="soc-district" className="soc-label">District</label>
              <CustomSelect
                id="soc-district"
                value={selectedDistrict}
                onChange={setSelectedDistrict}
                className="soc-input"
                ariaLabel="District"
                options={DISTRICTS.map((d) => ({
                  value: d.name,
                  label: d.name,
                }))}
              />
            </div>
          </div>

          <div className="soc-field">
            <label htmlFor="soc-caption" className="soc-label">Memory note</label>
            <textarea
              id="soc-caption"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write what stood out from the night"
              className="soc-input soc-textarea"
              rows={2}
              maxLength={220}
              required
            />
          </div>

          <div className="soc-form-foot">
            <div className="soc-poster-row" role="group" aria-label="Choose poster frame">
              {MEMORY_POSTERS.map((poster, idx) => (
                <button
                  key={poster.label}
                  type="button"
                  aria-pressed={posterIdx === idx}
                  onClick={() => setPosterIdx(idx)}
                  className={`soc-poster-btn ${posterIdx === idx ? "is-active" : ""}`}
                >
                  {poster.label}
                </button>
              ))}
            </div>

            <Button type="submit" variant="default" size="lg">
              Pin memory
            </Button>
          </div>

          {statusMsg && (
            <div style={{ fontSize: 13, color: "var(--mint)" }} role="status">
              {statusMsg}
            </div>
          )}
        </form>
      </section>

      <style>{`
        .soc-root {
          display: grid;
          gap: 40px;
        }
        .soc-h1 {
          font-size: clamp(1.85rem, 3.8vw, 2.65rem);
          font-weight: 700;
          line-height: 1.08;
          letter-spacing: -0.025em;
          margin: 0 0 12px;
        }
        .soc-lead {
          font-size: 15px;
          line-height: 1.6;
          max-width: 620px;
          margin: 0;
        }
        .soc-h2 {
          font-size: 20px;
          font-weight: 600;
          margin: 0;
        }
        .soc-copy {
          font-size: 14px;
          line-height: 1.6;
          margin: 8px 0 0;
        }
        .soc-split {
          display: grid;
          grid-template-columns: 1fr 1.35fr;
          gap: 32px;
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          align-items: start;
        }
        .soc-split-left {
          display: grid;
          gap: 16px;
        }
        .soc-controls-row {
          display: grid;
          gap: 12px;
        }
        .soc-toggle-line {
          min-height: 44px;
          padding: 10px 0;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          font-size: 14px;
          font-weight: 500;
        }
        .soc-amt-group {
          display: flex;
          gap: 8px;
        }
        .soc-amt-btn {
          min-height: 44px;
          padding: 0 16px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.14);
          font-size: 13px;
          font-weight: 600;
          color: var(--secondary);
        }
        .soc-amt-btn.is-active {
          background: var(--mint);
          border-color: var(--mint);
          color: var(--void);
        }
        .soc-causes-list {
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .soc-cause-row {
          width: 100%;
          padding: 16px 0;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          display: flex;
          align-items: flex-start;
          gap: 16px;
          text-align: left;
          white-space: normal;
        }
        .soc-cause-title {
          font-size: 15px;
          font-weight: 600;
          color: var(--ink);
        }
        .soc-cause-partner {
          font-size: 12.5px;
          color: var(--mint);
          margin-top: 2px;
        }
        .soc-cause-desc {
          font-size: 13px;
          line-height: 1.5;
          margin: 6px 0 0;
        }
        .soc-radio {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          border: 1px solid rgba(255, 255, 255, 0.25);
          display: grid;
          place-items: center;
          flex-shrink: 0;
          margin-top: 2px;
        }
        .soc-radio.is-active {
          background: var(--mint);
          border-color: var(--mint);
          color: var(--void);
        }
        .soc-memories-section {
          display: grid;
          gap: 20px;
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
        }
        .soc-memories-head {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 16px;
          flex-wrap: wrap;
        }
        .soc-text-link {
          color: var(--mint);
          font-size: 13.5px;
          font-weight: 600;
        }
        .soc-memories-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
          gap: 24px;
        }
        .soc-memory-item {
          display: grid;
          gap: 12px;
        }
        .soc-memory-media {
          position: relative;
          aspect-ratio: 16 / 10;
          border-radius: 8px;
          overflow: hidden;
        }
        .soc-memory-meta {
          display: grid;
          gap: 4px;
        }
        .soc-memory-title {
          font-size: 16px;
          font-weight: 600;
          margin: 0;
        }
        .soc-memory-caption {
          font-size: 13.5px;
          line-height: 1.5;
          margin: 0;
        }
        .soc-memory-author {
          font-size: 12.5px;
          color: var(--secondary);
        }
        .soc-form {
          padding-top: 24px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          display: grid;
          gap: 16px;
        }
        .soc-form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px;
        }
        .soc-field {
          display: grid;
          gap: 6px;
        }
        .soc-label {
          font-size: 12.5px;
          font-weight: 500;
          color: var(--secondary);
        }
        .soc-input {
          width: 100%;
          min-height: 44px;
          padding: 0 12px;
          border-radius: 8px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.14);
          font-size: 13.5px;
          color: var(--ink);
        }
        .soc-textarea {
          padding: 10px 12px;
          min-height: 76px;
        }
        .soc-form-foot {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          flex-wrap: wrap;
        }
        .soc-poster-row {
          display: flex;
          gap: 8px;
          flex-wrap: wrap;
        }
        .soc-poster-btn {
          min-height: 44px;
          padding: 0 12px;
          border-radius: 8px;
          border: 1px solid rgba(255, 255, 255, 0.12);
          font-size: 12px;
          color: var(--secondary);
        }
        .soc-poster-btn.is-active {
          border-color: var(--mint);
          color: var(--mint);
        }
        @media (max-width: 768px) {
          .soc-split {
            grid-template-columns: 1fr;
            gap: 24px;
          }
          .soc-input {
            font-size: 16px;
          }
        }
      `}</style>
    </div>
  );
}
