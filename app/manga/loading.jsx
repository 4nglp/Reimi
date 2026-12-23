import GridSkeleton from "@components/GridSkeleton";

export default function Loading() {
  return (
    <main className="page pb-24 pt-6 md:pt-10">
      <div className="skeleton mb-8 h-[68px] w-44" />
      <GridSkeleton />
    </main>
  );
}
