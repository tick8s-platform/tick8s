import { PassVaultSkeleton } from "../../../components/skeletons";

export default function TicketPassLoading() {
  return (
    <section className="page-top section">
      <div className="page-frame">
        <PassVaultSkeleton />
      </div>
    </section>
  );
}
