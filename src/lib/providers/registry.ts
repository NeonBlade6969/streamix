import { ProviderId } from "@/types/media";
import { ProviderBuildParams, ProviderDefinition } from "./types";

function cleanSeconds(seconds?: number): number {
  if (!seconds || !Number.isFinite(seconds) || seconds < 0) return 0;
  return Math.floor(seconds);
}

export function buildStreamBetterTrailingSlashMirror(urlStr: string): string {
  try {
    const parsed = new URL(urlStr);
    if (!parsed.pathname.endsWith("/")) {
      parsed.pathname = `${parsed.pathname}/`;
    }
    return parsed.toString();
  } catch {
    return urlStr.endsWith("/") ? urlStr : `${urlStr}/`;
  }
}

export const PROVIDERS: ProviderDefinition[] = [
  {
    id: "vidlink",
    name: "VidLink",
    shortLabel: "VidLink",
    description: "Default branded player with JWPlayer option, progress sync, and MAL Anime support.",
    origin: "https://vidlink.pro",
    badges: ["4K", "Sync", "Sub/Dub", "MAL"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: true,
      customSubtitles: true,
      resumeAt: true,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const start = cleanSeconds(p.startAtSeconds);
      let basePath = `https://vidlink.pro/movie/${p.tmdbId ?? ""}`;
      if (p.mediaType === "anime" && p.malId) {
        basePath = `https://vidlink.pro/anime/${p.malId}/${p.episode || 1}/${p.animeAudio || "sub"}`;
      } else if (p.mediaType === "tv" || p.mediaType === "anime") {
        basePath = `https://vidlink.pro/tv/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`;
      }

      const url = new URL(basePath);
      if (p.mediaType === "anime" && p.malId) {
        url.searchParams.set("fallback", "true");
      }
      url.searchParams.set("primaryColor", "7C3AED");
      url.searchParams.set("secondaryColor", "2E1065");
      url.searchParams.set("iconColor", "FFFFFF");
      url.searchParams.set("icons", "vid");
      url.searchParams.set("title", "true");
      url.searchParams.set("poster", "true");
      url.searchParams.set("autoplay", "true");
      url.searchParams.set("nextbutton", "true");
      if (start > 0) url.searchParams.set("startAt", String(start));
      if (p.vidlinkPlayer === "jw") url.searchParams.set("player", "jw");
      if (p.subtitleUrl) {
        url.searchParams.set("sub_file", p.subtitleUrl);
        url.searchParams.set("sub_label", p.subtitleLabel || "Custom Subtitles");
      }
      return url.toString();
    },
  },
  {
    id: "nexstream",
    name: "NexStream",
    shortLabel: "NexStream",
    description: "Dedicated high-speed API-authenticated player via CodeSpecters.",
    origin: "https://api.codespecters.com",
    badges: ["API Key", "HD/4K", "Fast"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: false,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const isTv = p.mediaType === "tv" || p.mediaType === "anime";
      const path = isTv
        ? `https://api.codespecters.com/embed/tv/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`
        : `https://api.codespecters.com/embed/movie/${p.tmdbId ?? ""}`;
      return path;
    },
  },
  {
    id: "streambetter",
    name: "StreamBetter",
    shortLabel: "StreamBetter",
    description: "Two-way Watch Together control, Live TV/Sports, and automatic 451 mirror fallback.",
    origin: "https://streambetter.homes",
    badges: ["2-Way Sync", "Live", "Fast"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: true,
      twoWaySync: true,
      progressEvents: true,
      customSubtitles: false,
      resumeAt: true,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const start = cleanSeconds(p.startAtSeconds);
      if (p.mediaType === "live") {
        const category = p.liveCategory || "canal";
        const slug = encodeURIComponent(p.liveSlug || "espn");
        const url = new URL(`https://streambetter.homes/${category}/${slug}`);
        if (p.liveFonte) {
          url.searchParams.set("fonte", p.liveFonte);
        }
        return url.toString();
      }

      const path =
        p.mediaType === "tv" || p.mediaType === "anime"
          ? `https://streambetter.homes/tv/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`
          : `https://streambetter.homes/movie/${p.tmdbId ?? ""}`;
      const url = new URL(path);
      if (start > 0) url.searchParams.set("start", String(start));
      if (p.liveFonte) url.searchParams.set("fonte", p.liveFonte);
      return url.toString();
    },
  },
  {
    id: "vidapi",
    name: "VidAPI",
    shortLabel: "VidAPI",
    description: "Multi-quality player with quality selector telemetry and custom subtitle support.",
    origin: "https://vaplayer.ru",
    badges: ["HD/4K", "Sync", "Subs"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: true,
      customSubtitles: true,
      resumeAt: true,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const id = p.tmdbId ?? p.imdbId ?? "";
      const path =
        p.mediaType === "tv" || p.mediaType === "anime"
          ? `https://vaplayer.ru/embed/tv/${id}/${p.season || 1}/${p.episode || 1}`
          : `https://vaplayer.ru/embed/movie/${id}`;
      const url = new URL(path);
      url.searchParams.set("primaryColor", "#7C3AED");
      url.searchParams.set("autoplay", "1");
      const start = cleanSeconds(p.startAtSeconds);
      if (start > 0) url.searchParams.set("resumeAt", String(start));
      url.searchParams.set("ds_lang", "en");
      if (p.subtitleUrl) {
        url.searchParams.set("sub_url", p.subtitleUrl);
        url.searchParams.set("sub_label", p.subtitleLabel || "Custom");
        url.searchParams.set("sub_lang", "en");
        url.searchParams.set("sub_default", "true");
      }
      return url.toString();
    },
  },
  {
    id: "vidsrc",
    name: "VidSrc",
    shortLabel: "VidSrc",
    description: "Reliable multi-source mirror supporting external sub.info subtitle descriptors.",
    origin: "https://vidsrc.mov",
    badges: ["Fast", "Subs", "Mirror"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: true,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const id = p.tmdbId ?? p.imdbId ?? "";
      const path =
        p.mediaType === "tv" || p.mediaType === "anime"
          ? `https://vidsrc.mov/embed/tv/${id}/${p.season || 1}/${p.episode || 1}`
          : `https://vidsrc.mov/embed/movie/${id}`;
      const url = new URL(path);
      if (p.subtitleUrl) {
        url.searchParams.set(
          "sub.info",
          JSON.stringify({
            url: p.subtitleUrl,
            label: p.subtitleLabel || "Custom",
            lang: "en",
          })
        );
      }
      return url.toString();
    },
  },
  {
    id: "vidcore",
    name: "VidCore",
    shortLabel: "VidCore",
    description: "Sleek themed embed with fast startup and low-latency stream routing.",
    origin: "https://vidcore.org",
    badges: ["Themed", "Fast"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: false,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const path =
        p.mediaType === "tv" || p.mediaType === "anime"
          ? `https://vidcore.org/embed/tv/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`
          : `https://vidcore.org/embed/movie/${p.tmdbId ?? ""}`;
      const url = new URL(path);
      url.searchParams.set("theme", "7C3AED");
      url.searchParams.set("autoplay", "true");
      return url.toString();
    },
  },
  {
    id: "primesrc",
    name: "PrimeSrc",
    shortLabel: "PrimeSrc",
    description: "Pre-checked server matrix with automatic fallback and resume timestamping.",
    origin: "https://primesrc.me",
    badges: ["Verified", "Fallback"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: false,
      resumeAt: true,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const isTv = p.mediaType === "tv" || p.mediaType === "anime";
      const url = new URL(
        isTv ? "https://primesrc.me/embed/tv" : "https://primesrc.me/embed/movie"
      );
      url.searchParams.set("tmdb", String(p.tmdbId ?? ""));
      if (isTv) {
        url.searchParams.set("season", String(p.season || 1));
        url.searchParams.set("episode", String(p.episode || 1));
      }
      url.searchParams.set("fallback", "true");
      const start = cleanSeconds(p.startAtSeconds);
      if (start > 0) url.searchParams.set("startAt", String(start));
      if (p.serverOrder) url.searchParams.set("serverOrder", p.serverOrder);
      return url.toString();
    },
  },
  {
    id: "superembed",
    name: "SuperEmbed",
    shortLabel: "MultiEmbed",
    description: "VIP directstream when available with automatic MultiEmbed standard fallback.",
    origin: "https://multiembed.mov",
    badges: ["VIP", "Subs"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: true,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const useVip = p.useVipSuperEmbed !== false;
      const base = useVip
        ? "https://multiembed.mov/directstream.php"
        : "https://multiembed.mov/";
      const url = new URL(base);
      url.searchParams.set("video_id", String(p.tmdbId ?? ""));
      url.searchParams.set("tmdb", "1");
      if (p.mediaType === "tv" || p.mediaType === "anime") {
        url.searchParams.set("s", String(p.season || 1));
        url.searchParams.set("e", String(p.episode || 1));
      }
      if (useVip && p.subtitleUrl) {
        url.searchParams.set("sub_url", p.subtitleUrl);
        url.searchParams.set("sub_label", p.subtitleLabel || "Custom");
      }
      return url.toString();
    },
  },
  {
    id: "2embed",
    name: "2Embed",
    shortLabel: "2Embed",
    description: "Classic multi-mirror embed with optional full-series episode drawer.",
    origin: "https://www.2embed.cc",
    badges: ["Multi-Host", "Series"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: false,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      if (p.mediaType === "tv" || p.mediaType === "anime") {
        if (p.useFullSeries) {
          return `https://www.2embed.cc/embedtvfull/${p.tmdbId ?? ""}`;
        }
        return `https://www.2embed.cc/embedtv/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`;
      }
      return `https://www.2embed.cc/embed/${p.tmdbId ?? ""}`;
    },
  },
  {
    id: "frembed",
    name: "Frembed",
    shortLabel: "Frembed",
    description: "Multi-audio VF / VOSTFR / VO streams with dynamic domain resolution.",
    origin: "https://frembed.blog",
    badges: ["VF", "VOSTFR", "VO"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: true,
      customSubtitles: false,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      const base = (p.frembedDomain || "https://frembed.blog").replace(/\/+$/, "");
      if (p.mediaType === "tv" || p.mediaType === "anime") {
        const url = new URL(`${base}/embed/serie/${p.tmdbId ?? ""}`);
        url.searchParams.set("sa", String(p.season || 1));
        url.searchParams.set("epi", String(p.episode || 1));
        return url.toString();
      }
      return `${base}/embed/movie/${p.tmdbId ?? ""}`;
    },
  },
  {
    id: "embedmovies",
    name: "EmbedMovies",
    shortLabel: "EmbedMovies",
    description: "Lightweight backup mirror for films and series.",
    origin: "https://myembed.shop",
    badges: ["Backup", "HD"],
    capabilities: {
      movie: true,
      tv: true,
      anime: true,
      live: false,
      twoWaySync: false,
      progressEvents: false,
      customSubtitles: false,
      resumeAt: false,
    },
    buildUrl: (p: ProviderBuildParams) => {
      if (p.mediaType === "tv" || p.mediaType === "anime") {
        return `https://myembed.shop/serie/${p.tmdbId ?? ""}/${p.season || 1}/${p.episode || 1}`;
      }
      return `https://myembed.shop/filme/${p.tmdbId ?? ""}`;
    },
  },
];

export const PROVIDER_MAP: Record<ProviderId, ProviderDefinition> = PROVIDERS.reduce(
  (acc, provider) => {
    acc[provider.id] = provider;
    return acc;
  },
  {} as Record<ProviderId, ProviderDefinition>
);

export function getProviderById(id: ProviderId): ProviderDefinition {
  return PROVIDER_MAP[id] || PROVIDERS[0];
}

export function getProvidersForMedia(mediaType: "movie" | "tv" | "anime" | "live"): ProviderDefinition[] {
  return PROVIDERS.filter((p) => p.capabilities[mediaType]);
}

export function getNextFailoverProvider(
  currentId: ProviderId,
  mediaType: "movie" | "tv" | "anime" | "live"
): ProviderDefinition {
  const compatible = getProvidersForMedia(mediaType);
  if (compatible.length === 0) return PROVIDERS[0];
  const idx = compatible.findIndex((p) => p.id === currentId);
  return compatible[(idx + 1) % compatible.length];
}
