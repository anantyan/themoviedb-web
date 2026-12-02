import { normalizeMediaType, toMediaSummary } from "@/domain/entities/media.entity";
import { detectTmdbKeyKind } from "@/infrastructure/api/tmdb.client";
import { describe, expect, it } from "vitest";

describe("TMDB domain mappers & key detection", () => {
  it("detects empty, v3 32-char API key, and v4 Bearer JWT token accurately", () => {
    expect(detectTmdbKeyKind("")).toBe("none");
    expect(detectTmdbKeyKind("   ")).toBe("none");
    expect(detectTmdbKeyKind("abc123def4567890abc123def4567890")).toBe("v3");
    expect(
      detectTmdbKeyKind(
        "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiIxMjM0NSJ9.signaturepayloadexceedingsixtychars",
      ),
    ).toBe("v4_bearer");
  });

  it("maps movie and TV TMDB raw items cleanly", () => {
    expect(normalizeMediaType({ id: 1, name: "Slow Horses" }, "movie")).toBe("tv");

    const movie = toMediaSummary({
      id: 42,
      media_type: "movie",
      title: "Dune: Part Two",
      overview: "Paul Atreides unites with the Fremen.",
      poster_path: "/poster.jpg",
      backdrop_path: "/backdrop.jpg",
      release_date: "2024-02-27",
      vote_average: 8.3,
      genre_ids: [878, 12],
    });

    expect(movie.mediaType).toBe("movie");
    expect(movie.posterUrl).toBe("https://image.tmdb.org/t/p/w500/poster.jpg");
    expect(movie.backdropUrl).toBe("https://image.tmdb.org/t/p/w1280/backdrop.jpg");
    expect(movie.voteAverage).toBe(8.3);
  });
});
