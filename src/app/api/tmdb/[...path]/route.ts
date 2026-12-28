import { NextRequest, NextResponse } from "next/server";

const TMDB_BASE_URL = "https://api.themoviedb.org/3";

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
) {
  try {
    const { path } = await context.params;
    const joinedPath = path.join("/");

    if (!joinedPath || joinedPath.includes("..")) {
      return NextResponse.json({ error: "Invalid TMDB path" }, { status: 400 });
    }

    const upstreamUrl = new URL(`${TMDB_BASE_URL}/${joinedPath}`);
    request.nextUrl.searchParams.forEach((value, key) => {
      if (key !== "api_key") {
        upstreamUrl.searchParams.set(key, value);
      }
    });

    const bearerToken = process.env.TMDB_READ_ACCESS_TOKEN;
    const apiKey = process.env.TMDB_API_KEY;

    if (!bearerToken && !apiKey) {
      return NextResponse.json(
        { error: "TMDB credentials are not configured on the server." },
        { status: 500 }
      );
    }

    if (!bearerToken && apiKey) {
      upstreamUrl.searchParams.set("api_key", apiKey);
    }

    const headers: Record<string, string> = {
      Accept: "application/json",
    };

    if (bearerToken) {
      headers.Authorization = `Bearer ${bearerToken}`;
    }

    const response = await fetch(upstreamUrl.toString(), {
      headers,
      next: { revalidate: 300 },
    });

    const bodyText = await response.text();
    if (!response.ok) {
      return NextResponse.json(
        { error: "TMDB upstream error", status: response.status, details: bodyText },
        { status: response.status }
      );
    }

    return new NextResponse(bodyText, {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
      },
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to proxy TMDB request",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
