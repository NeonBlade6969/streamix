"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  Clock,
  TrendingUp,
  Film,
  Tv,
  User,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import {
  filterSafeItems,
  getTrending,
  isAnimeItem,
  searchMulti,
  tmdbImage,
} from "@/lib/tmdb";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { TmdbMediaItem } from "@/types/media";
import { cn } from "@/lib/utils";

export function CommandSearchModal() {
  const router = useRouter();
  const { isSearchOpen, setSearchOpen } = useUiStore();
  const { recentSearches, addRecentSearch, clearRecentSearches, preferences } =
    useStreamixStore();

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 220);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (isSearchOpen) {
      setActiveIndex(0);
      setTimeout(() => inputRef.current?.focus(), 40);
    } else {
      setQuery("");
      setDebounced("");
    }
  }, [isSearchOpen]);

  const { data: searchData, isFetching } = useQuery({
    queryKey: ["command-search", debounced, preferences.safeMode],
    queryFn: () => searchMulti(debounced, 1, !preferences.safeMode),
    enabled: isSearchOpen && debounced.length >= 2,
    staleTime: 1000 * 60 * 5,
  });

  const { data: trendingData } = useQuery({
    queryKey: ["command-trending"],
    queryFn: () => getTrending("all", "day"),
    enabled: isSearchOpen,
    staleTime: 1000 * 60 * 15,
  });

  const results = useMemo(() => {
    if (debounced.length >= 2) {
      return filterSafeItems(searchData?.results || [], preferences.safeMode).slice(
        0,
        10
      );
    }
    return filterSafeItems(trendingData?.results || [], preferences.safeMode).slice(
      0,
      6
    );
  }, [debounced, searchData, trendingData, preferences.safeMode]);

  const getItemHref = (item: TmdbMediaItem) => {
    if (item.media_type === "person") return `/streamix/person/${item.id}`;
    if (item.media_type === "tv") return `/streamix/tv/${item.id}`;
    return `/streamix/movie/${item.id}`;
  };

  const navigateToItem = (item: TmdbMediaItem) => {
    if (debounced.length >= 2) {
      addRecentSearch(debounced);
    }
    setSearchOpen(false);
    router.push(getItemHref(item));
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (results.length ? (prev + 1) % results.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length ? (prev - 1 + results.length) % results.length : 0
      );
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigateToItem(results[activeIndex]);
    } else if (e.key === "Escape") {
      setSearchOpen(false);
    }
  };

  return (
    <AnimatePresence>
      {isSearchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/80 px-4 pt-16 backdrop-blur-md sm:pt-24"
          onClick={() => setSearchOpen(false)}
        >
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleKeyDown}
            className="glass-panel w-full max-w-2xl overflow-hidden rounded-2xl shadow-2xl shadow-black"
          >
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5">
              <Search className="h-4 w-4 shrink-0 text-violet-400" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActiveIndex(0);
                }}
                placeholder="Search movies, series, anime, actors or directors..."
                className="w-full bg-transparent text-sm text-white placeholder:text-slate-500 focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="rounded-md p-1 text-slate-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="font-mono-tech rounded border border-white/10 bg-white/5 px-2 py-0.5 text-[10px] text-slate-400 hover:text-white"
              >
                ESC
              </button>
            </div>

            {debounced.length < 2 && recentSearches.length > 0 && (
              <div className="border-b border-white/[0.06] px-4 py-3">
                <div className="mb-2 flex items-center justify-between">
                  <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    <Clock className="h-3 w-3" />
                    Recent Searches
                  </span>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-[11px] text-slate-500 hover:text-violet-300"
                  >
                    Clear
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => setQuery(term)}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300 transition hover:border-violet-500/50 hover:text-white"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="max-h-[60vh] overflow-y-auto p-2">
              <div className="px-2.5 py-1.5 text-[11px] font-medium uppercase tracking-wider text-slate-400">
                {debounced.length >= 2 ? (
                  isFetching ? (
                    "Searching TMDB catalog..."
                  ) : (
                    `Results (${results.length})`
                  )
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <TrendingUp className="h-3 w-3 text-violet-400" />
                    Trending Quick Jump
                  </span>
                )}
              </div>

              {results.length === 0 && debounced.length >= 2 && !isFetching ? (
                <div className="px-4 py-10 text-center text-xs text-slate-400">
                  No matching titles or people found for &ldquo;{debounced}&rdquo;.
                </div>
              ) : (
                <div className="space-y-1">
                  {results.map((item, idx) => {
                    const title = item.title || item.name || "Untitled";
                    const year = (item.release_date || item.first_air_date || "").slice(
                      0,
                      4
                    );
                    const isAnime = item.media_type !== "person" && isAnimeItem(item);
                    const imgPath =
                      item.media_type === "person" ? item.profile_path : item.poster_path;
                    const isSelected = idx === activeIndex;

                    return (
                      <button
                        key={`${item.media_type}-${item.id}`}
                        type="button"
                        onMouseEnter={() => setActiveIndex(idx)}
                        onClick={() => navigateToItem(item)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition",
                          isSelected
                            ? "bg-violet-600/20 border border-violet-500/40"
                            : "border border-transparent hover:bg-white/[0.04]"
                        )}
                      >
                        <img
                          src={tmdbImage(imgPath, "w185")}
                          alt={title}
                          className="h-12 w-9 shrink-0 rounded-md object-cover bg-slate-900"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-sm font-medium text-white">
                              {title}
                            </p>
                            {isAnime && (
                              <span className="inline-flex items-center gap-1 rounded bg-violet-500/20 px-1.5 py-0.5 font-mono-tech text-[10px] text-violet-300">
                                <Sparkles className="h-2.5 w-2.5" />
                                ANIME
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-400">
                            <span className="inline-flex items-center gap-1 capitalize">
                              {item.media_type === "person" ? (
                                <User className="h-3 w-3 text-violet-400" />
                              ) : item.media_type === "tv" ? (
                                <Tv className="h-3 w-3 text-violet-400" />
                              ) : (
                                <Film className="h-3 w-3 text-violet-400" />
                              )}
                              {item.media_type || "movie"}
                            </span>
                            {year && <span>{year}</span>}
                            {item.vote_average > 0 && (
                              <span className="font-mono-tech text-violet-300">
                                {item.vote_average.toFixed(1)}
                              </span>
                            )}
                          </div>
                        </div>
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-slate-500" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
