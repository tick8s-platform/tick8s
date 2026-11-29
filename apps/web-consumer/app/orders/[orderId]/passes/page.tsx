import type { Metadata } from "next";
import { PassVaultView } from "../../../../components/pass-vault-view";

export const metadata: Metadata = { title: "Your M-Tickets · tick8's" };

export default async function OrderPassesPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return (
    <section className="page-top section">
      <div className="page-frame">
        <PassVaultView orderId={orderId} />
      </div>
    </section>
  );
}
