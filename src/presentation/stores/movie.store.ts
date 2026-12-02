import type { MediaSummary } from "@/domain/entities/media.entity";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MovieStoreState {
  watchlist: MediaSummary[];
  favorites: MediaSummary[];
  toggleWatchlist: (item: MediaSummary) => void;
  toggleFavorite: (item: MediaSummary) => void;
  clearWatchlist: () => void;
}

export const useMovieStore = create<MovieStoreState>()(
  persist(
    (set) => ({
      watchlist: [],
      favorites: [],
      toggleWatchlist: (item) =>
        set((state) => {
          const exists = state.watchlist.some(
            (w) => w.id === item.id && w.mediaType === item.mediaType,
          );
          return {
            watchlist: exists
              ? state.watchlist.filter((w) => !(w.id === item.id && w.mediaType === item.mediaType))
              : [item, ...state.watchlist],
          };
        }),
      toggleFavorite: (item) =>
        set((state) => {
          const exists = state.favorites.some(
            (f) => f.id === item.id && f.mediaType === item.mediaType,
          );
          return {
            favorites: exists
              ? state.favorites.filter((f) => !(f.id === item.id && f.mediaType === item.mediaType))
              : [item, ...state.favorites],
          };
        }),
      clearWatchlist: () => set({ watchlist: [] }),
    }),
    {
      name: "cineatlas-tmdb-v1",
      partialize: (state) => ({
        watchlist: state.watchlist,
        favorites: state.favorites,
      }),
    },
  ),
);
