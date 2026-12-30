import { fetchMangaList, type MangaListResponse } from "@/lib/mangahook";
import { KomaHomeClient } from "@/components/koma/KomaHomeClient";

export const revalidate = 300;

export default async function KomaHomePage() {
  let initialData: MangaListResponse = {
    mangaList: [],
    metaData: {
      totalStories: 0,
      totalPages: 1,
      type: [
        { id: "newest", type: "Newest" },
        { id: "latest", type: "Latest" },
        { id: "topview", type: "Top View" },
      ],
      state: [
        { id: "all", type: "All" },
        { id: "Ongoing", type: "Ongoing" },
        { id: "Completed", type: "Completed" },
      ],
      category: [{ id: "all", type: "ALL" }],
    },
  };

  try {
    initialData = await fetchMangaList({ page: 1, type: "newest" });
  } catch {
    // Client will retry via /api/koma/mangaList
  }

  return <KomaHomeClient initialData={initialData} />;
}
