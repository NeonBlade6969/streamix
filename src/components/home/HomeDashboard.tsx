"use client";

import React from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Radio, Sparkles, Compass, ArrowUpRight, Layers } from "lucide-react";
import { TmdbMediaItem, TmdbPagedResponse } from "@/types/media";
import { discoverMedia, filterSafeItems, getTrending } from "@/lib/tmdb";
import { useStreamixStore } from "@/store/useStreamixStore";
import { HeroCarousel } from "@/components/media/HeroCarousel";
import { QuickSuggestExplorer } from "@/components/home/QuickSuggestExplorer";
import { ContinueWatchingRail } from "@/components/media/ContinueWatchingRail";
import { MediaRail } from "@/components/media/MediaRail";
import { HeroSkeleton } from "@/components/media/Skeletons";

interface HomeDashboardProps {
  initialTrendingDay: TmdbMediaItem[];
  initialTrendingWeek: TmdbMediaItem[];
  initialTopRatedMovies: TmdbMediaItem[];
  initialPopularAnime: TmdbMediaItem[];
  initialNowPlaying: TmdbMediaItem[];
  initialSciFi: TmdbMediaItem[];
}

export function HomeDashboard({
  initialTrendingDay,
  initialTrendingWeek,
  initialTopRatedMovies,
  initialPopularAnime,
  initialNowPlaying,
  initialSciFi,
}: HomeDashboardProps) {
  const safeMode = useStreamixStore((s) => s.preferences.safeMode);

  const { data: trendingDayRes, isLoading: loadingHero } = useQuery({
    queryKey: ["home-trending-day"],
    queryFn: () => getTrending("all", "day"),
    initialData: initialTrendingDay.length
      ? { page: 1, results: initialTrendingDay, total_pages: 1, total_results: initialTrendingDay.length }
      : undefined,
    staleTime: 1000 * 60 * 10,
  });

  const { data: trendingWeekRes } = useQuery({
    queryKey: ["home-trending-week"],
    queryFn: () => getTrending("all", "week"),
    initialData: initialTrendingWeek.length
      ? { page: 1, results: initialTrendingWeek, total_pages: 1, total_results: initialTrendingWeek.length }
      : undefined,
    staleTime: 1000 * 60 * 15,
  });

  const { data: topRatedRes } = useQuery({
    queryKey: ["home-top-rated"],
    queryFn: () =>
      discoverMedia("movie", {
        sort_by: "vote_average.desc",
        "vote_count.gte": 1800,
      }),
    initialData: initialTopRatedMovies.length
      ? { page: 1, results: initialTopRatedMovies, total_pages: 1, total_results: initialTopRatedMovies.length }
      : undefined,
    staleTime: 1000 * 60 * 30,
  });

  const { data: animeRes } = useQuery({
    queryKey: ["home-popular-anime"],
    queryFn: () =>
      discoverMedia("tv", {
        with_genres: "16",
        with_original_language: "ja",
        sort_by: "popularity.desc",
      }),
    initialData: initialPopularAnime.length
      ? { page: 1, results: initialPopularAnime, total_pages: 1, total_results: initialPopularAnime.length }
      : undefined,
    staleTime: 1000 * 60 * 20,
  });

  const { data: nowPlayingRes } = useQuery({
    queryKey: ["home-now-playing"],
    queryFn: async () => {
      const res = await fetch("/api/tmdb/movie/now_playing");
      if (!res.ok) throw new Error("Failed now playing");
      return (await res.json()) as TmdbPagedResponse<TmdbMediaItem>;
    },
    initialData: initialNowPlaying.length
      ? { page: 1, results: initialNowPlaying, total_pages: 1, total_results: initialNowPlaying.length }
      : undefined,
    staleTime: 1000 * 60 * 15,
  });

  const { data: sciFiRes } = useQuery({
    queryKey: ["home-scifi-spotlight"],
    queryFn: () =>
      discoverMedia("movie", {
        with_genres: "878",
        sort_by: "popularity.desc",
      }),
    initialData: initialSciFi.length
      ? { page: 1, results: initialSciFi, total_pages: 1, total_results: initialSciFi.length }
      : undefined,
    staleTime: 1000 * 60 * 30,
  });

  const heroItems = filterSafeItems(trendingDayRes?.results || [], safeMode);
  const weekItems = filterSafeItems(trendingWeekRes?.results || [], safeMode);
  const topRatedItems = filterSafeItems(topRatedRes?.results || [], safeMode);
  const animeItems = filterSafeItems(animeRes?.results || [], safeMode);
  const recentItems = filterSafeItems(nowPlayingRes?.results || [], safeMode);
  const sciFiItems = filterSafeItems(sciFiRes?.results || [], safeMode);

  return (
    <div className="pb-12">
      {loadingHero && heroItems.length === 0 ? (
        <HeroSkeleton />
      ) : heroItems.length > 0 ? (
        <HeroCarousel items={heroItems} />
      ) : (
        <section className="relative overflow-hidden border-b border-white/[0.07] bg-gradient-to-br from-[#0e0a1a] via-[#050507] to-[#080810] py-16">
          <div className="violet-bloom pointer-events-none absolute inset-0" />
          <div className="relative z-10 mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <p className="font-mono-tech text-xs font-semibold uppercase tracking-wider text-violet-300">
              Streamix Spotlight
            </p>
            <h1 className="font-display mt-2 text-3xl font-extrabold text-white sm:text-5xl">
              Movies, Series, Anime &amp; Live Sports
            </h1>
            <p className="mt-3 max-w-xl text-sm text-slate-400">
              Browse 10 adaptive streaming providers, MAL-mapped anime, and serverless WebRTC Watch Together rooms.
            </p>
          </div>
        </section>
      )}

      <div className="mx-auto mt-8 max-w-[1440px] space-y-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Link
            href="/streamix/networks"
            className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-violet-500/50 hover:bg-violet-950/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30">
                <Layers className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white">Networks</p>
                <p className="truncate text-xs text-slate-400">Netflix, Hulu, Apple TV+, Prime</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-violet-300" />
          </Link>

          <Link
            href="/streamix/anime"
            className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-violet-500/50 hover:bg-violet-950/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30">
                <Sparkles className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white">Anime Hub</p>
                <p className="truncate text-xs text-slate-400">MAL ID mapping, Sub &amp; Dub</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-violet-300" />
          </Link>

          <Link
            href="/streamix/live"
            className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-violet-500/50 hover:bg-violet-950/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30">
                <Radio className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white">Live &amp; Sports</p>
                <p className="truncate text-xs text-slate-400">StreamBetter channels &amp; events</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-violet-300" />
          </Link>

          <Link
            href="/streamix/discover"
            className="surface-card group flex items-center justify-between gap-3 rounded-2xl p-4 transition hover:border-violet-500/50 hover:bg-violet-950/20"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-300 border border-violet-500/30">
                <Compass className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white">Advanced Discover</p>
                <p className="truncate text-xs text-slate-400">Filter by genre, year, rating</p>
              </div>
            </div>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500 transition group-hover:text-violet-300" />
          </Link>
        </div>

        <ContinueWatchingRail />

        <QuickSuggestExplorer />

        <MediaRail
          title="Trending Today"
          subtitle="Real-time global cinema and series momentum"
          items={heroItems}
          viewAllHref="/streamix/discover"
        />

        <MediaRail
          title="Top 10 This Week"
          subtitle="Most-watched titles across Streamix"
          items={weekItems}
          showRank
        />

        <MediaRail
          title="Popular Anime"
          subtitle="Japanese animation with automatic MAL Sub/Dub routing"
          items={animeItems}
          forcedType="anime"
          viewAllHref="/streamix/anime"
        />

        <MediaRail
          title="Recently Added & In Theaters"
          subtitle="Fresh releases ready across all 10 providers"
          items={recentItems}
          forcedType="movie"
          viewAllHref="/streamix/movies"
        />

        <MediaRail
          title="Critically Acclaimed"
          subtitle="Highest-rated cinema classics and modern masterpieces"
          items={topRatedItems}
          forcedType="movie"
          viewAllHref="/streamix/discover?sort=vote_average.desc"
        />

        <MediaRail
          title="Sci-Fi & Cyberpunk Spotlight"
          subtitle="Curated genre showcase"
          items={sciFiItems}
          forcedType="movie"
          viewAllHref="/streamix/discover?genre=878"
        />
      </div>
    </div>
  );
}
