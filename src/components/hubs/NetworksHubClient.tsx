"use client";

import React, { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Tv,
  Film,
  Sparkles,
  ArrowUpDown,
  Loader2,
  SlidersHorizontal,
} from "lucide-react";
import { discoverMedia, filterSafeItems } from "@/lib/tmdb";
import { STREAMING_NETWORKS, getNetworkById } from "@/lib/streaming-networks";
import { useStreamixStore } from "@/store/useStreamixStore";
import { MediaCard } from "@/components/media/MediaCard";
import { PosterCardSkeleton } from "@/components/media/Skeletons";
import { cn } from "@/lib/utils";

const GENRE_FILTERS = [
  { id: "all", label: "All Genres" },
  { id: "action", label: "Action", movieId: 28, tvId: 10759 },
  { id: "scifi", label: "Sci-Fi", movieId: 878, tvId: 10765 },
  { id: "drama", label: "Drama", movieId: 18, tvId: 18 },
  { id: "comedy", label: "Comedy", movieId: 35, tvId: 35 },
  { id: "crime", label: "Crime & Thriller", movieId: 80, tvId: 80 },
  { id: "animation", label: "Animation", movieId: 16, tvId: 16 },
];

export function NetworksHubClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const serviceParam = searchParams.get("service");
  const safeMode = useStreamixStore((s) => s.preferences.safeMode);
  const gridDensity = useStreamixStore((s) => s.preferences.gridDensity);

  const [selectedId, setSelectedId] = useState<string>(
    getNetworkById(serviceParam).id
  );
  const [mediaTab, setMediaTab] = useState<"tv" | "movie">("tv");
  const [sortBy, setSortBy] = useState<"popularity.desc" | "vote_average.desc" | "first_air_date.desc">(
    "popularity.desc"
  );
  const [genreKey, setGenreKey] = useState<string>("all");

  useEffect(() => {
    if (serviceParam) {
      setSelectedId(getNetworkById(serviceParam).id);
    }
  }, [serviceParam]);

  const activeNetwork = getNetworkById(selectedId);
  const activeGenre = GENRE_FILTERS.find((g) => g.id === genreKey);

  const handleSelectNetwork = (id: string) => {
    setSelectedId(id);
    router.replace(`/networks?service=${encodeURIComponent(id)}`, {
      scroll: false,
    });
  };

  const query = useInfiniteQuery({
    queryKey: [
      "networks-catalog",
      activeNetwork.id,
      mediaTab,
      sortBy,
      genreKey,
      safeMode,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      const normalizedSort =
        mediaTab === "movie" && sortBy === "first_air_date.desc"
          ? "primary_release_date.desc"
          : sortBy;

      const genreId =
        mediaTab === "tv" ? activeGenre?.tvId : activeGenre?.movieId;

      if (mediaTab === "tv") {
        return discoverMedia("tv", {
          page: pageParam,
          with_networks: activeNetwork.tvNetworkId,
          sort_by: normalizedSort,
          with_genres: genreId,
          "vote_count.gte":
            sortBy === "vote_average.desc" ? 120 : undefined,
          include_adult: !safeMode,
        });
      }

      return discoverMedia("movie", {
        page: pageParam,
        with_watch_providers: activeNetwork.watchProviderId,
        watch_region: "US",
        sort_by: normalizedSort,
        with_genres: genreId,
        "vote_count.gte": sortBy === "vote_average.desc" ? 150 : undefined,
        include_adult: !safeMode,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage.page < Math.min(lastPage.total_pages, 15)
        ? lastPage.page + 1
        : undefined,
  });

  const items = filterSafeItems(
    query.data?.pages.flatMap((p) =>
      p.results.map((item) => ({ ...item, media_type: mediaTab }))
    ) ?? [],
    safeMode
  );

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8">
      {/* Header Banner */}
      <div
        className="relative mb-7 overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0C0C12] p-6 sm:p-8 transition-colors duration-300"
        style={{
          boxShadow: `0 24px 80px -24px ${activeNetwork.glowRgba}`,
        }}
      >
        <div
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full blur-[90px] transition-colors duration-500"
          style={{ background: activeNetwork.glowRgba }}
        />

        <div className="relative z-10 flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-600/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-violet-200">
              <Layers className="h-3.5 w-3.5" />
              Streaming Platforms & Originals
            </div>
            <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {activeNetwork.name} Catalog
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-slate-400">
              {activeNetwork.tagline}. Select any major platform below to browse its exclusive TV originals and movies on Streamix.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-black/50 font-display text-lg font-extrabold tracking-tight text-white shadow-xl">
              <span style={{ color: activeNetwork.accentHex }}>
                {activeNetwork.shortMark}
              </span>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono-tech text-[11px] text-slate-200">
                <Sparkles className="h-3 w-3 text-violet-400" />
                {activeNetwork.badgeText}
              </span>
              <p className="mt-1 text-[11px] text-slate-500">
                {query.data?.pages[0]?.total_results?.toLocaleString() ?? "..."} titles indexed
              </p>
            </div>
          </div>
        </div>

        {/* Platform Selector Strip with shared layoutId highlight */}
        <div className="relative z-10 mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-8">
          {STREAMING_NETWORKS.map((net) => {
            const isSelected = net.id === activeNetwork.id;
            return (
              <button
                key={net.id}
                type="button"
                onClick={() => handleSelectNetwork(net.id)}
                className={cn(
                  "relative flex flex-col items-start justify-between rounded-2xl border px-3.5 py-3 text-left transition-colors",
                  isSelected
                    ? "border-transparent text-white"
                    : "border-white/[0.07] bg-black/40 text-slate-400 hover:border-white/20 hover:text-white"
                )}
              >
                {isSelected && (
                  <motion.span
                    layoutId="active-network-card"
                    transition={{ type: "spring", stiffness: 480, damping: 34, mass: 0.7 }}
                    className="absolute inset-0 rounded-2xl border border-violet-400/60 bg-white/[0.08] will-change-transform"
                    style={{
                      boxShadow: `0 0 28px ${net.glowRgba}`,
                    }}
                  />
                )}
                <div className="relative z-10 flex w-full items-center justify-between">
                  <span
                    className="font-display text-sm font-black tracking-tight"
                    style={{ color: net.accentHex }}
                  >
                    {net.shortMark}
                  </span>
                  <span className="rounded bg-white/[0.06] px-1.5 py-0.5 font-mono-tech text-[9px] text-slate-300">
                    {net.badgeText}
                  </span>
                </div>
                <span className="relative z-10 mt-2 text-xs font-semibold text-white">
                  {net.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Controls Bar: TV vs Movies + Genres + Sort */}
      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-white/[0.07] bg-[#0C0C12] p-3.5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3">
          {/* Media Type Tabs */}
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-black/50 p-1">
            {(
              [
                { id: "tv", label: "TV Originals", icon: Tv },
                { id: "movie", label: "Movies", icon: Film },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              const active = mediaTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setMediaTab(tab.id)}
                  className={cn(
                    "relative flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors",
                    active ? "text-white" : "text-slate-400 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="network-media-tab"
                      transition={{ type: "spring", stiffness: 520, damping: 35 }}
                      className="absolute inset-0 rounded-lg bg-violet-600/35 border border-violet-500/50 will-change-transform"
                    />
                  )}
                  <Icon className="relative z-10 h-3.5 w-3.5" />
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Genre Filter Pills */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            <SlidersHorizontal className="mr-1 h-3.5 w-3.5 shrink-0 text-slate-500" />
            {GENRE_FILTERS.map((g) => {
              const active = genreKey === g.id;
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGenreKey(g.id)}
                  className={cn(
                    "relative whitespace-nowrap rounded-full px-3 py-1 text-xs font-medium transition-colors",
                    active ? "text-white" : "text-slate-400 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="network-genre-pill"
                      transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      className="absolute inset-0 rounded-full border border-violet-500/50 bg-violet-600/25 will-change-transform"
                    />
                  )}
                  <span className="relative z-10">{g.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Sort */}
        <div className="flex items-center gap-2 self-end lg:self-auto">
          <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
          <select
            value={sortBy}
            onChange={(e) =>
              setSortBy(
                e.target.value as
                  | "popularity.desc"
                  | "vote_average.desc"
                  | "first_air_date.desc"
              )
            }
            className="rounded-xl border border-white/10 bg-black/50 px-3 py-1.5 text-xs text-slate-200 focus:border-violet-500 focus:outline-none"
          >
            <option value="popularity.desc">Most Popular</option>
            <option value="vote_average.desc">Top Rated</option>
            <option value="first_air_date.desc">Newest Releases</option>
          </select>
        </div>
      </div>

      {/* Results Grid with crisp GPU fade */}
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.div
          key={`${activeNetwork.id}-${mediaTab}-${genreKey}-${sortBy}`}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
          className={cn(
            "grid gap-4 will-change-[transform,opacity]",
            gridDensity === "compact"
              ? "grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-7"
              : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
          )}
        >
          {query.isLoading
            ? Array.from({ length: 18 }).map((_, i) => (
                <PosterCardSkeleton key={i} />
              ))
            : items.map((item) => (
                <MediaCard
                  key={`${item.media_type}-${item.id}`}
                  item={item}
                  className="w-full"
                />
              ))}
        </motion.div>
      </AnimatePresence>

      {!query.isLoading && items.length === 0 && (
        <div className="mt-8 rounded-2xl border border-white/[0.07] bg-[#0C0C12] py-16 text-center">
          <p className="font-display text-base font-semibold text-white">
            No titles found for this filter combination
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try switching between TV Originals and Movies or resetting the genre filter.
          </p>
        </div>
      )}

      {query.hasNextPage && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => query.fetchNextPage()}
            disabled={query.isFetchingNextPage}
            className="inline-flex items-center gap-2 rounded-full border border-violet-500/40 bg-violet-600/20 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-600/35 disabled:opacity-50"
          >
            {query.isFetchingNextPage && (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            )}
            Load More from {activeNetwork.name}
          </button>
        </div>
      )}
    </div>
  );
}
