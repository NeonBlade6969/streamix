import { NextRequest, NextResponse } from "next/server";
import { fetchChapterDetails } from "@/lib/mangahook";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; ch: string }> }
) {
  const { id, ch } = await params;

  try {
    const data = await fetchChapterDetails(id, ch);
    return NextResponse.json(data);
  } catch (err) {
    return NextResponse.json(
      {
        error: "Failed to fetch chapter details",
        details: err instanceof Error ? err.message : "Unknown error",
      },
      { status: 502 }
    );
  }
}
