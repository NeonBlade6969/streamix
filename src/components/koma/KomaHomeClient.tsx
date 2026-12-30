"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  Search,
  BookOpen,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  Sparkles,
} from "lucide-react";
import type { MangaListResponse, MangaSearchResponse } from "@/lib/mangahook";
import { getKomaHistory, komaImageSrc, KomaHistoryEntry } from "@/lib/koma-history";
import { cn } from "@/lib/utils";

interface KomaHomeClientProps {
  initialData: MangaListResponse;
}

export function KomaHomeClient({ initialData }: KomaHomeClientProps) {
  const router = useRouter();
  const [type, setType] = useState("newest");
  const [stateFilter, setStateFilter] = useState("all");
  const [category, setCategory] = useState("all");
  const [page, setPage] = useState(1);

  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [history, setHistory] = useState<KomaHistoryEntry[]>([]);

  useEffect(() => {
    setHistory(getKomaHistory());
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
      setPage(1);
    }, 320);
    return () => clearTimeout(t);
  }, [searchInput]);

  const isSearching = debouncedQuery.length >= 2;

  const {
    data: listData,
    isFetching: loadingList,
    isError: listError,
  } = useQuery<MangaListResponse>({
    queryKey: ["koma-list", type, stateFilter, category, page],
    queryFn: async () => {
      const qs = new URLSearchParams({
        page: String(page),
        type,
        state: stateFilter,
        category,
      });
      const res = await fetch(`/api/koma/mangaList?${qs.toString()}`);
      if (!res.ok) throw new Error("Failed to load manga");
      return res.json();
    },
    initialData:
      page === 1 && type === "newest" && stateFilter === "all" && category === "all"
        ? initialData
        : undefined,
    enabled: !isSearching,
    staleTime: 1000 * 60 * 5,
  });

  const {
    data: searchData,
    isFetching: loadingSearch,
    isError: searchError,
  } = useQuery<MangaSearchResponse>({
    queryKey: ["koma-search", debouncedQuery, page],
    queryFn: async () => {
      const res = await fetch(
        `/api/koma/search/${encodeURIComponent(debouncedQuery)}?page=${page}`
      );
      if (!res.ok) throw new Error("Search failed");
      return res.json();
    },
    enabled: isSearching,
    staleTime: 1000 * 60 * 5,
  });

  const items = isSearching
    ? searchData?.mangaList || []
    : listData?.mangaList || [];
  const totalPages = isSearching
    ? searchData?.metaData?.totalPages || 1
    : listData?.metaData?.totalPages || 1;
  const loading = isSearching ? loadingSearch : loadingList;
  const hasError = isSearching ? searchError : listError;

  const categories = initialData.metaData?.category || [];
  const types = initialData.metaData?.type || [
    { id: "newest", type: "Newest" },
    { id: "latest", type: "Latest" },
    { id: "topview", type: "Top View" },
  ];
  const states = initialData.metaData?.state || [
    { id: "all", type: "All" },
    { id: "Ongoing", type: "Ongoing" },
    { id: "Completed", type: "Completed" },
  ];

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <section className="relative overflow-hidden rounded-3xl border border-white/[0.07] bg-[#0B0B12] p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-rose-600/15 blur-[100px]" />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/35 bg-rose-600/15 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-rose-200">
              <Sparkles className="h-3 w-3" />
              MangaHook Powered
            </div>
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              Discover &amp; Read Manga
            </h1>
            <p className="text-xs text-slate-400 sm:text-sm">
              Clean, lag-free reading in Vertical Webtoon or Single Page mode.
            </p>
          </div>

          <div className="relative w-full lg:w-96">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search manga titles (e.g. Attack on Titan)..."
              className="w-full rounded-2xl border border-white/10 bg-black/50 py-3 pl-10 pr-10 text-sm text-white placeholder:text-slate-500 focus:border-rose-500/60 focus:outline-none"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {history.length > 0 && !isSearching && (
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-rose-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Continue Reading
            </h2>
          </div>
          <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
            {history.slice(0, 10).map((item) => (
              <Link
                key={item.mangaId}
                href={`/koma/manga/${encodeURIComponent(item.mangaId)}/${encodeURIComponent(
                  item.chapterId
                )}`}
                className="group flex w-64 shrink-0 items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0B0B12] p-2.5 transition hover:border-rose-500/50"
              >
                <img
                  src={komaImageSrc(item.imageUrl)}
                  alt={item.title}
                  className="h-16 w-12 shrink-0 rounded-xl object-cover bg-slate-900"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-white group-hover:text-rose-300">
                    {item.title}
                  </p>
                  <p className="mt-1 truncate font-mono-tech text-[11px] text-rose-300/80">
                    {item.chapterName}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {!isSearching && (
        <section className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
              {types.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setType(t.id);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-medium transition",
                    type === t.id
                      ? "bg-rose-600 text-white shadow-sm shadow-rose-600/30"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  {t.type}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
              {states.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setStateFilter(s.id);
                    setPage(1);
                  }}
                  className={cn(
                    "rounded-full px-3 py-1.5 text-xs font-medium transition",
                    stateFilter === s.id
                      ? "bg-white/10 text-white"
                      : "text-slate-400 hover:text-white"
                  )}
                >
                  {s.type}
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setCategory(cat.id);
                  setPage(1);
                }}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-xs font-medium transition",
                  category === cat.id
                    ? "border-rose-500/60 bg-rose-600/20 text-rose-200"
                    : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                )}
              >
                {cat.type}
              </button>
            ))}
          </div>
        </section>
      )}

      {loading && items.length === 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, i) => (
            <div key={i} className="space-y-2">
              <div className="skeleton-shimmer aspect-[2/3] w-full rounded-2xl" />
              <div className="skeleton-shimmer h-4 w-3/4 rounded" />
            </div>
          ))}
        </div>
      ) : hasError ? (
        <div className="rounded-3xl border border-rose-500/25 bg-[#0B0B12] p-12 text-center">
          <BookOpen className="mx-auto h-10 w-10 text-rose-400/70" />
          <p className="mt-3 font-display text-lg font-bold text-white">
            Could not reach MangaHook source
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Try refreshing or searching for another title.
          </p>
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-3xl border border-white/[0.07] bg-[#0B0B12] p-12 text-center">
          <p className="font-display text-lg font-bold text-white">No manga found</p>
          <p className="mt-1 text-xs text-slate-400">
            Try another keyword or reset your filters.
          </p>
        </div>
      ) : (
        <div
          className={cn(
            "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 transition-opacity duration-200",
            loading ? "opacity-60" : "opacity-100"
          )}
        >
          {items.map((manga) => {
            const href = `/koma/manga/${encodeURIComponent(manga.id)}`;
            return (
              <motion.div
                key={manga.id}
                whileHover={{ y: -4, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ type: "spring", stiffness: 380, damping: 26 }}
                onMouseEnter={() => router.prefetch(href)}
              >
                <Link href={href} prefetch className="group block">
                  <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B0B12] transition-all duration-200 group-hover:border-rose-500/70 group-hover:shadow-[0_12px_32px_rgba(244,63,94,0.22)]">
                    <img
                      src={komaImageSrc(manga.image)}
                      alt={manga.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#050507] to-transparent" />

                    {manga.view && (
                      <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] text-slate-200 backdrop-blur-md">
                        <Eye className="h-2.5 w-2.5 text-rose-400" />
                        {manga.view}
                      </span>
                    )}

                    {manga.chapter && (
                      <span className="absolute bottom-2 left-2 right-2 truncate font-mono-tech text-[10px] font-semibold text-rose-200">
                        {manga.chapter}
                      </span>
                    )}
                  </div>

                  <h3 className="mt-2 truncate text-sm font-medium text-slate-100 transition-colors group-hover:text-rose-300">
                    {manga.title}
                  </h3>
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-4">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B12] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Prev
          </button>
          <span className="font-mono-tech text-xs text-slate-400">
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B12] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 disabled:opacity-40"
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
