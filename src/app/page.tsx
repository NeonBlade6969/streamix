"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Film,
  BookOpen,
  ArrowUpRight,
  Sparkles,
  AlertTriangle,
  Archive,
  Play,
  Layers,
  X,
} from "lucide-react";

export default function StackifyHubPage() {
  const router = useRouter();
  const [legacyModalOpen, setLegacyModalOpen] = useState(false);

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#050507] text-slate-50">
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute -top-40 left-1/2 h-[520px] w-[820px] -translate-x-1/2 rounded-full bg-violet-600/15 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 h-[360px] w-[480px] rounded-full bg-fuchsia-600/10 blur-[140px]" />
      </div>

      <header className="relative z-10 border-b border-white/[0.06] bg-[#050507]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 to-fuchsia-600 shadow-[0_0_20px_rgba(124,58,237,0.5)]">
              <Layers className="h-4 w-4 text-white" />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight text-white">
              Stack<span className="text-violet-400">ify</span>
            </span>
          </div>

          <nav className="flex items-center gap-2">
            <Link
              href="/streamix"
              className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-violet-500/50 hover:text-white"
            >
              Streamix
            </Link>
            <Link
              href="/koma"
              className="rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-rose-500/50 hover:text-white"
            >
              Koma
            </Link>
          </nav>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-2xl space-y-4"
        >
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-600/10 px-3 py-1 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-violet-300">
            <Sparkles className="h-3 w-3" />
            Unified Media Suite
          </div>
          <h1 className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
            Everything you watch &amp; read,{" "}
            <span className="bg-gradient-to-r from-violet-400 via-fuchsia-300 to-cyan-300 bg-clip-text text-transparent">
              one stack.
            </span>
          </h1>
          <p className="text-sm leading-relaxed text-slate-400 sm:text-base">
            Launch <strong className="text-slate-200">Streamix</strong> for 4K movies, series,
            anime, and live sports — or open{" "}
            <strong className="text-slate-200">Koma</strong> for distraction-free manga reading.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href="/streamix"
              prefetch
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B0B12] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-violet-500/60 hover:shadow-[0_20px_60px_rgba(124,58,237,0.22)]"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-violet-600/20 blur-[80px] transition-opacity group-hover:opacity-100" />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-violet-500/35 bg-violet-600/20 text-violet-300">
                    <Film className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-600/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-violet-200">
                    /streamix
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Streamix</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    Movies, TV Shows, Anime with MAL mapping, Live Sports, and serverless
                    WebRTC Watch Together rooms across 10 adaptive engines.
                  </p>
                </div>
              </div>
              <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <span className="font-mono-tech text-xs text-slate-400">
                  4K · Anime · Watch Party
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-violet-600/30 transition group-hover:bg-violet-500">
                  <Play className="h-3.5 w-3.5 fill-white" />
                  Open Streamix
                </span>
              </div>
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.34, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
          >
            <Link
              href="/koma"
              prefetch
              className="group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border border-white/[0.08] bg-[#0B0B12] p-7 transition-all duration-300 hover:-translate-y-1 hover:border-rose-500/60 hover:shadow-[0_20px_60px_rgba(244,63,94,0.18)]"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-rose-600/15 blur-[80px] transition-opacity group-hover:opacity-100" />
              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/35 bg-rose-600/20 text-rose-300">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/30 bg-rose-600/15 px-3 py-1 font-mono-tech text-[11px] font-semibold text-rose-200">
                    /koma
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </div>
                <div>
                  <h2 className="font-display text-2xl font-bold text-white">Koma</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    Clean, high-speed manga reader powered by MangaHook. Browse trending
                    series, filter by genre, and read in Webtoon or Page mode.
                  </p>
                </div>
              </div>
              <div className="relative z-10 mt-8 flex items-center justify-between border-t border-white/[0.06] pt-4">
                <span className="font-mono-tech text-xs text-slate-400">
                  MangaHook · Webtoon &amp; Paged
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-600/30 transition group-hover:bg-rose-500">
                  <BookOpen className="h-3.5 w-3.5" />
                  Open Koma
                </span>
              </div>
            </Link>
          </motion.div>
        </div>

        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.34, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
          className="mt-12"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-500">
            <Archive className="h-3.5 w-3.5" />
            Legacy Archive
          </div>

          <button
            type="button"
            onClick={() => setLegacyModalOpen(true)}
            className="group flex w-full flex-col items-start justify-between gap-4 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-5 text-left transition hover:border-amber-500/35 hover:bg-white/[0.04] sm:flex-row sm:items-center"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-500/25 bg-amber-500/10 text-amber-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-display text-base font-bold text-slate-200 group-hover:text-white">
                    LocalStreamer
                  </span>
                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 font-mono-tech text-[10px] font-semibold uppercase text-amber-300">
                    Outdated · Discontinued
                  </span>
                </div>
                <p className="mt-0.5 text-xs text-slate-500">
                  Original legacy web streamer. No longer maintained — Streamix is recommended
                  for better quality, speed, and reliability.
                </p>
              </div>
            </div>

            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/10 bg-black/40 px-3.5 py-2 text-xs font-medium text-slate-300 transition group-hover:border-amber-500/40 group-hover:text-white">
              Launch Legacy
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
          </button>
        </motion.section>
      </main>

      <AnimatePresence>
        {legacyModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
            onClick={() => setLegacyModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md overflow-hidden rounded-3xl border border-amber-500/30 bg-[#0d0d14] p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-amber-500/35 bg-amber-500/15 text-amber-400">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <button
                  type="button"
                  onClick={() => setLegacyModalOpen(false)}
                  aria-label="Close warning"
                  className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <h3 className="font-display mt-4 text-xl font-bold text-white">
                Are you sure you want to use LocalStreamer?
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">
                LocalStreamer is <strong className="text-amber-300">outdated and discontinued</strong>.
                Streams may be broken or low quality, and it no longer receives updates.
              </p>
              <p className="mt-2 text-sm leading-relaxed text-slate-400">
                Use <strong className="text-violet-300">Streamix</strong> instead for better
                video quality, faster loading, Watch Together, and 10 active streaming engines.
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setLegacyModalOpen(false);
                    router.push("/streamix");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-600/30 transition hover:bg-violet-500"
                >
                  <Sparkles className="h-4 w-4" />
                  Use Streamix Instead (Recommended)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setLegacyModalOpen(false);
                    router.push("/local-streamer");
                  }}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-2.5 text-xs font-medium text-slate-400 transition hover:border-amber-500/40 hover:text-amber-200"
                >
                  Continue to LocalStreamer anyway
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
