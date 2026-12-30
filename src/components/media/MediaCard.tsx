"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Play, Bookmark, Check, Info, Star, Sparkles } from "lucide-react";
import { TmdbMediaItem } from "@/types/media";
import { isAnimeItem, tmdbImage } from "@/lib/tmdb";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { cn } from "@/lib/utils";

interface MediaCardProps {
  item: TmdbMediaItem;
  forcedType?: "movie" | "tv" | "anime";
  className?: string;
}

export function MediaCard({ item, forcedType, className }: MediaCardProps) {
  const router = useRouter();
  const { preferences, toggleWatchlist, watchlist } = useStreamixStore();
  const { pushToast } = useUiStore();

  const isAnime = forcedType === "anime" || isAnimeItem(item);
  const resolvedMediaType: "movie" | "tv" | "anime" = isAnime
    ? "anime"
    : item.media_type === "tv" || forcedType === "tv"
      ? "tv"
      : "movie";
  const routeType = item.media_type === "tv" || forcedType === "tv" ? "tv" : "movie";
  const title = item.title || item.name || "Untitled";
  const year = (item.release_date || item.first_air_date || "").slice(0, 4);
  const inWatchlist = watchlist.some(
    (w) => w.id === item.id && w.mediaType === resolvedMediaType
  );

  const watchHref =
    routeType === "tv"
      ? `/streamix/watch/tv/${item.id}?s=1&e=1${isAnime ? "&anime=1" : ""}`
      : `/streamix/watch/movie/${item.id}${isAnime ? "?anime=1" : ""}`;
  const detailHref = `/streamix/${routeType}/${item.id}`;

  const handleToggleWatchlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const added = toggleWatchlist({
      id: item.id,
      mediaType: resolvedMediaType,
      title,
      posterPath: item.poster_path,
      backdropPath: item.backdrop_path,
      voteAverage: item.vote_average,
      releaseDate: item.release_date || item.first_air_date,
      addedAt: Date.now(),
    });
    pushToast({
      title: added ? "Added to Watchlist" : "Removed from Watchlist",
      description: title,
      variant: added ? "success" : "info",
    });
  };

  return (
    <motion.div
      whileHover={{ y: -4, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: "spring", stiffness: 380, damping: 26 }}
      onMouseEnter={() => router.prefetch(detailHref)}
      className={cn(
        "group relative shrink-0",
        preferences.gridDensity === "compact" ? "w-36 sm:w-40" : "w-44 sm:w-48",
        className
      )}
    >
      <Link href={detailHref} prefetch className="block">
        <div className="relative aspect-[2/3] w-full overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0C0C12] transition-all duration-200 group-hover:border-violet-500/70 group-hover:shadow-[0_12px_32px_rgba(124,58,237,0.28)]">
          <img
            src={tmdbImage(item.poster_path, "w500")}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />

          <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1">
            {item.vote_average > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] font-semibold text-white backdrop-blur-md border border-white/10">
                <Star className="h-2.5 w-2.5 fill-violet-400 text-violet-400" />
                {item.vote_average.toFixed(1)}
              </span>
            ) : (
              <span />
            )}

            <span className="inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] font-medium uppercase tracking-wider text-violet-200 backdrop-blur-md border border-white/10">
              {isAnime ? (
                <>
                  <Sparkles className="h-2.5 w-2.5 text-violet-400" />
                  Anime
                </>
              ) : routeType === "tv" ? (
                "Series"
              ) : (
                "Movie"
              )}
            </span>
          </div>

          <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-[#050507] via-[#050507]/55 to-transparent p-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(watchHref);
                }}
                className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-600 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
              >
                <Play className="h-3.5 w-3.5 fill-white" />
                Play
              </button>
              <button
                type="button"
                onClick={handleToggleWatchlist}
                aria-label={inWatchlist ? "Remove from Watchlist" : "Add to Watchlist"}
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-xl border transition",
                  inWatchlist
                    ? "border-violet-400 bg-violet-600/40 text-white"
                    : "border-white/15 bg-black/65 text-slate-200 hover:border-violet-400"
                )}
              >
                {inWatchlist ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Bookmark className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  router.push(detailHref);
                }}
                aria-label="More Info"
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/15 bg-black/65 text-slate-200 transition hover:border-violet-400 hover:text-white"
              >
                <Info className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-2.5 px-0.5">
          <h3 className="truncate text-sm font-medium text-slate-100 transition-colors group-hover:text-violet-300">
            {title}
          </h3>
          <p className="mt-0.5 font-mono-tech text-[11px] text-slate-500">
            {year || "TBA"} · {routeType === "tv" ? "TV" : "Film"}
          </p>
        </div>
      </Link>
    </motion.div>
  );
}
