import {
  type GenreItem,
  type MediaDetail,
  type MediaSummary,
  type MediaType,
  type TmdbRawItem,
  tmdbBackdropUrl,
  tmdbPosterUrl,
  toMediaSummary,
} from "@/domain/entities/media.entity";
import { PREVIEW_CATALOG, PREVIEW_GENRES } from "@/infrastructure/api/preview-catalog";
import { useMovieStore } from "@/presentation/stores/movie.store";

const TMDB_BASE = "https://api.themoviedb.org/3";

export type TmdbFeedKind = "trending" | "popular_movies" | "top_rated" | "upcoming" | "tv_popular";

export function detectTmdbKeyKind(rawKey: string): "none" | "v3" | "v4_bearer" {
  const trimmed = rawKey.trim();
  if (!trimmed) return "none";
  if (trimmed.startsWith("eyJ") || trimmed.length > 60) {
    return "v4_bearer";
  }
  return "v3";
}

export function resolveActiveTmdbKey(explicitKey?: string): string {
  const fromArg = explicitKey?.trim();
  if (fromArg) return fromArg;
  const fromStore = useMovieStore.getState().apiKey.trim();
  if (fromStore) return fromStore;
  const fromEnv = (import.meta.env.VITE_TMDB_API_KEY ?? "").trim();
  return fromEnv;
}

async function tmdbFetch<T>(
  path: string,
  params: Record<string, string> = {},
  signal?: AbortSignal,
  explicitKey?: string,
): Promise<T> {
  const key = resolveActiveTmdbKey(explicitKey);
  const kind = detectTmdbKeyKind(key);
  if (kind === "none") {
    throw new Error("TMDB_KEY_MISSING");
  }

  const url = new URL(`${TMDB_BASE}${path}`);
  for (const [k, v] of Object.entries(params)) {
    url.searchParams.set(k, v);
  }
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (kind === "v4_bearer") {
    headers.Authorization = `Bearer ${key}`;
  } else {
    url.searchParams.set("api_key", key);
  }

  const resp = await fetch(url.toString(), { headers, signal });
  if (!resp.ok) {
    throw new Error(`TMDB HTTP ${resp.status}`);
  }
  return (await resp.json()) as T;
}

export async function verifyTmdbApiKey(rawKey: string): Promise<boolean> {
  const cleaned = rawKey.trim();
  if (!cleaned) return false;
  await tmdbFetch<{ images?: unknown }>("/configuration", {}, undefined, cleaned);
  return true;
}

interface TmdbListResponse {
  results: TmdbRawItem[];
}

export async function fetchGenres(signal?: AbortSignal): Promise<GenreItem[]> {
  if (detectTmdbKeyKind(resolveActiveTmdbKey()) === "none") {
    return PREVIEW_GENRES;
  }
  const data = await tmdbFetch<{ genres: GenreItem[] }>("/genre/movie/list", {}, signal);
  return data.genres ?? [];
}

export async function fetchFeed(params: {
  feed: TmdbFeedKind;
  timeWindow: "day" | "week";
  genreId: number | null;
  search: string;
  signal?: AbortSignal;
}): Promise<{ items: MediaSummary[]; isPreview: boolean }> {
  if (detectTmdbKeyKind(resolveActiveTmdbKey()) === "none") {
    const q = params.search.trim().toLowerCase();
    const filtered = PREVIEW_CATALOG.filter((item) => {
      if (params.feed === "tv_popular" && item.mediaType !== "tv") return false;
      if (params.feed === "popular_movies" && item.mediaType !== "movie") return false;
      if (params.genreId && !item.genreIds.includes(params.genreId)) return false;
      if (!q) return true;
      return item.title.toLowerCase().includes(q) || item.overview.toLowerCase().includes(q);
    });
    return { items: filtered, isPreview: true };
  }

  const trimmed = params.search.trim();
  if (trimmed.length > 0) {
    const res = await tmdbFetch<TmdbListResponse>(
      "/search/multi",
      { query: trimmed, include_adult: "false" },
      params.signal,
    );
    return {
      items: res.results
        .filter((r) => r.media_type === "movie" || r.media_type === "tv")
        .map((r) => toMediaSummary(r)),
      isPreview: false,
    };
  }

  if (params.genreId !== null) {
    const res = await tmdbFetch<TmdbListResponse>(
      "/discover/movie",
      {
        with_genres: String(params.genreId),
        sort_by: "popularity.desc",
      },
      params.signal,
    );
    return {
      items: res.results.map((r) => toMediaSummary(r, "movie")),
      isPreview: false,
    };
  }

  const endpointMap: Record<TmdbFeedKind, { path: string; fallback: MediaType }> = {
    trending: { path: `/trending/all/${params.timeWindow}`, fallback: "movie" },
    popular_movies: { path: "/movie/popular", fallback: "movie" },
    top_rated: { path: "/movie/top_rated", fallback: "movie" },
    upcoming: { path: "/movie/upcoming", fallback: "movie" },
    tv_popular: { path: "/tv/popular", fallback: "tv" },
  };
  const target = endpointMap[params.feed];
  const res = await tmdbFetch<TmdbListResponse>(target.path, {}, params.signal);
  return {
    items: res.results
      .filter((r) => r.media_type !== "person")
      .map((r) => toMediaSummary(r, target.fallback)),
    isPreview: false,
  };
}

interface TmdbDetailResponse extends TmdbRawItem {
  tagline?: string;
  runtime?: number | null;
  episode_run_time?: number[];
  genres?: GenreItem[];
  credits?: {
    cast?: Array<{
      id: number;
      name: string;
      character?: string;
      profile_path?: string | null;
    }>;
  };
  videos?: {
    results?: Array<{
      key: string;
      site: string;
      type: string;
    }>;
  };
  recommendations?: {
    results?: TmdbRawItem[];
  };
}

export async function fetchTitleDetail(
  mediaType: MediaType,
  id: number,
  signal?: AbortSignal,
): Promise<MediaDetail | null> {
  if (detectTmdbKeyKind(resolveActiveTmdbKey()) === "none") {
    const found = PREVIEW_CATALOG.find((item) => item.id === id) ?? null;
    if (!found) return null;
    return {
      ...found,
      recommendations: PREVIEW_CATALOG.filter((item) => item.id !== id).slice(0, 4),
    };
  }

  const raw = await tmdbFetch<TmdbDetailResponse>(
    `/${mediaType}/${id}`,
    { append_to_response: "credits,videos,recommendations" },
    signal,
  );
  const summary = toMediaSummary(raw, mediaType);
  const trailer =
    raw.videos?.results?.find((v) => v.site === "YouTube" && v.type === "Trailer") ??
    raw.videos?.results?.find((v) => v.site === "YouTube");

  return {
    ...summary,
    mediaType,
    backdropUrl: tmdbBackdropUrl(raw.backdrop_path),
    posterUrl: tmdbPosterUrl(raw.poster_path),
    tagline: (raw.tagline ?? "").trim(),
    runtimeMinutes: raw.runtime ?? raw.episode_run_time?.[0] ?? null,
    genres: raw.genres ?? [],
    trailerYoutubeKey: trailer?.key ?? null,
    cast: (raw.credits?.cast ?? []).slice(0, 10).map((c) => ({
      id: c.id,
      name: c.name,
      character: c.character ?? "",
      profileUrl: tmdbPosterUrl(c.profile_path),
    })),
    recommendations: (raw.recommendations?.results ?? [])
      .slice(0, 8)
      .map((r) => toMediaSummary(r, mediaType)),
  };
}
