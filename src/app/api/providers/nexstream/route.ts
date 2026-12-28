import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const mediaType = searchParams.get("mediaType") || "movie";
  const tmdbId = searchParams.get("tmdbId");
  const season = searchParams.get("season") || "1";
  const episode = searchParams.get("episode") || "1";

  if (!tmdbId) {
    return NextResponse.json({ error: "Missing tmdbId parameter" }, { status: 400 });
  }

  const apiKey = process.env.NEXSTREAM_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "NEXSTREAM_API_KEY is not configured on the server" },
      { status: 500 }
    );
  }

  const isSeries = mediaType === "tv" || mediaType === "anime";
  const embedUrl = isSeries
    ? `https://api.codespecters.com/embed/tv/${encodeURIComponent(tmdbId)}/${encodeURIComponent(season)}/${encodeURIComponent(episode)}?apikey=${encodeURIComponent(apiKey)}`
    : `https://api.codespecters.com/embed/movie/${encodeURIComponent(tmdbId)}?apikey=${encodeURIComponent(apiKey)}`;

  return NextResponse.json(
    { embedUrl },
    {
      status: 200,
      headers: {
        "Cache-Control": "private, max-age=300",
      },
    }
  );
}
