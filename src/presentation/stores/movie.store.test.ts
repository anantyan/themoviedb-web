import { useMovieStore } from "@/presentation/stores/movie.store";
import { beforeEach, describe, expect, it } from "vitest";

describe("useMovieStore persistence", () => {
  beforeEach(() => {
    useMovieStore.setState({ apiKey: "", watchlist: [], favorites: [] });
  });

  it("toggles watchlist and favorites separately by mediaType + id", () => {
    const movie = {
      id: 100,
      mediaType: "movie" as const,
      title: "Inception",
      overview: "Dream heist.",
      posterUrl: null,
      backdropUrl: null,
      releaseDate: "2010-07-16",
      voteAverage: 8.4,
      genreIds: [878],
    };
    const series = { ...movie, mediaType: "tv" as const, title: "Inception Series" };

    useMovieStore.getState().toggleWatchlist(movie);
    useMovieStore.getState().toggleWatchlist(series);
    expect(useMovieStore.getState().watchlist).toHaveLength(2);

    useMovieStore.getState().toggleFavorite(movie);
    expect(useMovieStore.getState().favorites).toHaveLength(1);

    useMovieStore.getState().clearWatchlist();
    expect(useMovieStore.getState().watchlist).toEqual([]);
  });

  it("trims stored API keys cleanly", () => {
    useMovieStore.getState().setApiKey("  my-v3-key  ");
    expect(useMovieStore.getState().apiKey).toBe("my-v3-key");
  });
});
