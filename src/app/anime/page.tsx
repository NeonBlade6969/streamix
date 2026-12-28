import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { AnimeHubClient } from "@/components/hubs/AnimeHubClient";

export const revalidate = 300;

export default async function AnimePage() {
  const safeResults = async (
    endpoint: string,
    params: Record<string, string | number>
  ): Promise<TmdbMediaItem[]> => {
    try {
      const res = await serverTmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(
        endpoint,
        params,
        300
      );
      return res.results || [];
    } catch {
      return [];
    }
  };

  const [popular, topRated, movies] = await Promise.all([
    safeResults("discover/tv", {
      with_genres: "16",
      with_original_language: "ja",
      sort_by: "popularity.desc",
    }),
    safeResults("discover/tv", {
      with_genres: "16",
      with_original_language: "ja",
      sort_by: "vote_average.desc",
      "vote_count.gte": 300,
    }),
    safeResults("discover/movie", {
      with_genres: "16",
      with_original_language: "ja",
      sort_by: "popularity.desc",
    }),
  ]);

  return (
    <AnimeHubClient
      initialPopular={popular}
      initialTopRated={topRated}
      initialMovies={movies}
    />
  );
}
