import { ProfileLedgerSkeleton } from "../../components/skeletons";

export default function TicketsLoading() {
  return (
    <section
      className="page-top section"
      style={{ paddingTop: 24, paddingBottom: 72 }}
    >
      <div className="page-frame" style={{ maxWidth: 1140 }}>
        <ProfileLedgerSkeleton />
      </div>
    </section>
  );
}
