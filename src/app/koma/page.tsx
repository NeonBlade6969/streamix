import {
  fetchMangaList,
  MANGA_CATEGORIES,
  MANGA_STATES,
  MANGA_TYPES,
  type MangaListResponse,
} from "@/lib/mangahook";
import { KomaHomeClient } from "@/components/koma/KomaHomeClient";

export const revalidate = 300;

export default async function KomaHomePage() {
  let initialData: MangaListResponse = {
    mangaList: [],
    metaData: {
      totalStories: 0,
      totalPages: 1,
      type: MANGA_TYPES,
      state: MANGA_STATES,
      category: MANGA_CATEGORIES,
    },
  };

  try {
    initialData = await fetchMangaList({ page: 1, type: "newest" });
  } catch {
    // Client will fetch /api/koma/mangaList when initialData.mangaList is empty
  }

  return <KomaHomeClient initialData={initialData} />;
}
