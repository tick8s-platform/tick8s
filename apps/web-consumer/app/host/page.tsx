import type { Metadata } from "next";
import "../../components/host/host-typography.css";
import { HostHeroSection } from "../../components/host/host-hero-section";
import { HostStepsSection } from "../../components/host/host-steps-section";
import { HostCategoriesSection } from "../../components/host/host-categories-section";
import { HostPillarsSection } from "../../components/host/host-pillars-section";
import { HostCalculatorSection } from "../../components/host/host-calculator-section";
import { HostAgencySection } from "../../components/host/host-agency-section";
import { HostFaqSection } from "../../components/host/host-faq-section";
import { HostCtaSection } from "../../components/host/host-cta-section";

export const metadata: Metadata = {
  title: "Host your event · Tick8's Hyperlocal Event OS",
  description:
    "The zero-cost event operating system for regional India. Sell out online via instant UPI, manage campus promoter cash, and scan gates with zero internet.",
};

export default function HostPage() {
  return (
    <main className="host-page-root">
      <HostHeroSection />
      <HostStepsSection />
      <HostCategoriesSection />
      <HostPillarsSection />
      <HostCalculatorSection />
      <HostAgencySection />
      <HostFaqSection />
      <HostCtaSection />
    </main>
  );
}
