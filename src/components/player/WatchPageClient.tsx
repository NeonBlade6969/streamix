"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Play,
  Sparkles,
  Star,
  Calendar,
  Radio,
} from "lucide-react";
import {
  getMovieDetail,
  getTvDetail,
  getTvSeason,
  isAnimeItem,
  tmdbImage,
} from "@/lib/tmdb";
import { ProviderId, TmdbMovieDetail, TmdbTvDetail } from "@/types/media";
import { StreamPlayer } from "./StreamPlayer";
import { useStreamixStore } from "@/store/useStreamixStore";
import { cn } from "@/lib/utils";
import { LIVE_CHANNELS } from "@/lib/live-channels";
import { EpisodeListSkeleton } from "@/components/media/Skeletons";

interface WatchPageClientProps {
  routeType: "movie" | "tv" | "live";
  idOrSlug: string;
}

export function WatchPageClient({ routeType, idOrSlug }: WatchPageClientProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { preferences, isEpisodeWatched, markEpisodeWatched } = useStreamixStore();

  const initialSeason = Math.max(1, Number(searchParams.get("s") || "1"));
  const initialEpisode = Math.max(1, Number(searchParams.get("e") || "1"));
  const initialStart = Math.max(0, Number(searchParams.get("t") || "0"));
  const initialProvider = searchParams.get("provider") as ProviderId | null;
  const initialRoom = searchParams.get("room");
  const forcedAnime = searchParams.get("anime") === "1";
  const liveCategory = (searchParams.get("cat") || "canal") as
    | "canal"
    | "jogo"
    | "evento";
  const liveFonte = searchParams.get("fonte") || undefined;

  const [season, setSeason] = useState(initialSeason);
  const [episode, setEpisode] = useState(initialEpisode);
  const [malId, setMalId] = useState<number | null>(null);

  useEffect(() => {
    setSeason(initialSeason);
    setEpisode(initialEpisode);
  }, [initialSeason, initialEpisode]);

  const numericId = routeType !== "live" ? Number(idOrSlug) : undefined;

  const { data: movieDetail } = useQuery<TmdbMovieDetail>({
    queryKey: ["watch-movie", numericId],
    queryFn: () => getMovieDetail(numericId!),
    enabled: routeType === "movie" && Boolean(numericId),
    staleTime: 1000 * 60 * 30,
  });

  const { data: tvDetail } = useQuery<TmdbTvDetail>({
    queryKey: ["watch-tv", numericId],
    queryFn: () => getTvDetail(numericId!),
    enabled: routeType === "tv" && Boolean(numericId),
    staleTime: 1000 * 60 * 30,
  });

  const { data: seasonDetail, isLoading: loadingSeason } = useQuery({
    queryKey: ["watch-season", numericId, season],
    queryFn: () => getTvSeason(numericId!, season),
    enabled: routeType === "tv" && Boolean(numericId),
    staleTime: 1000 * 60 * 20,
  });

  const activeDetail = routeType === "movie" ? movieDetail : tvDetail;
  const detectedAnime =
    forcedAnime || (activeDetail ? isAnimeItem(activeDetail) : false);

  const effectiveMediaType: "movie" | "tv" | "anime" | "live" =
    routeType === "live"
      ? "live"
      : detectedAnime
        ? "anime"
        : routeType === "tv"
          ? "tv"
          : "movie";

  const title = useMemo(() => {
    if (routeType === "live") {
      const match = LIVE_CHANNELS.find((c) => c.slug === idOrSlug);
      return match?.title || decodeURIComponent(idOrSlug).replace(/-/g, " ");
    }
    if (movieDetail) return movieDetail.title;
    if (tvDetail) return tvDetail.name;
    return "Loading Stream...";
  }, [routeType, idOrSlug, movieDetail, tvDetail]);

  useEffect(() => {
    if (!detectedAnime || !numericId || routeType === "live") return;
    const params = new URLSearchParams({
      tmdbId: String(numericId),
      mediaType: routeType,
    });
    if (activeDetail) {
      const t =
        "title" in activeDetail ? activeDetail.title : activeDetail.name;
      if (t) params.set("title", t);
    }

    fetch(`/api/anime/map?${params.toString()}`)
      .then((r) => r.json())
      .then((data: { malId?: number | null }) => {
        setMalId(data.malId ?? null);
      })
      .catch(() => setMalId(null));
  }, [detectedAnime, numericId, routeType, activeDetail]);

  const currentEpisodeObj = useMemo(() => {
    return seasonDetail?.episodes?.find((ep) => ep.episode_number === episode);
  }, [seasonDetail, episode]);

  const nextEpisodeObj = useMemo(() => {
    if (!seasonDetail?.episodes) return null;
    const idx = seasonDetail.episodes.findIndex(
      (ep) => ep.episode_number === episode
    );
    if (idx >= 0 && idx + 1 < seasonDetail.episodes.length) {
      return seasonDetail.episodes[idx + 1];
    }
    return null;
  }, [seasonDetail, episode]);

  const handleEpisodeChange = (newSeason: number, newEpisode: number) => {
    setSeason(newSeason);
    setEpisode(newEpisode);
    const params = new URLSearchParams(searchParams.toString());
    params.set("s", String(newSeason));
    params.set("e", String(newEpisode));
    params.delete("t");
    router.replace(`/streamix/watch/tv/${idOrSlug}?${params.toString()}`, {
      scroll: false,
    });
  };

  const handleRemoteNavigate = (payload: {
    mediaType: "movie" | "tv" | "anime";
    tmdbId: number;
    season?: number;
    episode?: number;
    providerId: ProviderId;
  }) => {
    const targetRoute = payload.mediaType === "movie" ? "movie" : "tv";
    const params = new URLSearchParams(searchParams.toString());
    params.set("provider", payload.providerId);
    if (targetRoute === "tv") {
      params.set("s", String(payload.season || 1));
      params.set("e", String(payload.episode || 1));
    }
    if (payload.mediaType === "anime") params.set("anime", "1");
    router.push(`/streamix/watch/${targetRoute}/${payload.tmdbId}?${params.toString()}`);
  };

  const handleRoomChange = (newRoom: string | null) => {
    const params = new URLSearchParams(searchParams.toString());
    if (newRoom) {
      params.set("room", newRoom);
    } else {
      params.delete("room");
    }
    router.replace(`/streamix/watch/${routeType}/${idOrSlug}?${params.toString()}`, {
      scroll: false,
    });
  };

  const isZen = preferences.viewingMode === "zen";
  const isTheater = preferences.viewingMode === "theater";

  const playableSeasons = useMemo(
    () => (tvDetail?.seasons || []).filter((s) => s.season_number > 0),
    [tvDetail]
  );

  return (
    <div
      className={cn(
        "mx-auto pb-16 transition-all",
        isZen
          ? "max-w-none px-0 pt-0"
          : isTheater
            ? "max-w-[1600px] px-3 pt-4 sm:px-6"
            : "max-w-[1440px] px-4 pt-6 sm:px-6 lg:px-8"
      )}
    >
      {!isZen && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={routeType === "live" ? "/streamix/live" : `/streamix/${routeType}/${idOrSlug}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#0C0C12] text-slate-300 transition hover:border-violet-500/50 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display truncate text-lg font-bold text-white sm:text-2xl">
                  {title}
                </h1>
                {effectiveMediaType === "anime" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/40 bg-violet-600/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-violet-200">
                    <Sparkles className="h-3 w-3" />
                    ANIME {malId ? `MAL #${malId}` : ""}
                  </span>
                )}
                {effectiveMediaType === "live" && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/40 bg-rose-600/20 px-2.5 py-0.5 font-mono-tech text-[10px] font-semibold text-rose-200">
                    <Radio className="h-3 w-3" />
                    LIVE STREAM
                  </span>
                )}
              </div>

              {(routeType === "tv" || effectiveMediaType === "anime") && (
                <p className="font-mono-tech text-xs text-slate-400">
                  S{String(season).padStart(2, "0")} E
                  {String(episode).padStart(2, "0")}
                  {currentEpisodeObj?.name ? ` — ${currentEpisodeObj.name}` : ""}
                </p>
              )}
            </div>
          </div>

          {activeDetail && (
            <div className="hidden items-center gap-3 text-xs text-slate-400 sm:flex">
              {activeDetail.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-[#0C0C12] px-3 py-1 font-mono-tech text-white">
                  <Star className="h-3.5 w-3.5 fill-violet-400 text-violet-400" />
                  {activeDetail.vote_average.toFixed(1)}
                </span>
              )}
              <Link
                href={`/streamix/${routeType}/${idOrSlug}`}
                className="rounded-full border border-white/10 bg-[#0C0C12] px-3.5 py-1.5 text-slate-200 transition hover:border-violet-500/50 hover:text-white"
              >
                Full Details
              </Link>
            </div>
          )}
        </div>
      )}

      <StreamPlayer
        mediaType={effectiveMediaType}
        tmdbId={numericId}
        imdbId={activeDetail?.external_ids?.imdb_id}
        malId={malId}
        title={title}
        posterPath={activeDetail?.poster_path || null}
        backdropPath={activeDetail?.backdrop_path || null}
        season={season}
        episode={episode}
        episodeTitle={currentEpisodeObj?.name}
        nextEpisode={nextEpisodeObj}
        hasPrevEpisode={episode > 1}
        initialStartSeconds={initialStart}
        initialProvider={initialProvider || undefined}
        initialRoomCode={initialRoom}
        liveCategory={liveCategory}
        liveSlug={routeType === "live" ? idOrSlug : undefined}
        liveFonte={liveFonte}
        onEpisodeChange={handleEpisodeChange}
        onRemoteNavigate={handleRemoteNavigate}
        onRoomChange={handleRoomChange}
      />

      {!isZen && routeType === "tv" && (
        <section className="mt-10 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Episodes
              </h2>
              <p className="text-xs text-slate-400">
                Select any season or episode below to switch streams instantly
              </p>
            </div>

            {playableSeasons.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {playableSeasons.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => handleEpisodeChange(s.season_number, 1)}
                    className={cn(
                      "rounded-xl border px-3 py-1.5 text-xs font-medium transition",
                      season === s.season_number
                        ? "border-violet-500 bg-violet-600/25 text-white"
                        : "border-white/10 bg-[#0C0C12] text-slate-400 hover:text-white"
                    )}
                  >
                    Season {s.season_number}
                  </button>
                ))}
              </div>
            )}
          </div>

          {loadingSeason ? (
            <EpisodeListSkeleton />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {(seasonDetail?.episodes || []).map((ep) => {
                const isCurrent =
                  ep.season_number === season && ep.episode_number === episode;
                const watched =
                  numericId !== undefined &&
                  isEpisodeWatched(numericId, ep.season_number, ep.episode_number);

                return (
                  <div
                    key={ep.id}
                    onClick={() =>
                      handleEpisodeChange(ep.season_number, ep.episode_number)
                    }
                    className={cn(
                      "group flex cursor-pointer gap-3.5 rounded-2xl border p-3 transition",
                      isCurrent
                        ? "border-violet-500 bg-violet-600/15 shadow-[0_0_24px_rgba(124,58,237,0.2)]"
                        : "border-white/[0.07] bg-[#0C0C12] hover:border-violet-500/40"
                    )}
                  >
                    <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:w-40">
                      <img
                        src={tmdbImage(
                          ep.still_path || tvDetail?.backdrop_path,
                          "w300"
                        )}
                        alt={ep.name}
                        className="h-full w-full object-cover"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                        <Play className="h-6 w-6 fill-white text-white" />
                      </div>
                      <span className="font-mono-tech absolute bottom-1.5 left-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-white">
                        E{String(ep.episode_number).padStart(2, "0")}
                      </span>
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 text-sm font-semibold text-white">
                          {ep.episode_number}. {ep.name}
                        </h3>
                        {numericId !== undefined && (
                          <button
                            type="button"
                            title={watched ? "Watched" : "Mark as Watched"}
                            onClick={(e) => {
                              e.stopPropagation();
                              markEpisodeWatched(
                                numericId,
                                ep.season_number,
                                ep.episode_number,
                                !watched
                              );
                            }}
                            className={cn(
                              "shrink-0 rounded-full p-1 transition",
                              watched
                                ? "text-emerald-400"
                                : "text-slate-600 hover:text-slate-300"
                            )}
                          >
                            <CheckCircle2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                      <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {ep.overview || "Episode synopsis unavailable."}
                      </p>
                      <div className="flex items-center gap-3 pt-1 font-mono-tech text-[10px] text-slate-500">
                        {ep.air_date && (
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {ep.air_date}
                          </span>
                        )}
                        {ep.runtime && <span>{ep.runtime}m</span>}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
