import { notFound } from "next/navigation";
import Reader from "@components/Reader";
import { getChapterNumber, getChapters, getManga } from "@lib/mangadex";

const LONG_STRIP = "Long Strip";

async function load(mangaId, chapterId) {
  try {
    const [manga, chapters] = await Promise.all([getManga(mangaId), getChapters(mangaId)]);
    const readable = chapters.filter((chapter) => !chapter.externalUrl);

    // Another group's version of a chapter isn't in the list, so match its number
    if (!readable.some((chapter) => chapter.id === chapterId)) {
      const number = await getChapterNumber(chapterId);
      const twin = readable.find((chapter) => chapter.number === number);
      if (twin) twin.id = chapterId;
      else readable.unshift({ id: chapterId, number });
    }
    return { manga, chapters: readable };
  } catch (error) {
    if (error.status === 404 || error.status === 400) notFound();
    throw error;
  }
}

export async function generateMetadata({ params }) {
  const { details } = await params;
  const manga = await getManga(details).catch(() => null);
  return { title: manga?.title };
}

export default async function ChapterPage({ params }) {
  const { details, id } = await params;
  const { manga, chapters } = await load(details, id);

  return (
    <Reader
      key={id}
      chapterId={id}
      manga={{ id: manga.id, title: manga.title, coverUrl: manga.coverUrl }}
      chapters={chapters.map(({ id: chapterId, number }) => ({ id: chapterId, number }))}
      longStrip={manga.tags.some((tag) => tag.name === LONG_STRIP)}
    />
  );
}
