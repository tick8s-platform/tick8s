import { SearchMatrixSkeleton } from "../../components/skeletons";

export default function SearchLoading() {
  return (
    <section className="page-top section" style={{ paddingTop: 20 }}>
      <div className="page-frame">
        <SearchMatrixSkeleton />
      </div>
    </section>
  );
}
