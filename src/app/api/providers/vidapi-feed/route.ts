import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const kind = searchParams.get("kind") || "movies";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));

  const endpointMap: Record<string, string> = {
    movies: `https://vaplayer.ru/movies/latest/page-${page}.json`,
    tvshows: `https://vaplayer.ru/tvshows/latest/page-${page}.json`,
    episodes: `https://vaplayer.ru/episodes/latest/page-${page}.json`,
  };

  const targetUrl = endpointMap[kind] || endpointMap.movies;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(targetUrl, {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Streamix/1.0",
      },
      next: { revalidate: 600 },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json({ items: [], status: res.status }, { status: 200 });
    }

    const data = await res.json();
    const items = Array.isArray(data)
      ? data
      : Array.isArray(data?.result)
        ? data.result
        : Array.isArray(data?.items)
          ? data.items
          : [];

    return NextResponse.json(
      { items },
      {
        status: 200,
        headers: { "Cache-Control": "public, s-maxage=600, stale-while-revalidate=1200" },
      }
    );
  } catch {
    return NextResponse.json({ items: [] }, { status: 200 });
  }
}
