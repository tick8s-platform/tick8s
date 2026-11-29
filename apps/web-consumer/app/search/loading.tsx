import { SearchMatrixSkeleton } from "../../components/skeletons";

export default function SearchLoading() {
  return (
    <section className="page-top section" style={{ padding: "32px 0 64px" }}>
      <div className="page-frame">
        <SearchMatrixSkeleton />
      </div>
    </section>
  );
}
