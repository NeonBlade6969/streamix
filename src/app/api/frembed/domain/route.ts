import { NextResponse } from "next/server";

const FALLBACK_DOMAIN = "https://frembed.blog";

export async function GET() {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4500);

    const res = await fetch("https://frembed.blog/api/domain", {
      signal: controller.signal,
      next: { revalidate: 3600 },
      headers: {
        Accept: "application/json, text/plain",
        "User-Agent": "Streamix/1.0",
      },
    });
    clearTimeout(timeout);

    if (!res.ok) {
      return NextResponse.json(
        { domain: FALLBACK_DOMAIN, source: "fallback" },
        { status: 200, headers: { "Cache-Control": "public, s-maxage=3600" } }
      );
    }

    const raw = await res.text();
    let resolved = FALLBACK_DOMAIN;

    try {
      const parsed = JSON.parse(raw) as { domain?: string; url?: string };
      const candidate = parsed.domain || parsed.url;
      if (candidate) {
        resolved = candidate.startsWith("http") ? candidate : `https://${candidate}`;
      }
    } catch {
      const trimmed = raw.trim().replace(/^["']|["']$/g, "");
      if (trimmed.length > 3 && !trimmed.includes("<")) {
        resolved = trimmed.startsWith("http") ? trimmed : `https://${trimmed}`;
      }
    }

    resolved = resolved.replace(/\/+$/, "");

    return NextResponse.json(
      { domain: resolved, source: "live" },
      {
        status: 200,
        headers: {
          "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=7200",
        },
      }
    );
  } catch {
    return NextResponse.json(
      { domain: FALLBACK_DOMAIN, source: "fallback" },
      { status: 200, headers: { "Cache-Control": "public, s-maxage=300" } }
    );
  }
}
