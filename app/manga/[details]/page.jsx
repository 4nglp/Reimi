import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache } from "react";
import ChapterList from "@components/ChapterList";
import Cover from "@components/Cover";
import Description from "@components/Description";
import MangaActions from "@components/MangaActions";
import { getBanner } from "@lib/anilist";
import { getChapters, getManga } from "@lib/mangadex";

const load = cache(async (id) => {
  try {
    return await Promise.all([getManga(id), getChapters(id)]);
  } catch (error) {
    // MangaDex answers 400 when the ID isn't a valid UUID
    if (error.status === 404 || error.status === 400) notFound();
    throw error;
  }
});

export async function generateMetadata({ params }) {
  const { details } = await params;
  const [manga] = await load(details);
  return { title: manga.title, description: manga.description.slice(0, 160) };
}

export default async function MangaDetailsPage({ params }) {
  const { details: id } = await params;
  const [manga, chapters] = await load(id);
  const banner = await getBanner(manga.anilistId);

  const facts = [
    ["Author", manga.author],
    ["Status", manga.status && manga.status[0].toUpperCase() + manga.status.slice(1)],
    ["Published", manga.year],
  ].filter(([, value]) => value);

  return (
    <main className="pb-24">
      {banner && (
        <div className="relative h-36 bg-surface sm:h-56 lg:h-72">
          <Image src={banner} alt="" fill priority sizes="100vw" className="object-cover" />
        </div>
      )}

      <div className="page">
        <div className={`flex gap-5 sm:gap-8 ${banner ? "" : "pt-6 md:pt-10"}`}>
          <Cover
            src={manga.coverUrl}
            sizes="(min-width: 1024px) 240px, (min-width: 640px) 190px, 112px"
            priority
            className={`w-28 shrink-0 self-start ring-4 ring-paper sm:w-[190px] lg:w-60 ${
              banner ? "-mt-12 sm:-mt-20 lg:-mt-28" : ""
            }`}
          />
          <div className={`min-w-0 flex-1 ${banner ? "pt-4 sm:pt-6" : ""}`}>
            <h1 className="text-2xl font-black leading-tight [overflow-wrap:anywhere] sm:text-4xl lg:text-5xl lg:leading-[1.1]">
              {manga.title}
            </h1>
            {manga.originalTitle && manga.originalTitle !== manga.title && (
              <p className="mt-1.5 text-muted sm:text-lg">{manga.originalTitle}</p>
            )}
            <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-1 text-sm sm:mt-5 sm:text-base">
              {facts.map(([label, value]) => (
                <div key={label} className="flex gap-2 sm:block">
                  <dt className="text-muted">{label}</dt>
                  <dd className="font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-6 hidden sm:block">
              <MangaActions manga={manga} chapters={chapters} />
            </div>
          </div>
        </div>

        <div className="mt-6 sm:hidden">
          <MangaActions manga={manga} chapters={chapters} />
        </div>

        <div className="mt-10 grid grid-cols-[minmax(0,1fr)] gap-x-14 gap-y-10 lg:grid-cols-[minmax(0,1fr)_300px]">
          <section aria-labelledby="chapters" className="order-2 lg:order-1">
            <ChapterList mangaId={manga.id} chapters={chapters} />
          </section>

          <aside className="order-1 lg:order-2">
            {manga.description && <Description text={manga.description} />}
            <ul aria-label="Genres" className="mt-6 flex flex-wrap gap-2">
              {manga.tags.map((tag) => (
                <li key={tag.id}>
                  <Link
                    href={`/manga?genre=${tag.id}`}
                    className="block rounded-control bg-surface px-3 py-1.5 text-sm font-medium hover:bg-line"
                  >
                    {tag.name}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </main>
  );
}
