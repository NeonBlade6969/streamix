import {
  TmdbCollection,
  TmdbGenre,
  TmdbMediaItem,
  TmdbMovieDetail,
  TmdbPagedResponse,
  TmdbPersonDetail,
  TmdbSeasonDetail,
  TmdbTvDetail,
} from "@/types/media";

export type TmdbImageSize =
  | "w185"
  | "w300"
  | "w342"
  | "w500"
  | "w780"
  | "w1280"
  | "original";

export function tmdbImage(path: string | null | undefined, size: TmdbImageSize = "w500"): string {
  if (!path) return "/brand/streamix-banner.png";
  if (path.startsWith("http")) return path;
  return `https://image.tmdb.org/t/p/${size}${path}`;
}

export async function tmdbFetch<T>(
  path: string,
  params: Record<string, string | number | boolean | undefined> = {}
): Promise<T> {
  const cleanPath = path.replace(/^\/+/, "");
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== "") {
      query.set(key, String(value));
    }
  });
  const qs = query.toString();
  const url = `/api/tmdb/${cleanPath}${qs ? `?${qs}` : ""}`;

  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`TMDB proxy failed (${res.status})`);
  }
  return (await res.json()) as T;
}

export function isAnimeItem(item: Partial<TmdbMediaItem | TmdbTvDetail | TmdbMovieDetail>): boolean {
  const genreIds = "genre_ids" in item && Array.isArray(item.genre_ids)
    ? item.genre_ids
    : "genres" in item && Array.isArray(item.genres)
      ? item.genres.map((g) => g.id)
      : [];
  const hasAnimation = genreIds.includes(16);
  const lang = item.original_language;
  const countries = "origin_country" in item && Array.isArray(item.origin_country) ? item.origin_country : [];
  return hasAnimation && (lang === "ja" || countries.includes("JP"));
}

export function filterSafeItems<T extends { adult?: boolean }>(items: T[], safeMode: boolean): T[] {
  if (!safeMode) return items;
  return items.filter((item) => !item.adult);
}

export async function getTrending(
  mediaType: "all" | "movie" | "tv" = "all",
  timeWindow: "day" | "week" = "day"
) {
  return tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(`trending/${mediaType}/${timeWindow}`);
}

export async function getMovieDetail(id: number | string) {
  return tmdbFetch<TmdbMovieDetail>(`movie/${id}`, {
    append_to_response: "videos,credits,images,recommendations,similar,external_ids",
    include_image_language: "en,null",
  });
}

export async function getTvDetail(id: number | string) {
  return tmdbFetch<TmdbTvDetail>(`tv/${id}`, {
    append_to_response: "videos,credits,images,recommendations,similar,external_ids",
    include_image_language: "en,null",
  });
}

export async function getTvSeason(tvId: number | string, seasonNumber: number) {
  return tmdbFetch<TmdbSeasonDetail>(`tv/${tvId}/season/${seasonNumber}`);
}

export async function getCollection(collectionId: number | string) {
  return tmdbFetch<TmdbCollection>(`collection/${collectionId}`);
}

export async function getPersonDetail(personId: number | string) {
  return tmdbFetch<TmdbPersonDetail>(`person/${personId}`, {
    append_to_response: "combined_credits",
  });
}

export async function searchMulti(query: string, page = 1, includeAdult = false) {
  return tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>("search/multi", {
    query,
    page,
    include_adult: includeAdult,
  });
}

export async function discoverMedia(
  mediaType: "movie" | "tv",
  params: Record<string, string | number | boolean | undefined>
) {
  return tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(`discover/${mediaType}`, params);
}

export async function getGenres(mediaType: "movie" | "tv") {
  return tmdbFetch<{ genres: TmdbGenre[] }>(`genre/${mediaType}/list`);
}

export function getBestLogoPath(images?: { logos?: Array<{ file_path: string; iso_639_1: string | null }> }): string | null {
  const logos = images?.logos;
  if (!logos || logos.length === 0) return null;
  const english = logos.find((l) => l.iso_639_1 === "en");
  return (english || logos[0]).file_path;
}
