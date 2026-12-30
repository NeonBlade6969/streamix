"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import {
  Search,
  BookOpen,
  Eye,
  ChevronLeft,
  ChevronRight,
  X,
  Clock,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import type { MangaListResponse, MangaSearchResponse } from "@/lib/mangahook";
import { getKomaHistory, komaImageSrc, KomaHistoryEntry } from "@/lib/koma-history";
import {
  AnimatedNumber,
  AnimatedText,
  ScrollProgressBar,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import { SPRINGS } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface KomaHomeClientProps {
  initialData: MangaListResponse;
}

function MangaCoverImage({ src, alt, eager }: { src: string; alt: string; eager?: boolean }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-rose-950/40 via-[#0d0d16] to-slate-950 p-4 text-center">
        <BookOpen className="h-8 w-8 text-rose-400/50" />
        <span className="line-clamp-2 text-[11px] font-medium text-slate-400">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={komaImageSrc(src)}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? "eager" : "lazy"}
      onError={() => setFailed(true)}
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
    />
  );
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
  const hasInitialList =
    initialData.mangaList && initialData.mangaList.length > 0;

  const {
    data: listData,
    isFetching: loadingList,
    isError: listError,
    refetch: refetchList,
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
      hasInitialList &&
      page === 1 &&
      type === "newest" &&
      stateFilter === "all" &&
      category === "all"
        ? initialData
        : undefined,
    enabled: !isSearching,
    staleTime: 1000 * 60 * 5,
    retry: 2,
  });

  const {
    data: searchData,
    isFetching: loadingSearch,
    isError: searchError,
    refetch: refetchSearch,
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
    retry: 1,
  });

  const items = isSearching
    ? searchData?.mangaList || []
    : listData?.mangaList || [];
  const totalPages = isSearching
    ? searchData?.metaData?.totalPages || 1
    : listData?.metaData?.totalPages || 1;
  const totalStories = listData?.metaData?.totalStories || items.length;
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

  const activeCategoryLabel =
    categories.find((c) => c.id === category)?.type || "ALL";

  return (
    <>
      <ScrollProgressBar colorClass="from-rose-500 via-pink-400 to-violet-500" />
      <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-8 sm:px-6 lg:px-8">
        {/* Header + Search */}
        <motion.section
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B0B12] p-6 sm:p-8"
        >
          <div className="pointer-events-none absolute -right-24 -top-24 h-64 w-64 rounded-full bg-rose-600/18 blur-[110px]" />
          <div className="pointer-events-none absolute -bottom-24 left-1/3 h-48 w-72 rounded-full bg-pink-600/10 blur-[100px]" />

          <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-rose-500/35 bg-rose-600/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-rose-200">
                <Sparkles className="h-3 w-3" />
                <span>MangaHook + MangaDex</span>
                {totalStories > 0 && !isSearching && (
                  <span className="text-rose-300/80">
                    · <AnimatedNumber value={totalStories} /> titles
                  </span>
                )}
              </div>
              <h1 className="font-display text-2xl font-extrabold tracking-tight text-white sm:text-4xl">
                <AnimatedText
                  text={
                    isSearching
                      ? `Results for "${debouncedQuery}"`
                      : category !== "all"
                        ? `${activeCategoryLabel} Manga`
                        : "Discover & Read Manga"
                  }
                />
              </h1>
              <p className="max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
                Lag-free reading in Vertical Webtoon or Single Page mode with automatic
                chapter tracking and instant search.
              </p>
            </div>

            <div className="relative w-full lg:w-[400px]">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search manga (e.g. Berserk, Naruto)..."
                className="w-full rounded-2xl border border-white/10 bg-black/55 py-3.5 pl-11 pr-10 text-sm text-white placeholder:text-slate-500 transition focus:border-rose-500/60 focus:bg-black/75 focus:outline-none"
              />
              <AnimatePresence>
                {searchInput && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.7 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.7 }}
                    transition={SPRINGS.snappy}
                    type="button"
                    onClick={() => setSearchInput("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 hover:text-white"
                  >
                    <X className="h-4 w-4" />
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.section>

        {/* Continue Reading */}
        <AnimatePresence>
          {history.length > 0 && !isSearching && (
            <ScrollReveal className="space-y-3">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-rose-400" />
                <h2 className="font-display text-lg font-bold text-white">
                  Continue Reading
                </h2>
              </div>
              <div className="no-scrollbar flex gap-3.5 overflow-x-auto pb-2">
                {history.slice(0, 10).map((item) => (
                  <motion.div
                    key={item.mangaId}
                    whileHover={{ y: -3, scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    transition={SPRINGS.snappy}
                    className="shrink-0"
                  >
                    <Link
                      href={`/koma/manga/${encodeURIComponent(item.mangaId)}/${encodeURIComponent(
                        item.chapterId
                      )}`}
                      className="group flex w-64 items-center gap-3 rounded-2xl border border-white/[0.07] bg-[#0B0B12] p-2.5 transition-colors hover:border-rose-500/50 hover:shadow-[0_8px_24px_rgba(244,63,94,0.16)]"
                    >
                      <img
                        src={komaImageSrc(item.imageUrl)}
                        alt={item.title}
                        referrerPolicy="no-referrer"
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
                  </motion.div>
                ))}
              </div>
            </ScrollReveal>
          )}
        </AnimatePresence>

        {/* Filter Controls */}
        {!isSearching && (
          <section className="space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
                {types.map((t) => {
                  const active = type === t.id;
                  return (
                    <motion.button
                      key={t.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setType(t.id);
                        setPage(1);
                      }}
                      className={cn(
                        "relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors",
                        active ? "text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="koma-type-pill"
                          transition={SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-rose-600 shadow-sm shadow-rose-600/35"
                        />
                      )}
                      <span className="relative z-10">{t.type}</span>
                    </motion.button>
                  );
                })}
              </div>

              <div className="flex items-center gap-1 rounded-full border border-white/[0.07] bg-white/[0.02] p-1">
                {states.map((s) => {
                  const active = stateFilter === s.id;
                  return (
                    <motion.button
                      key={s.id}
                      type="button"
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        setStateFilter(s.id);
                        setPage(1);
                      }}
                      className={cn(
                        "relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active ? "text-white" : "text-slate-400 hover:text-white"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="koma-state-pill"
                          transition={SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-white/12 border border-white/15"
                        />
                      )}
                      <span className="relative z-10">{s.type}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <div className="relative">
              <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1 pr-10">
                {categories.map((cat) => {
                  const active = category === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        setCategory(cat.id);
                        setPage(1);
                      }}
                      className={cn(
                        "relative shrink-0 rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        active
                          ? "border-rose-500/60 text-rose-100"
                          : "border-white/[0.07] bg-white/[0.02] text-slate-400 hover:border-white/20 hover:text-white"
                      )}
                    >
                      {active && (
                        <motion.span
                          layoutId="koma-cat-pill"
                          transition={SPRINGS.snappy}
                          className="absolute inset-0 rounded-full bg-rose-600/25"
                        />
                      )}
                      <span className="relative z-10">{cat.type}</span>
                    </motion.button>
                  );
                })}
              </div>
              <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-[#050507] to-transparent" />
            </div>
          </section>
        )}

        {/* Manga Grid */}
        <AnimatePresence mode="wait">
          {loading && items.length === 0 ? (
            <motion.div
              key="koma-skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6"
            >
              {Array.from({ length: 18 }).map((_, i) => (
                <div key={i} className="space-y-2.5">
                  <div className="skeleton-shimmer aspect-[2/3] w-full rounded-2xl border border-white/[0.06]" />
                  <div className="skeleton-shimmer h-3.5 w-4/5 rounded-md" />
                  <div className="skeleton-shimmer h-2.5 w-1/2 rounded-md" />
                </div>
              ))}
            </motion.div>
          ) : hasError ? (
            <motion.div
              key="koma-error"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-rose-500/25 bg-[#0B0B12] p-12 text-center"
            >
              <BookOpen className="mx-auto h-10 w-10 text-rose-400/70" />
              <p className="mt-3 font-display text-lg font-bold text-white">
                Could not reach manga catalog
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Upstream servers may be busy. Retry below.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => (isSearching ? refetchSearch() : refetchList())}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Retry
              </motion.button>
            </motion.div>
          ) : items.length === 0 ? (
            <motion.div
              key="koma-empty"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-3xl border border-white/[0.07] bg-[#0B0B12] p-12 text-center"
            >
              <BookOpen className="mx-auto h-10 w-10 text-slate-600" />
              <p className="mt-3 font-display text-lg font-bold text-white">
                No manga found
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Try another keyword or reset your filters.
              </p>
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setCategory("all");
                  setStateFilter("all");
                  setType("newest");
                  setPage(1);
                }}
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 hover:text-white"
              >
                Reset Filters
              </motion.button>
            </motion.div>
          ) : (
            <StaggerGrid
              key={`${type}-${stateFilter}-${category}-${page}-${debouncedQuery}`}
              className={cn(
                "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 transition-opacity duration-200",
                loading ? "opacity-60" : "opacity-100"
              )}
            >
              {items.map((manga, idx) => {
                const href = `/koma/manga/${encodeURIComponent(manga.id)}`;
                return (
                  <StaggerItem key={manga.id}>
                    <motion.div
                      whileHover={{ y: -5, scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRINGS.snappy}
                      onMouseEnter={() => router.prefetch(href)}
                    >
                      <Link href={href} prefetch className="group block">
                        <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B0B12] transition-all duration-200 group-hover:border-rose-500/70 group-hover:shadow-[0_14px_34px_rgba(244,63,94,0.24)]">
                          <MangaCoverImage
                            src={manga.image}
                            alt={manga.title}
                            eager={idx < 6}
                          />
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#050507] via-[#050507]/60 to-transparent" />

                          {manga.view && (
                            <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full border border-white/10 bg-black/75 px-2 py-0.5 font-mono-tech text-[10px] text-slate-200 backdrop-blur-md">
                              <Eye className="h-2.5 w-2.5 text-rose-400" />
                              {manga.view}
                            </span>
                          )}

                          {manga.chapter && (
                            <span className="absolute bottom-2.5 left-2.5 right-2.5 truncate font-mono-tech text-[10px] font-semibold text-rose-200">
                              {manga.chapter}
                            </span>
                          )}
                        </div>

                        <h3 className="mt-2.5 truncate text-sm font-medium text-slate-100 transition-colors group-hover:text-rose-300">
                          {manga.title}
                        </h3>
                      </Link>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          )}
        </AnimatePresence>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-3 pt-4">
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              disabled={page <= 1}
              onClick={() => {
                setPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </motion.button>
            <span className="font-mono-tech text-xs text-slate-400">
              Page <AnimatedNumber value={page} /> of{" "}
              <AnimatedNumber value={totalPages} />
            </span>
            <motion.button
              whileHover={{ scale: 1.04 }}
              whileTap={{ scale: 0.95 }}
              type="button"
              disabled={page >= totalPages}
              onClick={() => {
                setPage((p) => p + 1);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50 disabled:opacity-40"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        )}
      </div>
    </>
  );
}