"use client";
import Link from "next/link";
import { LuPlus } from "react-icons/lu";
import CategorySelect from "@components/CategorySelect";
import { setCategory, useHistory, useLibrary } from "@lib/storage";

const MangaActions = ({ manga, chapters }) => {
  const saved = useLibrary().find((item) => item.id === manga.id);
  const progress = useHistory().find((item) => item.id === manga.id);
  const first = chapters.findLast((chapter) => !chapter.externalUrl);
  const entry = { id: manga.id, title: manga.title, coverImageUrl: manga.coverUrl };
  const chapterHref = (id) => `/manga/${manga.id}/chapter/${id}`;

  return (
    <div className="flex flex-wrap gap-3">
      {progress ? (
        <Link href={chapterHref(progress.chapterId)} className="btn btn-primary">
          {progress.number ? `Continue chapter ${progress.number}` : "Continue reading"}
        </Link>
      ) : (
        first && (
          <Link href={chapterHref(first.id)} className="btn btn-primary">
            Start reading
          </Link>
        )
      )}
      {saved ? (
        <CategorySelect manga={entry} category={saved.category} className="font-bold" />
      ) : (
        <button
          type="button"
          onClick={() => setCategory(entry, "Reading")}
          className="btn btn-quiet pl-3.5"
        >
          <LuPlus aria-hidden className="text-lg" />
          Add to library
        </button>
      )}
    </div>
  );
};

export default MangaActions;
