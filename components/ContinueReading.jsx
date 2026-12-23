"use client";
import Link from "next/link";
import Cover from "@components/Cover";
import { chapterLabel } from "@lib/format";
import { useHistory } from "@lib/storage";

const ContinueReading = () => {
  const history = useHistory().slice(0, 3);
  if (history.length === 0) return null;

  return (
    <section aria-labelledby="continue" className="page mt-14">
      <h2 id="continue" className="text-2xl font-black">
        Continue reading
      </h2>
      <ul className="mt-3 grid grid-cols-1 gap-x-8 gap-y-1 sm:grid-cols-2 lg:grid-cols-3">
        {history.map((item, index) => (
          <li key={item.id} className="rise" style={{ "--n": index }}>
            <Link
              href={`/manga/${item.id}/chapter/${item.chapterId}`}
              className="entry-row group flex items-center gap-4"
            >
              <Cover src={item.coverUrl} sizes="72px" small className="w-[72px] shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="line-clamp-2 font-bold leading-snug transition-colors duration-150 group-hover:text-spot">
                  {item.title}
                </span>
                <span className="mt-1 block text-sm tabular-nums text-muted">
                  {chapterLabel(item.number)}, page {item.page} of {item.pages}
                </span>
                <span className="mt-2.5 block h-1 overflow-hidden rounded-full bg-line">
                  <span
                    className="block h-full bg-spot"
                    style={{ width: `${(item.page / item.pages) * 100}%` }}
                  />
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default ContinueReading;
