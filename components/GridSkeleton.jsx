import { GRID } from "@components/MangaGrid";

const GridSkeleton = ({ count = 18 }) => (
  <div role="status" aria-label="Loading manga" className={GRID}>
    {Array.from({ length: count }, (_, index) => (
      <div key={index}>
        <div className="skeleton aspect-[2/3]" />
        <div className="skeleton mt-3 h-4 w-4/5" />
        <div className="skeleton mt-2 h-3 w-1/2" />
      </div>
    ))}
  </div>
);

export default GridSkeleton;
