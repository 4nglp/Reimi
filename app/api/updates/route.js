import { getChapters } from "@lib/mangadex";

const ENTRY = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}):(\d+(?:\.\d+)?)$/;
const MAX = 4;

// ?read=<manga id>:<last chapter number>,...
// Answers with what's been released after that chapter for each manga.
export async function GET(request) {
  const entries = (request.nextUrl.searchParams.get("read") || "")
    .split(",")
    .map((entry) => entry.match(ENTRY))
    .filter(Boolean)
    .slice(0, MAX);

  const results = await Promise.all(
    entries.map(async ([, id, number]) => {
      try {
        const chapters = (await getChapters(id)).filter(
          (chapter) => chapter.number && !chapter.externalUrl
        );
        const newer = chapters.filter(
          (chapter) => parseFloat(chapter.number) > parseFloat(number)
        );
        const next = newer.at(-1);
        return [
          id,
          {
            unread: newer.length,
            latest: chapters[0]?.number ?? null,
            next: next ? { id: next.id, number: next.number } : null,
          },
        ];
      } catch {
        // One manga failing shouldn't hide updates for the others
        return null;
      }
    })
  );

  return Response.json(Object.fromEntries(results.filter(Boolean)));
}
