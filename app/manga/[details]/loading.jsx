export default function Loading() {
  return (
    <main role="status" aria-label="Loading manga" className="page pb-24 pt-6 md:pt-10">
      <div className="flex gap-5 sm:gap-8">
        <div className="skeleton aspect-[2/3] w-28 shrink-0 sm:w-[190px] lg:w-60" />
        <div className="flex-1 pt-4">
          <div className="skeleton h-9 w-4/5 lg:h-12" />
          <div className="skeleton mt-4 h-5 w-2/5" />
          <div className="skeleton mt-8 hidden h-11 w-72 sm:block" />
        </div>
      </div>
      <div className="mt-10 grid gap-3 lg:mr-[356px]">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="skeleton h-12" />
        ))}
      </div>
    </main>
  );
}
