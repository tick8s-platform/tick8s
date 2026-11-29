import { CheckoutSkeleton } from "../../../components/skeletons";

export default function CheckoutLoading() {
  return (
    <section className="page-top section">
      <div className="page-frame">
        <CheckoutSkeleton />
      </div>
    </section>
  );
}
