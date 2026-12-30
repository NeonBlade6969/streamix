import { NextRequest, NextResponse } from "next/server";
import { searchManga } from "@/lib/mangahook";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ query: string }> }
) {
  const { query } = await params;
  const page = parseInt(request.nextUrl.searchParams.get("page") || "1", 10) || 1;

  try {
    const data = await searchManga(decodeURIComponent(query), page);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to search manga",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
