import type { Metadata } from "next";
import { SplitPayment } from "../../../../components/split-payment";
import { getEvent } from "../../../../lib/api";

export const metadata: Metadata = {
  title: "Split Squad Pass · tick8's",
  description:
    "Split event passes equally or by custom shares with instant UPI links and live settlement tracking.",
};

export default async function SplitPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ tier?: string; qty?: string; name?: string }>;
}) {
  const { eventId } = await params;
  const { tier, qty, name } = await searchParams;
  const parsedTier = Number.parseInt(tier ?? "0", 10);
  const parsedQty = Number.parseInt(qty ?? "4", 10);
  const event = await getEvent(eventId);

  return (
    <section className="page-top section" style={{ paddingTop: 24 }}>
      <div className="page-frame">
        <SplitPayment
          event={event}
          initialTierIndex={
            Number.isNaN(parsedTier) ? 0 : Math.max(0, Math.min(10, parsedTier))
          }
          initialQuantity={
            Number.isNaN(parsedQty) ? 4 : Math.max(2, Math.min(10, parsedQty))
          }
          organizerName={name?.trim() || ""}
        />
      </div>
    </section>
  );
}
