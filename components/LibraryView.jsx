"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import CategorySelect from "@components/CategorySelect";
import Cover from "@components/Cover";
import GridSkeleton from "@components/GridSkeleton";
import { GRID } from "@components/MangaGrid";
import Notice from "@components/Notice";
import { CATEGORIES, useHydrated, useLibrary } from "@lib/storage";

const LibraryView = () => {
  const requested = useSearchParams().get("tab");
  const tab = CATEGORIES.includes(requested) ? requested : CATEGORIES[0];
  const hydrated = useHydrated();
  const library = useLibrary();
  const items = library.filter((manga) => manga.category === tab);

  if (!hydrated) return <GridSkeleton count={6} />;

  return (
    <>
      <nav
        aria-label="Library status"
        className="-mx-4 flex overflow-x-auto overflow-y-hidden border-b border-line px-4 sm:mx-0 sm:px-0"
      >
        {CATEGORIES.map((name) => {
          const count = library.filter((manga) => manga.category === name).length;
          const active = name === tab;
          return (
            <Link
              key={name}
              href={`/library?tab=${encodeURIComponent(name)}`}
              replace
              aria-current={active ? "page" : undefined}
              className={`mr-6 flex h-12 shrink-0 items-center gap-2 border-b-2 font-bold -outline-offset-2 ${
                active ? "border-spot text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {name}
              {count > 0 && <span className="font-medium tabular-nums text-muted">{count}</span>}
            </Link>
          );
        })}
      </nav>

      {items.length > 0 ? (
        <ul className={`mt-8 ${GRID}`}>
          {items.map((manga) => (
            <li key={manga.id} className="flex flex-col">
              <Link href={`/manga/${manga.id}`} className="group mb-3 block">
                <Cover
                  src={manga.coverImageUrl}
                  sizes="(min-width: 1024px) 190px, (min-width: 640px) 30vw, 46vw"
                />
                <span className="mt-2.5 line-clamp-2 font-bold leading-snug group-hover:text-spot">
                  {manga.title}
                </span>
              </Link>
              <CategorySelect
                manga={manga}
                category={manga.category}
                className="mt-auto w-full"
              />
            </li>
          ))}
        </ul>
      ) : (
        <Notice
          title={library.length === 0 ? "Your library is empty" : `Nothing in ${tab}`}
          action={
            <Link href="/manga" className="btn btn-primary">
              Browse all manga
            </Link>
          }
        >
          {library.length === 0
            ? "Open a manga and choose “Add to library” to keep it here. Your library is saved in this browser."
            : "Change a manga’s status to move it to this list."}
        </Notice>
      )}
    </>
  );
};

export default LibraryView;
