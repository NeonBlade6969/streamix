export interface KomaHistoryEntry {
  mangaId: string;
  title: string;
  imageUrl: string;
  chapterId: string;
  chapterName: string;
  updatedAt: number;
}

const STORAGE_KEY = "koma-reading-history-v1";

export function komaImageSrc(url?: string): string {
  if (!url) return "";
  // MangaDex covers and MangaDex@Home nodes allow direct browser loading with no-referrer,
  // whereas server-side proxy requests from datacenter IPs receive 403 Forbidden.
  if (url.includes("mangadex.org") || url.includes("mangadex.network")) {
    return url;
  }
  return `/api/koma/image?url=${encodeURIComponent(url)}`;
}

export function getKomaHistory(): KomaHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveKomaHistory(entry: Omit<KomaHistoryEntry, "updatedAt">) {
  if (typeof window === "undefined") return;
  try {
    const list = getKomaHistory().filter((item) => item.mangaId !== entry.mangaId);
    const next: KomaHistoryEntry[] = [
      { ...entry, updatedAt: Date.now() },
      ...list,
    ].slice(0, 20);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage quota errors
  }
}