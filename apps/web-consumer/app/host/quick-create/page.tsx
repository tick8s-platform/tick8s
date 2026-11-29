import type { Metadata } from "next";
import { QuickCreateContainer } from "../../../components/quick-create/quick-create-container";

export const metadata: Metadata = {
  title: "Quick Create Event · Tick8's Lightning Onboarding",
  description:
    "Launch your regional event in under 60 seconds with live mobile pass preview, client-side poster cropping, and instant UPI checkout.",
};

export default function QuickCreatePage() {
  return <QuickCreateContainer />;
}
