import { CATEGORIES, readAll, writeAll } from "@lib/storage";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;
const COVER = /^https:\/\/uploads\.mangadex\.org\/covers\//;

const isId = (value) => typeof value === "string" && UUID.test(value);
const isTitle = (value) => typeof value === "string" && value.length > 0;
const cover = (value) => (typeof value === "string" && COVER.test(value) ? value : null);
const time = (value) => (Number.isFinite(value) ? value : undefined);

export function createBackup() {
  return JSON.stringify({ app: "reimi", version: 1, ...readAll() }, null, 2);
}

// A backup is a file someone picked, so only keep entries shaped as expected:
// an unknown image host, for example, would crash next/image.
function clean(data) {
  const list = (value) =>
    Array.isArray(value) ? value.filter((item) => item && typeof item === "object") : [];

  const library = list(data.library)
    .filter((item) => isId(item.id) && isTitle(item.title) && CATEGORIES.includes(item.category))
    .map((item) => ({
      id: item.id,
      title: item.title,
      coverImageUrl: cover(item.coverImageUrl),
      category: item.category,
      addedAt: time(item.addedAt),
    }));

  const history = list(data.history)
    .filter(
      (item) =>
        isId(item.id) &&
        isId(item.chapterId) &&
        isTitle(item.title) &&
        item.page > 0 &&
        item.pages > 0
    )
    .map((item) => ({
      id: item.id,
      title: item.title,
      coverUrl: cover(item.coverUrl),
      chapterId: item.chapterId,
      number: typeof item.number === "string" ? item.number : null,
      page: Number(item.page),
      pages: Number(item.pages),
      at: time(item.at),
    }));

  const readChapters = Object.fromEntries(
    Object.entries(data.readChapters || {})
      .filter(([id, chapters]) => isId(id) && Array.isArray(chapters))
      .map(([id, chapters]) => [id, chapters.filter(isId)])
  );

  return { library, history, readChapters };
}

// Adds to what's here instead of replacing it. Returns how many manga are new.
export function restoreBackup(text) {
  const data = JSON.parse(text);
  if (data?.app !== "reimi") throw new Error("Not a Reimi backup");

  const saved = clean(data);
  const current = readAll();

  const known = new Set(current.library.map((item) => item.id));
  const added = saved.library.filter((item) => !known.has(item.id));

  const history = new Map(saved.history.map((item) => [item.id, item]));
  for (const item of current.history) {
    const other = history.get(item.id);
    if (!other || (item.at || 0) >= (other.at || 0)) history.set(item.id, item);
  }

  const readChapters = { ...saved.readChapters };
  for (const [id, chapters] of Object.entries(current.readChapters)) {
    readChapters[id] = [...new Set([...(readChapters[id] || []), ...chapters])];
  }

  writeAll({
    library: [...current.library, ...added],
    history: [...history.values()].sort((a, b) => (b.at || 0) - (a.at || 0)),
    readChapters,
  });
  return added.length;
}
