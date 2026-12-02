import type { MediaType } from "@/domain/entities/media.entity";
import {
  type TmdbFeedKind,
  fetchFeed,
  fetchGenres,
  fetchTitleDetail,
} from "@/infrastructure/api/tmdb.client";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { useQuery } from "@tanstack/react-query";

export function useTmdbGenresQuery() {
  const apiKey = useMovieStore((s) => s.apiKey);
  return useQuery({
    queryKey: ["tmdb", "genres", apiKey],
    queryFn: ({ signal }) => fetchGenres(signal),
  });
}

export function useTmdbFeedQuery(params: {
  feed: TmdbFeedKind;
  timeWindow: "day" | "week";
  genreId: number | null;
  search: string;
}) {
  const apiKey = useMovieStore((s) => s.apiKey);
  return useQuery({
    queryKey: ["tmdb", "feed", params, apiKey],
    queryFn: ({ signal }) => fetchFeed({ ...params, signal }),
  });
}

export function useTmdbTitleDetailQuery(mediaType: MediaType, id: number) {
  const apiKey = useMovieStore((s) => s.apiKey);
  return useQuery({
    queryKey: ["tmdb", "detail", mediaType, id, apiKey],
    queryFn: ({ signal }) => fetchTitleDetail(mediaType, id, signal),
    enabled: Number.isFinite(id) && id > 0,
  });
}
