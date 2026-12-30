import { fetchChapterDetails } from "@/lib/mangahook";
import { ChapterReaderClient } from "@/components/koma/ChapterReaderClient";

export const revalidate = 300;

export default async function KomaChapterPage({
  params,
}: {
  params: Promise<{ id: string; ch: string }>;
}) {
  const { id, ch } = await params;
  const decodedId = decodeURIComponent(id);
  const decodedCh = decodeURIComponent(ch);

  try {
    const data = await fetchChapterDetails(decodedId, decodedCh);
    return (
      <ChapterReaderClient
        mangaId={decodedId}
        chapterId={decodedCh}
        data={data}
      />
    );
  } catch (err) {
    return (
      <ChapterReaderClient
        mangaId={decodedId}
        chapterId={decodedCh}
        data={null}
        errorMessage={
          err instanceof Error ? err.message : "Could not load chapter pages"
        }
      />
    );
  }
}