import { NextRequest, NextResponse } from "next/server";
import { fetchMangaDetail } from "@/lib/mangahook";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  try {
    const data = await fetchMangaDetail(id);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to fetch manga detail",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
