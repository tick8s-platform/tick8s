import Link from "next/link";
import { ArrowRight } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { GradientBlindsBg, TICK8S_BLINDS_COLORS } from "./gradient-blinds-bg";
import "./host-cta.css";

export function HostCtaSection() {
  return (
    <section
      id="contact"
      className="host-closing-cta-root"
      aria-labelledby="host-cta-heading"
    >
      <div className="host-closing-cta-inner">
        <div className="host-chamfer-box">
          <div className="host-cta-blinds" aria-hidden="true">
            <GradientBlindsBg
              className="host-cta-blinds-layer"
              gradientColors={TICK8S_BLINDS_COLORS}
              angle={20}
              blindCount={16}
              blindMinWidth={60}
              mouseDampening={0.08}
              spotlightRadius={0.55}
              spotlightOpacity={1}
              shine={0.45}
              relief={0.5}
              glow={0.5}
              sway={0.35}
              hoverTilt={0.85}
              clickEffect="ripple"
              noise={0.25}
              shineDirection="left"
              lightColor="#d8fff1"
              idle="drift"
              lightMode={false}
              intro
            />
          </div>

          <div className="host-cta-scrim" aria-hidden="true" />

          <div className="host-cta-copy">
            <h2 id="host-cta-heading" className="host-cta-heading">
              Ready to sell out your next event with{" "}
              <span className="host-section-accent">Tick8&rsquo;s?</span>
            </h2>

            <p className="host-cta-body">
              Claim your organizer workspace in under 2 minutes. Launch with ₹0
              setup cost, protect your gates with zero-internet scanning, and
              keep 93% to 94% of your ticket money.
            </p>

            <div className="host-cta-actions">
              <Button
                variant="default"
                size="xl"
                className="host-cta-btn"
                render={<Link href="/sign-up?intent=host" />}
              >
                <span>Launch event workspace free</span>
                <ArrowRight size={17} weight="bold" aria-hidden="true" />
              </Button>

              <Button
                variant="secondary"
                size="xl"
                className="host-cta-btn"
                render={<Link href="/help#concierge" />}
              >
                Talk to organizer concierge
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
