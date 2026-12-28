"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Bookmark,
  Heart,
  History,
  FolderKanban,
  Plus,
  Trash2,
  Download,
  Upload,
  Play,
  Edit3,
  Check,
  BarChart3,
} from "lucide-react";
import { useStreamixStore, useUiStore } from "@/store/useStreamixStore";
import { tmdbImage } from "@/lib/tmdb";
import { EmptyStateSvg } from "@/components/ui/BrandIcons";
import { cn } from "@/lib/utils";
import { UserLibraryItem } from "@/types/media";

type LibraryTab = "watchlist" | "favorites" | "history" | "collections";

export default function LibraryPage() {
  const {
    watchlist,
    favorites,
    watchHistory,
    customCollections,
    toggleWatchlist,
    toggleFavorite,
    createCollection,
    renameCollection,
    deleteCollection,
    removeFromCollection,
    exportDataJson,
    importDataJson,
  } = useStreamixStore();
  const { pushToast, setInsightsOpen } = useUiStore();

  const [tab, setTab] = useState<LibraryTab>("watchlist");
  const [newCollectionName, setNewCollectionName] = useState("");
  const [editingColId, setEditingColId] = useState<string | null>(null);
  const [editingColName, setEditingColName] = useState("");
  const importRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportDataJson();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `streamix-library-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      title: "Library Exported",
      description: "Saved full backup JSON to your downloads.",
      variant: "success",
    });
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const res = importDataJson(text);
    pushToast({
      title: res.ok ? "Library Restored" : "Import Failed",
      description: res.ok
        ? "All lists, collections, and progress were imported."
        : res.error,
      variant: res.ok ? "success" : "error",
    });
    e.target.value = "";
  };

  const handleCreateCollection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCollectionName.trim()) return;
    createCollection(newCollectionName);
    pushToast({
      title: "Collection Created",
      description: newCollectionName.trim(),
      variant: "success",
    });
    setNewCollectionName("");
  };

  const renderLibraryGrid = (
    items: UserLibraryItem[],
    onRemove: (item: UserLibraryItem) => void
  ) => {
    if (items.length === 0) {
      return (
        <div className="surface-card flex flex-col items-center justify-center rounded-3xl py-16 text-center">
          <EmptyStateSvg className="h-24 w-24" />
          <p className="font-display mt-4 text-lg font-bold text-white">
            Nothing Saved Here Yet
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Browse Movies, TV Shows, or Anime to add titles to your personal library.
          </p>
          <Link
            href="/discover"
            className="mt-5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
          >
            Explore Catalog
          </Link>
        </div>
      );
    }

    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {items.map((item) => {
          const routeType = item.mediaType === "movie" ? "movie" : "tv";
          const watchHref =
            routeType === "tv"
              ? `/watch/tv/${item.id}?s=1&e=1${item.mediaType === "anime" ? "&anime=1" : ""}`
              : `/watch/movie/${item.id}${item.mediaType === "anime" ? "?anime=1" : ""}`;

          return (
            <div
              key={`${item.mediaType}-${item.id}`}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0C0C12] transition hover:border-violet-500/50"
            >
              <Link href={`/${routeType}/${item.id}`} className="block">
                <div className="relative aspect-[2/3] overflow-hidden bg-slate-900">
                  <img
                    src={tmdbImage(item.posterPath, "w500")}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050507] via-transparent to-transparent opacity-80" />
                </div>
              </Link>

              <div className="absolute right-2 top-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                <Link
                  href={watchHref}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-white shadow-lg"
                  title="Play"
                >
                  <Play className="h-3.5 w-3.5 fill-white ml-0.5" />
                </Link>
                <button
                  type="button"
                  onClick={() => onRemove(item)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-black/80 text-slate-300 hover:bg-rose-600 hover:text-white"
                  title="Remove"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="p-2.5">
                <p className="truncate text-xs font-semibold text-white">
                  {item.title}
                </p>
                <p className="font-mono-tech text-[10px] uppercase text-slate-500">
                  {item.mediaType}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mx-auto max-w-[1440px] space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      {/* Header & Portability Actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold text-white">
            Personal Library
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Watchlist, favorites, custom collections, and portable JSON backups
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInsightsOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-500/40 bg-violet-600/15 px-3.5 py-2 text-xs font-semibold text-violet-200 transition hover:bg-violet-600/30"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Watch Insights
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0C0C12] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-violet-500/50"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>
          <button
            type="button"
            onClick={() => importRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#0C0C12] px-3.5 py-2 text-xs font-medium text-slate-200 transition hover:border-violet-500/50"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>
          <input
            ref={importRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImport}
            className="hidden"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: "watchlist", label: `Watchlist (${watchlist.length})`, icon: Bookmark },
          { id: "favorites", label: `Favorites (${favorites.length})`, icon: Heart },
          { id: "history", label: `History (${watchHistory.length})`, icon: History },
          {
            id: "collections",
            label: `Collections (${customCollections.length})`,
            icon: FolderKanban,
          },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as LibraryTab)}
              className={cn(
                "relative inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors",
                active
                  ? "border-transparent text-white"
                  : "border-white/10 bg-[#0C0C12] text-slate-400 hover:text-white"
              )}
            >
              {active && (
                <motion.span
                  layoutId="library-tab-pill"
                  transition={{ type: "spring", stiffness: 520, damping: 35, mass: 0.7 }}
                  className="absolute inset-0 rounded-full border border-violet-500 bg-violet-600/25 will-change-transform"
                />
              )}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {tab === "watchlist" &&
        renderLibraryGrid(watchlist, (item) => toggleWatchlist(item))}

      {tab === "favorites" &&
        renderLibraryGrid(favorites, (item) => toggleFavorite(item))}

      {tab === "history" &&
        (watchHistory.length === 0 ? (
          <div className="surface-card flex flex-col items-center justify-center rounded-3xl py-16 text-center">
            <EmptyStateSvg className="h-24 w-24" />
            <p className="font-display mt-4 text-lg font-bold text-white">
              No Watch History Yet
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Titles you start watching will appear here automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {watchHistory.map((h, idx) => {
              const routeType = h.mediaType === "movie" ? "movie" : "tv";
              const href =
                routeType === "tv"
                  ? `/watch/tv/${h.id}?s=${h.season || 1}&e=${h.episode || 1}${
                      h.mediaType === "anime" ? "&anime=1" : ""
                    }`
                  : `/watch/movie/${h.id}${h.mediaType === "anime" ? "?anime=1" : ""}`;
              return (
                <Link
                  key={`${h.mediaType}-${h.id}-${idx}`}
                  href={href}
                  className="surface-card flex items-center gap-3.5 rounded-2xl p-3 transition hover:border-violet-500/50"
                >
                  <img
                    src={tmdbImage(h.posterPath, "w185")}
                    alt={h.title}
                    className="h-16 w-12 shrink-0 rounded-lg object-cover bg-slate-900"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-white">
                      {h.title}
                    </p>
                    <p className="font-mono-tech text-[11px] text-violet-300">
                      {h.mediaType.toUpperCase()}
                      {h.season && h.episode
                        ? ` — S${String(h.season).padStart(2, "0")}E${String(h.episode).padStart(2, "0")}`
                        : ""}
                    </p>
                    <p className="text-[10px] text-slate-500">
                      {new Date(h.watchedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Play className="h-4 w-4 shrink-0 text-violet-400" />
                </Link>
              );
            })}
          </div>
        ))}

      {tab === "collections" && (
        <div className="space-y-6">
          <form
            onSubmit={handleCreateCollection}
            className="surface-card flex flex-wrap gap-2 rounded-2xl p-4"
          >
            <input
              type="text"
              value={newCollectionName}
              onChange={(e) => setNewCollectionName(e.target.value)}
              placeholder="Create a custom collection (e.g. Weekend Sci-Fi Marathon)..."
              className="min-w-[220px] flex-1 rounded-xl border border-white/10 bg-black/50 px-3.5 py-2 text-xs text-white placeholder:text-slate-500 focus:border-violet-500 focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500"
            >
              <Plus className="h-3.5 w-3.5" />
              Create Collection
            </button>
          </form>

          {customCollections.length === 0 ? (
            <div className="surface-card flex flex-col items-center justify-center rounded-3xl py-16 text-center">
              <EmptyStateSvg className="h-24 w-24" />
              <p className="font-display mt-4 text-lg font-bold text-white">
                No Custom Collections
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Create playlists above or save titles from any movie or series page.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {customCollections.map((col) => (
                <div key={col.id} className="surface-card space-y-4 rounded-3xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    {editingColId === col.id ? (
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          renameCollection(col.id, editingColName);
                          setEditingColId(null);
                        }}
                        className="flex items-center gap-2"
                      >
                        <input
                          type="text"
                          value={editingColName}
                          onChange={(e) => setEditingColName(e.target.value)}
                          className="rounded-lg border border-violet-500 bg-black/50 px-2.5 py-1 text-sm text-white focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="submit"
                          className="rounded-lg bg-violet-600 p-1.5 text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>
                      </form>
                    ) : (
                      <div>
                        <h2 className="font-display text-lg font-bold text-white">
                          {col.name}
                        </h2>
                        <p className="text-xs text-slate-400">
                          {col.items.length} saved titles
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingColId(col.id);
                          setEditingColName(col.name);
                        }}
                        className="rounded-lg border border-white/10 bg-black/40 p-2 text-slate-300 hover:border-violet-500 hover:text-white"
                        title="Rename Collection"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteCollection(col.id)}
                        className="rounded-lg border border-white/10 bg-black/40 p-2 text-slate-300 hover:border-rose-500 hover:text-rose-300"
                        title="Delete Collection"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {renderLibraryGrid(col.items, (item) =>
                    removeFromCollection(col.id, item.id, item.mediaType)
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
