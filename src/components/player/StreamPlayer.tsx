"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  RefreshCw,
  Subtitles,
  Tv,
  Maximize2,
  Sparkles,
  EyeOff,
  Monitor,
  SkipForward,
  SkipBack,
  Users,
  Play,
  X,
  CheckCircle2,
  AlertCircle,
  PanelRightOpen,
} from "lucide-react";
import {
  buildStreamBetterTrailingSlashMirror,
  getNextFailoverProvider,
  getProviderById,
  getProvidersForMedia,
} from "@/lib/providers/registry";
import {
  parseProviderMessage,
  sendStreamBetterCommand,
} from "@/lib/providers/events";
import { ProviderId, TmdbEpisode } from "@/types/media";
import { useStreamixStore, useUiStore, ViewingMode } from "@/store/useStreamixStore";
import { cn, generateRoomCode } from "@/lib/utils";
import { tmdbImage } from "@/lib/tmdb";
import { useWatchParty } from "@/hooks/useWatchParty";
import { WatchPartySidebar } from "./WatchPartySidebar";
import { ReactionSvg } from "@/components/ui/BrandIcons";

interface StreamPlayerProps {
  mediaType: "movie" | "tv" | "anime" | "live";
  tmdbId?: number;
  imdbId?: string | null;
  malId?: number | null;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  season?: number;
  episode?: number;
  episodeTitle?: string;
  nextEpisode?: TmdbEpisode | null;
  hasPrevEpisode?: boolean;
  initialStartSeconds?: number;
  initialProvider?: ProviderId;
  initialRoomCode?: string | null;
  liveCategory?: "canal" | "jogo" | "evento";
  liveSlug?: string;
  liveFonte?: string;
  onEpisodeChange?: (season: number, episode: number) => void;
  onRemoteNavigate?: (payload: {
    mediaType: "movie" | "tv" | "anime";
    tmdbId: number;
    season?: number;
    episode?: number;
    providerId: ProviderId;
  }) => void;
  onRoomChange?: (roomCode: string | null) => void;
}

export function StreamPlayer({
  mediaType,
  tmdbId,
  imdbId,
  malId,
  title,
  posterPath,
  backdropPath,
  season = 1,
  episode = 1,
  episodeTitle,
  nextEpisode,
  hasPrevEpisode = false,
  initialStartSeconds = 0,
  initialProvider,
  initialRoomCode = null,
  liveCategory,
  liveSlug,
  liveFonte,
  onEpisodeChange,
  onRemoteNavigate,
  onRoomChange,
}: StreamPlayerProps) {
  const {
    preferences,
    updatePreferences,
    upsertContinueWatching,
    markEpisodeWatched,
    recordWatchHistory,
  } = useStreamixStore();
  const { pushToast } = useUiStore();

  const compatibleProviders = useMemo(
    () => getProvidersForMedia(mediaType),
    [mediaType]
  );

  const defaultCompatible = useMemo(() => {
    if (mediaType === "live") return "streambetter" as ProviderId;
    if (
      initialProvider &&
      compatibleProviders.some((p) => p.id === initialProvider)
    ) {
      return initialProvider;
    }
    if (compatibleProviders.some((p) => p.id === preferences.defaultProvider)) {
      return preferences.defaultProvider;
    }
    return compatibleProviders[0]?.id || "vidlink";
  }, [compatibleProviders, initialProvider, mediaType, preferences.defaultProvider]);

  const [activeProviderId, setActiveProviderId] =
    useState<ProviderId>(defaultCompatible);
  const [startAtOverride, setStartAtOverride] = useState<number>(initialStartSeconds);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [subtitlePopoverOpen, setSubtitlePopoverOpen] = useState(false);
  const [subtitleUrlInput, setSubtitleUrlInput] = useState("");
  const [subtitleLabelInput, setSubtitleLabelInput] = useState("English");
  const [appliedSubtitle, setAppliedSubtitle] = useState<{
    url: string;
    label: string;
  } | null>(null);
  const [useFullSeries, setUseFullSeries] = useState(false);

  // Provider auxiliary checks
  const [frembedDomain, setFrembedDomain] = useState("https://frembed.blog");
  const [primeSrcCount, setPrimeSrcCount] = useState<number | null>(null);
  const [superEmbedVip, setSuperEmbedVip] = useState<boolean>(true);
  const [nexStreamUrl, setNexStreamUrl] = useState<string | null>(null);
  const [streamBetterMirrorUrl, setStreamBetterMirrorUrl] = useState<string | null>(
    null
  );

  // Playback telemetry & Auto-Next
  const [currentTime, setCurrentTime] = useState(initialStartSeconds);
  const [duration, setDuration] = useState(0);
  const [autoNextSeconds, setAutoNextSeconds] = useState<number | null>(null);

  // Watch Party state
  const [roomCode, setRoomCode] = useState<string | null>(initialRoomCode);
  const [partySidebarOpen, setPartySidebarOpen] = useState(Boolean(initialRoomCode));

  const iframeRef = useRef<HTMLIFrameElement>(null);
  const isRemoteUpdateRef = useRef(false);
  const lastBroadcastTimeRef = useRef(0);
  const lastPlaybackStateRef = useRef<"playing" | "paused">("paused");

  useEffect(() => {
    setActiveProviderId(defaultCompatible);
  }, [defaultCompatible]);

  useEffect(() => {
    setStartAtOverride(initialStartSeconds);
    setCurrentTime(initialStartSeconds);
    setAutoNextSeconds(null);
  }, [tmdbId, season, episode, initialStartSeconds]);

  // Fetch dynamic Frembed domain (server-cached for 1 hour)
  useEffect(() => {
    if (activeProviderId !== "frembed") return;
    fetch("/api/frembed/domain")
      .then((r) => r.json())
      .then((data: { domain?: string }) => {
        if (data.domain) setFrembedDomain(data.domain);
      })
      .catch(() => {});
  }, [activeProviderId]);

  // Pre-check PrimeSrc available servers
  useEffect(() => {
    if (!tmdbId || mediaType === "live") return;
    const type = mediaType === "movie" ? "movie" : "tv";
    const params = new URLSearchParams({ type, tmdb: String(tmdbId) });
    if (type === "tv") {
      params.set("season", String(season));
      params.set("episode", String(episode));
    }
    fetch(`/api/providers/primesrc?${params.toString()}`)
      .then((r) => r.json())
      .then((data: { servers?: unknown[] }) => {
        setPrimeSrcCount(Array.isArray(data.servers) ? data.servers.length : 0);
      })
      .catch(() => setPrimeSrcCount(null));
  }, [tmdbId, mediaType, season, episode]);

  // Pre-check SuperEmbed VIP availability
  useEffect(() => {
    if (activeProviderId !== "superembed" || !tmdbId || mediaType === "live") return;
    const params = new URLSearchParams({ video_id: String(tmdbId) });
    if (mediaType !== "movie") {
      params.set("s", String(season));
      params.set("e", String(episode));
    }
    fetch(`/api/providers/superembed-check?${params.toString()}`)
      .then((r) => r.json())
      .then((data: { vipAvailable?: boolean }) => {
        setSuperEmbedVip(Boolean(data.vipAvailable));
      })
      .catch(() => setSuperEmbedVip(true));
  }, [activeProviderId, tmdbId, mediaType, season, episode]);

  // Resolve NexStream signed embed URL server-side (keeps NEXSTREAM_API_KEY out of client JS)
  useEffect(() => {
    if (!tmdbId || mediaType === "live") {
      setNexStreamUrl(null);
      return;
    }
    const params = new URLSearchParams({
      mediaType,
      tmdbId: String(tmdbId),
      season: String(season),
      episode: String(episode),
    });
    fetch(`/api/providers/nexstream?${params.toString()}`)
      .then((r) => r.json())
      .then((data: { embedUrl?: string }) => {
        if (data.embedUrl) setNexStreamUrl(data.embedUrl);
      })
      .catch(() => setNexStreamUrl(null));
  }, [tmdbId, mediaType, season, episode]);

  const activeProvider = getProviderById(activeProviderId);

  const builtEmbedUrl = useMemo(() => {
    return activeProvider.buildUrl({
      mediaType,
      tmdbId,
      imdbId,
      malId,
      season,
      episode,
      startAtSeconds: startAtOverride,
      animeAudio: preferences.animeAudio,
      vidlinkPlayer: preferences.vidlinkPlayer,
      subtitleUrl: appliedSubtitle?.url,
      subtitleLabel: appliedSubtitle?.label,
      useFullSeries,
      useVipSuperEmbed: superEmbedVip,
      frembedDomain,
      liveCategory,
      liveSlug,
      liveFonte,
    });
  }, [
    activeProvider,
    mediaType,
    tmdbId,
    imdbId,
    malId,
    season,
    episode,
    startAtOverride,
    preferences.animeAudio,
    preferences.vidlinkPlayer,
    appliedSubtitle,
    useFullSeries,
    superEmbedVip,
    frembedDomain,
    liveCategory,
    liveSlug,
    liveFonte,
  ]);

  // Mandatory StreamBetter 451 Edge-Block HEAD Probe Fallback
  useEffect(() => {
    setStreamBetterMirrorUrl(null);
    if (activeProviderId !== "streambetter") return;

    let cancelled = false;
    fetch(builtEmbedUrl, { method: "HEAD", mode: "cors", cache: "no-store" })
      .then((r) => {
        if (!cancelled && !r.ok) {
          setStreamBetterMirrorUrl(
            buildStreamBetterTrailingSlashMirror(builtEmbedUrl)
          );
        }
      })
      .catch(() => {
        // Ignore CORS-opaque network errors unless status explicitly failed
      });

    return () => {
      cancelled = true;
    };
  }, [activeProviderId, builtEmbedUrl]);

  const finalIframeSrc = useMemo(() => {
    const base =
      activeProviderId === "nexstream" && nexStreamUrl
        ? nexStreamUrl
        : activeProviderId === "streambetter" && streamBetterMirrorUrl
          ? streamBetterMirrorUrl
          : builtEmbedUrl;
    if (reloadNonce === 0) return base;
    const sep = base.includes("?") ? "&" : "?";
    return `${base}${sep}_r=${reloadNonce}`;
  }, [activeProviderId, nexStreamUrl, streamBetterMirrorUrl, builtEmbedUrl, reloadNonce]);

  // Watch Together P2P Integration
  const handleRemoteCommand = useCallback(
    (action: "play" | "pause" | "seek", seconds?: number) => {
      if (activeProviderId !== "streambetter") return;
      isRemoteUpdateRef.current = true;
      if (action === "play") {
        sendStreamBetterCommand(iframeRef.current, { type: "streambetter:play" });
        if (
          seconds !== undefined &&
          Math.abs(seconds - currentTime) > 2.5
        ) {
          sendStreamBetterCommand(iframeRef.current, {
            type: "streambetter:seek",
            seconds,
          });
        }
      } else if (action === "pause") {
        sendStreamBetterCommand(iframeRef.current, { type: "streambetter:pause" });
      } else if (action === "seek" && seconds !== undefined) {
        sendStreamBetterCommand(iframeRef.current, {
          type: "streambetter:seek",
          seconds,
        });
      }
      setTimeout(() => {
        isRemoteUpdateRef.current = false;
      }, 650);
    },
    [activeProviderId, currentTime]
  );

  const handleRemoteTimestampSync = useCallback((seconds: number) => {
    setStartAtOverride(Math.floor(seconds));
    setReloadNonce((n) => n + 1);
    pushToast({
      title: "Room Timestamp Synced",
      description: `Reloaded player at ${Math.floor(seconds)}s.`,
      variant: "info",
    });
  }, [pushToast]);

  const party = useWatchParty({
    roomCode,
    displayName: preferences.displayName,
    onRemoteCommand: handleRemoteCommand,
    onRemoteMediaSwitch: onRemoteNavigate,
    onRemoteTimestampSync: handleRemoteTimestampSync,
  });

  // Record initial Watch History entry when starting playback
  useEffect(() => {
    if (!tmdbId || mediaType === "live") return;
    recordWatchHistory({
      id: tmdbId,
      mediaType,
      title,
      posterPath,
      season: mediaType !== "movie" ? season : undefined,
      episode: mediaType !== "movie" ? episode : undefined,
      watchedAt: Date.now(),
    });
  }, [tmdbId, mediaType, title, posterPath, season, episode, recordWatchHistory]);

  // Listen to inbound postMessage events from VidLink, StreamBetter, VidAPI, Frembed
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      const parsed = parseProviderMessage(event, frembedDomain);
      if (!parsed) return;

      if (parsed.type === "episode_change" && parsed.season && parsed.episode) {
        onEpisodeChange?.(parsed.season, parsed.episode);
        return;
      }

      if (parsed.currentTime !== undefined) {
        setCurrentTime(parsed.currentTime);
      }
      if (parsed.duration !== undefined && parsed.duration > 0) {
        setDuration(parsed.duration);
      }

      // Persist Continue Watching
      if (
        tmdbId &&
        mediaType !== "live" &&
        parsed.currentTime !== undefined &&
        parsed.currentTime > 5
      ) {
        const dur = parsed.duration || duration || 1800;
        const pct = Math.min(100, Math.round((parsed.currentTime / dur) * 100));
        upsertContinueWatching({
          id: tmdbId,
          mediaType,
          title,
          posterPath,
          backdropPath,
          season: mediaType !== "movie" ? season : undefined,
          episode: mediaType !== "movie" ? episode : undefined,
          episodeTitle,
          progressSeconds: parsed.currentTime,
          durationSeconds: dur,
          progressPercent: pct,
          providerId: activeProviderId,
          updatedAt: Date.now(),
        });
      }

      // Watch Together Auto-Sync broadcast (StreamBetter)
      if (
        roomCode &&
        activeProviderId === "streambetter" &&
        party.canControl &&
        !isRemoteUpdateRef.current
      ) {
        if (parsed.type === "play" && lastPlaybackStateRef.current !== "playing") {
          lastPlaybackStateRef.current = "playing";
          party.sendSyncCommand("play", parsed.currentTime);
        } else if (
          parsed.type === "pause" &&
          lastPlaybackStateRef.current !== "paused"
        ) {
          lastPlaybackStateRef.current = "paused";
          party.sendSyncCommand("pause", parsed.currentTime);
        } else if (parsed.type === "seeked" && parsed.currentTime !== undefined) {
          party.sendSyncCommand("seek", parsed.currentTime);
        } else if (
          parsed.type === "timeupdate" &&
          parsed.currentTime !== undefined &&
          Math.abs(parsed.currentTime - lastBroadcastTimeRef.current) > 4
        ) {
          lastBroadcastTimeRef.current = parsed.currentTime;
          party.sendSyncCommand("play", parsed.currentTime);
        }
      }

      // Mark watched & start Auto-Next countdown on ended
      if (parsed.type === "ended") {
        if (tmdbId && (mediaType === "tv" || mediaType === "anime")) {
          markEpisodeWatched(tmdbId, season, episode, true);
          if (nextEpisode) {
            setAutoNextSeconds(10);
          }
        }
      }
    };

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [
    frembedDomain,
    tmdbId,
    mediaType,
    title,
    posterPath,
    backdropPath,
    season,
    episode,
    episodeTitle,
    duration,
    activeProviderId,
    roomCode,
    party,
    nextEpisode,
    onEpisodeChange,
    upsertContinueWatching,
    markEpisodeWatched,
  ]);

  // Auto-Next 10-second countdown timer
  useEffect(() => {
    if (autoNextSeconds === null) return;
    if (autoNextSeconds <= 0) {
      setAutoNextSeconds(null);
      if (nextEpisode) {
        onEpisodeChange?.(nextEpisode.season_number, nextEpisode.episode_number);
      }
      return;
    }
    const t = setTimeout(() => {
      setAutoNextSeconds((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(t);
  }, [autoNextSeconds, nextEpisode, onEpisodeChange]);

  // Keyboard shortcuts for player modes & navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable)
      ) {
        return;
      }

      const key = e.key.toLowerCase();
      if (key === "t") {
        e.preventDefault();
        updatePreferences({
          viewingMode:
            preferences.viewingMode === "theater" ? "standard" : "theater",
        });
      } else if (key === "g") {
        e.preventDefault();
        updatePreferences({
          viewingMode:
            preferences.viewingMode === "ambient" ? "standard" : "ambient",
        });
      } else if (key === "n" && nextEpisode) {
        e.preventDefault();
        onEpisodeChange?.(nextEpisode.season_number, nextEpisode.episode_number);
      } else if (key === "p" && hasPrevEpisode && episode > 1) {
        e.preventDefault();
        onEpisodeChange?.(season, episode - 1);
      } else if (e.code === "Space" && activeProviderId === "streambetter") {
        e.preventDefault();
        sendStreamBetterCommand(iframeRef.current, {
          type: "streambetter:toggle-play",
        });
      } else if (e.key === "Escape" && preferences.viewingMode !== "standard") {
        updatePreferences({ viewingMode: "standard" });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [
    preferences.viewingMode,
    updatePreferences,
    nextEpisode,
    hasPrevEpisode,
    season,
    episode,
    activeProviderId,
    onEpisodeChange,
  ]);

  const handleSelectProvider = (id: ProviderId) => {
    setActiveProviderId(id);
    setStartAtOverride(Math.floor(currentTime));
    if (mediaType !== "live") {
      updatePreferences({ defaultProvider: id });
    }
    if (roomCode && party.canControl && tmdbId && mediaType !== "live") {
      party.sendMediaSwitch({
        mediaType,
        tmdbId,
        season: mediaType !== "movie" ? season : undefined,
        episode: mediaType !== "movie" ? episode : undefined,
        providerId: id,
      });
    }
    pushToast({
      title: `Switched to ${getProviderById(id).name}`,
      description: getProviderById(id).description,
      variant: "info",
    });
  };

  const handleAutoFailover = () => {
    const next = getNextFailoverProvider(activeProviderId, mediaType);
    handleSelectProvider(next.id);
    pushToast({
      title: `Auto-Failover: ${next.name}`,
      description: "Switched to next healthy stream engine.",
      variant: "warning",
    });
  };

  const handleToggleParty = () => {
    if (roomCode) {
      setPartySidebarOpen((prev) => !prev);
      return;
    }
    const newCode = generateRoomCode();
    setRoomCode(newCode);
    setPartySidebarOpen(true);
    onRoomChange?.(newCode);
    pushToast({
      title: `Watch Together Started (${newCode})`,
      description: "Invite friends with the copy link button in the party sidebar.",
      variant: "success",
    });
  };

  const handleApplySubtitle = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = subtitleUrlInput.trim();
    if (!cleaned) {
      setAppliedSubtitle(null);
      setSubtitlePopoverOpen(false);
      return;
    }
    setAppliedSubtitle({
      url: cleaned,
      label: subtitleLabelInput.trim() || "Custom Subtitles",
    });
    setSubtitlePopoverOpen(false);
    pushToast({
      title: "Custom Subtitles Injected",
      description: `${subtitleLabelInput || "Subtitles"} applied to ${activeProvider.name}.`,
      variant: "success",
    });
  };

  const isAmbient = preferences.viewingMode === "ambient";
  const isTheater = preferences.viewingMode === "theater";
  const isZen = preferences.viewingMode === "zen";

  const VIEWING_MODES: { id: ViewingMode; label: string; icon: React.ElementType }[] = [
    { id: "standard", label: "Standard", icon: Monitor },
    { id: "theater", label: "Theater", icon: Maximize2 },
    { id: "ambient", label: "Ambient Glow", icon: Sparkles },
    { id: "zen", label: "Zen", icon: EyeOff },
  ];

  return (
    <div className="relative">
      {/* Ambient Glow Backdrop */}
      {isAmbient && (
        <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
          <img
            src={
              backdropPath
                ? tmdbImage(backdropPath, "w780")
                : "/brand/streamix-banner.jpg"
            }
            alt=""
            className="h-full w-full scale-110 object-cover opacity-35 blur-[90px] saturate-150"
          />
          <div className="absolute inset-0 bg-[#050507]/55" />
        </div>
      )}

      {/* Exit Zen Floating Pill */}
      {isZen && (
        <button
          type="button"
          onClick={() => updatePreferences({ viewingMode: "standard" })}
          className="glass-panel fixed right-4 top-4 z-50 flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-slate-200 opacity-35 transition hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" />
          Exit Zen Mode (Esc)
        </button>
      )}

      <div
        className={cn(
          "relative z-10 flex flex-col gap-5",
          !isTheater && !isZen && "lg:flex-row lg:items-start"
        )}
      >
        {/* Main Player Column */}
        <div className="min-w-0 flex-1 space-y-3.5">
          {/* Responsive Aspect-Video Player Frame (No sandbox attribute) */}
          <div
            className={cn(
              "relative aspect-video w-full overflow-hidden bg-black transition-all duration-300",
              isZen
                ? "h-[calc(100vh-16px)] max-h-screen rounded-none"
                : isTheater
                  ? "rounded-2xl border border-violet-500/30 shadow-[0_0_80px_rgba(124,58,237,0.22)]"
                  : "rounded-2xl border border-white/[0.09] shadow-[0_0_50px_rgba(124,58,237,0.18)]"
            )}
          >
            <iframe
              ref={iframeRef}
              key={`${activeProviderId}-${finalIframeSrc}`}
              src={finalIframeSrc}
              title={`${title} — ${activeProvider.name}`}
              allowFullScreen
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              className="h-full w-full border-0"
            />

            {/* Floating P2P SVG Reaction Bursts */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <AnimatePresence>
                {party.floatingReactions.map((rx) => (
                  <motion.div
                    key={rx.id}
                    initial={{ opacity: 0, y: 20, scale: 0.6 }}
                    animate={{ opacity: 1, y: -150, scale: 1.15 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.1, ease: "easeOut" }}
                    style={{ left: `${rx.xOffset}%` }}
                    className="absolute bottom-8 flex flex-col items-center gap-1"
                  >
                    <div className="rounded-full border border-violet-500/40 bg-black/70 p-2 backdrop-blur-md shadow-lg">
                      <ReactionSvg type={rx.type} className="h-6 w-6" />
                    </div>
                    <span className="rounded bg-black/75 px-1.5 py-0.5 text-[10px] font-medium text-violet-200">
                      {rx.senderName}
                    </span>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Ready Check 3...2...1 Countdown Overlay */}
            <AnimatePresence>
              {party.readyCountdown !== null && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/55 backdrop-blur-xs"
                >
                  <div className="glass-panel rounded-3xl px-10 py-6 text-center shadow-2xl">
                    <p className="text-xs font-semibold uppercase tracking-widest text-violet-300">
                      Watch Together Ready Check
                    </p>
                    <p className="font-display mt-2 text-6xl font-black text-white">
                      {party.readyCountdown}
                    </p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Auto-Next Episode 10s Overlay */}
            <AnimatePresence>
              {autoNextSeconds !== null && nextEpisode && (
                <motion.div
                  initial={{ opacity: 0, x: 24 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 24 }}
                  className="glass-panel absolute bottom-4 right-4 z-30 w-80 overflow-hidden rounded-2xl p-3.5 shadow-2xl"
                >
                  <div className="flex items-center justify-between text-[11px] text-violet-300">
                    <span className="font-semibold uppercase tracking-wider">
                      Next Episode in {autoNextSeconds}s
                    </span>
                    <button
                      type="button"
                      onClick={() => setAutoNextSeconds(null)}
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="mt-2.5 flex gap-3">
                    <img
                      src={tmdbImage(nextEpisode.still_path || backdropPath, "w300")}
                      alt={nextEpisode.name}
                      className="h-14 w-24 shrink-0 rounded-lg object-cover bg-slate-900"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-mono-tech text-[10px] text-violet-300">
                        S{String(nextEpisode.season_number).padStart(2, "0")} E
                        {String(nextEpisode.episode_number).padStart(2, "0")}
                      </p>
                      <p className="truncate text-xs font-semibold text-white">
                        {nextEpisode.name}
                      </p>
                      <div className="mt-2 flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setAutoNextSeconds(null);
                            onEpisodeChange?.(
                              nextEpisode.season_number,
                              nextEpisode.episode_number
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-violet-500"
                        >
                          <Play className="h-3 w-3 fill-white" />
                          Play Now
                        </button>
                        <button
                          type="button"
                          onClick={() => setAutoNextSeconds(null)}
                          className="rounded-lg border border-white/15 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Provider Switcher & Mode Controls Bar (hidden in Zen) */}
          {!isZen && (
            <div className="surface-card space-y-3 rounded-2xl p-3.5 sm:p-4">
              {/* Top Action Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-white/[0.06] pb-3">
                <div className="flex flex-wrap items-center gap-2">
                  {/* Viewing Mode Pills */}
                  <div className="flex items-center gap-1 rounded-xl border border-white/[0.08] bg-black/40 p-1">
                    {VIEWING_MODES.map((m) => {
                      const Icon = m.icon;
                      const active = preferences.viewingMode === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => updatePreferences({ viewingMode: m.id })}
                          className={cn(
                            "relative flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition",
                            active
                              ? "text-white"
                              : "text-slate-400 hover:text-slate-200"
                          )}
                        >
                          {active && (
                            <motion.span
                              layoutId="player-viewing-mode"
                              transition={{ type: "spring", stiffness: 420, damping: 30 }}
                              className="absolute inset-0 rounded-lg bg-violet-600/30 border border-violet-500/45"
                            />
                          )}
                          <Icon className="relative z-10 h-3.5 w-3.5" />
                          <span className="relative z-10 hidden sm:inline">
                            {m.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Episode Quick Nav */}
                  {(mediaType === "tv" || mediaType === "anime") && (
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!hasPrevEpisode || episode <= 1}
                        onClick={() => onEpisodeChange?.(season, episode - 1)}
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-violet-500/50 hover:text-white disabled:opacity-40"
                      >
                        <SkipBack className="h-3 w-3" />
                        Prev
                      </button>
                      <button
                        type="button"
                        disabled={!nextEpisode}
                        onClick={() =>
                          nextEpisode &&
                          onEpisodeChange?.(
                            nextEpisode.season_number,
                            nextEpisode.episode_number
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300 transition hover:border-violet-500/50 hover:text-white disabled:opacity-40"
                      >
                        Next
                        <SkipForward className="h-3 w-3" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Right Utilities */}
                <div className="flex flex-wrap items-center gap-2">
                  {/* Anime Sub/Dub Toggle */}
                  {mediaType === "anime" && (
                    <div className="flex items-center rounded-lg border border-white/10 bg-black/40 p-0.5 text-[11px]">
                      {(["sub", "dub"] as const).map((audio) => (
                        <button
                          key={audio}
                          type="button"
                          onClick={() => updatePreferences({ animeAudio: audio })}
                          className={cn(
                            "rounded-md px-2.5 py-1 font-mono-tech uppercase transition",
                            preferences.animeAudio === audio
                              ? "bg-violet-600 text-white"
                              : "text-slate-400 hover:text-white"
                          )}
                        >
                          {audio}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* VidLink Player Toggle */}
                  {activeProviderId === "vidlink" && (
                    <button
                      type="button"
                      onClick={() =>
                        updatePreferences({
                          vidlinkPlayer:
                            preferences.vidlinkPlayer === "jw" ? "default" : "jw",
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.03] px-2.5 py-1.5 text-[11px] text-slate-300 hover:border-violet-500/50 hover:text-white"
                    >
                      <Tv className="h-3.5 w-3.5 text-violet-400" />
                      Player: {preferences.vidlinkPlayer === "jw" ? "JWPlayer" : "Default"}
                    </button>
                  )}

                  {/* 2Embed Full Series Toggle */}
                  {activeProviderId === "2embed" &&
                    (mediaType === "tv" || mediaType === "anime") && (
                      <button
                        type="button"
                        onClick={() => setUseFullSeries((prev) => !prev)}
                        className={cn(
                          "rounded-lg border px-2.5 py-1.5 text-[11px] transition",
                          useFullSeries
                            ? "border-violet-500 bg-violet-600/25 text-white"
                            : "border-white/10 bg-white/[0.03] text-slate-300"
                        )}
                      >
                        {useFullSeries ? "Full Series Mode" : "Single Episode"}
                      </button>
                    )}

                  {/* Custom Subtitle Injector */}
                  {activeProvider.capabilities.customSubtitles && (
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setSubtitlePopoverOpen((prev) => !prev)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] transition",
                          appliedSubtitle
                            ? "border-violet-500 bg-violet-600/25 text-white"
                            : "border-white/10 bg-white/[0.03] text-slate-300 hover:border-violet-500/50"
                        )}
                      >
                        <Subtitles className="h-3.5 w-3.5 text-violet-400" />
                        Subtitles
                      </button>

                      <AnimatePresence>
                        {subtitlePopoverOpen && (
                          <motion.form
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 6 }}
                            onSubmit={handleApplySubtitle}
                            className="glass-panel absolute right-0 bottom-10 z-40 w-72 space-y-2.5 rounded-xl p-3.5 shadow-2xl"
                          >
                            <p className="text-xs font-semibold text-white">
                              Custom Subtitle URL (.vtt / .srt)
                            </p>
                            <input
                              type="url"
                              value={subtitleUrlInput}
                              onChange={(e) => setSubtitleUrlInput(e.target.value)}
                              placeholder="https://example.com/subs.vtt"
                              className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
                            />
                            <input
                              type="text"
                              value={subtitleLabelInput}
                              onChange={(e) => setSubtitleLabelInput(e.target.value)}
                              placeholder="Label (e.g. English)"
                              className="w-full rounded-lg border border-white/10 bg-black/50 px-2.5 py-1.5 text-xs text-white placeholder:text-slate-600 focus:border-violet-500 focus:outline-none"
                            />
                            <div className="flex justify-end gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  setAppliedSubtitle(null);
                                  setSubtitleUrlInput("");
                                  setSubtitlePopoverOpen(false);
                                }}
                                className="rounded-lg border border-white/10 px-2.5 py-1 text-[11px] text-slate-300"
                              >
                                Clear
                              </button>
                              <button
                                type="submit"
                                className="rounded-lg bg-violet-600 px-3 py-1 text-[11px] font-semibold text-white"
                              >
                                Inject
                              </button>
                            </div>
                          </motion.form>
                        )}
                      </AnimatePresence>
                    </div>
                  )}

                  {/* Auto-Failover Button */}
                  {compatibleProviders.length > 1 && (
                    <button
                      type="button"
                      onClick={handleAutoFailover}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/35 bg-amber-500/10 px-2.5 py-1.5 text-[11px] font-medium text-amber-200 transition hover:bg-amber-500/20"
                    >
                      <RefreshCw className="h-3 w-3" />
                      Auto-Failover
                    </button>
                  )}

                  {/* Watch Together Button */}
                  <button
                    type="button"
                    onClick={handleToggleParty}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition",
                      roomCode
                        ? "border-violet-500 bg-violet-600/25 text-white"
                        : "border-violet-500/40 bg-violet-600/15 text-violet-200 hover:bg-violet-600/30"
                    )}
                  >
                    {roomCode && !partySidebarOpen ? (
                      <PanelRightOpen className="h-3.5 w-3.5" />
                    ) : (
                      <Users className="h-3.5 w-3.5" />
                    )}
                    {roomCode ? `Party (${roomCode})` : "Watch Together"}
                  </button>
                </div>
              </div>

              {/* 10-Provider Switcher Grid */}
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
                  <span>
                    Active Engine:{" "}
                    <strong className="text-white">{activeProvider.name}</strong>{" "}
                    — {activeProvider.description}
                  </span>
                  {activeProviderId === "streambetter" && streamBetterMirrorUrl && (
                    <span className="inline-flex items-center gap-1 text-amber-300">
                      <AlertCircle className="h-3 w-3" />
                      451 Mirror Active
                    </span>
                  )}
                  {activeProviderId === "primesrc" && primeSrcCount !== null && (
                    <span className="inline-flex items-center gap-1 text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {primeSrcCount} PrimeSrc servers ready
                    </span>
                  )}
                  {activeProviderId === "superembed" && (
                    <span className="inline-flex items-center gap-1 text-violet-300">
                      <CheckCircle2 className="h-3 w-3" />
                      {superEmbedVip ? "VIP Stream Active" : "Standard Fallback"}
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {compatibleProviders.map((provider) => {
                    const isSelected = provider.id === activeProviderId;
                    const serverReady =
                      provider.id === "primesrc"
                        ? primeSrcCount === null || primeSrcCount > 0
                        : true;

                    return (
                      <motion.button
                        key={provider.id}
                        type="button"
                        whileTap={{ scale: 0.96 }}
                        onClick={() => handleSelectProvider(provider.id)}
                        className={cn(
                          "relative flex items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors",
                          isSelected
                            ? "border-violet-500/70 text-white shadow-[0_0_18px_rgba(124,58,237,0.28)]"
                            : "border-white/[0.08] bg-black/40 text-slate-300 hover:border-violet-500/40 hover:text-white"
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId="active-provider-pill"
                            transition={{ type: "spring", stiffness: 460, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-violet-600/25"
                          />
                        )}
                        <span
                          className={cn(
                            "relative z-10 h-2 w-2 rounded-full",
                            isSelected
                              ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                              : serverReady
                                ? "bg-violet-400/70"
                                : "bg-amber-400"
                          )}
                        />
                        <span className="relative z-10 text-xs font-semibold">
                          {provider.shortLabel}
                        </span>
                        <div className="relative z-10 hidden items-center gap-1 sm:flex">
                          {provider.badges.slice(0, 2).map((badge) => (
                            <span
                              key={badge}
                              className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono-tech text-[9px] text-slate-300"
                            >
                              {badge}
                            </span>
                          ))}
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Collapsible P2P Watch Together Sidebar */}
        <AnimatePresence>
          {roomCode && partySidebarOpen && !isZen && (
            <WatchPartySidebar
              roomCode={roomCode}
              status={party.status}
              isHost={party.isHost}
              canControl={party.canControl}
              hostOnlyControl={party.hostOnlyControl}
              isAutoSyncProvider={activeProviderId === "streambetter"}
              members={party.members}
              messages={party.messages}
              sharedClockSeconds={party.sharedClockSeconds}
              currentTimeSeconds={currentTime}
              onSendChat={party.sendChat}
              onSendReaction={party.sendReaction}
              onToggleHostOnly={party.toggleHostOnlyControl}
              onTriggerReadyCheck={party.triggerReadyCheck}
              onSyncTimestamp={party.syncTimestampToRoom}
              onClose={() => setPartySidebarOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
