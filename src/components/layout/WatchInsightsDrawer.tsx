"use client";

import React, { useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart3,
  Download,
  Upload,
  X,
  Film,
  Clock,
  CheckCircle2,
  Bookmark,
} from "lucide-react";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { formatDuration } from "@/lib/utils";

export function WatchInsightsDrawer() {
  const { isInsightsOpen, setInsightsOpen, pushToast } = useUiStore();
  const {
    watchHistory,
    continueWatching,
    watchlist,
    favorites,
    watchedEpisodes,
    exportDataJson,
    importDataJson,
  } = useStreamixStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const stats = useMemo(() => {
    const uniqueTitles = new Set(watchHistory.map((h) => `${h.mediaType}:${h.id}`));
    const episodeCount = Object.keys(watchedEpisodes).length;
    const totalSeconds =
      watchHistory.reduce((sum, h) => sum + (h.durationSeconds || 2400), 0) +
      continueWatching.reduce((sum, c) => sum + c.progressSeconds, 0);

    const genreCounts: Record<string, number> = {};
    [...watchHistory, ...watchlist, ...favorites].forEach((item) => {
      (item.genres || []).forEach((g) => {
        genreCounts[g] = (genreCounts[g] || 0) + 1;
      });
    });

    const topGenres = Object.entries(genreCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);

    const maxGenreVal = topGenres[0]?.[1] || 1;

    return {
      uniqueCount: uniqueTitles.size,
      episodeCount,
      totalHoursText: formatDuration(totalSeconds),
      topGenres,
      maxGenreVal,
    };
  }, [watchHistory, continueWatching, watchlist, favorites, watchedEpisodes]);

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `streamix-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "Backup Exported",
      description: "Your watchlist, progress, and collections were saved as JSON.",
      variant: "success",
    });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const result = importDataJson(text);
    if (result.ok) {
      pushToast({
        title: "Backup Restored",
        description: "Your Streamix library and progress were imported.",
        variant: "success",
      });
    } else {
      pushToast({
        title: "Import Failed",
        description: result.error || "Invalid backup file.",
        variant: "error",
      });
    }
    e.target.value = "";
  };

  return (
    <AnimatePresence>
      {isInsightsOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
          onClick={() => setInsightsOpen(false)}
        >
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", stiffness: 320, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex h-full w-full max-w-md flex-col justify-between overflow-y-auto border-y-0 border-r-0 p-6 shadow-2xl"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-violet-500/40 bg-violet-600/20 text-violet-300">
                    <BarChart3 className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="font-display text-base font-bold text-white">
                      Watch Insights
                    </h2>
                    <p className="text-xs text-slate-400">
                      Local analytics & portable backups
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInsightsOpen(false)}
                  className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="surface-card rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Film className="h-3.5 w-3.5 text-violet-400" />
                    Titles Watched
                  </div>
                  <p className="font-display mt-1 text-2xl font-bold text-white">
                    {stats.uniqueCount}
                  </p>
                </div>

                <div className="surface-card rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Clock className="h-3.5 w-3.5 text-violet-400" />
                    Est. Watch Time
                  </div>
                  <p className="font-display mt-1 text-2xl font-bold text-white">
                    {stats.totalHoursText}
                  </p>
                </div>

                <div className="surface-card rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-violet-400" />
                    Episodes Logged
                  </div>
                  <p className="font-display mt-1 text-2xl font-bold text-white">
                    {stats.episodeCount}
                  </p>
                </div>

                <div className="surface-card rounded-xl p-3.5">
                  <div className="flex items-center gap-1.5 text-xs text-slate-400">
                    <Bookmark className="h-3.5 w-3.5 text-violet-400" />
                    Saved Library
                  </div>
                  <p className="font-display mt-1 text-2xl font-bold text-white">
                    {watchlist.length + favorites.length}
                  </p>
                </div>
              </div>

              <div className="surface-card rounded-2xl p-4">
                <h3 className="font-display mb-3 text-sm font-semibold text-white">
                  Favorite Genres Breakdown
                </h3>
                {stats.topGenres.length === 0 ? (
                  <p className="py-6 text-center text-xs text-slate-500">
                    Watch or bookmark titles to populate your genre insights.
                  </p>
                ) : (
                  <svg
                    viewBox={`0 0 340 ${stats.topGenres.length * 34 + 8}`}
                    className="w-full"
                    role="img"
                    aria-label="Favorite Genres Chart"
                  >
                    <defs>
                      <linearGradient id="genreBarGrad" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#7C3AED" />
                        <stop offset="100%" stopColor="#A78BFA" />
                      </linearGradient>
                    </defs>
                    {stats.topGenres.map(([genre, count], idx) => {
                      const y = idx * 34 + 6;
                      const barWidth = Math.max(
                        18,
                        Math.round((count / stats.maxGenreVal) * 200)
                      );
                      return (
                        <g key={genre} transform={`translate(0, ${y})`}>
                          <text
                            x="0"
                            y="15"
                            fill="#CBD5E1"
                            fontSize="11"
                            fontFamily="var(--font-inter), sans-serif"
                          >
                            {genre.slice(0, 14)}
                          </text>
                          <rect
                            x="105"
                            y="4"
                            width="200"
                            height="14"
                            rx="7"
                            fill="rgba(255,255,255,0.06)"
                          />
                          <rect
                            x="105"
                            y="4"
                            width={barWidth}
                            height="14"
                            rx="7"
                            fill="url(#genreBarGrad)"
                          />
                          <text
                            x="315"
                            y="15"
                            fill="#A78BFA"
                            fontSize="11"
                            fontFamily="var(--font-jetbrains), monospace"
                          >
                            {count}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>
            </div>

            <div className="mt-6 space-y-2.5 border-t border-white/[0.07] pt-5">
              <p className="text-xs font-medium text-slate-300">
                Data Portability (JSON)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleExport}
                  className="flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2.5 text-xs font-semibold text-white transition hover:bg-violet-500"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2.5 text-xs font-semibold text-slate-200 transition hover:border-violet-500/50 hover:text-white"
                >
                  <Upload className="h-3.5 w-3.5" />
                  Import JSON
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
              />
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
