import { NextRequest, NextResponse } from "next/server";
import { serverTmdbFetch } from "@/lib/tmdb-server";

interface AniListResponse {
  data?: {
    Media?: {
      id: number;
      idMal: number | null;
      title?: {
        romaji?: string | null;
        english?: string | null;
        native?: string | null;
      };
      episodes?: number | null;
      format?: string | null;
    };
  };
}

interface JikanResponse {
  data?: Array<{
    mal_id: number;
    title: string;
    episodes?: number | null;
  }>;
}

const malCache = new Map<string, { malId: number | null; anilistId: number | null; title: string; cachedAt: number }>();

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const tmdbId = searchParams.get("tmdbId");
  const mediaType = searchParams.get("mediaType") === "movie" ? "movie" : "tv";
  const providedTitle = searchParams.get("title");
  const providedYear = searchParams.get("year");

  if (!tmdbId && !providedTitle) {
    return NextResponse.json({ error: "Missing tmdbId or title" }, { status: 400 });
  }

  const cacheKey = `${mediaType}:${tmdbId || providedTitle}`;
  const existing = malCache.get(cacheKey);
  if (existing && Date.now() - existing.cachedAt < 1000 * 60 * 60 * 12) {
    return NextResponse.json(existing, {
      status: 200,
      headers: { "Cache-Control": "public, s-maxage=43200" },
    });
  }

  try {
    let searchTitle = providedTitle || "";
    let yearNumber: number | undefined = providedYear ? Number(providedYear) : undefined;

    if (!searchTitle && tmdbId) {
      const tmdbDetail = await serverTmdbFetch<{
        title?: string;
        name?: string;
        original_title?: string;
        original_name?: string;
        release_date?: string;
        first_air_date?: string;
      }>(`${mediaType}/${tmdbId}`, {}, 3600);

      searchTitle = tmdbDetail.title || tmdbDetail.name || tmdbDetail.original_title || tmdbDetail.original_name || "";
      const dateStr = tmdbDetail.release_date || tmdbDetail.first_air_date;
      if (!yearNumber && dateStr) {
        yearNumber = Number(dateStr.slice(0, 4));
      }
    }

    if (!searchTitle) {
      return NextResponse.json({ malId: null, anilistId: null, title: "" }, { status: 200 });
    }

    const query = `
      query ($search: String, $format_in: [MediaFormat]) {
        Media(search: $search, type: ANIME, format_in: $format_in, sort: SEARCH_MATCH) {
          id
          idMal
          episodes
          format
          seasonYear
          title {
            romaji
            english
            native
          }
        }
      }
    `;

    const formats = mediaType === "movie" ? ["MOVIE"] : ["TV", "TV_SHORT", "ONA", "OVA"];
    const anilistRes = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        query,
        variables: {
          search: searchTitle,
          format_in: formats,
        },
      }),
      next: { revalidate: 43200 },
    });

    if (anilistRes.ok) {
      const aniJson = (await anilistRes.json()) as AniListResponse;
      const media = aniJson.data?.Media;
      if (media?.idMal) {
        const result = {
          malId: media.idMal,
          anilistId: media.id,
          title: media.title?.english || media.title?.romaji || searchTitle,
          cachedAt: Date.now(),
        };
        malCache.set(cacheKey, result);
        return NextResponse.json(result, {
          status: 200,
          headers: { "Cache-Control": "public, s-maxage=43200" },
        });
      }
    }

    const jikanUrl = new URL("https://api.jikan.moe/v4/anime");
    jikanUrl.searchParams.set("q", searchTitle);
    jikanUrl.searchParams.set("limit", "3");
    if (yearNumber && !Number.isNaN(yearNumber)) {
      jikanUrl.searchParams.set("start_date", `${yearNumber - 1}-01-01`);
    }

    const jikanRes = await fetch(jikanUrl.toString(), {
      next: { revalidate: 43200 },
    });

    if (jikanRes.ok) {
      const jikanJson = (await jikanRes.json()) as JikanResponse;
      const first = jikanJson.data?.[0];
      if (first?.mal_id) {
        const result = {
          malId: first.mal_id,
          anilistId: null,
          title: first.title || searchTitle,
          cachedAt: Date.now(),
        };
        malCache.set(cacheKey, result);
        return NextResponse.json(result, {
          status: 200,
          headers: { "Cache-Control": "public, s-maxage=43200" },
        });
      }
    }

    const empty = { malId: null, anilistId: null, title: searchTitle, cachedAt: Date.now() };
    malCache.set(cacheKey, empty);
    return NextResponse.json(empty, { status: 200 });
  } catch {
    return NextResponse.json({ malId: null, anilistId: null, title: providedTitle || "" }, { status: 200 });
  }
}
