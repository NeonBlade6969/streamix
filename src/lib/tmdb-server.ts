const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export async function serverTmdbFetch<T>(
  endpoint: string,
  params: Record<string, string | number | boolean | undefined> = {},
  revalidateSeconds = 300
): Promise<T> {
  const cleanEndpoint = endpoint.replace(/^\/+/, "");
  const url = new URL(`${TMDB_BASE_URL}/${cleanEndpoint}`);

  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  });

  const bearerToken = process.env.TMDB_READ_ACCESS_TOKEN;
  const apiKey = process.env.TMDB_API_KEY;

  if (!bearerToken && apiKey) {
    url.searchParams.set("api_key", apiKey);
  }

  const headers: Record<string, string> = {
    Accept: "application/json",
  };

  if (bearerToken) {
    headers.Authorization = `Bearer ${bearerToken}`;
  }

  const res = await fetch(url.toString(), {
    headers,
    next: { revalidate: revalidateSeconds },
  });

  if (!res.ok) {
    const errorText = await res.text().catch(() => "Unknown TMDB error");
    throw new Error(`TMDB request failed (${res.status}): ${errorText}`);
  }

  return (await res.json()) as T;
}
