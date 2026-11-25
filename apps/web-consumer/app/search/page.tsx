import type { Metadata } from "next";
import { Suspense } from "react";
import { SearchMatrix } from "../../components/search-matrix";
import { SearchMatrixSkeleton } from "../../components/skeletons";
import { getEvents } from "../../lib/api";

export const metadata: Metadata = {
  title: "Search & Discover Events | tick8's",
  description:
    "Find your next live music fest, stand-up show, campus mixer, and cultural event in Sasaram, Rohtas, and beyond. Verified gate access with zero hidden markups.",
};

export default async function SearchPage() {
  const events = await getEvents();

  return (
    <section className="page-top section" style={{ padding: "32px 0 64px" }}>
      <div className="page-frame">
        <Suspense fallback={<SearchMatrixSkeleton />}>
          <SearchMatrix events={events} />
        </Suspense>
      </div>
    </section>
  );
}
