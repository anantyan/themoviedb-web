import type { MediaType } from "@/domain/entities/media.entity";
import {
  type TmdbFeedKind,
  fetchFeed,
  fetchGenres,
  fetchTitleDetail,
} from "@/infrastructure/api/tmdb.client";
import { useQuery } from "@tanstack/react-query";

export function useTmdbGenresQuery() {
  return useQuery({
    queryKey: ["tmdb", "genres"],
    queryFn: ({ signal }) => fetchGenres(signal),
  });
}

export function useTmdbFeedQuery(params: {
  feed: TmdbFeedKind;
  timeWindow: "day" | "week";
  genreId: number | null;
  search: string;
}) {
  return useQuery({
    queryKey: ["tmdb", "feed", params],
    queryFn: ({ signal }) => fetchFeed({ ...params, signal }),
  });
}

export function useTmdbTitleDetailQuery(mediaType: MediaType, id: number) {
  return useQuery({
    queryKey: ["tmdb", "detail", mediaType, id],
    queryFn: ({ signal }) => fetchTitleDetail(mediaType, id, signal),
    enabled: Number.isFinite(id) && id > 0,
  });
}
