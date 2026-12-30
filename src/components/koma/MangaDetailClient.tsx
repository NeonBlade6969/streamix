"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  BookOpen,
  Eye,
  Clock,
  User,
  ArrowUpDown,
  Search,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { MangaDetailResponse } from "@/lib/mangahook";
import { getKomaHistory, komaImageSrc } from "@/lib/koma-history";
import {
  AnimatedNumber,
  AnimatedText,
  ScrollProgressBar,
  ScrollReveal,
  StaggerGrid,
  StaggerItem,
} from "@/components/ui/MotionPrimitives";
import { SPRINGS } from "@/lib/animations";

interface MangaDetailClientProps {
  mangaId: string;
  detail: MangaDetailResponse | null;
  errorMessage?: string;
}

export function MangaDetailClient({
  mangaId,
  detail,
  errorMessage,
}: MangaDetailClientProps) {
  const router = useRouter();
  const [chapterSearch, setChapterSearch] = useState("");
  const [oldestFirst, setOldestFirst] = useState(false);
  const [lastChapterId, setLastChapterId] = useState<string | null>(null);
  const [coverFailed, setCoverFailed] = useState(false);

  useEffect(() => {
    const entry = getKomaHistory().find((h) => h.mangaId === mangaId);
    if (entry) setLastChapterId(entry.chapterId);
  }, [mangaId]);

  const displayedChapters = useMemo(() => {
    if (!detail) return [];
    const list = oldestFirst
      ? [...detail.chapterList].reverse()
      : detail.chapterList;
    const q = chapterSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (c) =>
        c.name.toLowerCase().includes(q) || c.id.toLowerCase().includes(q)
    );
  }, [detail, oldestFirst, chapterSearch]);

  if (!detail) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="surface-card rounded-3xl p-10 space-y-4"
        >
          <BookOpen className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="font-display text-2xl font-bold text-white">
            Could not load manga details
          </h1>
          <p className="text-xs text-slate-400">
            {errorMessage || "The upstream source timed out or returned no data."}
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <motion.button
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => router.refresh()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-rose-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Retry
            </motion.button>
            <Link
              href="/koma"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-rose-500/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Koma
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const firstChapter = detail.chapterList[detail.chapterList.length - 1];
  const resumeChapterId = lastChapterId || firstChapter?.id;

  return (
    <>
      <ScrollProgressBar colorClass="from-rose-500 via-pink-400 to-violet-500" />
      <div className="pb-16">
        {/* Hero Banner */}
        <section className="relative overflow-hidden border-b border-white/[0.07]">
          {!coverFailed && detail.imageUrl && (
            <img
              src={komaImageSrc(detail.imageUrl)}
              alt=""
              referrerPolicy="no-referrer"
              aria-hidden="true"
              className="absolute inset-0 h-full w-full scale-110 object-cover opacity-20 blur-2xl"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-[#050507]/85 to-[#050507]/60" />

          <div className="relative z-10 mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
            <motion.div whileHover={{ x: -2 }} className="inline-block mb-6">
              <Link
                href="/koma"
                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-white"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Koma
              </Link>
            </motion.div>

            <div className="flex flex-col gap-8 md:flex-row md:items-end">
              <motion.div
                initial={{ opacity: 0, y: 12, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className="w-44 shrink-0 overflow-hidden rounded-2xl border border-white/15 bg-[#0B0B12] shadow-2xl sm:w-52"
              >
                {!coverFailed && detail.imageUrl ? (
                  <img
                    src={komaImageSrc(detail.imageUrl)}
                    alt={detail.name}
                    referrerPolicy="no-referrer"
                    onError={() => setCoverFailed(true)}
                    className="aspect-[2/3] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-rose-950/40 to-slate-950 p-4 text-center">
                    <BookOpen className="h-10 w-10 text-rose-400/60" />
                    <span className="text-xs text-slate-400">{detail.name}</span>
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.04, ease: [0.22, 1, 0.36, 1] }}
                className="flex-1 space-y-4"
              >
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                  <span className="rounded-full border border-rose-500/40 bg-rose-600/20 px-2.5 py-0.5 font-mono-tech text-[11px] font-semibold text-rose-200">
                    {detail.status}
                  </span>
                  {detail.view && (
                    <span className="inline-flex items-center gap-1 font-mono-tech">
                      <Eye className="h-3.5 w-3.5 text-rose-400" />
                      {detail.view}
                    </span>
                  )}
                  {detail.updated && (
                    <span className="inline-flex items-center gap-1 font-mono-tech text-slate-400">
                      <Clock className="h-3.5 w-3.5 text-slate-500" />
                      {detail.updated}
                    </span>
                  )}
                </div>

                <h1 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                  {detail.name}
                </h1>

                <p className="inline-flex items-center gap-1.5 text-sm text-slate-300">
                  <User className="h-4 w-4 text-rose-400" />
                  {detail.author}
                </p>

                {detail.genres.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {detail.genres.map((g) => (
                      <span
                        key={g}
                        className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300"
                      >
                        {g}
                      </span>
                    ))}
                  </div>
                )}

                {resumeChapterId && (
                  <div className="pt-2">
                    <motion.div
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      transition={SPRINGS.snappy}
                      className="inline-block"
                    >
                      <Link
                        href={`/koma/manga/${encodeURIComponent(
                          mangaId
                        )}/${encodeURIComponent(resumeChapterId)}`}
                        prefetch
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_0_28px_rgba(244,63,94,0.4)] transition hover:bg-rose-500"
                      >
                        <BookOpen className="h-4 w-4" />
                        <AnimatedText
                          text={lastChapterId ? "Continue Reading" : "Start Reading"}
                        />
                      </Link>
                    </motion.div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </section>

        {/* Chapter List */}
        <ScrollReveal className="mx-auto mt-8 max-w-6xl space-y-4 px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="font-display text-xl font-bold text-white">
              Chapters (<AnimatedNumber value={detail.chapterList.length} />)
            </h2>

            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={chapterSearch}
                  onChange={(e) => setChapterSearch(e.target.value)}
                  placeholder="Filter chapters..."
                  className="w-full rounded-xl border border-white/10 bg-[#0B0B12] py-2 pl-8 pr-3 text-xs text-white placeholder:text-slate-500 focus:border-rose-500/50 focus:outline-none"
                />
              </div>

              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                onClick={() => setOldestFirst((p) => !p)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B12] px-3 py-2 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-white"
              >
                <motion.span
                  animate={{ rotate: oldestFirst ? 180 : 0 }}
                  transition={SPRINGS.snappy}
                  className="inline-flex"
                >
                  <ArrowUpDown className="h-3.5 w-3.5 text-rose-400" />
                </motion.span>
                <AnimatedText text={oldestFirst ? "Oldest" : "Newest"} />
              </motion.button>
            </div>
          </div>

          {displayedChapters.length === 0 ? (
            <div className="rounded-2xl border border-white/[0.06] bg-[#0B0B12] p-8 text-center text-xs text-slate-400">
              No readable chapters available for this title on the current source.
            </div>
          ) : (
            <StaggerGrid className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {displayedChapters.map((ch) => {
                const isLastRead = ch.id === lastChapterId;
                return (
                  <StaggerItem key={ch.id}>
                    <motion.div
                      whileHover={{ x: 3 }}
                      whileTap={{ scale: 0.99 }}
                      transition={SPRINGS.snappy}
                    >
                      <Link
                        href={`/koma/manga/${encodeURIComponent(
                          mangaId
                        )}/${encodeURIComponent(ch.id)}`}
                        className={`group flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 transition ${
                          isLastRead
                            ? "border-rose-500/50 bg-rose-600/10"
                            : "border-white/[0.06] bg-[#0B0B12] hover:border-rose-500/40 hover:bg-[#11111a]"
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-slate-100 group-hover:text-rose-300">
                            {ch.name}
                          </p>
                          <div className="mt-0.5 flex items-center gap-3 font-mono-tech text-[11px] text-slate-500">
                            {ch.createdAt && <span>{ch.createdAt}</span>}
                            {ch.view && <span>{ch.view} views</span>}
                          </div>
                        </div>
                        <ChevronRight className="h-4 w-4 shrink-0 text-slate-500 transition-transform group-hover:translate-x-0.5 group-hover:text-rose-300" />
                      </Link>
                    </motion.div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          )}
        </ScrollReveal>
      </div>
    </>
  );
}