import type { Metadata } from "next";
import { SettingsRedirectBridge } from "../../components/settings-redirect-bridge";

export const metadata: Metadata = {
  title: "Account & Settings · tick8's",
  description:
    "Manage profile identity, notifications, saved 1-tap UPI methods, district hub, app language, and DPDP data erasure.",
};

export default function SettingsPage() {
  return <SettingsRedirectBridge />;
}
