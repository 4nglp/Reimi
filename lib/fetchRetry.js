// MangaDex closes idle connections, and reusing one fails before any response
// arrives. fetch only throws in that kind of case, so one retry is safe.
export async function fetchRetry(url, options) {
  try {
    return await fetch(url, options);
  } catch {
    return fetch(url, options);
  }
}
