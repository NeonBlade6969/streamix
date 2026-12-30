import { NextRequest, NextResponse } from "next/server";
import { fetchMangaList } from "@/lib/mangahook";

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const page = parseInt(sp.get("page") || "1", 10) || 1;
  const category = sp.get("category") || "all";
  const type = sp.get("type") || "newest";
  const state = sp.get("state") || "all";

  try {
    const data = await fetchMangaList({ page, category, type, state });
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to fetch manga list",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
