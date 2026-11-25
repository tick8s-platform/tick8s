import type { Metadata } from "next";
import { PassVaultView } from "../../../components/pass-vault-view";

export const metadata: Metadata = { title: "Your pass · tick8's" };

export default async function TicketPage({
  params,
}: {
  params: Promise<{ ticketId: string }>;
}) {
  const { ticketId } = await params;
  return (
    <section className="page-top section">
      <div className="page-frame">
        <PassVaultView ticketId={ticketId} />
      </div>
    </section>
  );
}
