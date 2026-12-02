import { PosterCard } from "@/presentation/components/PosterCard";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { BookmarkSimple, Compass, Trash } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";

type ShelfTab = "watchlist" | "favorites";
type TypeFilter = "all" | "movie" | "tv";

export function WatchlistPage() {
  const watchlist = useMovieStore((s) => s.watchlist);
  const favorites = useMovieStore((s) => s.favorites);
  const clearWatchlist = useMovieStore((s) => s.clearWatchlist);

  const [tab, setTab] = useState<ShelfTab>("watchlist");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [sortBy, setSortBy] = useState<"added" | "rating">("added");

  const activeItems = tab === "watchlist" ? watchlist : favorites;

  const filtered = useMemo(() => {
    const list = activeItems.filter((item) =>
      typeFilter === "all" ? true : item.mediaType === typeFilter,
    );
    if (sortBy === "rating") {
      return [...list].sort((a, b) => b.voteAverage - a.voteAverage);
    }
    return list;
  }, [activeItems, typeFilter, sortBy]);

  return (
    <div className="space-y-6 lg:space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--cinema-border)] pb-4 lg:pb-3">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight lg:text-xl">Your Cinema Shelves</h1>
          <p className="mt-0.5 text-[13px] text-[var(--cinema-muted)] lg:text-xs">
            Koleksi Watchlist &amp; Favorites tersimpan lokal di browser Anda.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="fluent-control inline-flex items-center rounded-lg p-0.5 text-sm lg:text-xs">
            <button
              type="button"
              onClick={() => setTab("watchlist")}
              className={`fluent-touch flex h-11 items-center rounded-md px-3.5 font-semibold lg:h-7 lg:px-3 ${
                tab === "watchlist"
                  ? "bg-[var(--cinema-gold)] text-[var(--cinema-gold-fg)]"
                  : "text-[var(--cinema-muted)]"
              }`}
            >
              Watchlist ({watchlist.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("favorites")}
              className={`fluent-touch flex h-11 items-center rounded-md px-3.5 font-semibold lg:h-7 lg:px-3 ${
                tab === "favorites"
                  ? "bg-[var(--cinema-gold)] text-[var(--cinema-gold-fg)]"
                  : "text-[var(--cinema-muted)]"
              }`}
            >
              Favorites ({favorites.length})
            </button>
          </div>

          <select
            aria-label="Filter media type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as TypeFilter)}
            className="fluent-control fluent-input rounded-lg px-3 text-[var(--cinema-ink)]"
          >
            <option value="all">All Types</option>
            <option value="movie">Movies</option>
            <option value="tv">TV Series</option>
          </select>

          <select
            aria-label="Sort shelf"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "added" | "rating")}
            className="fluent-control fluent-input rounded-lg px-3 text-[var(--cinema-ink)]"
          >
            <option value="added">Sort: Added</option>
            <option value="rating">Sort: Highest Rating</option>
          </select>

          {tab === "watchlist" && watchlist.length > 0 && (
            <button
              type="button"
              onClick={clearWatchlist}
              className="fluent-touch flex h-11 items-center gap-1.5 rounded-lg border border-rose-500/35 bg-rose-500/10 px-3.5 text-sm font-semibold text-rose-300 lg:h-8 lg:px-3 lg:text-xs"
            >
              <Trash size={13} />
              <span>Clear</span>
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="fluent-card flex flex-col items-center justify-center rounded-xl px-6 py-16 text-center">
          <BookmarkSimple size={28} weight="duotone" className="text-[var(--cinema-gold)]" />
          <h2 className="mt-3 text-base font-bold">Rak masih kosong</h2>
          <p className="mt-1 max-w-sm text-xs text-[var(--cinema-muted)]">
            Simpan film atau serial favorit Anda dari halaman Discover agar mudah ditonton nanti.
          </p>
          <Link
            to="/"
            className="fluent-touch mt-5 inline-flex h-11 items-center gap-2 rounded-lg bg-[var(--cinema-gold)] px-5 text-sm font-bold text-[var(--cinema-gold-fg)] lg:h-8 lg:px-4 lg:text-xs"
          >
            <Compass size={15} />
            <span>Discover Titles</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5 xl:grid-cols-6">
          {filtered.map((item, idx) => (
            <PosterCard key={`${item.mediaType}-${item.id}`} item={item} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
