"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Play, X, Clock } from "lucide-react";
import { useStreamixStore } from "@/store/useStreamixStore";
import { tmdbImage } from "@/lib/tmdb";
import { formatDuration } from "@/lib/utils";

export function ContinueWatchingRail() {
  const { continueWatching, removeContinueWatching } = useStreamixStore();

  if (!continueWatching || continueWatching.length === 0) return null;

  return (
    <section className="space-y-3.5">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="font-display text-lg font-bold tracking-tight text-white sm:text-xl">
            Continue Watching
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Synced automatically across VidLink, StreamBetter &amp; VidAPI
          </p>
        </div>
      </div>

      <div className="no-scrollbar flex gap-4 overflow-x-auto pb-2">
        {continueWatching.map((item) => {
          const isSeries = item.mediaType === "tv" || item.mediaType === "anime";
          const href = isSeries
            ? `/streamix/watch/tv/${item.id}?s=${item.season || 1}&e=${item.episode || 1}${
                item.mediaType === "anime" ? "&anime=1" : ""
              }&t=${Math.floor(item.progressSeconds)}&provider=${item.providerId}`
            : `/streamix/watch/movie/${item.id}?t=${Math.floor(item.progressSeconds)}&provider=${item.providerId}`;

          const remaining = Math.max(
            0,
            (item.durationSeconds || 0) - item.progressSeconds
          );
          const pct = Math.min(100, Math.max(2, Math.round(item.progressPercent || 0)));

          return (
            <motion.div
              key={`${item.mediaType}-${item.id}`}
              whileHover={{ scale: 1.03 }}
              transition={{ type: "spring", stiffness: 360, damping: 24 }}
              className="group relative w-64 shrink-0 sm:w-72"
            >
              <Link
                href={href}
                className="block overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0C12] transition-colors group-hover:border-violet-500/60 group-hover:shadow-[0_0_24px_rgba(124,58,237,0.28)]"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-950">
                  <img
                    src={tmdbImage(item.backdropPath || item.posterPath, "w780")}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-black/25 to-transparent" />

                  <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg shadow-violet-600/40">
                      <Play className="h-5 w-5 fill-white ml-0.5" />
                    </span>
                  </div>

                  {isSeries && item.season && item.episode && (
                    <span className="font-mono-tech absolute left-2.5 top-2.5 rounded-md border border-white/15 bg-black/75 px-2 py-0.5 text-[10px] font-semibold text-violet-200 backdrop-blur-md">
                      S{String(item.season).padStart(2, "0")} E
                      {String(item.episode).padStart(2, "0")}
                    </span>
                  )}

                  <button
                    type="button"
                    aria-label={`Remove ${item.title} from Continue Watching`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      removeContinueWatching(item.id, item.mediaType);
                    }}
                    className="absolute right-2.5 top-2.5 flex h-7 w-7 items-center justify-center rounded-full bg-black/70 text-slate-300 opacity-0 backdrop-blur-md transition hover:bg-rose-600/80 hover:text-white group-hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>

                  <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
                    <div
                      className="h-full bg-violet-500 transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] text-slate-400">
                      {item.episodeTitle || `${pct}% watched`}
                    </p>
                  </div>
                  {remaining > 0 && (
                    <span className="font-mono-tech inline-flex shrink-0 items-center gap-1 text-[10px] text-slate-400">
                      <Clock className="h-3 w-3 text-violet-400" />
                      {formatDuration(remaining)} left
                    </span>
                  )}
                </div>
              </Link>
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
