"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import {
  ContinueWatchingItem,
  CustomCollection,
  ProviderId,
  UserLibraryItem,
  WatchHistoryEntry,
} from "@/types/media";

export type ThemeMode = "oled" | "midnight";
export type GridDensity = "comfortable" | "compact";
export type ViewingMode = "standard" | "theater" | "ambient" | "zen";

export interface StreamixPreferences {
  themeMode: ThemeMode;
  gridDensity: GridDensity;
  safeMode: boolean;
  animeAudio: "sub" | "dub";
  defaultProvider: ProviderId;
  vidlinkPlayer: "default" | "jw";
  viewingMode: ViewingMode;
  displayName: string;
}

interface StreamixPersistedState {
  continueWatching: ContinueWatchingItem[];
  watchlist: UserLibraryItem[];
  favorites: UserLibraryItem[];
  watchHistory: WatchHistoryEntry[];
  watchedEpisodes: Record<string, boolean>;
  customCollections: CustomCollection[];
  recentSearches: string[];
  preferences: StreamixPreferences;

  upsertContinueWatching: (item: ContinueWatchingItem) => void;
  removeContinueWatching: (id: number, mediaType: "movie" | "tv" | "anime") => void;

  toggleWatchlist: (item: UserLibraryItem) => boolean;
  toggleFavorite: (item: UserLibraryItem) => boolean;
  isInWatchlist: (id: number, mediaType: string) => boolean;
  isFavorite: (id: number, mediaType: string) => boolean;

  markEpisodeWatched: (tvId: number, season: number, episode: number, watched?: boolean) => void;
  isEpisodeWatched: (tvId: number, season: number, episode: number) => boolean;
  recordWatchHistory: (entry: WatchHistoryEntry) => void;

  createCollection: (name: string, description?: string) => string;
  renameCollection: (id: string, name: string) => void;
  deleteCollection: (id: string) => void;
  addToCollection: (collectionId: string, item: UserLibraryItem) => void;
  removeFromCollection: (collectionId: string, itemId: number, mediaType: string) => void;

  addRecentSearch: (query: string) => void;
  clearRecentSearches: () => void;

  updatePreferences: (patch: Partial<StreamixPreferences>) => void;
  exportDataJson: () => string;
  importDataJson: (rawJson: string) => { ok: boolean; error?: string };
}

const DEFAULT_PREFERENCES: StreamixPreferences = {
  themeMode: "oled",
  gridDensity: "comfortable",
  safeMode: false,
  animeAudio: "sub",
  defaultProvider: "vidlink",
  vidlinkPlayer: "default",
  viewingMode: "standard",
  displayName: "Streamix Guest",
};

export const useStreamixStore = create<StreamixPersistedState>()(
  persist(
    (set, get) => ({
      continueWatching: [],
      watchlist: [],
      favorites: [],
      watchHistory: [],
      watchedEpisodes: {},
      customCollections: [],
      recentSearches: [],
      preferences: DEFAULT_PREFERENCES,

      upsertContinueWatching: (item) =>
        set((state) => {
          const filtered = state.continueWatching.filter(
            (cw) => !(cw.id === item.id && cw.mediaType === item.mediaType)
          );
          const next = [item, ...filtered].slice(0, 30);
          return { continueWatching: next };
        }),

      removeContinueWatching: (id, mediaType) =>
        set((state) => ({
          continueWatching: state.continueWatching.filter(
            (cw) => !(cw.id === id && cw.mediaType === mediaType)
          ),
        })),

      toggleWatchlist: (item) => {
        const exists = get().watchlist.some(
          (w) => w.id === item.id && w.mediaType === item.mediaType
        );
        set((state) => ({
          watchlist: exists
            ? state.watchlist.filter(
                (w) => !(w.id === item.id && w.mediaType === item.mediaType)
              )
            : [{ ...item, addedAt: Date.now() }, ...state.watchlist],
        }));
        return !exists;
      },

      toggleFavorite: (item) => {
        const exists = get().favorites.some(
          (f) => f.id === item.id && f.mediaType === item.mediaType
        );
        set((state) => ({
          favorites: exists
            ? state.favorites.filter(
                (f) => !(f.id === item.id && f.mediaType === item.mediaType)
              )
            : [{ ...item, addedAt: Date.now() }, ...state.favorites],
        }));
        return !exists;
      },

      isInWatchlist: (id, mediaType) =>
        get().watchlist.some((w) => w.id === id && w.mediaType === mediaType),

      isFavorite: (id, mediaType) =>
        get().favorites.some((f) => f.id === id && f.mediaType === mediaType),

      markEpisodeWatched: (tvId, season, episode, watched = true) =>
        set((state) => {
          const key = `tv:${tvId}:${season}:${episode}`;
          const next = { ...state.watchedEpisodes };
          if (watched) {
            next[key] = true;
          } else {
            delete next[key];
          }
          return { watchedEpisodes: next };
        }),

      isEpisodeWatched: (tvId, season, episode) =>
        Boolean(get().watchedEpisodes[`tv:${tvId}:${season}:${episode}`]),

      recordWatchHistory: (entry) =>
        set((state) => {
          const filtered = state.watchHistory.filter(
            (h) =>
              !(
                h.id === entry.id &&
                h.mediaType === entry.mediaType &&
                h.season === entry.season &&
                h.episode === entry.episode
              )
          );
          return {
            watchHistory: [entry, ...filtered].slice(0, 120),
          };
        }),

      createCollection: (name, description) => {
        const id = `col_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
        const now = Date.now();
        set((state) => ({
          customCollections: [
            {
              id,
              name: name.trim() || "Untitled Collection",
              description,
              items: [],
              createdAt: now,
              updatedAt: now,
            },
            ...state.customCollections,
          ],
        }));
        return id;
      },

      renameCollection: (id, name) =>
        set((state) => ({
          customCollections: state.customCollections.map((c) =>
            c.id === id ? { ...c, name: name.trim() || c.name, updatedAt: Date.now() } : c
          ),
        })),

      deleteCollection: (id) =>
        set((state) => ({
          customCollections: state.customCollections.filter((c) => c.id !== id),
        })),

      addToCollection: (collectionId, item) =>
        set((state) => ({
          customCollections: state.customCollections.map((c) => {
            if (c.id !== collectionId) return c;
            const exists = c.items.some(
              (i) => i.id === item.id && i.mediaType === item.mediaType
            );
            if (exists) return c;
            return {
              ...c,
              items: [{ ...item, addedAt: Date.now() }, ...c.items],
              updatedAt: Date.now(),
            };
          }),
        })),

      removeFromCollection: (collectionId, itemId, mediaType) =>
        set((state) => ({
          customCollections: state.customCollections.map((c) => {
            if (c.id !== collectionId) return c;
            return {
              ...c,
              items: c.items.filter(
                (i) => !(i.id === itemId && i.mediaType === mediaType)
              ),
              updatedAt: Date.now(),
            };
          }),
        })),

      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        set((state) => ({
          recentSearches: [
            clean,
            ...state.recentSearches.filter((q) => q.toLowerCase() !== clean.toLowerCase()),
          ].slice(0, 8),
        }));
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      updatePreferences: (patch) =>
        set((state) => ({
          preferences: { ...state.preferences, ...patch },
        })),

      exportDataJson: () => {
        const s = get();
        return JSON.stringify(
          {
            version: 1,
            exportedAt: new Date().toISOString(),
            continueWatching: s.continueWatching,
            watchlist: s.watchlist,
            favorites: s.favorites,
            watchHistory: s.watchHistory,
            watchedEpisodes: s.watchedEpisodes,
            customCollections: s.customCollections,
            preferences: s.preferences,
          },
          null,
          2
        );
      },

      importDataJson: (rawJson) => {
        try {
          const parsed = JSON.parse(rawJson) as Record<string, unknown>;
          if (!parsed || typeof parsed !== "object") {
            return { ok: false, error: "Invalid JSON structure." };
          }
          set((state) => ({
            continueWatching: Array.isArray(parsed.continueWatching)
              ? (parsed.continueWatching as ContinueWatchingItem[])
              : state.continueWatching,
            watchlist: Array.isArray(parsed.watchlist)
              ? (parsed.watchlist as UserLibraryItem[])
              : state.watchlist,
            favorites: Array.isArray(parsed.favorites)
              ? (parsed.favorites as UserLibraryItem[])
              : state.favorites,
            watchHistory: Array.isArray(parsed.watchHistory)
              ? (parsed.watchHistory as WatchHistoryEntry[])
              : state.watchHistory,
            watchedEpisodes:
              parsed.watchedEpisodes && typeof parsed.watchedEpisodes === "object"
                ? (parsed.watchedEpisodes as Record<string, boolean>)
                : state.watchedEpisodes,
            customCollections: Array.isArray(parsed.customCollections)
              ? (parsed.customCollections as CustomCollection[])
              : state.customCollections,
            preferences:
              parsed.preferences && typeof parsed.preferences === "object"
                ? { ...state.preferences, ...(parsed.preferences as Partial<StreamixPreferences>) }
                : state.preferences,
          }));
          return { ok: true };
        } catch (err) {
          return {
            ok: false,
            error: err instanceof Error ? err.message : "Failed to parse JSON backup.",
          };
        }
      },
    }),
    {
      name: "streamix-storage-v1",
      partialize: (state) => ({
        continueWatching: state.continueWatching,
        watchlist: state.watchlist,
        favorites: state.favorites,
        watchHistory: state.watchHistory,
        watchedEpisodes: state.watchedEpisodes,
        customCollections: state.customCollections,
        recentSearches: state.recentSearches,
        preferences: state.preferences,
      }),
    }
  )
);

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  variant: "info" | "success" | "warning" | "error";
  durationMs: number;
}

interface UiState {
  isSearchOpen: boolean;
  isShortcutsOpen: boolean;
  isInsightsOpen: boolean;
  toasts: ToastItem[];
  setSearchOpen: (open: boolean) => void;
  setShortcutsOpen: (open: boolean) => void;
  setInsightsOpen: (open: boolean) => void;
  pushToast: (toast: Omit<ToastItem, "id" | "durationMs"> & { durationMs?: number }) => void;
  dismissToast: (id: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  isSearchOpen: false,
  isShortcutsOpen: false,
  isInsightsOpen: false,
  toasts: [],
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setShortcutsOpen: (open) => set({ isShortcutsOpen: open }),
  setInsightsOpen: (open) => set({ isInsightsOpen: open }),
  pushToast: (toast) => {
    const id = `toast_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
    const durationMs = toast.durationMs ?? 3800;
    set((state) => ({
      toasts: [...state.toasts.slice(-3), { ...toast, id, durationMs }],
    }));
    if (typeof window !== "undefined") {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, durationMs);
    }
  },
  dismissToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    })),
}));
