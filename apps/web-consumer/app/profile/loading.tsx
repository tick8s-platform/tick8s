import { ProfileLedgerSkeleton } from "../../components/skeletons";

export default function ProfileLoading() {
  return (
    <section
      className="page-top section"
      style={{ paddingTop: 24, paddingBottom: 72 }}
    >
      <div className="page-frame" style={{ maxWidth: 960 }}>
        <ProfileLedgerSkeleton />
      </div>
    </section>
  );
}
