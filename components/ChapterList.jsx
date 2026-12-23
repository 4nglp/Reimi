"use client";
import { useState } from "react";
import Link from "next/link";
import { LuArrowDownUp, LuExternalLink } from "react-icons/lu";
import { chapterLabel, formatDate } from "@lib/format";
import { useReadChapters } from "@lib/storage";

const ChapterList = ({ mangaId, chapters }) => {
  const [oldestFirst, setOldestFirst] = useState(false);
  const [filter, setFilter] = useState("");
  const read = new Set(useReadChapters()[mangaId]);

  const term = filter.trim().toLowerCase();
  const visible = chapters.filter(
    ({ number, title }) =>
      !term || number?.startsWith(term) || title?.toLowerCase().includes(term)
  );
  if (oldestFirst) visible.reverse();

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <h2 id="chapters" className="mr-auto text-2xl font-black">
          {chapters.length === 1 ? "1 chapter" : `${chapters.length} chapters`}
        </h2>
        {chapters.length > 10 && (
          <>
            <input
              type="search"
              value={filter}
              onChange={(event) => setFilter(event.target.value)}
              aria-label="Find a chapter by number or title"
              placeholder="Find a chapter"
              className="field w-40"
            />
            <button
              type="button"
              onClick={() => setOldestFirst(!oldestFirst)}
              className="btn btn-quiet pl-3.5"
            >
              <LuArrowDownUp aria-hidden />
              {oldestFirst ? "Oldest first" : "Newest first"}
            </button>
          </>
        )}
      </div>

      {chapters.length === 0 && (
        <p className="mt-4 text-muted">No English chapters have been uploaded yet.</p>
      )}
      {chapters.length > 0 && visible.length === 0 && (
        <p className="mt-6 text-muted">No chapter matches “{filter}”.</p>
      )}

      <ul className="mt-4 divide-y divide-line">
        {visible.map((chapter) => {
          const done = read.has(chapter.id);
          const row = (
            <>
              <span
                className={`w-28 shrink-0 font-bold tabular-nums transition-colors duration-150 group-hover:text-spot ${done ? "text-muted" : ""}`}
              >
                {chapterLabel(chapter.number)}
              </span>
              <span className="min-w-0 flex-1">
                {chapter.title && <span className="block truncate">{chapter.title}</span>}
                {chapter.groups.length > 0 && (
                  <span className="block truncate text-sm text-muted">
                    <span className="sr-only">Translated by </span>
                    {chapter.groups.map(({ name }) => name).join(", ")}
                  </span>
                )}
              </span>
              {done && <span className="text-sm text-muted">Read</span>}
              {chapter.externalUrl && (
                <span className="flex items-center gap-1.5 text-sm text-muted">
                  <LuExternalLink aria-hidden />
                  <span className="hidden sm:inline">Official site</span>
                </span>
              )}
              <span className="hidden w-28 shrink-0 text-right text-sm tabular-nums text-muted sm:block">
                {formatDate(chapter.date)}
              </span>
            </>
          );
          const className =
            "entry-row group flex min-h-12 items-center gap-3";

          return (
            <li key={chapter.id}>
              {chapter.externalUrl ? (
                <a
                  href={chapter.externalUrl}
                  target="_blank"
                  rel="noreferrer"
                  className={className}
                >
                  {row}
                </a>
              ) : (
                <Link
                  href={`/manga/${mangaId}/chapter/${chapter.id}`}
                  prefetch={false}
                  className={className}
                >
                  {row}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
};

export default ChapterList;
