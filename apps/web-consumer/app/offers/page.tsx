import type { Metadata } from "next";
import { OffersHubView } from "../../components/offers-hub-view";
import { getEvents } from "../../lib/api";

export const metadata: Metadata = {
  title: "Offers & Coupons · tick8's",
  description:
    "Active student discounts, instant UPI cashback, and squad group promo codes across Bihar events.",
};

export default async function OffersPage() {
  const events = await getEvents();

  return (
    <section className="page-top section">
      <div className="page-frame" style={{ maxWidth: 980 }}>
        <OffersHubView events={events} />
      </div>
    </section>
  );
}
