import Link from "next/link";
import MangaGrid from "@components/MangaGrid";
import Notice from "@components/Notice";
import { searchManga } from "@lib/mangadex";

export const metadata = { title: "Search" };

const SearchPage = async ({ searchParams }) => {
  const { q } = await searchParams;
  const query = String(q || "").trim();
  const results = query ? await searchManga(query) : [];

  return (
    <main className="page pb-24 pt-6 md:pt-10">
      <h1 className="text-3xl font-black [overflow-wrap:anywhere] sm:text-4xl">
        {query ? `Results for “${query}”` : "Search"}
      </h1>
      <div className="mt-8">
        {results.length > 0 && <MangaGrid items={results} priority />}
        {query && results.length === 0 && (
          <Notice
            title="No manga found"
            action={
              <Link href="/manga" className="btn btn-primary">
                Browse all manga
              </Link>
            }
          >
            Check the spelling, or try the Japanese or Korean title.
          </Notice>
        )}
        {!query && <p className="text-muted">Use the search at the top to find a series by title.</p>}
      </div>
    </main>
  );
};

export default SearchPage;
