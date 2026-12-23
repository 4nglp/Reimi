"use client";
import Link from "next/link";
import { LuX } from "react-icons/lu";
import Cover from "@components/Cover";
import Notice from "@components/Notice";
import { chapterLabel, timeAgo } from "@lib/format";
import { removeFromHistory, setCategory } from "@lib/storage";

const HistoryList = ({ items, savedIds, searching }) => {
  if (items.length === 0) {
    return searching ? (
      <Notice title="No match">Nothing in your history has that title.</Notice>
    ) : (
      <Notice
        title="No reading history yet"
        action={
          <Link href="/manga" className="btn btn-primary">
            Browse all manga
          </Link>
        }
      >
        Every manga you open in the reader shows up here, with the page you stopped on.
      </Notice>
    );
  }

  return (
    <ul className="mt-4 divide-y divide-line">
      {items.map((item) => (
        <li key={item.id} className="flex items-center gap-4 py-3">
          <Link
            href={`/manga/${item.id}/chapter/${item.chapterId}`}
            className="group flex min-w-0 flex-1 items-center gap-4"
          >
            <Cover src={item.coverUrl} sizes="56px" small className="w-12 shrink-0 sm:w-14" />
            <span className="min-w-0">
              <span className="block truncate font-bold group-hover:text-spot">{item.title}</span>
              <span className="mt-0.5 block text-sm tabular-nums text-muted">
                {chapterLabel(item.number)}, page {item.page} of {item.pages}
              </span>
              {item.at && <span className="block text-sm text-muted">{timeAgo(item.at)}</span>}
            </span>
          </Link>
          {!savedIds.has(item.id) && (
            <button
              type="button"
              onClick={() =>
                setCategory(
                  { id: item.id, title: item.title, coverImageUrl: item.coverUrl },
                  "Reading"
                )
              }
              className="btn btn-quiet hidden sm:inline-flex"
            >
              Add to library
            </button>
          )}
          <button
            type="button"
            aria-label={`Remove ${item.title} from history`}
            onClick={() => removeFromHistory(item.id)}
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-control text-lg text-muted hover:bg-surface hover:text-ink"
          >
            <LuX aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
};

export default HistoryList;
