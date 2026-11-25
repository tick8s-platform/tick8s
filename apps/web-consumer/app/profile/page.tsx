import type { Metadata } from "next";
import { ProfileLedger } from "../../components/profile-ledger";

export const metadata: Metadata = {
  title: "Passes, Orders & Account · tick8's",
  description:
    "Access your offline TOTP passes, SAC 9996 GST invoices, student verification, and DPDP Act 2023 controls.",
};

export default function ProfilePage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <section
      className="page-top section"
      style={{ paddingTop: 24, paddingBottom: 72 }}
    >
      <div className="page-frame" style={{ maxWidth: 960 }}>
        <header style={{ marginBottom: 22 }}>
          <h1
            className="display"
            style={{
              fontSize: "clamp(1.85rem, 4vw, 2.8rem)",
              lineHeight: 1.05,
              letterSpacing: "-0.03em",
              margin: "0 0 8px",
            }}
          >
            Passes &amp; receipts
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--muted)",
              fontSize: 14,
              maxWidth: 560,
              lineHeight: 1.55,
            }}
          >
            Offline QR gate passes, GST tax invoices, and DPDP privacy controls.
          </p>
        </header>

        <ProfileLedger clerkEnabled={clerkEnabled} />
      </div>
    </section>
  );
}
