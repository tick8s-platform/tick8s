import type { Metadata } from "next";
import Link from "next/link";
import { SplitRoomTracker } from "../../../components/split-payment";
import { fetchSplitStatus } from "../../../lib/api";

export const metadata: Metadata = {
  title: "Squad Split Payment · tick8's",
};

export default async function SplitTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  try {
    const split = await fetchSplitStatus(token);
    return (
      <section className="page-top section">
        <div className="page-frame">
          <SplitRoomTracker initialSplit={split} />
        </div>
      </section>
    );
  } catch {
    return (
      <section className="page-top section">
        <div className="page-frame" style={{ maxWidth: 560, padding: "48px 0" }}>
          <h1 className="display" style={{ fontSize: 28, marginBottom: 10 }}>
            Squad split link expired or not found
          </h1>
          <p className="muted" style={{ fontSize: 14, marginBottom: 20, lineHeight: 1.6 }}>
            This squad pool may have timed out after its 30-minute hold or the link is incomplete.
          </p>
          <Link href="/search" className="mint-button chamfer-button">
            Browse live events
          </Link>
        </div>
      </section>
    );
  }
}
