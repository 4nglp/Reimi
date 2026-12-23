import Link from "next/link";
import Cover from "@components/Cover";

export const GRID =
  "grid grid-cols-2 gap-x-4 gap-y-7 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 lg:gap-x-5";

const MangaGrid = ({ items, priority = false }) => (
  <ul className={GRID}>
    {items.map((manga, index) => (
      <li key={manga.id} className="rise" style={{ "--n": Math.min(index, 11) }}>
        <Link href={`/manga/${manga.id}`} className="group block">
          <Cover
            src={manga.coverUrl}
            sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 46vw"
            priority={priority && index < 6}
            className="lift"
          />
          <span className="mt-2.5 line-clamp-2 font-bold leading-snug transition-colors duration-150 group-hover:text-spot">
            {manga.title}
          </span>
          {manga.author && (
            <span className="mt-0.5 block truncate text-sm text-muted">{manga.author}</span>
          )}
        </Link>
      </li>
    ))}
  </ul>
);

export default MangaGrid;
