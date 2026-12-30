"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Users,
  Bookmark,
  Check,
  Heart,
  Film,
  Star,
  CheckCircle2,
  FolderPlus,
  X,
  Sparkles,
} from "lucide-react";
import {
  getBestLogoPath,
  getCollection,
  getTvSeason,
  isAnimeItem,
  tmdbImage,
} from "@/lib/tmdb";
import { TmdbMovieDetail, TmdbTvDetail } from "@/types/media";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { cn, formatRuntimeMinutes, generateRoomCode } from "@/lib/utils";
import { MediaRail } from "./MediaRail";
import { EpisodeListSkeleton } from "./Skeletons";
import {
  AnimatedNumber,
  ScrollProgressBar,
  ScrollReveal,
} from "@/components/ui/MotionPrimitives";

interface DetailViewProps {
  mediaType: "movie" | "tv";
  detail: TmdbMovieDetail | TmdbTvDetail;
}

export function DetailView({ mediaType, detail }: DetailViewProps) {
  const router = useRouter();
  const {
    watchlist,
    favorites,
    customCollections,
    toggleWatchlist,
    toggleFavorite,
    addToCollection,
    createCollection,
    isEpisodeWatched,
    markEpisodeWatched,
  } = useStreamixStore();
  const { pushToast } = useUiStore();

  const isTv = mediaType === "tv";
  const tvDetail = isTv ? (detail as TmdbTvDetail) : null;
  const movieDetail = !isTv ? (detail as TmdbMovieDetail) : null;

  const isAnime = isAnimeItem(detail);
  const resolvedType: "movie" | "tv" | "anime" = isAnime
    ? "anime"
    : isTv
      ? "tv"
      : "movie";

  const title = movieDetail ? movieDetail.title : tvDetail!.name;
  const releaseDate = movieDetail
    ? movieDetail.release_date
    : tvDetail!.first_air_date;
  const runtimeMinutes = movieDetail
    ? movieDetail.runtime
    : tvDetail!.episode_run_time?.[0];
  const logoPath = getBestLogoPath(detail.images);

  const playableSeasons = useMemo(
    () => (tvDetail?.seasons || []).filter((s) => s.season_number > 0),
    [tvDetail]
  );

  const [selectedSeason, setSelectedSeason] = useState<number>(
    playableSeasons[0]?.season_number || 1
  );
  const [trailerOpen, setTrailerOpen] = useState(false);
  const [collectionMenuOpen, setCollectionMenuOpen] = useState(false);
  const [newColName, setNewColName] = useState("");

  const { data: seasonDetail, isLoading: loadingSeason } = useQuery({
    queryKey: ["detail-season", detail.id, selectedSeason],
    queryFn: () => getTvSeason(detail.id, selectedSeason),
    enabled: isTv,
    staleTime: 1000 * 60 * 20,
  });

  const { data: franchiseCollection } = useQuery({
    queryKey: ["movie-collection", movieDetail?.belongs_to_collection?.id],
    queryFn: () => getCollection(movieDetail!.belongs_to_collection!.id),
    enabled: Boolean(movieDetail?.belongs_to_collection?.id),
    staleTime: 1000 * 60 * 60,
  });

  const trailers = useMemo(
    () =>
      (detail.videos?.results || []).filter(
        (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser" || v.type === "Clip")
      ),
    [detail.videos]
  );
  const [activeTrailerIdx, setActiveTrailerIdx] = useState(0);

  const inWatchlist = watchlist.some(
    (w) => w.id === detail.id && w.mediaType === resolvedType
  );
  const isFav = favorites.some(
    (f) => f.id === detail.id && f.mediaType === resolvedType
  );

  const libraryPayload = {
    id: detail.id,
    mediaType: resolvedType,
    title,
    posterPath: detail.poster_path,
    backdropPath: detail.backdrop_path,
    voteAverage: detail.vote_average,
    releaseDate,
    genres: detail.genres.map((g) => g.name),
    addedAt: Date.now(),
  };

  const watchHref = isTv
    ? `/streamix/watch/tv/${detail.id}?s=${selectedSeason}&e=1${isAnime ? "&anime=1" : ""}`
    : `/streamix/watch/movie/${detail.id}${isAnime ? "?anime=1" : ""}`;

  const handleWatchTogether = () => {
    const code = generateRoomCode();
    pushToast({
      title: "Party Room Created",
      description: `Opening ${code} for ${title}.`,
      variant: "success",
    });
    router.push(
      isTv
        ? `/streamix/watch/tv/${detail.id}?s=${selectedSeason}&e=1&room=${code}${isAnime ? "&anime=1" : ""}`
        : `/streamix/watch/movie/${detail.id}?room=${code}${isAnime ? "&anime=1" : ""}`
    );
  };

  const sortedCollectionParts = useMemo(() => {
    if (!franchiseCollection?.parts) return [];
    return [...franchiseCollection.parts].sort((a, b) =>
      (a.release_date || "9999").localeCompare(b.release_date || "9999")
    );
  }, [franchiseCollection]);

  const recommendations = useMemo(
    () =>
      detail.recommendations?.results?.length
        ? detail.recommendations.results
        : detail.similar?.results || [],
    [detail.recommendations, detail.similar]
  );

  const studiosOrNetworks = (
    isTv ? tvDetail?.networks || [] : movieDetail?.production_companies || []
  ).filter(
    (e) =>
      e.name &&
      e.name.trim().length > 0 &&
      e.name.toLowerCase() !== "about:blank"
  );

  return (
    <div className="pb-16">
      <ScrollProgressBar />
      {/* Full Backdrop Banner */}
      <section className="relative min-h-[520px] overflow-hidden border-b border-white/[0.07]">
        <div className="violet-bloom pointer-events-none absolute inset-0 z-[1]" />
        <img
          src={
            detail.backdrop_path
              ? tmdbImage(detail.backdrop_path, "original")
              : "/brand/streamix-banner.jpg"
          }
          alt={title}
          className="absolute inset-0 h-full w-full object-cover object-center opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/85 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/45 to-black/30" />

        <div className="relative z-10 mx-auto flex max-w-[1440px] flex-col gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-end lg:px-8 lg:py-16">
          {/* Poster */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="hidden w-52 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#0C0C12] shadow-2xl md:block"
          >
            <img
              src={tmdbImage(detail.poster_path, "w500")}
              alt={title}
              className="aspect-[2/3] w-full object-cover"
            />
          </motion.div>

          {/* Core Info */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
            className="max-w-3xl flex-1 space-y-4"
          >
            <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
              {isAnime && (
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/45 bg-violet-600/20 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-violet-200">
                  <Sparkles className="h-3 w-3" />
                  ANIME
                </span>
              )}
              {detail.vote_average > 0 && (
                <span className="inline-flex items-center gap-1 font-mono-tech font-semibold text-white">
                  <Star className="h-3.5 w-3.5 fill-violet-400 text-violet-400" />
                  <AnimatedNumber value={detail.vote_average} decimals={1} />
                </span>
              )}
              {releaseDate && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-slate-300">
                  <span className="text-slate-600">·</span>
                  {releaseDate.slice(0, 4)}
                </span>
              )}
              {runtimeMinutes && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-slate-300">
                  <span className="text-slate-600">·</span>
                  {formatRuntimeMinutes(runtimeMinutes)}
                </span>
              )}
              {isTv && tvDetail && (
                <span className="inline-flex items-center gap-1 font-mono-tech text-slate-300">
                  <span className="text-slate-600">·</span>
                  {tvDetail.number_of_seasons}S · {tvDetail.number_of_episodes} Ep
                </span>
              )}
              {studiosOrNetworks.length > 0 && (
                <span className="hidden sm:inline-flex items-center gap-1 text-slate-400">
                  <span className="text-slate-600">·</span>
                  {studiosOrNetworks
                    .slice(0, 2)
                    .map((s) => s.name)
                    .join(", ")}
                </span>
              )}
            </div>

            {logoPath ? (
              <img
                src={tmdbImage(logoPath, "w500")}
                alt={title}
                className="max-h-24 w-auto object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)]"
              />
            ) : (
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {title}
              </h1>
            )}

            {detail.tagline && (
              <p className="text-sm italic text-violet-200/80">{detail.tagline}</p>
            )}

            <div className="flex flex-wrap gap-1.5">
              {detail.genres.slice(0, 4).map((g) => (
                <Link
                  key={g.id}
                  href={`/streamix/discover?genre=${g.id}&type=${mediaType}`}
                  className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-white"
                >
                  {g.name}
                </Link>
              ))}
            </div>

            <p className="line-clamp-3 text-sm leading-relaxed text-slate-300 sm:text-base">
              {detail.overview}
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href={watchHref}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.45)] transition hover:bg-violet-500"
              >
                <Play className="h-4 w-4 fill-white" />
                Watch Now
              </Link>

              <button
                type="button"
                onClick={handleWatchTogether}
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/45 bg-violet-600/15 px-4 py-3 text-sm font-semibold text-violet-100 transition hover:bg-violet-600/30"
              >
                <Users className="h-4 w-4 text-violet-300" />
                Watch Together
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleWatchlist(libraryPayload);
                  pushToast({
                    title: added ? "Saved to Watchlist" : "Removed from Watchlist",
                    description: title,
                    variant: added ? "success" : "info",
                  });
                }}
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition",
                  inWatchlist
                    ? "border-violet-500 bg-violet-600/25 text-white"
                    : "border-white/15 bg-black/55 text-slate-200 hover:border-violet-400"
                )}
              >
                {inWatchlist ? (
                  <Check className="h-4 w-4 text-emerald-400" />
                ) : (
                  <Bookmark className="h-4 w-4" />
                )}
                Watchlist
              </button>

              <button
                type="button"
                onClick={() => {
                  const added = toggleFavorite(libraryPayload);
                  pushToast({
                    title: added ? "Added to Favorites" : "Removed from Favorites",
                    description: title,
                    variant: added ? "success" : "info",
                  });
                }}
                className={cn(
                  "inline-flex h-11 w-11 items-center justify-center rounded-xl border transition",
                  isFav
                    ? "border-rose-500/60 bg-rose-600/25 text-rose-300"
                    : "border-white/15 bg-black/55 text-slate-300 hover:border-rose-400 hover:text-white"
                )}
                aria-label="Favorite"
              >
                <Heart className={cn("h-4 w-4", isFav && "fill-rose-400")} />
              </button>

              {/* Add to Collection Dropdown */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setCollectionMenuOpen((p) => !p)}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-black/55 text-slate-300 transition hover:border-violet-400 hover:text-white"
                  aria-label="Add to Collection"
                >
                  <FolderPlus className="h-4 w-4" />
                </button>

                <AnimatePresence>
                  {collectionMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 6 }}
                      className="glass-panel absolute left-0 top-13 z-40 w-64 space-y-2.5 rounded-2xl p-3.5 shadow-2xl"
                    >
                      <p className="text-xs font-semibold text-white">
                        Save to Collection
                      </p>
                      <div className="max-h-36 space-y-1 overflow-y-auto">
                        {customCollections.length === 0 ? (
                          <p className="text-[11px] text-slate-500">
                            No custom collections yet.
                          </p>
                        ) : (
                          customCollections.map((col) => (
                            <button
                              key={col.id}
                              type="button"
                              onClick={() => {
                                addToCollection(col.id, libraryPayload);
                                setCollectionMenuOpen(false);
                                pushToast({
                                  title: `Added to ${col.name}`,
                                  description: title,
                                  variant: "success",
                                });
                              }}
                              className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs text-slate-200 hover:bg-violet-600/20"
                            >
                              <span className="truncate">{col.name}</span>
                              <span className="font-mono-tech text-[10px] text-slate-500">
                                {col.items.length}
                              </span>
                            </button>
                          ))
                        )}
                      </div>

                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          if (!newColName.trim()) return;
                          const id = createCollection(newColName);
                          addToCollection(id, libraryPayload);
                          setNewColName("");
                          setCollectionMenuOpen(false);
                          pushToast({
                            title: "Collection Created",
                            description: `Saved ${title} into ${newColName}.`,
                            variant: "success",
                          });
                        }}
                        className="flex gap-1.5 border-t border-white/10 pt-2"
                      >
                        <input
                          type="text"
                          value={newColName}
                          onChange={(e) => setNewColName(e.target.value)}
                          placeholder="New collection..."
                          className="flex-1 rounded-lg border border-white/10 bg-black/50 px-2.5 py-1 text-xs text-white focus:border-violet-500 focus:outline-none"
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-violet-600 px-2.5 py-1 text-[11px] font-semibold text-white"
                        >
                          Add
                        </button>
                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {trailers.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveTrailerIdx(0);
                    setTrailerOpen(true);
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/55 px-4 py-3 text-sm font-medium text-slate-200 transition hover:border-violet-400 hover:text-white"
                >
                  <Film className="h-4 w-4 text-violet-400" />
                  Trailers & Clips
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      <div className="mx-auto mt-10 max-w-[1440px] space-y-14 px-4 sm:px-6 lg:px-8">
        {/* Interactive Season & Episode Selector (TV) */}
        {isTv && playableSeasons.length > 0 && (
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Seasons & Episodes
                </h2>
                <p className="text-xs text-slate-400">
                  Click any episode to launch playback immediately
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {playableSeasons.map((s) => {
                  const active = selectedSeason === s.season_number;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSeason(s.season_number)}
                      className={cn(
                        "relative rounded-xl border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? "border-transparent text-white"
                          : "border-white/10 bg-[#0C0C12] text-slate-400 hover:text-white"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="detail-season-pill"
                          transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                          className="absolute inset-0 rounded-xl border border-violet-500 bg-violet-600/25 will-change-transform"
                        />
                      )}
                      <span className="relative z-10">Season {s.season_number}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {loadingSeason ? (
              <EpisodeListSkeleton />
            ) : (
              <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                {(seasonDetail?.episodes || []).map((ep) => {
                  const watched = isEpisodeWatched(
                    detail.id,
                    ep.season_number,
                    ep.episode_number
                  );
                  return (
                    <div
                      key={ep.id}
                      onClick={() =>
                        router.push(
                          `/streamix/watch/tv/${detail.id}?s=${ep.season_number}&e=${ep.episode_number}${
                            isAnime ? "&anime=1" : ""
                          }`
                        )
                      }
                      className="group flex cursor-pointer gap-3.5 rounded-2xl border border-white/[0.07] bg-[#0C0C12] p-3 transition hover:border-violet-500/50 hover:bg-[#11111a]"
                    >
                      <div className="relative aspect-video w-36 shrink-0 overflow-hidden rounded-xl bg-slate-900 sm:w-44">
                        <img
                          src={tmdbImage(
                            ep.still_path || detail.backdrop_path,
                            "w300"
                          )}
                          alt={ep.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition group-hover:opacity-100">
                          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-violet-600 text-white">
                            <Play className="h-4 w-4 fill-white ml-0.5" />
                          </span>
                        </div>
                        <span className="font-mono-tech absolute bottom-1.5 left-1.5 rounded bg-black/80 px-1.5 py-0.5 text-[10px] text-white">
                          E{String(ep.episode_number).padStart(2, "0")}
                        </span>
                      </div>

                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="line-clamp-1 text-sm font-semibold text-white group-hover:text-violet-300">
                            {ep.episode_number}. {ep.name}
                          </h3>
                          <button
                            type="button"
                            title={watched ? "Watched" : "Mark as Watched"}
                            onClick={(e) => {
                              e.stopPropagation();
                              markEpisodeWatched(
                                detail.id,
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
                        </div>
                        <p className="line-clamp-2 text-xs leading-relaxed text-slate-400">
                          {ep.overview || "Episode synopsis unavailable."}
                        </p>
                        <div className="flex items-center gap-3 pt-1 font-mono-tech text-[10px] text-slate-500">
                          {ep.air_date && <span>{ep.air_date}</span>}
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

        {/* Franchise Collection (Chronological) */}
        {sortedCollectionParts.length > 0 && franchiseCollection && (
          <MediaRail
            title={franchiseCollection.name}
            subtitle="Complete franchise collection in chronological order"
            items={sortedCollectionParts}
            forcedType="movie"
          />
        )}

        {/* Cast Carousel */}
        {detail.credits?.cast && detail.credits.cast.length > 0 && (
          <ScrollReveal>
            <section className="space-y-3.5">
              <div>
                <h2 className="font-display text-xl font-bold text-white">
                  Top Cast
                </h2>
                <p className="text-xs text-slate-400">
                  Select any actor to explore their full filmography
                </p>
              </div>
              <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
                {detail.credits.cast.slice(0, 18).map((person) => (
                  <Link
                    key={`${person.id}-${person.character}`}
                    href={`/streamix/person/${person.id}`}
                    className="group w-32 shrink-0 space-y-2 sm:w-36"
                  >
                    <div className="aspect-[2/3] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0C0C12] transition group-hover:border-violet-500/60">
                      <img
                        src={tmdbImage(person.profile_path, "w342")}
                        alt={person.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                    <div>
                      <p className="truncate text-xs font-semibold text-white group-hover:text-violet-300">
                        {person.name}
                      </p>
                      <p className="truncate text-[11px] text-slate-500">
                        {person.character}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          </ScrollReveal>
        )}

        {/* Recommendations */}
        <ScrollReveal delay={0.05}>
          <MediaRail
            title="More Like This"
            subtitle="Recommended titles based on tone and genre"
            items={recommendations}
            forcedType={isTv ? "tv" : "movie"}
          />
        </ScrollReveal>
      </div>

      {/* Trailers & Clips Lightbox Modal */}
      <AnimatePresence>
        {trailerOpen && trailers[activeTrailerIdx] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setTrailerOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-4xl overflow-hidden rounded-2xl shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] px-4 py-3">
                <p className="font-display text-sm font-bold text-white">
                  {trailers[activeTrailerIdx].name}
                </p>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="aspect-video w-full bg-black">
                <iframe
                  src={`https://www.youtube.com/embed/${trailers[activeTrailerIdx].key}?autoplay=1`}
                  title={trailers[activeTrailerIdx].name}
                  allowFullScreen
                  allow="autoplay; encrypted-media; picture-in-picture"
                  className="h-full w-full border-0"
                />
              </div>
              {trailers.length > 1 && (
                <div className="flex gap-2 overflow-x-auto border-t border-white/[0.08] p-3 no-scrollbar">
                  {trailers.slice(0, 6).map((vid, idx) => (
                    <button
                      key={vid.id}
                      type="button"
                      onClick={() => setActiveTrailerIdx(idx)}
                      className={cn(
                        "shrink-0 rounded-lg border px-3 py-1.5 text-xs transition",
                        idx === activeTrailerIdx
                          ? "border-violet-500 bg-violet-600/25 text-white"
                          : "border-white/10 bg-black/40 text-slate-400 hover:text-white"
                      )}
                    >
                      {vid.name}
                    </button>
                  ))}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}