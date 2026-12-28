import { StreamBetterOutboundCommand, UnifiedPlayerEvent } from "./types";

const STREAMBETTER_ORIGIN = "https://streambetter.homes";

export function sendStreamBetterCommand(
  iframe: HTMLIFrameElement | null,
  command: StreamBetterOutboundCommand
): boolean {
  if (!iframe?.contentWindow) return false;
  try {
    iframe.contentWindow.postMessage(command, STREAMBETTER_ORIGIN);
    return true;
  } catch {
    return false;
  }
}

export function parseProviderMessage(
  event: MessageEvent,
  frembedOrigin = "https://frembed.blog"
): UnifiedPlayerEvent | null {
  if (!event.data || typeof event.data !== "object") return null;

  const origin = event.origin;
  const payload = event.data as Record<string, unknown>;

  if (origin === "https://vidlink.pro") {
    const msgType = payload.type;
    if (msgType === "MEDIA_DATA") {
      const data = (payload.data || payload) as Record<string, unknown>;
      const watched = Number(data.progress?.valueOf?.() ?? (data as { watched?: number }).watched ?? 0);
      const duration = Number((data as { duration?: number }).duration ?? 0);
      return {
        providerId: "vidlink",
        type: "media_data",
        currentTime: Number.isFinite(watched) ? watched : undefined,
        duration: Number.isFinite(duration) ? duration : undefined,
        tmdbId: data.id ? Number(data.id) : undefined,
        raw: payload,
      };
    }

    if (msgType === "PLAYER_EVENT") {
      const data = (payload.data || payload) as Record<string, unknown>;
      const ev = String(data.event || data.type || "").toLowerCase();
      const mappedType =
        ev === "play"
          ? "play"
          : ev === "pause"
            ? "pause"
            : ev === "seeked"
              ? "seeked"
              : ev === "ended"
                ? "ended"
                : "timeupdate";

      return {
        providerId: "vidlink",
        type: mappedType,
        currentTime: data.currentTime !== undefined ? Number(data.currentTime) : undefined,
        duration: data.duration !== undefined ? Number(data.duration) : undefined,
        tmdbId: data.mtmdbId !== undefined ? Number(data.mtmdbId) : undefined,
        mediaType:
          data.mediaType === "tv" || data.mediaType === "movie"
            ? data.mediaType
            : undefined,
        season: data.season !== undefined ? Number(data.season) : undefined,
        episode: data.episode !== undefined ? Number(data.episode) : undefined,
        raw: payload,
      };
    }
  }

  if (origin === STREAMBETTER_ORIGIN) {
    if (payload.type === "streambetter:progress") {
      const state = String(payload.state || "").toLowerCase();
      const mappedType =
        state === "ended"
          ? "ended"
          : state === "paused"
            ? "pause"
            : state === "playing"
              ? "play"
              : "timeupdate";

      return {
        providerId: "streambetter",
        type: mappedType,
        currentTime: payload.currentTime !== undefined ? Number(payload.currentTime) : undefined,
        duration: payload.duration !== undefined ? Number(payload.duration) : undefined,
        tmdbId: payload.tmdbId !== undefined ? Number(payload.tmdbId) : undefined,
        season: payload.season !== undefined ? Number(payload.season) : undefined,
        episode: payload.episode !== undefined ? Number(payload.episode) : undefined,
        raw: payload,
      };
    }
  }

  if (origin === "https://vaplayer.ru" || origin === "https://vidapi.ru") {
    if (payload.type === "PLAYER_EVENT" || payload.event === "PLAYER_EVENT") {
      const data = ((payload.data as Record<string, unknown>) || payload) as Record<string, unknown>;
      const status = String(data.player_status || data.status || "").toLowerCase();
      const mappedType =
        status === "completed" || status === "ended"
          ? "ended"
          : status === "paused" || status === "pause"
            ? "pause"
            : status === "seeked"
              ? "seeked"
              : status === "playing" || status === "play"
                ? "play"
                : data.quality
                  ? "quality"
                  : "timeupdate";

      return {
        providerId: "vidapi",
        type: mappedType,
        currentTime:
          data.player_progress !== undefined ? Number(data.player_progress) : undefined,
        duration:
          data.player_duration !== undefined ? Number(data.player_duration) : undefined,
        quality: data.quality ? String(data.quality) : undefined,
        availableQualities: Array.isArray(data.availableQualities)
          ? data.availableQualities.map(String)
          : undefined,
        raw: payload,
      };
    }
  }

  const cleanFrembedOrigin = frembedOrigin.replace(/\/+$/, "");
  if (origin === cleanFrembedOrigin || origin === "https://frembed.blog") {
    if (payload.type === "episode_change") {
      return {
        providerId: "frembed",
        type: "episode_change",
        season: payload.season !== undefined ? Number(payload.season) : undefined,
        episode: payload.episode !== undefined ? Number(payload.episode) : undefined,
        raw: payload,
      };
    }
  }

  return null;
}
