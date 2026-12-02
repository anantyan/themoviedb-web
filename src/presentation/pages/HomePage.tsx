import { useTmdbFeedQuery, useTmdbGenresQuery } from "@/application/hooks/use-tmdb";
import type { TmdbFeedKind } from "@/infrastructure/api/tmdb.client";
import { PosterCard } from "@/presentation/components/PosterCard";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { BookmarkSimple, MagnifyingGlass, Play, Sparkle, Star, X } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";

const FEED_TABS: Array<{ id: TmdbFeedKind; label: string }> = [
  { id: "trending", label: "Trending" },
  { id: "popular_movies", label: "Popular Movies" },
  { id: "top_rated", label: "Top Rated" },
  { id: "upcoming", label: "Upcoming" },
  { id: "tv_popular", label: "TV Series" },
];

const SKELETON_IDS = ["m1", "m2", "m3", "m4", "m5", "m6", "m7", "m8", "m9", "m10"];

export function HomePage() {
  const [feed, setFeed] = useState<TmdbFeedKind>("trending");
  const [timeWindow, setTimeWindow] = useState<"day" | "week">("week");
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const toggleWatchlist = useMovieStore((s) => s.toggleWatchlist);
  const watchlist = useMovieStore((s) => s.watchlist);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedSearch(searchInput), 280);
    return () => window.clearTimeout(t);
  }, [searchInput]);

  const genresQuery = useTmdbGenresQuery();
  const feedQuery = useTmdbFeedQuery({
    feed,
    timeWindow,
    genreId: selectedGenreId,
    search: debouncedSearch,
  });

  const items = feedQuery.data?.items ?? [];
  const isPreview = feedQuery.data?.isPreview ?? false;
  const heroItem = items[0] ?? null;
  const heroSaved = heroItem
    ? watchlist.some((w) => w.id === heroItem.id && w.mediaType === heroItem.mediaType)
    : false;

  return (
    <div className="space-y-6 lg:space-y-5">
      {/* Preview Mode Notice only shown if VITE_TMDB_API_KEY was omitted during build */}
      {isPreview && (
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--cinema-gold)]/35 bg-[var(--cinema-gold)]/10 px-4 py-3 text-xs text-[var(--cinema-ink)]">
          <Sparkle size={16} weight="fill" className="shrink-0 text-[var(--cinema-gold)]" />
          <span>
            <strong>Curated Preview Mode:</strong> set{" "}
            <code className="font-mono-num rounded bg-black/30 px-1.5 py-0.5">
              VITE_TMDB_API_KEY
            </code>{" "}
            pada GitHub Secrets atau <code className="font-mono-num">.env.local</code> untuk katalog
            live penuh (lihat <code className="font-mono-num">docs/API_KEYS.md</code>).
          </span>
        </div>
      )}

      {/* Spotlight Hero (< 1 viewport) */}
      <AnimatePresence mode="wait">
        {heroItem && !debouncedSearch.trim() && (
          <m.section
            key={`${heroItem.mediaType}-${heroItem.id}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fluent-card relative overflow-hidden rounded-xl"
          >
            {heroItem.backdropUrl && (
              <img
                src={heroItem.backdropUrl}
                alt={heroItem.title}
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            )}
            <div className="relative z-10 grid grid-cols-1 items-center gap-5 bg-gradient-to-r from-[#090a0e]/95 via-[#090a0e]/85 to-[#090a0e]/55 p-5 lg:grid-cols-[1.25fr_0.75fr] lg:gap-6 lg:p-5">
              <div className="space-y-3 lg:space-y-2.5">
                <div className="inline-flex items-center gap-2 rounded-md border border-[var(--cinema-gold)]/40 bg-[var(--cinema-gold)]/15 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--cinema-gold)]">
                  <Star size={12} weight="fill" />
                  <span className="font-mono-num">
                    {heroItem.voteAverage.toFixed(1)} · Spotlight {heroItem.mediaType}
                  </span>
                </div>

                <h1 className="text-2xl font-extrabold tracking-tight text-[var(--cinema-ink)] leading-[1.12] sm:text-3xl lg:text-[30px] lg:leading-[1.12]">
                  {heroItem.title}
                </h1>

                <p className="line-clamp-3 max-w-xl text-[15px] leading-relaxed text-[var(--cinema-muted)] lg:line-clamp-2 lg:text-[13px]">
                  {heroItem.overview || "No synopsis provided yet."}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    to="/title/$mediaType/$id"
                    params={{ mediaType: heroItem.mediaType, id: String(heroItem.id) }}
                    className="fluent-touch flex h-11 items-center gap-2 rounded-lg bg-[var(--cinema-gold)] px-5 text-sm font-bold text-[var(--cinema-gold-fg)] shadow-sm transition-transform active:scale-[0.98] hover:bg-[var(--cinema-gold-hover)] lg:h-8 lg:px-4 lg:text-xs"
                  >
                    <Play size={14} weight="fill" />
                    <span>View Details</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(heroItem)}
                    className={`fluent-touch flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-bold transition-transform active:scale-[0.98] lg:h-8 lg:px-3.5 lg:text-xs ${
                      heroSaved
                        ? "border-[var(--cinema-gold)] bg-[var(--cinema-gold)]/15 text-[var(--cinema-gold)]"
                        : "border-[var(--cinema-border)] bg-[var(--cinema-elevated)] text-[var(--cinema-ink)] hover:border-[var(--cinema-gold)]/50"
                    }`}
                  >
                    <BookmarkSimple size={15} weight={heroSaved ? "fill" : "regular"} />
                    <span>{heroSaved ? "Saved" : "Watchlist"}</span>
                  </button>
                </div>
              </div>

              <div className="hidden justify-end lg:flex">
                <div className="w-36 overflow-hidden rounded-xl border border-white/15 bg-[var(--cinema-elevated)] shadow-2xl">
                  {heroItem.posterUrl ? (
                    <img
                      src={heroItem.posterUrl}
                      alt={heroItem.title}
                      className="aspect-[2/3] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[2/3] items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(230,179,62,0.22),_transparent_70%)] p-3 text-center text-xs font-bold">
                      {heroItem.title}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </m.section>
        )}
      </AnimatePresence>

      {/* Search & Feed Bar */}
      <section className="space-y-3 lg:space-y-2.5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Discovery feeds"
            className="flex flex-1 items-center gap-1.5 overflow-x-auto pb-1"
          >
            {FEED_TABS.map((tab) => {
              const active = feed === tab.id && !debouncedSearch.trim();
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setFeed(tab.id);
                    setSelectedGenreId(null);
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  className={`fluent-tab relative shrink-0 rounded-lg font-semibold transition-colors ${
                    active
                      ? "text-[var(--cinema-gold-fg)]"
                      : "text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)]"
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="cinema-active-feed"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[var(--cinema-gold)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {feed === "trending" && !debouncedSearch.trim() && (
              <div className="fluent-control inline-flex min-h-[44px] items-center rounded-lg p-1 text-sm lg:min-h-0 lg:p-0.5 lg:text-xs">
                {(["day", "week"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setTimeWindow(w)}
                    className={`flex h-9 items-center rounded-md px-3 font-semibold capitalize lg:h-7 lg:px-2.5 ${
                      timeWindow === w
                        ? "bg-[var(--cinema-elevated)] text-[var(--cinema-gold)]"
                        : "text-[var(--cinema-muted)]"
                    }`}
                  >
                    {w === "day" ? "Today" : "Week"}
                  </button>
                ))}
              </div>
            )}

            <div className="relative flex-1 sm:w-64">
              <MagnifyingGlass
                size={15}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cinema-muted)]"
              />
              <input
                type="search"
                aria-label="Search movies and TV shows"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search film or series..."
                className="fluent-control fluent-input w-full rounded-lg pr-9 pl-9 text-[var(--cinema-ink)] placeholder:text-[var(--cinema-muted)]/60 focus:border-[var(--cinema-gold)] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  className="fluent-touch absolute top-1/2 right-1 flex w-9 -translate-y-1/2 items-center justify-center text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)] lg:h-7 lg:w-7"
                >
                  <X size={13} />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Genre Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedGenreId(null)}
            className={`fluent-touch flex min-h-[44px] shrink-0 items-center rounded-lg border px-3.5 text-[13px] font-semibold transition-colors lg:min-h-0 lg:h-7 lg:rounded-md lg:px-2.5 lg:text-[11px] ${
              selectedGenreId === null
                ? "border-[var(--cinema-gold)] bg-[var(--cinema-gold)]/15 text-[var(--cinema-gold)]"
                : "border-[var(--cinema-border)] bg-[var(--cinema-surface)] text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)]"
            }`}
          >
            All Genres
          </button>
          {(genresQuery.data ?? []).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => setSelectedGenreId((prev) => (prev === g.id ? null : g.id))}
              className={`fluent-touch flex min-h-[44px] shrink-0 items-center rounded-lg border px-3.5 text-[13px] font-semibold transition-colors lg:min-h-0 lg:h-7 lg:rounded-md lg:px-2.5 lg:text-[11px] ${
                selectedGenreId === g.id
                  ? "border-[var(--cinema-gold)] bg-[var(--cinema-gold)]/15 text-[var(--cinema-gold)]"
                  : "border-[var(--cinema-border)] bg-[var(--cinema-surface)] text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)]"
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>
      </section>

      {/* Catalog Grid */}
      {feedQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5 xl:grid-cols-6">
          {SKELETON_IDS.map((k) => (
            <div
              key={k}
              className="overflow-hidden rounded-xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)]"
            >
              <div className="aspect-[2/3] animate-pulse bg-[var(--cinema-elevated)]" />
              <div className="space-y-2 p-3.5 lg:p-2.5">
                <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--cinema-elevated)]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--cinema-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      ) : feedQuery.isError ? (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-xs text-rose-300">
          Gagal mengambil data TMDB. Pastikan konfigurasi secret VITE_TMDB_API_KEY valid.
        </div>
      ) : items.length === 0 ? (
        <div className="fluent-card rounded-xl p-12 text-center text-xs text-[var(--cinema-muted)]">
          Tidak ada film atau serial yang sesuai dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 lg:gap-3.5 xl:grid-cols-6">
          {items.map((item, idx) => (
            <PosterCard key={`${item.mediaType}-${item.id}`} item={item} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
}
