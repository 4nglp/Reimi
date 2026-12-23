import { chapterLabel } from "@lib/format";

// Works out what to show and where "continue" goes for one manga.
// `progress` is its history entry, `update` its answer from /api/updates.
export function readingState(id, progress, update) {
  if (!progress) {
    return { href: `/manga/${id}`, action: "Start", text: "Not started", ratio: 0, unread: 0 };
  }

  const finished = progress.page >= progress.pages;
  const unread = update?.unread || 0;
  const current = parseFloat(progress.number);
  const latest = parseFloat(update?.latest);

  const text = finished
    ? unread === 0 && update
      ? `Up to date, ${chapterLabel(progress.number).toLowerCase()}`
      : `${chapterLabel(progress.number)} finished`
    : `${chapterLabel(progress.number)}, page ${progress.page} of ${progress.pages}`;

  // Share of the series when the latest chapter is known, else of the chapter
  const ratio =
    latest > 0 && current >= 0
      ? Math.min(current / latest, 1)
      : progress.page / progress.pages;

  if (finished && update?.next) {
    return {
      href: `/manga/${id}/chapter/${update.next.id}`,
      action: `Read ${chapterLabel(update.next.number).toLowerCase()}`,
      text,
      ratio,
      unread,
    };
  }
  if (finished) {
    return { href: `/manga/${id}`, action: "View chapters", text, ratio, unread };
  }
  return {
    href: `/manga/${id}/chapter/${progress.chapterId}`,
    action: "Continue",
    text,
    ratio,
    unread,
  };
}
