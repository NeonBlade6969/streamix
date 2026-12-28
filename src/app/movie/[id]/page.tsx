import { notFound } from "next/navigation";
import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbMovieDetail } from "@/types/media";
import { DetailView } from "@/components/media/DetailView";

export const revalidate = 300;

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  try {
    const detail = await serverTmdbFetch<TmdbMovieDetail>(
      `movie/${id}`,
      {
        append_to_response:
          "videos,credits,images,recommendations,similar,external_ids",
        include_image_language: "en,null",
      },
      300
    );

    return <DetailView mediaType="movie" detail={detail} />;
  } catch {
    notFound();
  }
}
