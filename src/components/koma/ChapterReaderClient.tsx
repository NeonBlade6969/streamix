"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  BookOpenCheck,
  RotateCcw,
  BookOpen,
} from "lucide-react";
import type { ChapterDetailsResponse } from "@/lib/mangahook";
import { komaImageSrc, saveKomaHistory } from "@/lib/koma-history";
import {
  AnimatedNumber,
  AnimatedText,
  ScrollProgressBar,
} from "@/components/ui/MotionPrimitives";
import { SPRINGS } from "@/lib/animations";
import { cn } from "@/lib/utils";

interface ChapterReaderClientProps {
  mangaId: string;
  chapterId: string;
  data: ChapterDetailsResponse | null;
  coverImage?: string;
  errorMessage?: string;
}

function ChapterPageImage({
  src,
  alt,
  eager,
  className,
}: {
  src: string;
  alt: string;
  eager?: boolean;
  className?: string;
}) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className="flex h-64 w-full items-center justify-center rounded-xl border border-white/[0.06] bg-[#0B0B12] text-xs text-slate-500">
        Page failed to load ({alt})
      </div>
    );
  }

  return (
    <div className="relative w-full">
      {!loaded && (
        <div className="skeleton-shimmer h-[65vh] w-full rounded-xl" />
      )}
      <img
        src={komaImageSrc(src)}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={eager ? "eager" : "lazy"}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(true);
          setFailed(true);
        }}
        className={cn(
          className,
          "transition-opacity duration-300",
          loaded ? "opacity-100" : "opacity-0 absolute inset-0"
        )}
      />
    </div>
  );
}

export function ChapterReaderClient({
  mangaId,
  chapterId,
  data,
  coverImage = "",
  errorMessage,
}: ChapterReaderClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"vertical" | "single">("vertical");
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    if (!data) return;
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    saveKomaHistory({
      mangaId,
      title: data.title,
      imageUrl: coverImage || data.images[0]?.image || "",
      chapterId,
      chapterName: data.currentChapter,
    });
  }, [mangaId, chapterId, data, coverImage]);

  const imagesLength = data?.images.length ?? 0;

  useEffect(() => {
    if (mode !== "single" || imagesLength === 0) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setPageIdx((p) => Math.min(imagesLength - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        setPageIdx((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, imagesLength]);

  if (!data) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          className="surface-card rounded-3xl p-10 space-y-4"
        >
          <BookOpen className="mx-auto h-10 w-10 text-rose-400" />
          <h1 className="font-display text-2xl font-bold text-white">
            Could not load this chapter
          </h1>
          <p className="text-xs text-slate-400">
            {errorMessage ||
              "This chapter may be hosted externally or temporarily unavailable."}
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
              href={`/koma/manga/${encodeURIComponent(mangaId)}`}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:border-rose-500/50"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Chapters
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  const currentIdx = data.chapterListIds.findIndex((c) => c.id === chapterId);
  const nextChapter =
    currentIdx > 0 ? data.chapterListIds[currentIdx - 1] : null;
  const prevChapter =
    currentIdx >= 0 && currentIdx < data.chapterListIds.length - 1
      ? data.chapterListIds[currentIdx + 1]
      : null;

  const goToChapter = (id: string) => {
    router.push(
      `/koma/manga/${encodeURIComponent(mangaId)}/${encodeURIComponent(id)}`
    );
  };

  return (
    <div className="min-h-screen bg-[#050507] pb-20">
      <ScrollProgressBar colorClass="from-rose-500 via-pink-400 to-violet-500" />

      {/* Sticky Reader Bar */}
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070b]/92 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex min-w-0 items-center gap-3">
            <motion.div whileHover={{ x: -2 }} whileTap={{ scale: 0.95 }}>
              <Link
                href={`/koma/manga/${encodeURIComponent(mangaId)}`}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-rose-500/50 hover:text-white"
                aria-label="Back to Manga"
              >
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </motion.div>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white">
                {data.title}
              </p>
              <p className="truncate font-mono-tech text-[11px] text-rose-300">
                <AnimatedText text={data.currentChapter} />
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <motion.button
              whileTap={{ scale: 0.95 }}
              type="button"
              onClick={() =>
                setMode((m) => (m === "vertical" ? "single" : "vertical"))
              }
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-rose-500/50"
            >
              {mode === "vertical" ? (
                <>
                  <ScrollText className="h-3.5 w-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Webtoon</span>
                </>
              ) : (
                <>
                  <BookOpenCheck className="h-3.5 w-3.5 text-rose-400" />
                  <span className="hidden sm:inline">Single Page</span>
                </>
              )}
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && goToChapter(prevChapter.id)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
              title="Previous Chapter"
            >
              <ChevronLeft className="h-4 w-4" />
            </motion.button>

            {data.chapterListIds.length > 0 && (
              <select
                value={chapterId}
                onChange={(e) => goToChapter(e.target.value)}
                aria-label="Select chapter"
                className="max-w-[150px] truncate rounded-xl border border-white/10 bg-[#0B0B12] px-2.5 py-2 text-xs text-white focus:border-rose-500/50 focus:outline-none sm:max-w-[200px]"
              >
                {data.chapterListIds.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    {ch.name}
                  </option>
                ))}
              </select>
            )}

            <motion.button
              whileTap={{ scale: 0.92 }}
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && goToChapter(nextChapter.id)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
              title="Next Chapter"
            >
              <ChevronRight className="h-4 w-4" />
            </motion.button>
          </div>
        </div>
      </header>

      {/* Reader Canvas */}
      <main className="mx-auto mt-4 max-w-3xl px-2 sm:px-4">
        {data.images.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.07] bg-[#0B0B12] p-12 text-center">
            <p className="font-display text-lg font-bold text-white">
              No pages found for this chapter
            </p>
            <p className="mt-1 text-xs text-slate-400">
              This chapter may be an external release. Try selecting another chapter above.
            </p>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {mode === "vertical" ? (
              <motion.div
                key="mode-vertical"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex flex-col items-center gap-1"
              >
                {data.images.map((img, i) => (
                  <ChapterPageImage
                    key={`${img.image}-${i}`}
                    src={img.image}
                    alt={img.title || `Page ${i + 1}`}
                    eager={i < 3}
                    className="w-full max-w-3xl bg-[#0B0B12] object-contain"
                  />
                ))}
              </motion.div>
            ) : (
              <motion.div
                key="mode-single"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <div
                  onClick={() =>
                    setPageIdx((p) => Math.min(data.images.length - 1, p + 1))
                  }
                  className="relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B0B12]"
                >
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={pageIdx}
                      initial={{ opacity: 0, x: 14 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -14 }}
                      transition={SPRINGS.snappy}
                    >
                      <ChapterPageImage
                        src={data.images[pageIdx]?.image}
                        alt={data.images[pageIdx]?.title || `Page ${pageIdx + 1}`}
                        eager
                        className="mx-auto max-h-[82vh] w-auto object-contain"
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                <div className="flex items-center justify-between gap-4">
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    disabled={pageIdx <= 0}
                    onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-white transition hover:border-rose-500/50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev Page
                  </motion.button>

                  <span className="font-mono-tech text-xs text-slate-400">
                    Page <AnimatedNumber value={pageIdx + 1} /> /{" "}
                    <AnimatedNumber value={data.images.length} />
                  </span>

                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    disabled={pageIdx >= data.images.length - 1}
                    onClick={() =>
                      setPageIdx((p) => Math.min(data.images.length - 1, p + 1))
                    }
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-white transition hover:border-rose-500/50 disabled:opacity-40"
                  >
                    Next Page
                    <ChevronRight className="h-4 w-4" />
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Bottom Chapter Navigation */}
        <div className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0B0B12] p-4">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={!prevChapter}
            onClick={() => prevChapter && goToChapter(prevChapter.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Chapter
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            disabled={!nextChapter}
            onClick={() => nextChapter && goToChapter(nextChapter.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-600/30 transition hover:bg-rose-500 disabled:opacity-35"
          >
            Next Chapter
            <ChevronRight className="h-4 w-4" />
          </motion.button>
        </div>
      </main>
    </div>
  );
}