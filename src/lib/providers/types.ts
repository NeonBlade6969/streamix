import { ProviderId } from "@/types/media";

export interface ProviderCapabilities {
  movie: boolean;
  tv: boolean;
  anime: boolean;
  live: boolean;
  twoWaySync: boolean;
  progressEvents: boolean;
  customSubtitles: boolean;
  resumeAt: boolean;
}

export interface ProviderBuildParams {
  mediaType: "movie" | "tv" | "anime" | "live";
  tmdbId?: number | string;
  imdbId?: string | null;
  malId?: number | null;
  season?: number;
  episode?: number;
  startAtSeconds?: number;
  animeAudio?: "sub" | "dub";
  vidlinkPlayer?: "default" | "jw";
  subtitleUrl?: string;
  subtitleLabel?: string;
  useFullSeries?: boolean;
  useVipSuperEmbed?: boolean;
  frembedDomain?: string;
  liveCategory?: "canal" | "jogo" | "evento";
  liveSlug?: string;
  liveFonte?: string;
  serverOrder?: string;
}

export interface ProviderDefinition {
  id: ProviderId;
  name: string;
  shortLabel: string;
  description: string;
  origin: string;
  badges: string[];
  capabilities: ProviderCapabilities;
  buildUrl: (params: ProviderBuildParams) => string;
}

export interface UnifiedPlayerEvent {
  providerId: ProviderId;
  type:
    | "play"
    | "pause"
    | "seeked"
    | "timeupdate"
    | "ended"
    | "media_data"
    | "episode_change"
    | "quality";
  currentTime?: number;
  duration?: number;
  tmdbId?: number;
  mediaType?: "movie" | "tv" | "anime";
  season?: number;
  episode?: number;
  quality?: string;
  availableQualities?: string[];
  raw?: unknown;
}

export type StreamBetterOutboundCommand =
  | { type: "streambetter:play" }
  | { type: "streambetter:pause" }
  | { type: "streambetter:toggle-play" }
  | { type: "streambetter:seek"; seconds: number }
  | { type: "streambetter:seek-by"; delta: number }
  | { type: "streambetter:volume-step"; delta: number };
