"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Tick8sSkeleton } from "./tick8s-skeleton";
import { ArrowRight, Storefront } from "@phosphor-icons/react";
import "../lib/boneyard";

export function HostBannerStrip({ loading = false }: { loading?: boolean }) {
  return (
    <Tick8sSkeleton
      name="host-banner-strip"
      loading={loading}
      select="viewport"
      snapshotConfig={{ excludeSelectors: ["[data-no-skeleton]"] }}
    >
      <section className="section" style={{ padding: "20px 0 8px" }} aria-label="Host an event on tick8's">
      <div className="page-frame">
        <div className="host-banner-card">
          <div className="host-banner-left">
            <div className="host-banner-icon" aria-hidden="true">
              <Storefront size={22} weight="fill" style={{ color: "var(--mint)" }} />
            </div>
            <div>
              <h2 className="host-banner-title display">
                Got a gig, fest, or campus night? List it on tick8&apos;s.
              </h2>
              <p className="host-banner-sub">
                Replace cash books and 15% aggregator cuts with instant UPI splits, offline QR gate scanning, and a flat 6–7% commission at ₹0 setup cost.
              </p>
            </div>
          </div>

          <Button
            variant="default"
            size="xl"
            className="host-banner-cta"
            render={<Link href="/host" />}
          >
            <span>List your event</span>
            <ArrowRight size={15} weight="bold" />
          </Button>
        </div>
      </div>

      <style>{`
        .host-banner-card {
          background: #0e1626;
          border: 1px solid rgba(0, 255, 163, 0.24);
          border-radius: 12px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          transition: border-color 160ms ease;
        }

        .host-banner-card:hover {
          border-color: rgba(0, 255, 163, 0.44);
        }

        .host-banner-left {
          display: flex;
          align-items: flex-start;
          gap: 16px;
          min-width: 0;
        }

        .host-banner-icon {
          width: 46px;
          height: 46px;
          border-radius: 10px;
          background: rgba(0, 255, 163, 0.12);
          border: 1px solid rgba(0, 255, 163, 0.35);
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        .host-banner-title {
          font-size: clamp(1.1rem, 2vw, 1.35rem);
          font-weight: 700;
          color: #FFFFFF;
          margin: 0 0 4px;
          letter-spacing: -0.02em;
        }

        .host-banner-sub {
          font-size: 13.5px;
          color: var(--muted);
          margin: 0;
          line-height: 1.5;
          max-width: 640px;
        }

        .host-banner-cta {
          flex-shrink: 0;
        }

        @media (max-width: 768px) {
          .host-banner-card {
            flex-direction: column;
            align-items: flex-start;
            padding: 20px 18px;
            gap: 16px;
          }
          .host-banner-cta {
            width: 100%;
          }
        }
      `}</style>
      </section>
    </Tick8sSkeleton>
  );
}
