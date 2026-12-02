export type MediaType = "movie" | "tv";

export interface MediaSummary {
  id: number;
  mediaType: MediaType;
  title: string;
  overview: string;
  posterUrl: string | null;
  backdropUrl: string | null;
  releaseDate: string;
  voteAverage: number;
  genreIds: number[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profileUrl: string | null;
}

export interface MediaDetail extends MediaSummary {
  tagline: string;
  runtimeMinutes: number | null;
  genres: Array<{ id: number; name: string }>;
  trailerYoutubeKey: string | null;
  cast: CastMember[];
  recommendations: MediaSummary[];
}

export interface GenreItem {
  id: number;
  name: string;
}

export interface TmdbRawItem {
  id: number;
  media_type?: string;
  title?: string;
  name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  release_date?: string;
  first_air_date?: string;
  vote_average?: number;
  genre_ids?: number[];
}

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

export function tmdbPosterUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${TMDB_IMAGE_BASE}/w500${path}`;
}

export function tmdbBackdropUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${TMDB_IMAGE_BASE}/w1280${path}`;
}

export function normalizeMediaType(raw: TmdbRawItem, fallback: MediaType = "movie"): MediaType {
  if (raw.media_type === "tv" || (!raw.title && raw.name)) return "tv";
  if (raw.media_type === "movie") return "movie";
  return fallback;
}

export function toMediaSummary(raw: TmdbRawItem, fallbackType: MediaType = "movie"): MediaSummary {
  const mediaType = normalizeMediaType(raw, fallbackType);
  return {
    id: raw.id,
    mediaType,
    title: (raw.title ?? raw.name ?? "Untitled").trim(),
    overview: (raw.overview ?? "").trim(),
    posterUrl: tmdbPosterUrl(raw.poster_path),
    backdropUrl: tmdbBackdropUrl(raw.backdrop_path),
    releaseDate: (raw.release_date ?? raw.first_air_date ?? "").trim(),
    voteAverage: Number(raw.vote_average ?? 0),
    genreIds: raw.genre_ids ?? [],
  };
}
