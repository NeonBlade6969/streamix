import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { HeroCarousel } from "@/components/media/HeroCarousel";
import { MediaRail } from "@/components/media/MediaRail";

export const revalidate = 300;

export default async function MoviesPage() {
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
      return (res.results || []).map((r) => ({ ...r, media_type: "movie" }));
    } catch {
      return [];
    }
  };

  const [trending, nowPlaying, topRated, action, thriller] = await Promise.all([
    safeResults("trending/movie/day"),
    safeResults("movie/now_playing"),
    safeResults("movie/top_rated"),
    safeResults("discover/movie", { with_genres: "28", sort_by: "popularity.desc" }),
    safeResults("discover/movie", { with_genres: "53", sort_by: "popularity.desc" }),
  ]);

  return (
    <div className="pb-14">
      <HeroCarousel items={trending} />
      <div className="mx-auto mt-10 max-w-[1440px] space-y-12 px-4 sm:px-6 lg:px-8">
        <MediaRail
          title="Trending Movies"
          subtitle="Today's most-streamed films"
          items={trending}
          forcedType="movie"
          viewAllHref="/streamix/discover?type=movie"
        />
        <MediaRail
          title="Now Playing"
          subtitle="Recent theatrical releases"
          items={nowPlaying}
          forcedType="movie"
        />
        <MediaRail
          title="Top Rated Cinema"
          subtitle="All-time audience and critic favorites"
          items={topRated}
          forcedType="movie"
          showRank
        />
        <MediaRail
          title="High-Octane Action"
          items={action}
          forcedType="movie"
          viewAllHref="/streamix/discover?type=movie&genre=28"
        />
        <MediaRail
          title="Suspense & Thriller"
          items={thriller}
          forcedType="movie"
          viewAllHref="/streamix/discover?type=movie&genre=53"
        />
      </div>
    </div>
  );
}
