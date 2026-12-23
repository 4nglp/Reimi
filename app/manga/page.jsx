import Link from "next/link";
import BrowseFilters from "@components/BrowseFilters";
import MangaGrid from "@components/MangaGrid";
import Notice from "@components/Notice";
import { getTags, listManga, SORTS } from "@lib/mangadex";

export const metadata = { title: "Browse" };

export default async function BrowsePage({ searchParams }) {
  const params = await searchParams;
  const sort = Object.hasOwn(SORTS, params.sort) ? params.sort : "popular";
  const page = Math.max(1, parseInt(params.page, 10) || 1);

  const tags = await getTags();
  const tag = tags.find((item) => item.id === params.genre);
  const { items, pages } = await listManga({ sort, tag: tag?.id, page });

  const pageHref = (number) => {
    const query = new URLSearchParams();
    if (tag) query.set("genre", tag.id);
    if (sort !== "popular") query.set("sort", sort);
    if (number > 1) query.set("page", number);
    return `/manga?${query}`;
  };

  return (
    <main className="page pb-24 pt-6 md:pt-10">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
        <h1 className="text-3xl font-black sm:text-4xl">{tag ? tag.name : "Browse"}</h1>
        <BrowseFilters
          tags={tags}
          sorts={Object.entries(SORTS).map(([value, { label }]) => [value, label])}
          tag={tag?.id || ""}
          sort={sort}
        />
      </div>

      {items.length > 0 ? (
        <MangaGrid items={items} priority />
      ) : (
        <Notice
          title="Nothing here"
          action={
            <Link href="/manga" className="btn btn-primary">
              Browse all manga
            </Link>
          }
        >
          No manga matches this genre and page.
        </Notice>
      )}

      {pages > 1 && items.length > 0 && (
        <nav aria-label="Pages" className="mt-12 flex items-center justify-between gap-4">
          {page > 1 ? (
            <Link href={pageHref(page - 1)} className="btn btn-quiet">
              Previous
            </Link>
          ) : (
            <span className="w-24" />
          )}
          <span className="tabular-nums text-muted">
            Page {page} of {pages}
          </span>
          {page < pages ? (
            <Link href={pageHref(page + 1)} className="btn btn-quiet">
              Next
            </Link>
          ) : (
            <span className="w-24" />
          )}
        </nav>
      )}
    </main>
  );
}
