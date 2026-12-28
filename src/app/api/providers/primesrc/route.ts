import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const type = searchParams.get("type") || "movie";
  const tmdb = searchParams.get("tmdb");
  const season = searchParams.get("season");
  const episode = searchParams.get("episode");

  if (!tmdb) {
    return NextResponse.json({ error: "Missing tmdb parameter" }, { status: 400 });
  }

  try {
    const upstreamUrl = new URL("https://primesrc.me/api/v1/list_servers");
    upstreamUrl.searchParams.set("type", type);
    upstreamUrl.searchParams.set("tmdb", tmdb);
    if (type === "tv" && season) upstreamUrl.searchParams.set("season", season);
    if (type === "tv" && episode) upstreamUrl.searchParams.set("episode", episode);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(upstreamUrl.toString(), {
      signal: controller.signal,
      headers: {
        Accept: "application/json",
        "User-Agent": "Streamix/1.0",
      },
      next: { revalidate: 120 },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { available: false, servers: [], status: res.status },
        { status: 200 }
      );
    }

    const data = await res.json();
    const servers = Array.isArray(data?.servers)
      ? data.servers
      : Array.isArray(data)
        ? data
        : [];

    return NextResponse.json(
      {
        available: servers.length > 0,
        servers,
        raw: data,
      },
      {
        status: 200,
        headers: { "Cache-Control": "public, s-maxage=120" },
      }
    );
  } catch {
    return NextResponse.json(
      { available: false, servers: [], error: "PrimeSrc check timed out" },
      { status: 200 }
    );
  }
}
