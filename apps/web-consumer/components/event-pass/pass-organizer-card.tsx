"use client";

import { CaretRight, ShieldCheck, User } from "@phosphor-icons/react";

interface PassOrganizerPreviewProps {
  mode: "preview";
  name: string;
}

interface PassOrganizerLiveProps {
  mode: "live";
  name: string;
  monogram: string;
  locationLabel: string;
  eventCount: number;
  nocVerified?: boolean | undefined;
  onOpenNoc?: () => void;
}

export type PassOrganizerCardProps =
  | PassOrganizerPreviewProps
  | PassOrganizerLiveProps;

export function PassOrganizerCard(props: PassOrganizerCardProps) {
  if (props.mode === "preview") {
    return (
      <div className="pass-org-card">
        <div className="pass-org-avatar-col">
          <div className="pass-org-circle" aria-hidden="true">
            <User size={28} weight="regular" />
          </div>
          <span className="pass-org-card-name">
            {props.name || "Organiser name"}
          </span>
        </div>

        <div className="pass-org-stats">
          <div className="qc-pass-org-stat">
            <div className="qc-pass-skel-bar qc-pass-skel-bar--lg" />
            <span className="qc-pass-org-stat-lbl">Liked</span>
          </div>
          <div className="qc-pass-org-stat">
            <div className="qc-pass-skel-bar qc-pass-skel-bar--md" />
            <span className="qc-pass-org-stat-lbl">Events</span>
          </div>
          <div className="qc-pass-org-stat">
            <div className="qc-pass-skel-bar qc-pass-skel-bar--sm" />
            <span className="qc-pass-org-stat-lbl">Hosting</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="pass-org-card">
      <div className="pass-org-avatar-col">
        <div className="pass-org-circle" aria-hidden="true">
          {props.monogram}
        </div>
        <span className="pass-org-card-name">{props.name}</span>
      </div>

      <div className="pass-org-stats">
        <div>
          <div className="pass-org-live-title">{props.name}</div>
          <div className="pass-org-live-sub">
            Verified host · {props.locationLabel}
          </div>
        </div>

        <div className="pass-org-metrics">
          <div className="pass-org-metric">
            <span className="pass-org-metric-num tabular">
              {props.eventCount}
            </span>
            <span>
              {props.eventCount === 1
                ? "active listing on Tick8's"
                : "active listings on Tick8's"}
            </span>
          </div>
        </div>

        {props.nocVerified && props.onOpenNoc && (
          <button
            type="button"
            onClick={props.onOpenNoc}
            className="pass-org-noc-btn"
          >
            <ShieldCheck size={16} weight="fill" aria-hidden="true" />
            <span>SDO &amp; Police NOC cleared</span>
            <CaretRight size={14} weight="bold" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
