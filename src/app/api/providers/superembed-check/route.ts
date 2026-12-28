import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const videoId = searchParams.get("video_id");
  const season = searchParams.get("s");
  const episode = searchParams.get("e");

  if (!videoId) {
    return NextResponse.json({ error: "Missing video_id parameter" }, { status: 400 });
  }

  try {
    const url = new URL("https://multiembed.mov/directstream.php");
    url.searchParams.set("video_id", videoId);
    url.searchParams.set("tmdb", "1");
    if (season && episode) {
      url.searchParams.set("s", season);
      url.searchParams.set("e", episode);
    }
    url.searchParams.set("check", "1");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const res = await fetch(url.toString(), {
      signal: controller.signal,
      headers: {
        "User-Agent": "Streamix/1.0",
      },
      cache: "no-store",
    });
    clearTimeout(timeout);

    const text = await res.text();
    const trimmed = text.trim();
    const vipAvailable =
      res.ok &&
      (trimmed === "1" ||
        trimmed.toLowerCase() === "true" ||
        trimmed.toLowerCase().includes("ok"));

    return NextResponse.json(
      {
        vipAvailable,
        status: res.status,
      },
      {
        status: 200,
        headers: { "Cache-Control": "public, s-maxage=120" },
      }
    );
  } catch {
    return NextResponse.json(
      { vipAvailable: false, status: 504 },
      { status: 200 }
    );
  }
}
