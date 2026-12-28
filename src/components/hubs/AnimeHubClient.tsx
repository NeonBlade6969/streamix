"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Sparkles, Calendar, CheckCircle2 } from "lucide-react";
import { discoverMedia, filterSafeItems } from "@/lib/tmdb";
import { TmdbMediaItem } from "@/types/media";
import { useStreamixStore } from "@/store/useStreamixStore";
import { MediaCard } from "@/components/media/MediaCard";
import { PosterCardSkeleton } from "@/components/media/Skeletons";
import { cn } from "@/lib/utils";

interface AnimeHubClientProps {
  initialPopular: TmdbMediaItem[];
  initialTopRated: TmdbMediaItem[];
  initialMovies: TmdbMediaItem[];
}

const SEASON_FILTERS = [
  { id: "all", label: "All Popular", airDateGte: undefined },
  { id: "airing", label: "2025 - 2026 Airing", airDateGte: "2025-01-01" },
  { id: "recent", label: "Recent Hits (2023+)", airDateGte: "2023-01-01" },
  { id: "classics", label: "Classic Era (<2015)", airDateLte: "2014-12-31" },
];

export function AnimeHubClient({
  initialPopular,
  initialTopRated,
  initialMovies,
}: AnimeHubClientProps) {
  const { preferences, updatePreferences } = useStreamixStore();
  const [seasonFilter, setSeasonFilter] = useState<string>("all");
  const [tab, setTab] = useState<"series" | "top" | "movies">("series");

  const activeFilter =
    SEASON_FILTERS.find((f) => f.id === seasonFilter) || SEASON_FILTERS[0];

  const { data: filteredSeries, isLoading } = useQuery({
    queryKey: ["anime-hub", tab, seasonFilter],
    queryFn: () => {
      if (tab === "movies") {
        return discoverMedia("movie", {
          with_genres: "16",
          with_original_language: "ja",
          sort_by: "popularity.desc",
        });
      }
      return discoverMedia("tv", {
        with_genres: "16",
        with_original_language: "ja",
        sort_by: tab === "top" ? "vote_average.desc" : "popularity.desc",
        "vote_count.gte": tab === "top" ? 300 : 10,
        "first_air_date.gte": activeFilter.airDateGte,
        "first_air_date.lte": activeFilter.airDateLte,
      });
    },
    initialData:
      seasonFilter === "all" && tab === "series" && initialPopular.length
        ? { page: 1, results: initialPopular, total_pages: 1, total_results: initialPopular.length }
        : seasonFilter === "all" && tab === "top" && initialTopRated.length
          ? { page: 1, results: initialTopRated, total_pages: 1, total_results: initialTopRated.length }
          : tab === "movies" && initialMovies.length
            ? { page: 1, results: initialMovies, total_pages: 1, total_results: initialMovies.length }
            : undefined,
    staleTime: 1000 * 60 * 15,
  });

  const items = filterSafeItems(filteredSeries?.results || [], preferences.safeMode);

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div className="surface-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
        <div className="violet-bloom pointer-events-none absolute inset-0" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/40 bg-violet-600/20 px-3 py-1 text-xs font-medium text-violet-200">
              <Sparkles className="h-3.5 w-3.5" />
              Anime Hub — AniList & MyAnimeList Synced
            </div>
            <h1 className="font-display text-3xl font-extrabold text-white sm:text-4xl">
              Streamix Anime
            </h1>
            <p className="max-w-2xl text-sm text-slate-300">
              Automatic TMDB-to-MAL ID resolution for VidLink Sub/Dub streams with
              fallback across all 10 engines.
            </p>
          </div>

          {/* Sub / Dub Preference Switch */}
          <div className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-black/50 p-3.5">
            <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
              Default Audio Preference
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {(["sub", "dub"] as const).map((audio) => (
                <button
                  key={audio}
                  type="button"
                  onClick={() => updatePreferences({ animeAudio: audio })}
                  className={cn(
                    "rounded-xl px-4 py-2 font-mono-tech text-xs font-bold uppercase transition",
                    preferences.animeAudio === audio
                      ? "bg-violet-600 text-white shadow-lg shadow-violet-600/30"
                      : "bg-white/[0.04] text-slate-400 hover:text-white"
                  )}
                >
                  {audio === "sub" ? "SUB (Original)" : "DUB (English)"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs & Seasonal Filter */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0C0C12] p-1">
          {[
            { id: "series", label: "Popular Series" },
            { id: "top", label: "Top Rated" },
            { id: "movies", label: "Anime Films" },
          ].map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as "series" | "top" | "movies")}
                className={cn(
                  "relative rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                  active ? "text-white" : "text-slate-400 hover:text-white"
                )}
              >
                {active && (
                  <motion.span
                    layoutId="anime-tab-pill"
                    transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                    className="absolute inset-0 rounded-lg bg-violet-600/35 border border-violet-500/50 will-change-transform"
                  />
                )}
                <span className="relative z-10">{t.label}</span>
              </button>
            );
          })}
        </div>

        {tab !== "movies" && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Calendar className="mr-1 h-4 w-4 text-violet-400" />
            {SEASON_FILTERS.map((sf) => {
              const active = seasonFilter === sf.id;
              return (
                <button
                  key={sf.id}
                  type="button"
                  onClick={() => setSeasonFilter(sf.id)}
                  className={cn(
                    "relative rounded-full border px-3 py-1.5 text-xs transition-colors",
                    active
                      ? "border-transparent text-white"
                      : "border-white/10 bg-[#0C0C12] text-slate-400 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="anime-season-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                      className="absolute inset-0 rounded-full border border-violet-500 bg-violet-600/25 will-change-transform"
                    />
                  )}
                  <span className="relative z-10">{sf.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <PosterCardSkeleton key={i} />
          ))}
        </div>
      ) : (
        <motion.div
          key={`${tab}-${seasonFilter}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 will-change-[transform,opacity]"
        >
          {items.map((item) => (
            <MediaCard
              key={item.id}
              item={item}
              forcedType={tab === "movies" ? "movie" : "anime"}
              className="w-full"
            />
          ))}
        </motion.div>
      )}
    </div>
  );
}
