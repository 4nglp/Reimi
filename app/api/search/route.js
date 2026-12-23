import { searchManga } from "@lib/mangadex";

// Suggestions for the search field in the navbar
export async function GET(request) {
  const query = (request.nextUrl.searchParams.get("q") || "").trim().slice(0, 100);
  if (query.length < 2) return Response.json([]);
  try {
    return Response.json((await searchManga(query)).slice(0, 6));
  } catch {
    return Response.json({ error: "MangaDex isn't responding" }, { status: 502 });
  }
}
