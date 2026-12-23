import { fetchRetry } from "@lib/fetchRetry";

const API = "https://api.mangadex.org";
const HEADERS = { "User-Agent": "Reimi/0.1.0" };

export const PAGE_SIZE = 30;

export const SORTS = {
  popular: { label: "Most followed", order: { followedCount: "desc" } },
  updated: { label: "Recently updated", order: { latestUploadedChapter: "desc" } },
  rating: { label: "Highest rated", order: { rating: "desc" } },
  newest: { label: "Newly added", order: { createdAt: "desc" } },
};

async function get(path, params = {}, revalidate = 300) {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === "") continue;
    if (Array.isArray(value)) {
      value.forEach((item) => query.append(`${key}[]`, item));
    } else if (typeof value === "object") {
      Object.entries(value).forEach(([k, v]) => query.append(`${key}[${k}]`, v));
    } else {
      query.append(key, value);
    }
  }

  const res = await fetchRetry(`${API}${path}?${query}`, {
    headers: HEADERS,
    next: { revalidate },
  });
  if (!res.ok) {
    const error = new Error(`MangaDex responded with ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return res.json();
}

const relation = (item, type) => item.relationships.find((r) => r.type === type);

// Everyone who translated a chapter. MangaDex requires crediting them.
const translators = (item) =>
  item.relationships
    .filter((r) => r.type === "scanlation_group" && r.attributes?.name)
    .map((r) => ({ id: r.id, name: r.attributes.name }));

// Titles are keyed by language and often have no "en" entry, only romanised
// Japanese or Korean, with the English one listed under altTitles.
function pickTitle({ title = {}, altTitles = [] }) {
  return (
    title.en ||
    altTitles.find((alt) => alt.en)?.en ||
    Object.values(title)[0] ||
    "Untitled"
  );
}

function pickOriginalTitle({ altTitles = [], originalLanguage }) {
  return altTitles.find((alt) => alt[originalLanguage])?.[originalLanguage] || null;
}

// Descriptions are markdown, usually with a block of links after a rule.
function cleanDescription(text = "") {
  return text
    .split(/\n\s*(?:---|\*\*\*|___)/)[0]
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*_]{2,}/g, "")
    .trim();
}

function toManga(item) {
  const { attributes } = item;
  const file = relation(item, "cover_art")?.attributes?.fileName;
  return {
    id: item.id,
    title: pickTitle(attributes),
    coverUrl: file
      ? `https://uploads.mangadex.org/covers/${item.id}/${file}.512.jpg`
      : null,
    author: relation(item, "author")?.attributes?.name || null,
    status: attributes.status || null,
    year: attributes.year || null,
  };
}

export async function listManga({ sort = "popular", tag, page = 1, limit = PAGE_SIZE }) {
  const data = await get("/manga", {
    limit,
    offset: (page - 1) * limit,
    includes: ["cover_art", "author"],
    contentRating: ["safe", "suggestive"],
    availableTranslatedLanguage: ["en"],
    hasAvailableChapters: "true",
    includedTags: tag ? [tag] : undefined,
    order: (SORTS[sort] || SORTS.popular).order,
  });
  // MangaDex refuses to page past 10,000 results
  const pages = Math.ceil(Math.min(data.total, 10000 - (10000 % limit)) / limit);
  return { items: data.data.map(toManga), pages };
}

// Series added in the last month, by followers
export async function getPopularNew(limit = 15) {
  // Whole days, so the request stays the same and can be cached
  const since = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const data = await get(
    "/manga",
    {
      limit,
      createdAtSince: `${since}T00:00:00`,
      includes: ["cover_art", "author"],
      contentRating: ["safe", "suggestive"],
      availableTranslatedLanguage: ["en"],
      hasAvailableChapters: "true",
      order: { followedCount: "desc" },
    },
    3600
  );
  return data.data.map((item) => ({ ...toManga(item), addedAt: item.attributes.createdAt }));
}

// MangaDex's own relevance order puts fan comics above the series they're based
// on, so sort by followers and lift exact title matches to the top.
export async function searchManga(title) {
  const data = await get("/manga", {
    title,
    limit: PAGE_SIZE,
    includes: ["cover_art", "author"],
    order: { followedCount: "desc" },
  });
  const isExact = ({ attributes }) =>
    [attributes.title, ...attributes.altTitles]
      .flatMap(Object.values)
      .some((name) => name.toLowerCase() === title.toLowerCase());
  return data.data.sort((a, b) => isExact(b) - isExact(a)).map(toManga);
}

export async function getTags() {
  const data = await get("/manga/tag", {}, 86400);
  return data.data
    .map(({ id, attributes }) => ({
      id,
      name: attributes.name.en,
      group: attributes.group,
    }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

export async function getLatestUpdates(count = 12) {
  const data = await get(
    "/chapter",
    {
      // Several chapters of one series often land together
      limit: 60,
      translatedLanguage: ["en"],
      contentRating: ["safe", "suggestive"],
      order: { readableAt: "desc" },
      includeExternalUrl: 0,
    },
    60
  );

  const latest = new Map();
  for (const chapter of data.data) {
    const mangaId = relation(chapter, "manga")?.id;
    if (mangaId && !latest.has(mangaId)) latest.set(mangaId, chapter);
  }
  const ids = [...latest.keys()].slice(0, count);
  if (ids.length === 0) return [];

  const manga = await get("/manga", {
    ids,
    limit: count,
    includes: ["cover_art", "author"],
  });
  const byId = new Map(manga.data.map((item) => [item.id, toManga(item)]));

  return ids
    .filter((id) => byId.has(id))
    .map((id) => {
      const { id: chapterId, attributes } = latest.get(id);
      return {
        manga: byId.get(id),
        chapterId,
        chapter: attributes.chapter,
        date: attributes.readableAt,
      };
    });
}

export async function getManga(id) {
  const { data } = await get(`/manga/${id}`, {
    includes: ["cover_art", "author", "artist"],
  });
  const { attributes } = data;
  return {
    ...toManga(data),
    originalTitle: pickOriginalTitle(attributes),
    description: cleanDescription(attributes.description?.en),
    tags: attributes.tags.map((tag) => ({ id: tag.id, name: tag.attributes.name.en })),
    anilistId: attributes.links?.al || null,
  };
}

export async function getChapters(mangaId) {
  const chapters = new Map();
  const limit = 500;

  for (let offset = 0, total = 1; offset < total && offset < 2000; offset += limit) {
    const data = await get(`/manga/${mangaId}/feed`, {
      limit,
      offset,
      translatedLanguage: ["en"],
      contentRating: ["safe", "suggestive", "erotica", "pornographic"],
      order: { volume: "desc", chapter: "desc" },
      includes: ["scanlation_group"],
    });
    total = data.total;

    for (const item of data.data) {
      const { attributes } = item;
      const key = attributes.chapter ?? item.id;
      const known = chapters.get(key);
      // One entry per chapter number, preferring one that opens in Reimi
      if (known && !(known.externalUrl && !attributes.externalUrl)) continue;
      chapters.set(key, {
        id: item.id,
        number: attributes.chapter,
        volume: attributes.volume,
        title: attributes.title || null,
        date: attributes.readableAt,
        externalUrl: attributes.externalUrl || null,
        groups: translators(item),
      });
    }
  }

  return [...chapters.values()].sort(
    (a, b) => (parseFloat(b.number) || 0) - (parseFloat(a.number) || 0)
  );
}

export async function getChapter(id) {
  const { data } = await get(`/chapter/${id}`, { includes: ["scanlation_group"] });
  return { number: data.attributes.chapter, groups: translators(data) };
}
