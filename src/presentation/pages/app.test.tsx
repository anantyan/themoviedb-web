import { TmdbKeyModal } from "@/presentation/components/TmdbKeyModal";
import { WatchlistPage } from "@/presentation/pages/WatchlistPage";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { LazyMotion, domAnimation } from "motion/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@tanstack/react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@tanstack/react-router")>();
  return {
    ...actual,
    Link: ({
      children,
      to,
      className,
    }: {
      children: React.ReactNode;
      to: string;
      className?: string;
    }) => (
      <a href={to} className={className}>
        {children}
      </a>
    ),
  };
});

function wrap(ui: React.ReactNode) {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={qc}>
      <LazyMotion features={domAnimation} strict>
        {ui}
      </LazyMotion>
    </QueryClientProvider>,
  );
}

describe("themoviedb-web UI components", () => {
  beforeEach(() => {
    useMovieStore.setState({
      apiKey: "",
      watchlist: [
        {
          id: 900101,
          mediaType: "movie",
          title: "Solaris Meridian",
          overview: "Space salvage.",
          posterUrl: null,
          backdropUrl: null,
          releaseDate: "2026-02-14",
          voteAverage: 8.6,
          genreIds: [878],
        },
        {
          id: 900103,
          mediaType: "tv",
          title: "Signal 09: Archipelago",
          overview: "Maritime fiber.",
          posterUrl: null,
          backdropUrl: null,
          releaseDate: "2026-01-22",
          voteAverage: 8.8,
          genreIds: [28],
        },
      ],
      favorites: [],
    });
  });

  it("filters watchlist titles by Movie vs TV Series", () => {
    wrap(<WatchlistPage />);
    expect(screen.getByRole("heading", { name: "Solaris Meridian" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Signal 09: Archipelago" })).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText(/Filter media type/i), {
      target: { value: "tv" },
    });
    expect(screen.queryByRole("heading", { name: "Solaris Meridian" })).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Signal 09: Archipelago" })).toBeInTheDocument();
  });

  it("auto-detects v3/v4 token format and allows clearing key in TmdbKeyModal", () => {
    useMovieStore.setState({ apiKey: "abcdef1234567890abcdef1234567890" });
    wrap(<TmdbKeyModal open={true} onClose={vi.fn()} />);

    const input = screen.getByLabelText(/API Key v3 atau Read Access Token v4/i);
    expect(input).toHaveValue("abcdef1234567890abcdef1234567890");
    expect(screen.getByText(/Auto: v3 Key/i)).toBeInTheDocument();

    fireEvent.change(input, {
      target: {
        value: "eyJhbGciOiJIUzI1NiJ9.eyJhdWQiOiJ0ZXN0In0.longtokenpayloadfortestover60chars",
      },
    });
    expect(screen.getByText(/Auto: v4 Bearer/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Clear Key/i }));
    expect(useMovieStore.getState().apiKey).toBe("");
    expect(screen.getByText(/Mode kembali ke Curated Preview/i)).toBeInTheDocument();
  });
});
