import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileLedger } from "../../components/profile-ledger";
import { ProfileLedgerSkeleton } from "../../components/skeletons";

export const metadata: Metadata = {
  title: "My Account & Profile · tick8's",
  description:
    "Manage your Tick8's profile, account details, orders & offline QR passes, saved devices, wishlist, and DPDP Act 2023 privacy controls.",
};

export default function ProfilePage() {
  const clerkEnabled = Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY);

  return (
    <section
      className="page-top section"
      style={{ paddingTop: 24, paddingBottom: 72 }}
    >
      <div className="page-frame" style={{ maxWidth: 1140 }}>
        <Suspense fallback={<ProfileLedgerSkeleton />}>
          <ProfileLedger clerkEnabled={clerkEnabled} />
        </Suspense>
      </div>
    </section>
  );
}
