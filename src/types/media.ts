export type MediaType = "movie" | "tv" | "anime" | "live";

export type ProviderId =
  | "vidlink"
  | "nexstream"
  | "streambetter"
  | "vidapi"
  | "vidsrc"
  | "vidcore"
  | "primesrc"
  | "superembed"
  | "2embed"
  | "frembed"
  | "embedmovies";

export interface TmdbGenre {
  id: number;
  name: string;
}

export interface TmdbMediaItem {
  id: number;
  media_type?: "movie" | "tv" | "person";
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  profile_path?: string | null;
  vote_average: number;
  vote_count: number;
  popularity: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  origin_country?: string[];
  original_language?: string;
  adult?: boolean;
  known_for_department?: string;
  known_for?: TmdbMediaItem[];
}

export interface TmdbPagedResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface TmdbVideo {
  id: string;
  key: string;
  name: string;
  site: string;
  size: number;
  type: string;
  official: boolean;
}

export interface TmdbImage {
  file_path: string;
  width: number;
  height: number;
  iso_639_1: string | null;
  vote_average: number;
}

export interface TmdbCastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
  known_for_department?: string;
}

export interface TmdbCrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface TmdbProductionEntity {
  id: number;
  name: string;
  logo_path: string | null;
  origin_country?: string;
}

export interface TmdbSeasonSummary {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  season_number: number;
  episode_count: number;
  air_date: string | null;
}

export interface TmdbEpisode {
  id: number;
  name: string;
  overview: string;
  still_path: string | null;
  episode_number: number;
  season_number: number;
  air_date: string | null;
  runtime: number | null;
  vote_average: number;
}

export interface TmdbSeasonDetail {
  id: number;
  name: string;
  overview: string;
  season_number: number;
  poster_path: string | null;
  episodes: TmdbEpisode[];
}

export interface TmdbMovieDetail {
  id: number;
  imdb_id?: string | null;
  title: string;
  original_title: string;
  tagline: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  runtime: number | null;
  vote_average: number;
  vote_count: number;
  genres: TmdbGenre[];
  production_companies: TmdbProductionEntity[];
  belongs_to_collection: {
    id: number;
    name: string;
    poster_path: string | null;
    backdrop_path: string | null;
  } | null;
  original_language: string;
  status: string;
  budget: number;
  revenue: number;
  adult?: boolean;
  videos?: { results: TmdbVideo[] };
  credits?: { cast: TmdbCastMember[]; crew: TmdbCrewMember[] };
  images?: { logos: TmdbImage[]; backdrops: TmdbImage[] };
  recommendations?: TmdbPagedResponse<TmdbMediaItem>;
  similar?: TmdbPagedResponse<TmdbMediaItem>;
  external_ids?: { imdb_id: string | null };
}

export interface TmdbTvDetail {
  id: number;
  name: string;
  original_name: string;
  tagline: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  first_air_date: string;
  last_air_date: string;
  episode_run_time: number[];
  number_of_seasons: number;
  number_of_episodes: number;
  seasons: TmdbSeasonSummary[];
  vote_average: number;
  vote_count: number;
  genres: TmdbGenre[];
  networks: TmdbProductionEntity[];
  production_companies: TmdbProductionEntity[];
  origin_country: string[];
  original_language: string;
  status: string;
  adult?: boolean;
  videos?: { results: TmdbVideo[] };
  credits?: { cast: TmdbCastMember[]; crew: TmdbCrewMember[] };
  images?: { logos: TmdbImage[]; backdrops: TmdbImage[] };
  recommendations?: TmdbPagedResponse<TmdbMediaItem>;
  similar?: TmdbPagedResponse<TmdbMediaItem>;
  external_ids?: { imdb_id: string | null; tvdb_id?: number | null };
}

export interface TmdbCollection {
  id: number;
  name: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  parts: TmdbMediaItem[];
}

export interface TmdbPersonDetail {
  id: number;
  name: string;
  biography: string;
  birthday: string | null;
  deathday: string | null;
  place_of_birth: string | null;
  known_for_department: string;
  profile_path: string | null;
  combined_credits?: {
    cast: (TmdbMediaItem & { character?: string })[];
    crew: (TmdbMediaItem & { job?: string })[];
  };
}

export interface LiveChannelItem {
  slug: string;
  category: "canal" | "jogo" | "evento";
  title: string;
  subtitle: string;
  league: string;
  status: "live" | "upcoming";
  fonte?: string;
  featured?: boolean;
}

export interface ContinueWatchingItem {
  id: number;
  mediaType: "movie" | "tv" | "anime";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  progressSeconds: number;
  durationSeconds: number;
  progressPercent: number;
  providerId: ProviderId;
  updatedAt: number;
}

export interface UserLibraryItem {
  id: number;
  mediaType: "movie" | "tv" | "anime";
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  voteAverage?: number;
  releaseDate?: string;
  genres?: string[];
  addedAt: number;
}

export interface CustomCollection {
  id: string;
  name: string;
  description?: string;
  items: UserLibraryItem[];
  createdAt: number;
  updatedAt: number;
}

export interface WatchHistoryEntry {
  id: number;
  mediaType: "movie" | "tv" | "anime";
  title: string;
  posterPath: string | null;
  season?: number;
  episode?: number;
  genres?: string[];
  durationSeconds?: number;
  watchedAt: number;
}
