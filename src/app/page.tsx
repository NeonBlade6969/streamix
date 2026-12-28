import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { HomeDashboard } from "@/components/home/HomeDashboard";

export const revalidate = 300;

export default async function HomePage() {
  const safeResults = async (
    endpoint: string,
    params: Record<string, string | number> = {}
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

  const [
    trendingDay,
    trendingWeek,
    topRatedMovies,
    popularAnime,
    nowPlaying,
    sciFi,
  ] = await Promise.all([
    safeResults("trending/all/day"),
    safeResults("trending/all/week"),
    safeResults("discover/movie", {
      sort_by: "vote_average.desc",
      "vote_count.gte": 1800,
    }),
    safeResults("discover/tv", {
      with_genres: "16",
      with_original_language: "ja",
      sort_by: "popularity.desc",
    }),
    safeResults("movie/now_playing"),
    safeResults("discover/movie", {
      with_genres: "878",
      sort_by: "popularity.desc",
    }),
  ]);

  return (
    <HomeDashboard
      initialTrendingDay={trendingDay}
      initialTrendingWeek={trendingWeek}
      initialTopRatedMovies={topRatedMovies}
      initialPopularAnime={popularAnime}
      initialNowPlaying={nowPlaying}
      initialSciFi={sciFi}
    />
  );
}
