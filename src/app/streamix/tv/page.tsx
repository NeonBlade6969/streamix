import { serverTmdbFetch } from "@/lib/tmdb-server";
import { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { HeroCarousel } from "@/components/media/HeroCarousel";
import { MediaRail } from "@/components/media/MediaRail";

export const revalidate = 300;

export default async function TvShowsPage() {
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
      return (res.results || []).map((r) => ({ ...r, media_type: "tv" }));
    } catch {
      return [];
    }
  };

  const [trending, onTheAir, topRated, crime, scifi] = await Promise.all([
    safeResults("trending/tv/day"),
    safeResults("tv/on_the_air"),
    safeResults("tv/top_rated"),
    safeResults("discover/tv", { with_genres: "80", sort_by: "popularity.desc" }),
    safeResults("discover/tv", { with_genres: "10765", sort_by: "popularity.desc" }),
  ]);

  return (
    <div className="pb-14">
      <HeroCarousel items={trending} />
      <div className="mx-auto mt-10 max-w-[1440px] space-y-12 px-4 sm:px-6 lg:px-8">
        <MediaRail
          title="Trending Series"
          subtitle="Binge-worthy shows streaming now"
          items={trending}
          forcedType="tv"
          viewAllHref="/streamix/discover?type=tv"
        />
        <MediaRail
          title="Currently Airing"
          subtitle="New episodes weekly"
          items={onTheAir}
          forcedType="tv"
        />
        <MediaRail
          title="Top 10 Series"
          subtitle="Highest-rated television"
          items={topRated}
          forcedType="tv"
          showRank
        />
        <MediaRail
          title="Crime & Mystery"
          items={crime}
          forcedType="tv"
          viewAllHref="/streamix/discover?type=tv&genre=80"
        />
        <MediaRail
          title="Sci-Fi & Fantasy Worlds"
          items={scifi}
          forcedType="tv"
          viewAllHref="/streamix/discover?type=tv&genre=10765"
        />
      </div>
    </div>
  );
}
