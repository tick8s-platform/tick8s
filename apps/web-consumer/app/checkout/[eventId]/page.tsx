import type { Metadata } from "next";
import { CheckoutEngine } from "../../../components/checkout-engine";
import { getEvent } from "../../../lib/api";

export const metadata: Metadata = { title: "Checkout · tick8's" };

export default async function CheckoutPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ tier?: string; qty?: string }>;
}) {
  const { eventId } = await params;
  const { tier, qty } = await searchParams;
  const parsedTier = Number.parseInt(tier ?? "0", 10);
  const parsedQty = Number.parseInt(qty ?? "1", 10);
  const event = await getEvent(eventId);

  return (
    <section className="page-top section">
      <div className="page-frame">
        <CheckoutEngine
          event={event}
          initialTierIndex={
            Number.isNaN(parsedTier) ? 0 : Math.max(0, Math.min(10, parsedTier))
          }
          initialQuantity={
            Number.isNaN(parsedQty) ? 1 : Math.max(1, Math.min(10, parsedQty))
          }
        />
      </div>
    </section>
  );
}
