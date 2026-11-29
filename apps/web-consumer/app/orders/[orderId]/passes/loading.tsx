import { PassVaultSkeleton } from "../../../../components/skeletons";

export default function OrderPassesLoading() {
  return (
    <section className="page-top section">
      <div className="page-frame">
        <PassVaultSkeleton />
      </div>
    </section>
  );
}
