/*
 * Serves manga pages. MangaDex answers 404 to browsers on other sites and
 * requires apps to pass images through their own server:
 * https://api.mangadex.org/docs/2-limitations/
 *
 * /api/page/data/<hash>/<file>?from=<image server MangaDex assigned>
 */
const ORIGIN = "https://uploads.mangadex.org";
const PATH = /^(data|data-saver)\/[0-9a-f]{32}\/[\w-]+\.(png|jpe?g|gif|webp)$/i;
const SERVER = /^https:\/\/[a-z0-9-]+(\.[a-z0-9-]+)*\.mangadex\.network(:\d+)?(\/[\w=-]+)?$/i;
const HEADERS_TIMEOUT_MS = 8000;

async function open(url, clientSignal) {
  const timeout = new AbortController();
  const timer = setTimeout(() => timeout.abort(), HEADERS_TIMEOUT_MS);
  try {
    const response = await fetch(url, {
      headers: { "User-Agent": "Reimi/0.1.0" },
      cache: "no-store",
      signal: AbortSignal.any([clientSignal, timeout.signal]),
    });
    if (response.ok && response.headers.get("content-type")?.startsWith("image/")) {
      return response;
    }
    await response.body?.cancel();
  } catch {
    // Dropped or too slow; the caller tries the next server
  } finally {
    clearTimeout(timer);
  }
  return null;
}

export async function GET(request, { params }) {
  const path = (await params).path.join("/");
  if (!PATH.test(path)) return new Response("Not found", { status: 404 });
  // Only for Reimi's own reader, not for other sites to embed
  if (request.headers.get("sec-fetch-site") === "cross-site") {
    return new Response("Forbidden", { status: 403 });
  }

  const from = request.nextUrl.searchParams.get("from") || "";
  const servers = [...(SERVER.test(from) ? [from] : []), ORIGIN, ORIGIN];

  for (const server of servers) {
    if (request.signal.aborted) break;
    const image = await open(`${server}/${path}`, request.signal);
    if (!image) continue;

    const headers = new Headers({
      "Content-Type": image.headers.get("content-type"),
      // The file name contains its checksum, so it never changes
      "Cache-Control": "public, max-age=604800, immutable",
      "X-Content-Type-Options": "nosniff",
    });
    const length = image.headers.get("content-length");
    if (length && !image.headers.get("content-encoding")) headers.set("Content-Length", length);
    return new Response(image.body, { headers });
  }

  return new Response("Image unavailable", {
    status: 502,
    headers: { "Cache-Control": "no-store" },
  });
}
