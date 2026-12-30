import * as cheerio from "cheerio";

export interface MangaListItem {
  id: string;
  image: string;
  title: string;
  chapter?: string;
  view?: string;
  description?: string;
}

export interface MangaMetaOption {
  id: string;
  type: string;
}

export interface MangaListResponse {
  mangaList: MangaListItem[];
  metaData: {
    totalStories: number;
    totalPages: number;
    type: MangaMetaOption[];
    state: MangaMetaOption[];
    category: MangaMetaOption[];
  };
}

export interface MangaChapterItem {
  id: string;
  path: string;
  name: string;
  view: string;
  createdAt: string;
}

export interface MangaDetailResponse {
  imageUrl: string;
  name: string;
  author: string;
  status: string;
  updated: string;
  view: string;
  genres: string[];
  chapterList: MangaChapterItem[];
}

export interface ChapterImage {
  title: string;
  image: string;
}

export interface ChapterDetailsResponse {
  title: string;
  currentChapter: string;
  chapterListIds: { id: string; name: string }[];
  images: ChapterImage[];
}

export interface MangaSearchResponse {
  mangaList: MangaListItem[];
  metaData: {
    totalPages: number;
  };
}

const BASE_URL = "https://ww6.mangakakalot.tv";

const MANGA_TYPES: MangaMetaOption[] = [
  { id: "newest", type: "Newest" },
  { id: "latest", type: "Latest" },
  { id: "topview", type: "Top View" },
];

const MANGA_STATES: MangaMetaOption[] = [
  { id: "all", type: "All" },
  { id: "Completed", type: "Completed" },
  { id: "Ongoing", type: "Ongoing" },
];

const MANGA_CATEGORIES: MangaMetaOption[] = [
  { id: "all", type: "ALL" },
  { id: "Action", type: "Action" },
  { id: "Adventure", type: "Adventure" },
  { id: "Comedy", type: "Comedy" },
  { id: "Drama", type: "Drama" },
  { id: "Fantasy", type: "Fantasy" },
  { id: "Horror", type: "Horror" },
  { id: "Isekai", type: "Isekai" },
  { id: "Martial arts", type: "Martial Arts" },
  { id: "Mystery", type: "Mystery" },
  { id: "Psychological", type: "Psychological" },
  { id: "Romance", type: "Romance" },
  { id: "School life", type: "School Life" },
  { id: "Sci fi", type: "Sci-Fi" },
  { id: "Seinen", type: "Seinen" },
  { id: "Shoujo", type: "Shoujo" },
  { id: "Shounen", type: "Shounen" },
  { id: "Slice of life", type: "Slice of Life" },
  { id: "Sports", type: "Sports" },
  { id: "Supernatural", type: "Supernatural" },
  { id: "Thriller", type: "Thriller" },
  { id: "Tragedy", type: "Tragedy" },
];

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
  Referer: BASE_URL + "/",
};

function normalizeImageUrl(src?: string): string {
  if (!src) return "";
  if (src.startsWith("//")) return `https:${src}`;
  if (src.startsWith("/")) return `${BASE_URL}${src}`;
  return src;
}

function extractIdFromHref(href?: string): string {
  if (!href) return "";
  const cleaned = href.split("?")[0].replace(/\/+$/, "");
  const parts = cleaned.split("/");
  return parts[parts.length - 1] || "";
}

async function fetchExternalMangaHook<T>(path: string): Promise<T | null> {
  const externalBase = process.env.MANGAHOOK_API_URL?.replace(/\/+$/, "");
  if (!externalBase) return null;
  try {
    const res = await fetch(`${externalBase}${path}`, {
      next: { revalidate: 300 },
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export async function fetchMangaList(params: {
  page?: number;
  category?: string;
  type?: string;
  state?: string;
}): Promise<MangaListResponse> {
  const page = Math.max(1, params.page || 1);
  const category = params.category || "all";
  const type = params.type || "newest";
  const state = params.state || "all";

  const qs = new URLSearchParams({
    page: String(page),
    category,
    type,
    state,
  });

  const external = await fetchExternalMangaHook<MangaListResponse>(
    `/api/mangaList?${qs.toString()}`
  );
  if (external) return external;

  const url = `${BASE_URL}/manga_list?type=${encodeURIComponent(
    type
  )}&category=${encodeURIComponent(category)}&state=${encodeURIComponent(
    state
  )}&page=${page}`;

  const res = await fetch(url, {
    headers: FETCH_HEADERS,
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`MangaHook upstream returned ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);
  const mangaList: MangaListItem[] = [];

  $(".list-truyen-item-wrap").each((_, el) => {
    const linkEl = $(el).find("a").first();
    const href = linkEl.attr("href");
    const id = extractIdFromHref(href);
    const title =
      $(el).find("h3 a").text().trim() ||
      linkEl.attr("title")?.trim() ||
      "Untitled";
    const imgEl = $(el).find("img").first();
    const image = normalizeImageUrl(imgEl.attr("data-src") || imgEl.attr("src"));
    const chapter =
      extractIdFromHref($(el).find(".list-story-item-wrap-chapter").attr("href")) ||
      $(el).find(".list-story-item-wrap-chapter").text().trim();
    const view = $(el).find(".aye_icon").text().trim();
    const description = $(el).find("p").text().trim();

    if (id && title) {
      mangaList.push({ id, image, title, chapter, view, description });
    }
  });

  let totalPages = 1;
  const lastPageHref = $(".panel_page_number .page_last").attr("href") || "";
  const pageMatch = lastPageHref.match(/page=(\d+)/);
  if (pageMatch) {
    totalPages = parseInt(pageMatch[1], 10) || 1;
  } else {
    $(".panel_page_number .group_page a").each((_, el) => {
      const n = parseInt($(el).text().trim(), 10);
      if (!Number.isNaN(n) && n > totalPages) totalPages = n;
    });
  }

  const totalText = $(".panel_page_number .group_qty a").text().trim();
  const totalStories =
    parseInt(totalText.replace(/[^\d]/g, ""), 10) || mangaList.length;

  return {
    mangaList,
    metaData: {
      totalStories,
      totalPages,
      type: MANGA_TYPES,
      state: MANGA_STATES,
      category: MANGA_CATEGORIES,
    },
  };
}

export async function fetchMangaDetail(id: string): Promise<MangaDetailResponse> {
  const external = await fetchExternalMangaHook<MangaDetailResponse>(
    `/api/manga/${encodeURIComponent(id)}`
  );
  if (external) return external;

  const url = `${BASE_URL}/manga/${encodeURIComponent(id)}`;
  const res = await fetch(url, {
    headers: FETCH_HEADERS,
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`MangaHook detail returned ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const imageUrl = normalizeImageUrl(
    $(".manga-info-pic img").attr("data-src") ||
      $(".manga-info-pic img").attr("src")
  );
  const name = $(".manga-info-text h1").first().text().trim() || id;

  let author = "Unknown";
  let status = "Ongoing";
  let updated = "";
  let view = "";
  const genres: string[] = [];

  $(".manga-info-text li").each((_, el) => {
    const text = $(el).text().trim();
    if (text.startsWith("Author(s)")) {
      author =
        $(el)
          .find("a")
          .map((__, a) => $(a).text().trim())
          .get()
          .join(", ") || text.replace("Author(s) :", "").trim();
    } else if (text.startsWith("Status")) {
      status = text.replace(/Status\s*:\s*/i, "").trim();
    } else if (text.startsWith("Last updated")) {
      updated = text.replace(/Last updated\s*:\s*/i, "").trim();
    } else if (text.startsWith("View")) {
      view = text.replace(/View\s*:\s*/i, "").trim();
    } else if (text.startsWith("Genres")) {
      $(el)
        .find("a")
        .each((__, a) => {
          const g = $(a).text().trim();
          if (g) genres.push(g);
        });
    }
  });

  const chapterList: MangaChapterItem[] = [];
  $(".chapter-list .row").each((_, el) => {
    const link = $(el).find("a").first();
    const href = link.attr("href") || "";
    const chId = extractIdFromHref(href);
    const chName = link.text().trim();
    const spans = $(el).find("span");
    const chView = spans.eq(1).text().trim();
    const createdAt = spans.eq(2).text().trim();

    if (chId) {
      chapterList.push({
        id: chId,
        path: `/chapter/${id}/${chId}`,
        name: chName || chId,
        view: chView,
        createdAt,
      });
    }
  });

  return {
    imageUrl,
    name,
    author,
    status,
    updated,
    view,
    genres,
    chapterList,
  };
}

export async function fetchChapterDetails(
  id: string,
  ch: string
): Promise<ChapterDetailsResponse> {
  const external = await fetchExternalMangaHook<ChapterDetailsResponse>(
    `/api/manga/${encodeURIComponent(id)}/${encodeURIComponent(ch)}`
  );
  if (external) return external;

  const url = `${BASE_URL}/chapter/${encodeURIComponent(id)}/${encodeURIComponent(ch)}`;
  const res = await fetch(url, {
    headers: FETCH_HEADERS,
    next: { revalidate: 300 },
  });

  if (!res.ok) {
    throw new Error(`MangaHook chapter returned ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const title =
    $(".breadcrumb p span")
      .eq(1)
      .text()
      .trim() ||
    $(".info-top-chapter h2").text().trim() ||
    id;

  const currentChapter =
    $(".info-top-chapter h2").text().trim() ||
    $(".navi-change-chapter option:selected").text().trim() ||
    ch;

  const chapterListIds: { id: string; name: string }[] = [];
  $(".navi-change-chapter")
    .first()
    .find("option")
    .each((_, el) => {
      const val = $(el).attr("data-c") || $(el).attr("value") || "";
      const chId = extractIdFromHref(val) || val;
      const chName = $(el).text().trim();
      if (chId) {
        chapterListIds.push({ id: chId, name: chName || chId });
      }
    });

  const images: ChapterImage[] = [];
  $(".container-chapter-reader img").each((idx, el) => {
    const src = normalizeImageUrl(
      $(el).attr("data-src") || $(el).attr("src")
    );
    const imgTitle = $(el).attr("title") || $(el).attr("alt") || `Page ${idx + 1}`;
    if (src && !src.includes("loader") && !src.includes("donate")) {
      images.push({ title: imgTitle, image: src });
    }
  });

  return {
    title,
    currentChapter,
    chapterListIds,
    images,
  };
}

export async function searchManga(
  query: string,
  page = 1
): Promise<MangaSearchResponse> {
  const safeQuery = query.trim().replace(/\s+/g, "_");
  const external = await fetchExternalMangaHook<MangaSearchResponse>(
    `/api/search/${encodeURIComponent(query)}?page=${page}`
  );
  if (external) return external;

  const url = `${BASE_URL}/search/story/${encodeURIComponent(safeQuery)}?page=${page}`;
  const res = await fetch(url, {
    headers: FETCH_HEADERS,
    next: { revalidate: 180 },
  });

  if (!res.ok) {
    throw new Error(`MangaHook search returned ${res.status}`);
  }

  const html = await res.text();
  const $ = cheerio.load(html);

  const mangaList: MangaListItem[] = [];
  $(".story_item").each((_, el) => {
    const linkEl = $(el).find(".story_name a").first();
    const href = linkEl.attr("href") || $(el).find("a").first().attr("href");
    const id = extractIdFromHref(href);
    const title = linkEl.text().trim() || "Untitled";
    const imgEl = $(el).find("img").first();
    const image = normalizeImageUrl(imgEl.attr("data-src") || imgEl.attr("src"));

    if (id && title) {
      mangaList.push({ id, image, title });
    }
  });

  let totalPages = 1;
  const lastHref = $(".panel_page_number .page_last").attr("href") || "";
  const match = lastHref.match(/page=(\d+)/);
  if (match) {
    totalPages = parseInt(match[1], 10) || 1;
  }

  return {
    mangaList,
    metaData: {
      totalPages,
    },
  };
}
