"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { Compass, SlidersHorizontal, RotateCcw, Loader2 } from "lucide-react";
import { discoverMedia, filterSafeItems, getGenres } from "@/lib/tmdb";
import { useStreamixStore } from "@/store/useStreamixStore";
import { MediaCard } from "@/components/media/MediaCard";
import { PosterCardSkeleton } from "@/components/media/Skeletons";
import { EmptyStateSvg } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  { code: "", label: "All Languages" },
  { code: "en", label: "English" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "hi", label: "Hindi" },
  { code: "pt", label: "Portuguese" },
];

const SORT_OPTIONS = [
  { value: "popularity.desc", label: "Popularity" },
  { value: "vote_average.desc", label: "Top Rated" },
  { value: "primary_release_date.desc", label: "Newest Releases" },
  { value: "revenue.desc", label: "Highest Revenue" },
];

export function DiscoverClient() {
  const searchParams = useSearchParams();
  const safeMode = useStreamixStore((s) => s.preferences.safeMode);

  const initialType = searchParams.get("type") === "tv" ? "tv" : "movie";
  const initialGenre = searchParams.get("genre");
  const initialSort = searchParams.get("sort") || "popularity.desc";

  const [mediaType, setMediaType] = useState<"movie" | "tv">(initialType);
  const [selectedGenres, setSelectedGenres] = useState<number[]>(
    initialGenre ? [Number(initialGenre)].filter((n) => !Number.isNaN(n)) : []
  );
  const [yearMin, setYearMin] = useState(1990);
  const [yearMax, setYearMax] = useState(2026);
  const [minRating, setMinRating] = useState(0);
  const [language, setLanguage] = useState("");
  const [maxRuntime, setMaxRuntime] = useState(240);
  const [sortBy, setSortBy] = useState(initialSort);

  const loadMoreRef = useRef<HTMLDivElement>(null);

  const { data: genresRes } = useQuery({
    queryKey: ["discover-genres", mediaType],
    queryFn: () => getGenres(mediaType),
    staleTime: 1000 * 60 * 60,
  });

  const {
    data,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery({
    queryKey: [
      "discover-feed",
      mediaType,
      selectedGenres,
      yearMin,
      yearMax,
      minRating,
      language,
      maxRuntime,
      sortBy,
      safeMode,
    ],
    initialPageParam: 1,
    queryFn: ({ pageParam }) => {
      const dateKey =
        mediaType === "movie" ? "primary_release_date" : "first_air_date";
      const normalizedSort =
        mediaType === "tv" && sortBy === "primary_release_date.desc"
          ? "first_air_date.desc"
          : mediaType === "tv" && sortBy === "revenue.desc"
            ? "popularity.desc"
            : sortBy;

      return discoverMedia(mediaType, {
        page: pageParam,
        sort_by: normalizedSort,
        with_genres: selectedGenres.length ? selectedGenres.join(",") : undefined,
        [`${dateKey}.gte`]: `${yearMin}-01-01`,
        [`${dateKey}.lte`]: `${yearMax}-12-31`,
        "vote_average.gte": minRating > 0 ? minRating : undefined,
        "vote_count.gte": sortBy === "vote_average.desc" ? 300 : 15,
        with_original_language: language || undefined,
        "with_runtime.lte": maxRuntime < 240 ? maxRuntime : undefined,
        include_adult: !safeMode,
      });
    },
    getNextPageParam: (lastPage) =>
      lastPage.page < Math.min(lastPage.total_pages, 25)
        ? lastPage.page + 1
        : undefined,
  });

  useEffect(() => {
    const el = loadMoreRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const allItems = useMemo(() => {
    const merged = data?.pages.flatMap((p) => p.results) || [];
    return filterSafeItems(merged, safeMode);
  }, [data, safeMode]);

  const toggleGenre = (id: number) => {
    setSelectedGenres((prev) =>
      prev.includes(id) ? prev.filter((g) => g !== id) : [...prev, id]
    );
  };

  const resetFilters = () => {
    setSelectedGenres([]);
    setYearMin(1990);
    setYearMax(2026);
    setMinRating(0);
    setLanguage("");
    setMaxRuntime(240);
    setSortBy("popularity.desc");
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-violet-400">
            <Compass className="h-4 w-4" />
            Deep Catalog Filter
          </div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Discover
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-white/10 bg-[#0C0C12] p-1 text-xs">
            {(["movie", "tv"] as const).map((t) => {
              const active = mediaType === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setMediaType(t);
                    setSelectedGenres([]);
                  }}
                  className={cn(
                    "relative rounded-lg px-4 py-1.5 font-semibold transition-colors",
                    active ? "text-white" : "text-slate-400 hover:text-white"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="discover-type-pill"
                      transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                      className="absolute inset-0 rounded-lg bg-violet-600/35 border border-violet-500/50 will-change-transform"
                    />
                  )}
                  <span className="relative z-10">
                    {t === "movie" ? "Movies" : "TV Shows"}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0C0C12] px-3.5 py-2 text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      <div className="surface-card space-y-5 rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
          <SlidersHorizontal className="h-3.5 w-3.5 text-violet-400" />
          Genres & Parameters
        </div>

        {/* Multi-select Genre Pills */}
        <div className="flex flex-wrap gap-2">
          {(genresRes?.genres || []).map((g) => {
            const active = selectedGenres.includes(g.id);
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => toggleGenre(g.id)}
                className={cn(
                  "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                  active
                    ? "border-violet-500 bg-violet-600/25 text-white shadow-[0_0_16px_rgba(124,58,237,0.28)]"
                    : "border-white/10 bg-black/40 text-slate-400 hover:border-violet-500/40 hover:text-white"
                )}
              >
                {g.name}
              </button>
            );
          })}
        </div>

        {/* Sliders & Dropdowns */}
        <div className="grid grid-cols-1 gap-5 border-t border-white/[0.06] pt-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Release Year Range</span>
              <span className="font-mono-tech text-violet-300">
                {yearMin} - {yearMax}
              </span>
            </div>
            <div className="flex gap-2">
              <input
                type="range"
                min={1950}
                max={2026}
                value={yearMin}
                onChange={(e) =>
                  setYearMin(Math.min(Number(e.target.value), yearMax))
                }
                className="w-full accent-violet-600"
              />
              <input
                type="range"
                min={1950}
                max={2026}
                value={yearMax}
                onChange={(e) =>
                  setYearMax(Math.max(Number(e.target.value), yearMin))
                }
                className="w-full accent-violet-600"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Minimum Rating</span>
              <span className="font-mono-tech text-violet-300">
                {minRating > 0 ? `${minRating.toFixed(1)}+` : "Any"}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={9}
              step={0.5}
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Max Runtime</span>
              <span className="font-mono-tech text-violet-300">
                {maxRuntime >= 240 ? "Any" : `${maxRuntime}m`}
              </span>
            </div>
            <input
              type="range"
              min={45}
              max={240}
              step={15}
              value={maxRuntime}
              onChange={(e) => setMaxRuntime(Number(e.target.value))}
              className="w-full accent-violet-600"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div className="space-y-1.5">
              <label className="block text-[11px] text-slate-400">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-2.5 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                {LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] text-slate-400">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-black/50 px-2.5 py-2 text-xs text-white focus:border-violet-500 focus:outline-none"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Results Grid */}
      {isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 18 }).map((_, i) => (
            <PosterCardSkeleton key={i} />
          ))}
        </div>
      ) : allItems.length === 0 ? (
        <div className="surface-card flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <EmptyStateSvg className="h-24 w-24" />
          <p className="font-display mt-4 text-lg font-bold text-white">
            No Matching Titles
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try widening your year range, rating threshold, or genre filters.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {allItems.map((item, idx) => (
              <MediaCard
                key={`${item.id}-${idx}`}
                item={item}
                forcedType={mediaType}
                className="w-full"
              />
            ))}
          </div>

          <div ref={loadMoreRef} className="flex justify-center py-8">
            {isFetchingNextPage ? (
              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#0C0C12] px-4 py-2 text-xs text-slate-300">
                <Loader2 className="h-4 w-4 animate-spin text-violet-400" />
                Loading more titles...
              </div>
            ) : hasNextPage ? (
              <button
                type="button"
                onClick={() => fetchNextPage()}
                className="rounded-xl border border-white/15 bg-[#0C0C12] px-5 py-2.5 text-xs font-semibold text-white transition hover:border-violet-500"
              >
                Load More
              </button>
            ) : null}
          </div>
        </>
      )}
    </div>
  );
}
