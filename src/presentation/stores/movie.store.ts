import type { MediaSummary } from "@/domain/entities/media.entity";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface MovieStoreState {
  apiKey: string;
  watchlist: MediaSummary[];
  favorites: MediaSummary[];
  setApiKey: (key: string) => void;
  toggleWatchlist: (item: MediaSummary) => void;
  toggleFavorite: (item: MediaSummary) => void;
  clearWatchlist: () => void;
}

export const useMovieStore = create<MovieStoreState>()(
  persist(
    (set) => ({
      apiKey: "",
      watchlist: [],
      favorites: [],
      setApiKey: (apiKey) => set({ apiKey: apiKey.trim() }),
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
        apiKey: state.apiKey,
        watchlist: state.watchlist,
        favorites: state.favorites,
      }),
    },
  ),
);
