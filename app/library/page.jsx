import { Suspense } from "react";
import GridSkeleton from "@components/GridSkeleton";
import LibraryView from "@components/LibraryView";

export const metadata = { title: "Library" };

export default function LibraryPage() {
  return (
    <main className="page pb-24 pt-6 md:pt-10">
      <h1 className="mb-4 text-3xl font-black sm:text-4xl">Library</h1>
      <Suspense fallback={<GridSkeleton count={6} />}>
        <LibraryView />
      </Suspense>
    </main>
  );
}
