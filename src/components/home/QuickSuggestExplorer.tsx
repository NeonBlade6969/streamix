"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Flame,
  Ghost,
  Swords,
  Compass,
  Rocket,
  Zap,
  Smile,
  Search,
  Drama,
  Wand2,
  ShieldAlert,
  Film,
  Tv,
  Sparkles,
  Clapperboard,
  Shuffle,
  ArrowRight,
  Layers,
} from "lucide-react";
import { discoverMedia, tmdbFetch, filterSafeItems } from "@/lib/tmdb";
import { STREAMING_NETWORKS } from "@/lib/streaming-networks";
import { useStreamixStore } from "@/store/useStreamixStore";
import { MediaCard } from "@/components/media/MediaCard";
import { PosterCardSkeleton } from "@/components/media/Skeletons";
import type { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { cn } from "@/lib/utils";

type FormatOption = {
  id: "all" | "movie" | "tv" | "anime-series" | "anime-movie";
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const FORMAT_OPTIONS: FormatOption[] = [
  { id: "all", label: "All Formats", icon: Sparkles },
  { id: "movie", label: "Movie", icon: Film },
  { id: "tv", label: "TV Show", icon: Tv },
  { id: "anime-series", label: "Anime Series", icon: Layers },
  { id: "anime-movie", label: "Anime Movie", icon: Clapperboard },
];

type MoodGenreOption = {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  movieGenre?: number;
  tvGenre?: number;
};

const MOOD_GENRES: MoodGenreOption[] = [
  { id: "trending", label: "Trending Now", icon: Flame },
  { id: "horror", label: "Horror", icon: Ghost, movieGenre: 27, tvGenre: 9648 },
  { id: "action", label: "Action", icon: Swords, movieGenre: 28, tvGenre: 10759 },
  { id: "adventure", label: "Adventure", icon: Compass, movieGenre: 12, tvGenre: 10759 },
  { id: "scifi", label: "Sci-Fi", icon: Rocket, movieGenre: 878, tvGenre: 10765 },
  { id: "thriller", label: "Thriller", icon: Zap, movieGenre: 53, tvGenre: 80 },
  { id: "comedy", label: "Comedy", icon: Smile, movieGenre: 35, tvGenre: 35 },
  { id: "mystery", label: "Mystery", icon: Search, movieGenre: 9648, tvGenre: 9648 },
  { id: "drama", label: "Drama", icon: Drama, movieGenre: 18, tvGenre: 18 },
  { id: "fantasy", label: "Fantasy", icon: Wand2, movieGenre: 14, tvGenre: 10765 },
  { id: "crime", label: "Crime", icon: ShieldAlert, movieGenre: 80, tvGenre: 80 },
];

export function QuickSuggestExplorer() {
  const router = useRouter();
  const safeMode = useStreamixStore((s) => s.preferences.safeMode);
  const [format, setFormat] = useState<FormatOption["id"]>("all");
  const [moodId, setMoodId] = useState<string>("horror");
  const [shuffleSeed, setShuffleSeed] = useState<number>(1);

  const activeMood = useMemo(
    () => MOOD_GENRES.find((m) => m.id === moodId) ?? MOOD_GENRES[0],
    [moodId]
  );

  const query = useQuery<TmdbMediaItem[]>({
    queryKey: ["quick-suggest", format, moodId, shuffleSeed, safeMode],
    queryFn: async (): Promise<TmdbMediaItem[]> => {
      const page = shuffleSeed;

      if (format === "anime-series") {
        const res = await discoverMedia("tv", {
          page,
          with_genres: activeMood.tvGenre
            ? `16,${activeMood.tvGenre}`
            : "16",
          with_original_language: "ja",
          sort_by: "popularity.desc",
          include_adult: !safeMode,
        });
        return res.results.map((item) => ({ ...item, media_type: "tv" as const }));
      }

      if (format === "anime-movie") {
        const res = await discoverMedia("movie", {
          page,
          with_genres: activeMood.movieGenre
            ? `16,${activeMood.movieGenre}`
            : "16",
          with_original_language: "ja",
          sort_by: "popularity.desc",
          include_adult: !safeMode,
        });
        return res.results.map((item) => ({ ...item, media_type: "movie" as const }));
      }

      if (format === "movie") {
        if (moodId === "trending") {
          const res = await tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(
            "/trending/movie/week",
            { page }
          );
          return res.results.map((item) => ({ ...item, media_type: "movie" as const }));
        }
        const res = await discoverMedia("movie", {
          page,
          with_genres: activeMood.movieGenre,
          sort_by: "popularity.desc",
          "vote_count.gte": 80,
          include_adult: !safeMode,
        });
        return res.results.map((item) => ({ ...item, media_type: "movie" as const }));
      }

      if (format === "tv") {
        if (moodId === "trending") {
          const res = await tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(
            "/trending/tv/week",
            { page }
          );
          return res.results.map((item) => ({ ...item, media_type: "tv" as const }));
        }
        const res = await discoverMedia("tv", {
          page,
          with_genres: activeMood.tvGenre,
          sort_by: "popularity.desc",
          "vote_count.gte": 50,
          include_adult: !safeMode,
        });
        return res.results.map((item) => ({ ...item, media_type: "tv" as const }));
      }

      if (moodId === "trending") {
        const res = await tmdbFetch<TmdbPagedResponse<TmdbMediaItem>>(
          "/trending/all/day",
          { page }
        );
        return res.results.filter(
          (r) => r.media_type === "movie" || r.media_type === "tv"
        );
      }

      const [movies, tv] = await Promise.all([
        discoverMedia("movie", {
          page,
          with_genres: activeMood.movieGenre,
          sort_by: "popularity.desc",
          "vote_count.gte": 80,
          include_adult: !safeMode,
        }),
        discoverMedia("tv", {
          page,
          with_genres: activeMood.tvGenre,
          sort_by: "popularity.desc",
          "vote_count.gte": 50,
          include_adult: !safeMode,
        }),
      ]);

      const merged: TmdbMediaItem[] = [];
      const maxLen = Math.max(movies.results.length, tv.results.length);
      for (let i = 0; i < maxLen; i += 1) {
        if (movies.results[i]) {
          merged.push({ ...movies.results[i], media_type: "movie" });
        }
        if (tv.results[i]) {
          merged.push({ ...tv.results[i], media_type: "tv" });
        }
      }
      return merged;
    },
  });

  const items = filterSafeItems(query.data ?? [], safeMode).slice(0, 12);

  const handleSurpriseMe = () => {
    if (items.length > 0) {
      const pick = items[Math.floor(Math.random() * items.length)];
      const type = pick.media_type === "tv" || pick.name ? "tv" : "movie";
      const suffix =
        format === "anime-series"
          ? "?anime=1&type=tv"
          : format === "anime-movie"
          ? "?anime=1"
          : "";
      router.push(`/streamix/${type}/${pick.id}${suffix}`);
      return;
    }
    setShuffleSeed((s) => (s % 4) + 1);
  };

  return (
    <section className="space-y-6">
      <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C12] p-5 sm:p-6">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-violet-600/15 blur-[90px]" />

        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full border border-violet-500/35 bg-violet-600/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-200">
              <Sparkles className="h-3 w-3" />
              Mood &amp; Format Finder
            </div>
            <h2 className="font-display text-xl font-bold tracking-tight text-white sm:text-2xl">
              What do you feel like watching?
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex flex-wrap items-center gap-1 rounded-2xl border border-white/[0.08] bg-black/50 p-1">
              {FORMAT_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const active = format === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setFormat(opt.id);
                      setShuffleSeed(1);
                    }}
                    className={cn(
                      "relative flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors",
                      active ? "text-white" : "text-slate-400 hover:text-white"
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="suggest-format-pill"
                        transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                        className="absolute inset-0 rounded-xl bg-violet-600/35 border border-violet-500/50 will-change-transform"
                      />
                    )}
                    <Icon className="relative z-10 h-3.5 w-3.5" />
                    <span className="relative z-10 whitespace-nowrap">{opt.label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setShuffleSeed((s) => (s % 5) + 1)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-white"
              title="Refresh suggestions"
            >
              <Shuffle className="h-3.5 w-3.5 text-violet-400" />
              Refresh
            </button>

            <button
              type="button"
              onClick={handleSurpriseMe}
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
            >
              <Sparkles className="h-3.5 w-3.5" />
              Pick For Me
            </button>
          </div>
        </div>

        <div className="relative z-10 mt-4">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 pr-10 no-scrollbar">
            {MOOD_GENRES.map((genre) => {
              const Icon = genre.icon;
              const active = moodId === genre.id;
              return (
                <button
                  key={genre.id}
                  type="button"
                  onClick={() => {
                    setMoodId(genre.id);
                    setShuffleSeed(1);
                  }}
                  className={cn(
                    "relative flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                    active
                      ? "border-transparent text-white"
                      : "border-white/[0.07] bg-black/40 text-slate-400 hover:border-white/20 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="suggest-genre-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                      className="absolute inset-0 rounded-full bg-violet-600/25 border border-violet-500/50 shadow-[0_0_16px_rgba(124,58,237,0.3)] will-change-transform"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5 text-violet-300" />
                  <span className="relative z-10 whitespace-nowrap">{genre.label}</span>
                </button>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-[#0C0C12] to-transparent" />
        </div>

        <motion.div
          key={`${format}-${moodId}-${shuffleSeed}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mt-5 grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 will-change-[transform,opacity]"
        >
          {query.isLoading
            ? Array.from({ length: 12 }).map((_, idx) => (
                <PosterCardSkeleton key={idx} />
              ))
            : items.map((item) => (
                <MediaCard
                  key={`${item.media_type ?? format}-${item.id}`}
                  item={item}
                  className="w-full"
                />
              ))}
        </motion.div>
      </div>

      <div className="rounded-3xl border border-white/[0.07] bg-[#0C0C12] p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold tracking-tight text-white">
              Browse by Streaming Platform
            </h3>
            <p className="text-xs text-slate-400">
              Jump directly into Originals and catalogs from top networks
            </p>
          </div>
          <Link
            href="/streamix/networks"
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-semibold text-violet-300 transition hover:border-violet-500/50 hover:text-white"
          >
            All Platforms
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {STREAMING_NETWORKS.map((net) => (
            <Link
              key={net.id}
              href={`/streamix/networks?service=${encodeURIComponent(net.id)}`}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/[0.07] bg-black/45 p-3.5 transition-transform duration-200 hover:-translate-y-0.5 hover:border-violet-500/45"
            >
              <div
                className="pointer-events-none absolute -right-8 -top-8 h-20 w-20 rounded-full opacity-35 blur-xl transition-opacity group-hover:opacity-75"
                style={{ background: net.glowRgba }}
              />
              <span
                className="relative z-10 font-display text-sm font-black tracking-tight"
                style={{ color: net.accentHex }}
              >
                {net.shortMark}
              </span>
              <span className="relative z-10 mt-2.5 text-xs font-semibold text-slate-200 group-hover:text-white">
                {net.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
