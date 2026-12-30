"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ScrollText,
  BookOpenCheck,
} from "lucide-react";
import type { ChapterDetailsResponse } from "@/lib/mangahook";
import { komaImageSrc, saveKomaHistory } from "@/lib/koma-history";
import { cn } from "@/lib/utils";

interface ChapterReaderClientProps {
  mangaId: string;
  chapterId: string;
  data: ChapterDetailsResponse;
  coverImage?: string;
}

export function ChapterReaderClient({
  mangaId,
  chapterId,
  data,
  coverImage = "",
}: ChapterReaderClientProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"vertical" | "single">("vertical");
  const [pageIdx, setPageIdx] = useState(0);

  useEffect(() => {
    setPageIdx(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
    saveKomaHistory({
      mangaId,
      title: data.title,
      imageUrl: coverImage || data.images[0]?.image || "",
      chapterId,
      chapterName: data.currentChapter,
    });
  }, [mangaId, chapterId, data.title, data.currentChapter, data.images, coverImage]);

  const currentIdx = data.chapterListIds.findIndex((c) => c.id === chapterId);
  const nextChapter =
    currentIdx > 0 ? data.chapterListIds[currentIdx - 1] : null;
  const prevChapter =
    currentIdx >= 0 && currentIdx < data.chapterListIds.length - 1
      ? data.chapterListIds[currentIdx + 1]
      : null;

  useEffect(() => {
    if (mode !== "single") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        setPageIdx((p) => Math.min(data.images.length - 1, p + 1));
      } else if (e.key === "ArrowLeft") {
        setPageIdx((p) => Math.max(0, p - 1));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mode, data.images.length]);

  const goToChapter = (id: string) => {
    router.push(`/koma/manga/${encodeURIComponent(mangaId)}/${encodeURIComponent(id)}`);
  };

  return (
    <div className="min-h-screen bg-[#050507] pb-20">
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#07070b]/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href={`/koma/manga/${encodeURIComponent(mangaId)}`}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-300 transition hover:border-rose-500/50 hover:text-white"
              aria-label="Back to Manga"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white">
                {data.title}
              </p>
              <p className="truncate font-mono-tech text-[11px] text-rose-300">
                {data.currentChapter}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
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
            </button>

            <button
              type="button"
              disabled={!prevChapter}
              onClick={() => prevChapter && goToChapter(prevChapter.id)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
              title="Previous Chapter"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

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

            <button
              type="button"
              disabled={!nextChapter}
              onClick={() => nextChapter && goToChapter(nextChapter.id)}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
              title="Next Chapter"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-4 max-w-3xl px-2 sm:px-4">
        {data.images.length === 0 ? (
          <div className="rounded-3xl border border-white/[0.07] bg-[#0B0B12] p-12 text-center">
            <p className="font-display text-lg font-bold text-white">
              No pages found for this chapter
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try selecting another chapter from the dropdown above.
            </p>
          </div>
        ) : mode === "vertical" ? (
          <div className="flex flex-col items-center">
            {data.images.map((img, i) => (
              <img
                key={`${img.image}-${i}`}
                src={komaImageSrc(img.image)}
                alt={img.title || `Page ${i + 1}`}
                loading={i < 3 ? "eager" : "lazy"}
                className="w-full max-w-3xl bg-[#0B0B12] object-contain"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-4">
            <div
              onClick={() =>
                setPageIdx((p) => Math.min(data.images.length - 1, p + 1))
              }
              className="relative cursor-pointer overflow-hidden rounded-2xl border border-white/[0.07] bg-[#0B0B12]"
            >
              <img
                src={komaImageSrc(data.images[pageIdx]?.image)}
                alt={data.images[pageIdx]?.title || `Page ${pageIdx + 1}`}
                className="mx-auto max-h-[82vh] w-auto object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                disabled={pageIdx <= 0}
                onClick={() => setPageIdx((p) => Math.max(0, p - 1))}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-white transition hover:border-rose-500/50 disabled:opacity-40"
                )}
              >
                <ChevronLeft className="h-4 w-4" />
                Prev Page
              </button>

              <span className="font-mono-tech text-xs text-slate-400">
                Page {pageIdx + 1} / {data.images.length}
              </span>

              <button
                type="button"
                disabled={pageIdx >= data.images.length - 1}
                onClick={() =>
                  setPageIdx((p) => Math.min(data.images.length - 1, p + 1))
                }
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0B0B12] px-4 py-2 text-xs font-medium text-white transition hover:border-rose-500/50 disabled:opacity-40"
              >
                Next Page
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mt-10 flex items-center justify-between gap-3 rounded-2xl border border-white/[0.07] bg-[#0B0B12] p-4">
          <button
            type="button"
            disabled={!prevChapter}
            onClick={() => prevChapter && goToChapter(prevChapter.id)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-rose-500/50 disabled:opacity-35"
          >
            <ChevronLeft className="h-4 w-4" />
            Previous Chapter
          </button>

          <button
            type="button"
            disabled={!nextChapter}
            onClick={() => nextChapter && goToChapter(nextChapter.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-600/30 transition hover:bg-rose-500 disabled:opacity-35"
          >
            Next Chapter
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </main>
    </div>
  );
}
