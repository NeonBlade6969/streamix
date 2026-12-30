import { fetchMangaDetail } from "@/lib/mangahook";
import { MangaDetailClient } from "@/components/koma/MangaDetailClient";

export const revalidate = 300;

export default async function KomaMangaDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const decodedId = decodeURIComponent(id);

  try {
    const detail = await fetchMangaDetail(decodedId);
    return <MangaDetailClient mangaId={decodedId} detail={detail} />;
  } catch (err) {
    return (
      <MangaDetailClient
        mangaId={decodedId}
        detail={null}
        errorMessage={
          err instanceof Error ? err.message : "Could not load manga details"
        }
      />
    );
  }
}