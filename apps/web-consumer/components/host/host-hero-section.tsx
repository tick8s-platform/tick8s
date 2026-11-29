import Image from "next/image";
import Link from "next/link";
import {
  ArrowClockwise,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Copy,
  LockSimple,
  Plus,
  ShareNetwork,
  Sidebar,
} from "@phosphor-icons/react/ssr";
import { HalftoneFlowBg } from "./halftone-flow-bg";
import { Button } from "@/components/ui/button";
import "./host-hero.css";

const HOST_ASSETS = {
  dashboardSrc: "/assets/host/dashboard-light.webp",
  dashboardWidth: 2655,
  dashboardHeight: 1485,
  scannerSrc: "/assets/host/scanner-light.webp",
  scannerWidth: 1234,
  scannerHeight: 2505,
} as const;

export function HostHeroSection() {
  const assets = HOST_ASSETS;

  return (
    <section className="host-hero-root" aria-labelledby="host-hero-heading">
      <HalftoneFlowBg />

      <div className="host-hero-inner">
        <div className="host-hero-copy">
          <h1 id="host-hero-heading" className="display host-hero-h1">
            Take control of your events.
            <br />
            Host with{" "}
            <span className="host-section-accent">Tick8&rsquo;s.</span>
          </h1>

          <p className="host-section-desc host-hero-subtitle">
            The zero-cost event OS built for regional creators. Sell out online
            via instant UPI, track campus promoter cash sales, and scan gates
            with zero internet.
          </p>

          <div className="host-hero-actions">
            <Button
              variant="default"
              size="xl"
              className="host-hero-btn"
              render={<Link href="/host/quick-create" />}
            >
              Quick create event
            </Button>

            <Button
              variant="outline"
              size="xl"
              className="host-hero-btn"
              render={<Link href="/host/dashboard" />}
            >
              <span>Open Host Dashboard</span>
              <ArrowRight size={16} weight="bold" aria-hidden="true" />
            </Button>
          </div>
        </div>

        <div className="host-stage-wrap">
          {/* Web Organizer Dashboard Browser Mockup */}
          <div className="host-browser-frame">
            <div className="host-browser-bar" aria-hidden="true">
              <div className="host-browser-left">
                <span className="host-traffic-lights">
                  <span className="host-dot host-dot--red" />
                  <span className="host-dot host-dot--yellow" />
                  <span className="host-dot host-dot--green" />
                </span>
                <span className="host-browser-nav-icons">
                  <Sidebar size={14} weight="bold" />
                  <CaretLeft size={14} weight="bold" />
                  <CaretRight size={14} weight="bold" />
                </span>
              </div>

              <div className="host-browser-url">
                <span className="host-browser-url-center">
                  <LockSimple size={11} weight="bold" />
                  <span>tick8s.in</span>
                </span>
                <ArrowClockwise size={11} weight="bold" />
              </div>

              <div className="host-browser-right">
                <ShareNetwork size={13} weight="bold" />
                <Plus size={14} weight="bold" />
                <Copy size={13} weight="bold" />
              </div>
            </div>

            <Link
              href="/host/dashboard"
              className="host-browser-viewport block"
              aria-label="Open interactive Tick8's Host Dashboard"
            >
              <Image
                src={assets.dashboardSrc}
                width={assets.dashboardWidth}
                height={assets.dashboardHeight}
                alt="Tick8's Event Organizer Dashboard showing live ticket volume, projected payout, sales velocity, and promoter cash ledger"
                className="host-browser-img"
                sizes="(max-width: 768px) 100vw, 1020px"
                priority
              />
            </Link>
          </div>

          {/* Overlapping Mobile Gate Scanner Mockup */}
          <div className="host-phone-overlay">
            <Image
              src={assets.scannerSrc}
              width={assets.scannerWidth}
              height={assets.scannerHeight}
              alt="Tick8's mobile event scanner app displaying a validated VIP ticket and live gate check-in count"
              className="host-phone-img"
              sizes="(max-width: 640px) 32vw, 240px"
              priority
            />
          </div>
        </div>
      </div>
    </section>
  );
}
