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

export const MANGA_TYPES: MangaMetaOption[] = [
  { id: "newest", type: "Newest" },
  { id: "latest", type: "Latest" },
  { id: "topview", type: "Top View" },
];

export const MANGA_STATES: MangaMetaOption[] = [
  { id: "all", type: "All" },
  { id: "Completed", type: "Completed" },
  { id: "Ongoing", type: "Ongoing" },
];

export const MANGA_CATEGORIES: MangaMetaOption[] = [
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

const KAKALOT_MIRRORS = [
  "https://www.mangakakalot.gg",
  "https://ww6.mangakakalot.tv",
];

const MANGADEX_API = "https://api.mangadex.org";

// Official MangaDex genre/theme tag UUIDs for category filtering
const MANGADEX_TAGS: Record<string, string> = {
  action: "391b0423-d847-456f-aff0-8b0cfc03066b",
  adventure: "87cc87cd-a395-47af-b27a-93258283bbc6",
  comedy: "4d32cc48-9f00-4cca-9b5a-a839f0764984",
  drama: "b9af3a63-f058-46de-a9a0-e0c13906197a",
  fantasy: "cdc58593-87dd-415e-bbc0-2ec27bf404cc",
  horror: "cdad7e68-1419-41dd-bdce-27753074a640",
  isekai: "ace04997-f6bd-436e-b261-779182193d3d",
  "martial arts": "799c202e-7daa-44eb-9cf7-8a3c0441531e",
  mystery: "ee968100-4191-4968-93d3-f82d72be7e46",
  psychological: "3b60b75c-a2d7-4860-ab56-05f391bb889c",
  romance: "423e2eae-a7a2-4a8b-ac03-a8351462d71d",
  "school life": "caaa44eb-cd40-4177-b930-79d3ef2afe87",
  "sci fi": "256c8bd9-4904-4360-bf4f-508a76d67183",
  "slice of life": "e5301a23-ebd9-49dd-a0cb-2add944c7fe9",
  sports: "69964a64-2f90-4d33-beeb-f3ed2875eb4c",
  supernatural: "eabc5b4c-6aff-42f3-b657-3e90cbd00b75",
  thriller: "07251805-a27e-4d59-b488-f0bfbec15168",
  tragedy: "f8f62932-27da-4fe4-8ee1-6779a8c5edba",
};

const FETCH_HEADERS = {
  "User-Agent":
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
  Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  "Accept-Language": "en-US,en;q=0.9",
};

function isUuid(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
    str
  );
}

function normalizeImageUrl(src: string | undefined, baseUrl: string): string {
  if (!src) return "";
  if (src.startsWith("//")) return `https:${src}`;
  if (src.startsWith("/")) return `${baseUrl}${src}`;
  return src;
}

function extractIdFromHref(href?: string): string {
  if (!href) return "";
  const cleaned = href.split("?")[0].replace(/\/+$/, "");
  const parts = cleaned.split("/");
  return parts[parts.length - 1] || "";
}

async function fetchWithTimeout(
  url: string,
  init: RequestInit & { next?: { revalidate?: number } } = {},
  timeoutMs = 5000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...init, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function fetchExternalMangaHook<T>(path: string): Promise<T | null> {
  const externalBase = process.env.MANGAHOOK_API_URL?.replace(/\/+$/, "");
  if (!externalBase) return null;
  try {
    const res = await fetchWithTimeout(
      `${externalBase}${path}`,
      { next: { revalidate: 300 } },
      4000
    );
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

// ---------- MangaDex Fallback Implementation ----------

function pickLocalizedText(
  obj: Record<string, string> | undefined,
  fallback = ""
): string {
  if (!obj) return fallback;
  return (
    obj.en ||
    obj["ja-ro"] ||
    obj.ja ||
    Object.values(obj)[0] ||
    fallback
  );
}

interface MangaDexManga {
  id: string;
  attributes: {
    title: Record<string, string>;
    description?: Record<string, string>;
    status?: string;
    lastChapter?: string | null;
    updatedAt?: string;
    tags?: Array<{
      attributes?: { group?: string; name?: Record<string, string> };
    }>;
  };
  relationships?: Array<{
    type: string;
    attributes?: { fileName?: string; name?: string };
  }>;
}

function mapMangaDexItem(m: MangaDexManga): MangaListItem {
  const coverRel = m.relationships?.find((r) => r.type === "cover_art");
  const fileName = coverRel?.attributes?.fileName;
  const image = fileName
    ? `https://uploads.mangadex.org/covers/${m.id}/${fileName}.512.jpg`
    : "";
  const title = pickLocalizedText(m.attributes.title, "Untitled");
  const ch = m.attributes.lastChapter
    ? `Chapter ${m.attributes.lastChapter}`
    : undefined;
  const description = pickLocalizedText(m.attributes.description, "");

  return {
    id: m.id,
    image,
    title,
    chapter: ch,
    description: description.slice(0, 200),
  };
}

async function fetchMangaDexList(params: {
  page: number;
  category: string;
  type: string;
  state: string;
}): Promise<MangaListResponse> {
  const limit = 24;
  const offset = (params.page - 1) * limit;
  const qs = new URLSearchParams();
  qs.set("limit", String(limit));
  qs.set("offset", String(offset));
  qs.append("includes[]", "cover_art");
  qs.append("contentRating[]", "safe");
  qs.append("contentRating[]", "suggestive");
  qs.set("hasAvailableChapters", "true");
  qs.append("availableTranslatedLanguage[]", "en");

  if (params.type === "topview") {
    qs.set("order[followedCount]", "desc");
  } else if (params.type === "latest") {
    qs.set("order[latestUploadedChapter]", "desc");
  } else {
    qs.set("order[followedCount]", "desc");
  }

  if (params.state === "Completed") {
    qs.append("status[]", "completed");
  } else if (params.state === "Ongoing") {
    qs.append("status[]", "ongoing");
  }

  const tagId = MANGADEX_TAGS[params.category.toLowerCase()];
  if (tagId) {
    qs.append("includedTags[]", tagId);
  } else if (
    params.category.toLowerCase() === "shounen" ||
    params.category.toLowerCase() === "shoujo" ||
    params.category.toLowerCase() === "seinen"
  ) {
    qs.append("publicationDemographic[]", params.category.toLowerCase());
  }

  const res = await fetchWithTimeout(
    `${MANGADEX_API}/manga?${qs.toString()}`,
    {
      headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
      next: { revalidate: 300 },
    },
    8000
  );

  if (!res.ok) {
    throw new Error(`MangaDex returned ${res.status}`);
  }

  const json = (await res.json()) as {
    data: MangaDexManga[];
    total?: number;
  };

  const totalStories = json.total || json.data.length;
  const totalPages = Math.max(1, Math.min(400, Math.ceil(totalStories / limit)));

  return {
    mangaList: (json.data || []).map(mapMangaDexItem),
    metaData: {
      totalStories,
      totalPages,
      type: MANGA_TYPES,
      state: MANGA_STATES,
      category: MANGA_CATEGORIES,
    },
  };
}

async function fetchMangaDexDetail(id: string): Promise<MangaDetailResponse> {
  const [mangaRes, feedRes] = await Promise.all([
    fetchWithTimeout(
      `${MANGADEX_API}/manga/${encodeURIComponent(
        id
      )}?includes[]=cover_art&includes[]=author&includes[]=artist`,
      {
        headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
        next: { revalidate: 300 },
      },
      8000
    ),
    fetchWithTimeout(
      `${MANGADEX_API}/manga/${encodeURIComponent(
        id
      )}/feed?translatedLanguage[]=en&order[chapter]=desc&limit=200&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica`,
      {
        headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
        next: { revalidate: 300 },
      },
      8000
    ),
  ]);

  if (!mangaRes.ok) {
    throw new Error(`MangaDex detail returned ${mangaRes.status}`);
  }

  const mangaJson = (await mangaRes.json()) as { data: MangaDexManga };
  const m = mangaJson.data;
  const coverRel = m.relationships?.find((r) => r.type === "cover_art");
  const fileName = coverRel?.attributes?.fileName;
  const imageUrl = fileName
    ? `https://uploads.mangadex.org/covers/${m.id}/${fileName}.512.jpg`
    : "";
  const author =
    m.relationships
      ?.filter((r) => r.type === "author" && r.attributes?.name)
      .map((r) => r.attributes!.name!)
      .join(", ") || "Unknown";

  const genres = (m.attributes.tags || [])
    .map((t) => pickLocalizedText(t.attributes?.name))
    .filter(Boolean);

  const chapterList: MangaChapterItem[] = [];
  const parseFeed = async (res: Response) => {
    if (!res.ok) return;
    const feedJson = (await res.json()) as {
      data: Array<{
        id: string;
        attributes: {
          chapter?: string | null;
          title?: string | null;
          publishAt?: string;
          pages?: number;
          externalUrl?: string | null;
        };
      }>;
    };

    const seen = new Set<string>();
    for (const ch of feedJson.data || []) {
      if ((ch.attributes.pages ?? 0) === 0 || ch.attributes.externalUrl) continue;
      const chNum = ch.attributes.chapter || "";
      if (chNum && seen.has(chNum)) continue;
      if (chNum) seen.add(chNum);
      const label = [
        chNum ? `Chapter ${chNum}` : "Oneshot",
        ch.attributes.title ? `: ${ch.attributes.title}` : "",
      ].join("");

      chapterList.push({
        id: ch.id,
        path: `/chapter/${id}/${ch.id}`,
        name: label,
        view: "",
        createdAt: ch.attributes.publishAt
          ? ch.attributes.publishAt.slice(0, 10)
          : "",
      });
    }
  };

  await parseFeed(feedRes);

  // Fall back to any readable language if English has 0 non-external chapters
  if (chapterList.length === 0) {
    const anyLangRes = await fetchWithTimeout(
      `${MANGADEX_API}/manga/${encodeURIComponent(
        id
      )}/feed?order[chapter]=desc&limit=100&contentRating[]=safe&contentRating[]=suggestive&contentRating[]=erotica`,
      {
        headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
        next: { revalidate: 300 },
      },
      8000
    ).catch(() => null);
    if (anyLangRes) await parseFeed(anyLangRes);
  }

  return {
    imageUrl,
    name: pickLocalizedText(m.attributes.title, id),
    author,
    status:
      m.attributes.status === "completed"
        ? "Completed"
        : m.attributes.status === "hiatus"
          ? "Hiatus"
          : "Ongoing",
    updated: m.attributes.updatedAt ? m.attributes.updatedAt.slice(0, 10) : "",
    view: "",
    genres,
    chapterList,
  };
}

async function fetchMangaDexChapter(
  mangaId: string,
  chapterId: string
): Promise<ChapterDetailsResponse> {
  const [atHomeRes, detail] = await Promise.all([
    fetchWithTimeout(
      `${MANGADEX_API}/at-home/server/${encodeURIComponent(chapterId)}`,
      {
        headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
        cache: "no-store",
      },
      8000
    ),
    fetchMangaDexDetail(mangaId).catch(() => null),
  ]);

  if (!atHomeRes.ok) {
    throw new Error(`MangaDex at-home returned ${atHomeRes.status}`);
  }

  const atHome = (await atHomeRes.json()) as {
    baseUrl: string;
    chapter: { hash: string; data: string[]; dataSaver: string[] };
  };

  const files = atHome.chapter.data?.length
    ? atHome.chapter.data
    : atHome.chapter.dataSaver || [];
  const quality = atHome.chapter.data?.length ? "data" : "data-saver";

  const images: ChapterImage[] = files.map((file, i) => ({
    title: `${detail?.name || "Manga"} Page ${i + 1}`,
    image: `${atHome.baseUrl}/${quality}/${atHome.chapter.hash}/${file}`,
  }));

  const currentObj = detail?.chapterList.find((c) => c.id === chapterId);

  return {
    title: detail?.name || mangaId,
    currentChapter: currentObj?.name || "Chapter",
    chapterListIds: (detail?.chapterList || []).map((c) => ({
      id: c.id,
      name: c.name,
    })),
    images,
  };
}

async function searchMangaDex(
  query: string,
  page: number
): Promise<MangaSearchResponse> {
  const limit = 24;
  const offset = (page - 1) * limit;
  const qs = new URLSearchParams({
    title: query,
    limit: String(limit),
    offset: String(offset),
    hasAvailableChapters: "true",
  });
  qs.append("includes[]", "cover_art");
  qs.append("contentRating[]", "safe");
  qs.append("contentRating[]", "suggestive");

  const res = await fetchWithTimeout(
    `${MANGADEX_API}/manga?${qs.toString()}`,
    {
      headers: { "User-Agent": "Stackify-Koma/1.0", Accept: "application/json" },
      next: { revalidate: 180 },
    },
    8000
  );

  if (!res.ok) {
    throw new Error(`MangaDex search returned ${res.status}`);
  }

  const json = (await res.json()) as { data: MangaDexManga[]; total?: number };
  const totalPages = Math.max(
    1,
    Math.min(100, Math.ceil((json.total || json.data.length) / limit))
  );

  return {
    mangaList: (json.data || []).map(mapMangaDexItem),
    metaData: { totalPages },
  };
}

// ---------- Public Unified API (MangaHook + Mangakakalot Mirrors + MangaDex Fallback) ----------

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
  if (external && external.mangaList?.length > 0) return external;

  // Try active Mangakakalot mirrors first
  for (const baseUrl of KAKALOT_MIRRORS) {
    try {
      const url = `${baseUrl}/manga_list?type=${encodeURIComponent(
        type
      )}&category=${encodeURIComponent(category)}&state=${encodeURIComponent(
        state
      )}&page=${page}`;
      const res = await fetchWithTimeout(
        url,
        {
          headers: { ...FETCH_HEADERS, Referer: `${baseUrl}/` },
          next: { revalidate: 300 },
        },
        3500
      );
      if (!res.ok) continue;

      const html = await res.text();
      const $ = cheerio.load(html);
      const mangaList: MangaListItem[] = [];

      $(".list-truyen-item-wrap").each((_, el) => {
        const linkEl = $(el).find("a").first();
        const id = extractIdFromHref(linkEl.attr("href"));
        const title =
          $(el).find("h3 a").text().trim() ||
          linkEl.attr("title")?.trim() ||
          "Untitled";
        const imgEl = $(el).find("img").first();
        const image = normalizeImageUrl(
          imgEl.attr("data-src") || imgEl.attr("src"),
          baseUrl
        );
        const chapter =
          extractIdFromHref(
            $(el).find(".list-story-item-wrap-chapter").attr("href")
          ) || $(el).find(".list-story-item-wrap-chapter").text().trim();
        const view = $(el).find(".aye_icon").text().trim();
        const description = $(el).find("p").text().trim();

        if (id && title) {
          mangaList.push({ id, image, title, chapter, view, description });
        }
      });

      if (mangaList.length > 0) {
        let totalPages = 1;
        const lastPageHref = $(".panel_page_number .page_last").attr("href") || "";
        const pageMatch = lastPageHref.match(/page=(\d+)/);
        if (pageMatch) totalPages = parseInt(pageMatch[1], 10) || 1;

        return {
          mangaList,
          metaData: {
            totalStories: mangaList.length * totalPages,
            totalPages,
            type: MANGA_TYPES,
            state: MANGA_STATES,
            category: MANGA_CATEGORIES,
          },
        };
      }
    } catch {
      // try next mirror or MangaDex fallback
    }
  }

  return fetchMangaDexList({ page, category, type, state });
}

export async function fetchMangaDetail(id: string): Promise<MangaDetailResponse> {
  const external = await fetchExternalMangaHook<MangaDetailResponse>(
    `/api/manga/${encodeURIComponent(id)}`
  );
  if (external && external.name) return external;

  if (isUuid(id)) {
    return fetchMangaDexDetail(id);
  }

  for (const baseUrl of KAKALOT_MIRRORS) {
    try {
      const url = `${baseUrl}/manga/${encodeURIComponent(id)}`;
      const res = await fetchWithTimeout(
        url,
        {
          headers: { ...FETCH_HEADERS, Referer: `${baseUrl}/` },
          next: { revalidate: 300 },
        },
        4000
      );
      if (!res.ok) continue;

      const html = await res.text();
      const $ = cheerio.load(html);

      const imageUrl = normalizeImageUrl(
        $(".manga-info-pic img").attr("data-src") ||
          $(".manga-info-pic img").attr("src"),
        baseUrl
      );
      const name = $(".manga-info-text h1").first().text().trim();
      if (!name) continue;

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
        const chId = extractIdFromHref(link.attr("href"));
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

      return { imageUrl, name, author, status, updated, view, genres, chapterList };
    } catch {
      // try next mirror
    }
  }

  return fetchMangaDexDetail(id);
}

export async function fetchChapterDetails(
  id: string,
  ch: string
): Promise<ChapterDetailsResponse> {
  const external = await fetchExternalMangaHook<ChapterDetailsResponse>(
    `/api/manga/${encodeURIComponent(id)}/${encodeURIComponent(ch)}`
  );
  if (external && external.images?.length > 0) return external;

  if (isUuid(id) || isUuid(ch)) {
    return fetchMangaDexChapter(id, ch);
  }

  for (const baseUrl of KAKALOT_MIRRORS) {
    try {
      const url = `${baseUrl}/chapter/${encodeURIComponent(
        id
      )}/${encodeURIComponent(ch)}`;
      const res = await fetchWithTimeout(
        url,
        {
          headers: { ...FETCH_HEADERS, Referer: `${baseUrl}/` },
          next: { revalidate: 300 },
        },
        4500
      );
      if (!res.ok) continue;

      const html = await res.text();
      const $ = cheerio.load(html);

      const title =
        $(".breadcrumb p span").eq(1).text().trim() ||
        $(".info-top-chapter h2").text().trim() ||
        id;
      const currentChapter =
        $(".info-top-chapter h2").text().trim() ||
        $(".navi-change-chapter option:selected").text().trim() ||
        ch;

      const chapterListIds: { id: string; name: string }[] = [];
      $(".navi-change-chapter, #c_chapter")
        .first()
        .find("option")
        .each((_, el) => {
          const val = $(el).attr("data-c") || $(el).attr("value") || "";
          const chId = extractIdFromHref(val) || val;
          const chName = $(el).text().trim();
          if (chId) chapterListIds.push({ id: chId, name: chName || chId });
        });

      const images: ChapterImage[] = [];
      $(".container-chapter-reader img, .vung-doc img").each((idx, el) => {
        const src = normalizeImageUrl(
          $(el).attr("data-src") || $(el).attr("src"),
          baseUrl
        );
        const imgTitle =
          $(el).attr("title") || $(el).attr("alt") || `Page ${idx + 1}`;
        if (src && !src.includes("loader") && !src.includes("donate")) {
          images.push({ title: imgTitle, image: src });
        }
      });

      if (images.length > 0) {
        return { title, currentChapter, chapterListIds, images };
      }
    } catch {
      // try next mirror
    }
  }

  return fetchMangaDexChapter(id, ch);
}

export async function searchManga(
  query: string,
  page = 1
): Promise<MangaSearchResponse> {
  const external = await fetchExternalMangaHook<MangaSearchResponse>(
    `/api/search/${encodeURIComponent(query)}?page=${page}`
  );
  if (external && external.mangaList?.length > 0) return external;

  const safeQuery = query.trim().replace(/\s+/g, "_");
  for (const baseUrl of KAKALOT_MIRRORS) {
    try {
      const url = `${baseUrl}/search/story/${encodeURIComponent(
        safeQuery
      )}?page=${page}`;
      const res = await fetchWithTimeout(
        url,
        {
          headers: { ...FETCH_HEADERS, Referer: `${baseUrl}/` },
          next: { revalidate: 180 },
        },
        3500
      );
      if (!res.ok) continue;

      const html = await res.text();
      const $ = cheerio.load(html);

      const mangaList: MangaListItem[] = [];
      $(".story_item").each((_, el) => {
        const linkEl = $(el).find(".story_name a, h3 a").first();
        const href = linkEl.attr("href") || $(el).find("a").first().attr("href");
        const id = extractIdFromHref(href);
        const title = linkEl.text().trim() || "Untitled";
        const imgEl = $(el).find("img").first();
        const image = normalizeImageUrl(
          imgEl.attr("data-src") || imgEl.attr("src"),
          baseUrl
        );

        if (id && title) {
          mangaList.push({ id, image, title });
        }
      });

      if (mangaList.length > 0) {
        let totalPages = 1;
        const lastHref = $(".panel_page_number .page_last").attr("href") || "";
        const match = lastHref.match(/page=(\d+)/);
        if (match) totalPages = parseInt(match[1], 10) || 1;
        return { mangaList, metaData: { totalPages } };
      }
    } catch {
      // try next mirror or MangaDex
    }
  }

  return searchMangaDex(query, page);
}