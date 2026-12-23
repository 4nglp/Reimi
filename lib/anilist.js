// Extra artwork is optional, so any failure just means no banner.
export async function getBanner(anilistId) {
  if (!anilistId) return null;
  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        query: "query ($id: Int) { Media(id: $id, type: MANGA) { bannerImage } }",
        variables: { id: Number(anilistId) },
      }),
      next: { revalidate: 86400 },
    });
    const { data } = await res.json();
    return data?.Media?.bannerImage || null;
  } catch {
    return null;
  }
}
