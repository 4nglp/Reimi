"use client";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  LuArrowLeft,
  LuArrowLeftRight,
  LuChevronLeft,
  LuChevronRight,
  LuFile,
  LuGalleryVertical,
} from "react-icons/lu";
import PageImage from "@components/PageImage";
import { chapterLabel } from "@lib/format";
import {
  getHistory,
  markRead,
  saveProgress,
  saveReaderPrefs,
  useReaderPrefs,
} from "@lib/storage";
import { usePageQueue } from "@lib/usePageQueue";

const iconButton =
  "grid size-11 shrink-0 place-items-center rounded-control text-xl hover:bg-surface disabled:pointer-events-none disabled:opacity-35";

async function fetchPages(chapterId) {
  const response = await fetch(`/api/mangadex-proxy?chapterId=${chapterId}`);
  if (!response.ok) throw new Error(`Chapter request failed: ${response.status}`);
  const { baseUrl, chapter } = await response.json();
  const from = `?from=${encodeURIComponent(baseUrl)}`;
  // What to try for each page, in order. Always through our own server, which
  // tries several of MangaDex's: browsers aren't allowed to load these directly.
  return chapter.data.map((file, index) => {
    const full = `/api/page/data/${chapter.hash}/${file}${from}`;
    const small = `/api/page/data-saver/${chapter.hash}/${chapter.dataSaver[index]}${from}`;
    return [full, full, small];
  });
}

const Reader = ({ manga, chapters, chapterId, groups, longStrip }) => {
  const router = useRouter();
  const prefs = useReaderPrefs();
  const strip = prefs.strip ?? longStrip;
  const rightToLeft = Boolean(prefs.rightToLeft) && !strip;

  const [pages, setPages] = useState([]);
  const [status, setStatus] = useState("loading");
  // In page mode, page === pages.length is the "chapter finished" screen
  const [page, setPage] = useState(0);
  const [showBars, setShowBars] = useState(true);
  const scroller = useRef(null);
  const pageRef = useRef(0);

  const { started, onSettled } = usePageQueue(page, pages.length);

  const index = chapters.findIndex((chapter) => chapter.id === chapterId);
  const current = chapters[index];
  const next = chapters[index - 1];
  const previous = chapters[index + 1];
  const mangaHref = `/manga/${manga.id}`;
  const chapterHref = useCallback((id) => `/manga/${manga.id}/chapter/${id}`, [manga.id]);

  const load = useCallback(() => {
    setStatus("loading");
    return fetchPages(chapterId)
      .then((urls) => {
        const saved = getHistory().find((item) => item.id === manga.id);
        const resume =
          saved?.chapterId === chapterId && saved.page < urls.length ? saved.page - 1 : 0;
        pageRef.current = resume;
        setPage(resume);
        setPages(urls);
        setStatus(urls.length > 0 ? "ready" : "empty");
      })
      .catch(() => setStatus("error"));
  }, [chapterId, manga.id]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    pageRef.current = page;
    if (status !== "ready") return;
    saveProgress({
      id: manga.id,
      title: manga.title,
      coverUrl: manga.coverUrl,
      chapterId,
      number: current.number,
      page: Math.min(page + 1, pages.length),
      pages: pages.length,
    });
    if (page >= pages.length - 1) markRead(manga.id, chapterId);
  }, [page, pages.length, status, manga.id, manga.title, manga.coverUrl, chapterId, current.number]);

  // Keep the reader's place when opening a chapter or switching to the strip
  useEffect(() => {
    if (status !== "ready" || !strip) return;
    const container = scroller.current;
    container.children[Math.min(pageRef.current, pages.length - 1)]?.scrollIntoView();

    // The current page is whichever one crosses the middle of the screen
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries.find((item) => item.isIntersecting);
        if (entry) setPage(Number(entry.target.dataset.page));
      },
      { root: container, rootMargin: "-50% 0px -50% 0px" }
    );
    container.querySelectorAll("[data-page]").forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [status, strip, pages.length]);

  const goTo = useCallback(
    (target) => {
      if (strip) scroller.current?.children[target]?.scrollIntoView();
      else setPage(target);
    },
    [strip]
  );

  const step = useCallback(
    (amount) => {
      if (status !== "ready") return;
      const target = page + amount;
      if (target > pages.length) {
        if (next) router.push(chapterHref(next.id));
      } else if (target >= 0) {
        setPage(target);
      }
    },
    [status, page, pages.length, next, router, chapterHref]
  );

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "Escape") {
        router.push(mangaHref);
        return;
      }
      // Leave arrow keys to the chapter menu and page slider when focused
      if (event.target.closest?.("select, input") || strip) return;
      if (event.key === "ArrowRight") step(rightToLeft ? -1 : 1);
      if (event.key === "ArrowLeft") step(rightToLeft ? 1 : -1);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [router, mangaHref, strip, rightToLeft, step]);

  const finished = (
    <div className="flex flex-col items-center gap-5 px-6 py-24 text-center">
      <div>
        <p className="text-xl font-black">{chapterLabel(current.number)} finished</p>
        {!next && (
          <p className="mt-1 text-muted">This is the latest chapter you can read here.</p>
        )}
        {groups.length > 0 && (
          <p className="relative z-20 mt-3 text-muted">
            Translated by{" "}
            {groups.map(({ id, name }, position) => (
              <Fragment key={id}>
                {position > 0 && (position === groups.length - 1 ? " and " : ", ")}
                <a
                  href={`https://mangadex.org/group/${id}`}
                  target="_blank"
                  rel="noreferrer"
                  className="font-bold text-ink underline underline-offset-4 hover:text-spot"
                >
                  {name}
                </a>
              </Fragment>
            ))}
          </p>
        )}
      </div>
      <div className="relative z-20 flex flex-wrap justify-center gap-3">
        {next && (
          <Link href={chapterHref(next.id)} className="btn btn-primary">
            Read {chapterLabel(next.number).toLowerCase()}
          </Link>
        )}
        <Link href={mangaHref} className="btn btn-quiet">
          All chapters
        </Link>
      </div>
    </div>
  );

  const shownPage = Math.min(page + 1, pages.length);

  return (
    <main className="dark fixed inset-0 overflow-hidden bg-black text-ink">
      <h1 className="sr-only">
        {manga.title}, {chapterLabel(current.number)}
      </h1>

      {status === "loading" && (
        <p role="status" className="grid h-full place-items-center text-muted">
          Loading chapter
        </p>
      )}

      {(status === "error" || status === "empty") && (
        <div role="alert" className="grid h-full place-content-center justify-items-center gap-4 px-6 text-center">
          <p>
            {status === "empty"
              ? "This chapter has no pages on MangaDex."
              : "The pages didn’t load. MangaDex may be busy."}
          </p>
          {status === "error" ? (
            <button type="button" onClick={load} className="btn btn-primary">
              Try again
            </button>
          ) : (
            <Link href={mangaHref} className="btn btn-primary">
              All chapters
            </Link>
          )}
        </div>
      )}

      {status === "ready" && strip && (
        <div
          ref={scroller}
          tabIndex={0}
          aria-label="Chapter pages"
          onClick={(event) => !event.target.closest("a, button") && setShowBars(!showBars)}
          className="h-full scroll-pt-14 overflow-y-auto overscroll-contain pt-14 outline-none"
        >
          {pages.map((sources, number) => (
            <div key={number} data-page={number} className="mx-auto max-w-[820px]">
              <PageImage
                sources={sources}
                number={number + 1}
                active={started.has(number)}
                onSettled={onSettled}
                className="block w-full"
              />
            </div>
          ))}
          {finished}
        </div>
      )}

      {status === "ready" && !strip && (
        <>
          {/* Pages stay mounted once started, so turning to one shows it at once */}
          {pages.map(
            (sources, number) =>
              started.has(number) && (
                <div
                  key={number}
                  hidden={number !== page}
                  className={number === page ? "grid h-full place-items-center" : undefined}
                >
                  <PageImage
                    sources={sources}
                    number={number + 1}
                    active
                    onSettled={onSettled}
                    className="h-dvh w-full object-contain"
                  />
                </div>
              )
          )}
          {page >= pages.length && (
            <div className="grid h-full place-items-center">{finished}</div>
          )}
          <div className="absolute inset-0 z-10 grid grid-cols-3">
            <button
              type="button"
              tabIndex={-1}
              className="outline-none"
              aria-label={rightToLeft ? "Next page" : "Previous page"}
              onClick={() => step(rightToLeft ? 1 : -1)}
            />
            <button
              type="button"
              tabIndex={-1}
              className="outline-none"
              aria-label="Show or hide controls"
              onClick={() => setShowBars(!showBars)}
            />
            <button
              type="button"
              tabIndex={-1}
              className="outline-none"
              aria-label={rightToLeft ? "Previous page" : "Next page"}
              onClick={() => step(rightToLeft ? -1 : 1)}
            />
          </div>
        </>
      )}

      <header
        inert={!showBars}
        data-hidden={showBars ? undefined : "top"}
        className="reader-bar absolute inset-x-0 top-0 z-30 flex h-14 items-center gap-1 bg-paper px-1.5 sm:px-3"
      >
        <Link href={mangaHref} aria-label={`Back to ${manga.title}`} className={iconButton}>
          <LuArrowLeft aria-hidden />
        </Link>
        <p className="mr-auto hidden min-w-0 truncate font-bold sm:block">{manga.title}</p>
        <select
          aria-label="Chapter"
          value={chapterId}
          onChange={(event) => router.push(chapterHref(event.target.value))}
          className="field mr-auto min-w-0 max-w-44 font-bold sm:mr-1"
        >
          {chapters.map((chapter) => (
            <option key={chapter.id} value={chapter.id}>
              {chapterLabel(chapter.number)}
            </option>
          ))}
        </select>
        {!strip && (
          <button
            type="button"
            onClick={() => saveReaderPrefs({ rightToLeft: !rightToLeft })}
            className="btn px-3 hover:bg-surface"
          >
            <LuArrowLeftRight aria-hidden className="text-lg" />
            <span className="sr-only md:not-sr-only">
              {rightToLeft ? "Right to left" : "Left to right"}
            </span>
            <span aria-hidden className="md:hidden">
              {rightToLeft ? "RTL" : "LTR"}
            </span>
          </button>
        )}
        <button
          type="button"
          onClick={() => {
            if (page >= pages.length) setPage(Math.max(pages.length - 1, 0));
            saveReaderPrefs({ strip: !strip });
          }}
          className="btn px-3 hover:bg-surface"
        >
          {strip ? (
            <LuGalleryVertical aria-hidden className="text-lg" />
          ) : (
            <LuFile aria-hidden className="text-lg" />
          )}
          {strip ? "Scroll" : "Pages"}
        </button>
      </header>

      <footer
        inert={!showBars}
        data-hidden={showBars ? undefined : "bottom"}
        className="reader-bar absolute inset-x-0 bottom-0 z-30 flex h-14 items-center gap-2 bg-paper px-1.5 sm:px-3"
      >
        <button
          type="button"
          aria-label="Previous chapter"
          disabled={!previous}
          onClick={() => router.push(chapterHref(previous.id))}
          className={iconButton}
        >
          <LuChevronLeft aria-hidden />
        </button>
        <input
          type="range"
          aria-label="Page"
          min={1}
          max={Math.max(pages.length, 1)}
          value={Math.max(shownPage, 1)}
          disabled={status !== "ready"}
          onChange={(event) => goTo(Number(event.target.value) - 1)}
          dir={rightToLeft ? "rtl" : "ltr"}
          className="h-11 min-w-0 flex-1 accent-spot"
        />
        <span className="w-16 text-center text-sm tabular-nums text-muted">
          {pages.length > 0 && `${shownPage} / ${pages.length}`}
        </span>
        <button
          type="button"
          aria-label="Next chapter"
          disabled={!next}
          onClick={() => router.push(chapterHref(next.id))}
          className={iconButton}
        >
          <LuChevronRight aria-hidden />
        </button>
      </footer>
    </main>
  );
};

export default Reader;
