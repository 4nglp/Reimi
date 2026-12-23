import { Suspense } from "react";
import Link from "next/link";
import ContinueReading from "@components/ContinueReading";
import Cover from "@components/Cover";
import GridSkeleton from "@components/GridSkeleton";
import MangaGrid from "@components/MangaGrid";
import Shelf from "@components/Shelf";
import { chapterLabel, timeAgo } from "@lib/format";
import { getLatestUpdates, listManga } from "@lib/mangadex";
import mangaList from "./mangaList.json";

export const revalidate = 60;

const Unavailable = () => (
  <p className="text-muted">MangaDex isn&apos;t responding. Reload the page to try again.</p>
);

async function LatestUpdates() {
  const updates = await getLatestUpdates().catch(() => null);
  if (!updates) return <Unavailable />;

  return (
    <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
      {updates.map(({ manga, chapterId, chapter, date }) => (
        <li key={chapterId} className="flex items-center gap-4">
          <Link href={`/manga/${manga.id}`} tabIndex={-1} aria-hidden className="w-14 shrink-0">
            <Cover src={manga.coverUrl} sizes="56px" small />
          </Link>
          <div className="min-w-0">
            <Link
              href={`/manga/${manga.id}`}
              className="block truncate font-bold hover:text-spot"
            >
              {manga.title}
            </Link>
            <Link
              href={`/manga/${manga.id}/chapter/${chapterId}`}
              className="mt-0.5 inline-block py-1 text-sm hover:text-spot"
            >
              {chapterLabel(chapter)}
            </Link>
            <p className="text-sm text-muted">{timeAgo(date)}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

async function MostFollowed() {
  const result = await listManga({ sort: "popular", limit: 12 }).catch(() => null);
  return result ? <MangaGrid items={result.items} /> : <Unavailable />;
}

const UpdatesSkeleton = () => (
  <div
    role="status"
    aria-label="Loading latest updates"
    className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3"
  >
    {Array.from({ length: 12 }, (_, index) => (
      <div key={index} className="flex items-center gap-4">
        <div className="skeleton h-[84px] w-14" />
        <div className="flex-1">
          <div className="skeleton h-4 w-4/5" />
          <div className="skeleton mt-3 h-3 w-1/3" />
        </div>
      </div>
    ))}
  </div>
);

export default function Home() {
  return (
    <main className="pb-24">
      <Shelf mangaList={mangaList} />
      <ContinueReading />
      <section aria-labelledby="latest" className="page mt-14">
        <h2 id="latest" className="mb-5 text-2xl font-black">
          Latest updates
        </h2>
        <Suspense fallback={<UpdatesSkeleton />}>
          <LatestUpdates />
        </Suspense>
      </section>
      <section aria-labelledby="popular" className="page mt-14">
        <div className="mb-5 flex items-baseline justify-between gap-4">
          <h2 id="popular" className="text-2xl font-black">
            Most followed
          </h2>
          <Link href="/manga" className="py-2 font-bold text-spot hover:underline">
            Browse all
          </Link>
        </div>
        <Suspense fallback={<GridSkeleton count={12} />}>
          <MostFollowed />
        </Suspense>
      </section>
    </main>
  );
}
