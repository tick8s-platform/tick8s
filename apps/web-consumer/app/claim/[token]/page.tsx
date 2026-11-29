import type { Metadata } from "next";
import { TransferClaimView } from "../../../components/transfer-claim-view";

export const metadata: Metadata = { title: "Claim M-Ticket · tick8's" };

export default async function ClaimTransferPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  return (
    <section className="page-top section">
      <div className="page-frame">
        <TransferClaimView token={token} />
      </div>
    </section>
  );
}
