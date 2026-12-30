"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import {
  Play,
  Users,
  Bookmark,
  Check,
  Info,
  Star,
  Volume2,
  VolumeX,
  Film,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { TmdbMediaItem, TmdbMovieDetail, TmdbTvDetail } from "@/types/media";
import { getBestLogoPath, isAnimeItem, tmdbFetch, tmdbImage } from "@/lib/tmdb";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { generateRoomCode, cn } from "@/lib/utils";
import { QualityTagSvg } from "@/components/ui/BrandIcons";
import { AnimatedNumber } from "@/components/ui/MotionPrimitives";

interface HeroCarouselProps {
  items: TmdbMediaItem[];
}

export function HeroCarousel({ items }: HeroCarouselProps) {
  const router = useRouter();
  const showcaseItems = useMemo(() => items.slice(0, 6), [items]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [trailerMode, setTrailerMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const { watchlist, toggleWatchlist } = useStreamixStore();
  const { pushToast } = useUiStore();

  const activeItem = showcaseItems[activeIdx];
  const mediaRoute = activeItem?.media_type === "tv" ? "tv" : "movie";

  useEffect(() => {
    if (showcaseItems.length <= 1 || isPaused || trailerMode) return;
    const timer = setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % showcaseItems.length);
    }, 8500);
    return () => clearInterval(timer);
  }, [showcaseItems.length, isPaused, trailerMode]);

  const { data: heroDetail } = useQuery({
    queryKey: ["hero-detail", mediaRoute, activeItem?.id],
    queryFn: () =>
      tmdbFetch<TmdbMovieDetail | TmdbTvDetail>(`${mediaRoute}/${activeItem.id}`, {
        append_to_response: "images,videos",
        include_image_language: "en,null",
      }),
    enabled: Boolean(activeItem?.id),
    staleTime: 1000 * 60 * 30,
  });

  if (!activeItem) return null;

  const title = activeItem.title || activeItem.name || "Streamix Spotlight";
  const year = (activeItem.release_date || activeItem.first_air_date || "").slice(0, 4);
  const isAnime = isAnimeItem(activeItem);
  const resolvedType: "movie" | "tv" | "anime" = isAnime
    ? "anime"
    : mediaRoute === "tv"
      ? "tv"
      : "movie";

  const logoPath = getBestLogoPath(heroDetail?.images);
  const trailerVideo = heroDetail?.videos?.results?.find(
    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
  );
  const genres = heroDetail?.genres?.slice(0, 3) || [];

  const inWatchlist = watchlist.some(
    (w) => w.id === activeItem.id && w.mediaType === resolvedType
  );

  const watchHref =
    mediaRoute === "tv"
      ? `/streamix/watch/tv/${activeItem.id}?s=1&e=1${isAnime ? "&anime=1" : ""}`
      : `/streamix/watch/movie/${activeItem.id}${isAnime ? "?anime=1" : ""}`;

  const handleWatchTogether = () => {
    const code = generateRoomCode();
    pushToast({
      title: "Party Room Created",
      description: `Room ${code} copied to invite link.`,
      variant: "success",
    });
    router.push(
      mediaRoute === "tv"
        ? `/streamix/watch/tv/${activeItem.id}?s=1&e=1&room=${code}${isAnime ? "&anime=1" : ""}`
        : `/streamix/watch/movie/${activeItem.id}?room=${code}${isAnime ? "&anime=1" : ""}`
    );
  };

  const handleToggleList = () => {
    const added = toggleWatchlist({
      id: activeItem.id,
      mediaType: resolvedType,
      title,
      posterPath: activeItem.poster_path,
      backdropPath: activeItem.backdrop_path,
      voteAverage: activeItem.vote_average,
      releaseDate: activeItem.release_date || activeItem.first_air_date,
      genres: genres.map((g) => g.name),
      addedAt: Date.now(),
    });
    pushToast({
      title: added ? "Saved to Watchlist" : "Removed from Watchlist",
      description: title,
      variant: added ? "success" : "info",
    });
  };

  return (
    <section
      className="relative min-h-[540px] h-[72vh] max-h-[780px] w-full overflow-hidden border-b border-white/[0.07]"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Ambient Violet Glow Behind Hero */}
      <div className="violet-bloom pointer-events-none absolute inset-0 z-[1]" />

      {/* Backdrop / Trailer Layer */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`${activeItem.id}-${trailerMode ? "trailer" : "img"}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.55 }}
          className="absolute inset-0"
        >
          {trailerMode && trailerVideo ? (
            <div className="relative h-full w-full overflow-hidden bg-black">
              <iframe
                src={`https://www.youtube.com/embed/${trailerVideo.key}?autoplay=1&mute=1&controls=0&showinfo=0&rel=0&loop=1&playlist=${trailerVideo.key}&modestbranding=1`}
                title={`${title} Trailer Preview`}
                allow="autoplay; encrypted-media"
                className="pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 object-cover"
              />
            </div>
          ) : (
            <img
              src={
                activeItem.backdrop_path
                  ? tmdbImage(activeItem.backdrop_path, "original")
                  : "/brand/streamix-banner.jpg"
              }
              alt={title}
              className="h-full w-full object-cover object-center"
            />
          )}

          {/* Cinematic Obsidian Gradients */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#050507] via-[#050507]/75 to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/35 to-black/30" />
        </motion.div>
      </AnimatePresence>

      {/* Content Overlay */}
      <div className="relative z-10 mx-auto flex h-full max-w-[1440px] flex-col justify-end px-4 pb-12 sm:px-6 lg:px-8 lg:pb-16">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeItem.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="max-w-2xl space-y-4"
          >
            {/* Metadata Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3 py-1 font-medium text-violet-200 backdrop-blur-md">
                <Star className="h-3.5 w-3.5 fill-violet-400 text-violet-400" />
                {activeItem.vote_average > 0 ? (
                  <AnimatedNumber
                    value={Math.round(activeItem.vote_average * 10)}
                    suffix="% Match"
                  />
                ) : (
                  "Featured"
                )}
              </span>
              <QualityTagSvg label="MULTI-SOURCE" />
              {year && (
                <span className="font-mono-tech rounded-full border border-white/10 bg-black/50 px-2.5 py-1 text-slate-300">
                  {year}
                </span>
              )}
              {genres.map((g) => (
                <span
                  key={g.id}
                  className="rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-slate-300"
                >
                  {g.name}
                </span>
              ))}
            </div>

            {/* TMDB Logo or Typography Fallback */}
            {logoPath ? (
              <div className="max-w-md pt-1">
                <img
                  src={tmdbImage(logoPath, "w500")}
                  alt={title}
                  className="max-h-24 w-auto object-contain drop-shadow-[0_8px_24px_rgba(0,0,0,0.85)]"
                />
              </div>
            ) : (
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
                {title}
              </h1>
            )}

            <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-base">
              {activeItem.overview}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <Link
                href={watchHref}
                className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(124,58,237,0.45)] transition hover:bg-violet-500 active:bg-violet-700"
              >
                <Play className="h-4 w-4 fill-white" />
                Watch Now
              </Link>

              <button
                type="button"
                onClick={handleWatchTogether}
                className="inline-flex items-center gap-2 rounded-xl border border-violet-500/45 bg-violet-600/15 px-4 py-3 text-sm font-semibold text-violet-100 backdrop-blur-md transition hover:bg-violet-600/30"
              >
                <Users className="h-4 w-4 text-violet-300" />
                Watch Together
              </button>

              <button
                type="button"
                onClick={handleToggleList}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-black/50 px-4 py-3 text-sm font-medium text-white backdrop-blur-md transition hover:border-violet-400"
              >
                {inWatchlist ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-400" />
                    In List
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4" />
                    Add to List
                  </>
                )}
              </button>

              <Link
                href={`/streamix/${mediaRoute}/${activeItem.id}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-black/50 px-3.5 py-3 text-sm font-medium text-slate-200 backdrop-blur-md transition hover:border-white/30 hover:text-white"
              >
                <Info className="h-4 w-4" />
                Details
              </Link>

              {trailerVideo && (
                <button
                  type="button"
                  onClick={() => setTrailerMode((prev) => !prev)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-3 text-xs font-medium backdrop-blur-md transition",
                    trailerMode
                      ? "border-violet-500 bg-violet-600/30 text-white"
                      : "border-white/15 bg-black/50 text-slate-300 hover:text-white"
                  )}
                >
                  {trailerMode ? (
                    <>
                      <VolumeX className="h-4 w-4 text-violet-300" />
                      Stop Preview
                    </>
                  ) : (
                    <>
                      <Film className="h-4 w-4 text-violet-300" />
                      <Volume2 className="h-3.5 w-3.5" />
                      Trailer Preview
                    </>
                  )}
                </button>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Indicators & Arrows */}
        <div className="mt-6 flex items-center justify-between">
          <div className="flex items-center gap-2">
            {showcaseItems.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                aria-label={`Spotlight ${idx + 1}`}
                onClick={() => {
                  setTrailerMode(false);
                  setActiveIdx(idx);
                }}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  idx === activeIdx
                    ? "w-8 bg-violet-500 shadow-[0_0_10px_rgba(124,58,237,0.8)]"
                    : "w-2 bg-white/25 hover:bg-white/50"
                )}
              />
            ))}
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <button
              type="button"
              aria-label="Previous Spotlight"
              onClick={() => {
                setTrailerMode(false);
                setActiveIdx(
                  (prev) => (prev - 1 + showcaseItems.length) % showcaseItems.length
                );
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-slate-300 backdrop-blur-md transition hover:border-violet-400 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next Spotlight"
              onClick={() => {
                setTrailerMode(false);
                setActiveIdx((prev) => (prev + 1) % showcaseItems.length);
              }}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/50 text-slate-300 backdrop-blur-md transition hover:border-violet-400 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}