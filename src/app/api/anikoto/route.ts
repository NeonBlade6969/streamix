import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const pathParam = request.nextUrl.searchParams.get("path") || "";
  const cleanPath = pathParam.replace(/^\/+/, "");
  const targetUrl = `https://anikotoapi.site/${cleanPath}`;

  try {
    const upstream = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0",
        Accept: "application/json",
      },
      next: { revalidate: 120 },
    });

    const text = await upstream.text();
    return new NextResponse(text, {
      status: upstream.status,
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
      },
    });
  } catch (err) {
    return NextResponse.json(
      {
        error: "Upstream Anikoto request failed",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
