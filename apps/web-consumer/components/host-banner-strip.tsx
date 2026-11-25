import Link from "next/link";
import { ArrowRight, Storefront } from "@phosphor-icons/react/dist/ssr";

export function HostBannerStrip() {
  return (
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
                Replace cash books and 15% aggregator cuts with instant UPI splits &amp; offline QR gate scanning at a flat 2.5% commission.
              </p>
              <div className="host-banner-pills tabular">
                <span className="host-pill">2.5% flat split</span>
                <span className="host-pill">0 kbps gate mesh</span>
                <span className="host-pill">₹0 setup cost</span>
              </div>
            </div>
          </div>

          <Link href="/help#organizers" className="mint-button chamfer-button host-banner-cta">
            <span>List your event</span>
            <ArrowRight size={15} weight="bold" />
          </Link>
        </div>
      </div>

      <style>{`
        .host-banner-card {
          background:
            radial-gradient(80% 100% at 95% 0%, rgba(0, 255, 163, 0.08), transparent 60%),
            linear-gradient(
              135deg,
              rgba(18, 26, 43, 0.92) 0%,
              rgba(12, 24, 38, 0.96) 100%
            );
          border: 1px solid rgba(0, 255, 163, 0.22);
          clip-path: polygon(0 0, calc(100% - 16px) 0, 100% 16px, 100% 100%, 0 100%);
          border-radius: 12px 0 12px 12px;
          padding: 24px 28px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 24px;
          transition: border-color 180ms ease, transform 220ms var(--ease-settle, ease);
        }

        .host-banner-card:hover {
          border-color: rgba(0, 255, 163, 0.42);
        }

        .host-banner-pills {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .host-pill {
          font-size: 11px;
          font-weight: 600;
          color: var(--mint);
          background: rgba(0, 255, 163, 0.1);
          border: 1px solid rgba(0, 255, 163, 0.26);
          border-radius: 6px;
          padding: 3px 9px;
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
  );
}
