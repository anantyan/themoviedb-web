import { useTmdbFeedQuery, useTmdbGenresQuery } from "@/application/hooks/use-tmdb";
import type { TmdbFeedKind } from "@/infrastructure/api/tmdb.client";
import { PosterCard } from "@/presentation/components/PosterCard";
import { TmdbKeyModal } from "@/presentation/components/TmdbKeyModal";
import { useMovieStore } from "@/presentation/stores/movie.store";
import {
  BookmarkSimple,
  Key,
  MagnifyingGlass,
  Play,
  Sparkle,
  Star,
  X,
} from "@phosphor-icons/react";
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
  const [keyModalOpen, setKeyModalOpen] = useState(false);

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
    <div className="space-y-8">
      {/* Preview Mode Notice when TMDB API key not set */}
      {isPreview && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--cinema-gold)]/40 bg-[var(--cinema-gold)]/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2 text-[var(--cinema-ink)]">
            <Sparkle size={16} weight="fill" className="shrink-0 text-[var(--cinema-gold)]" />
            <span>
              <strong>Curated Preview Mode:</strong> masukkan TMDB v3 API Key atau v4 Token Anda
              secara manual untuk katalog live penuh &amp; poster resolusi tinggi.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setKeyModalOpen(true)}
            className="flex h-8 shrink-0 items-center gap-1.5 rounded-xl bg-[var(--cinema-gold)] px-3 text-xs font-bold text-[var(--cinema-gold-fg)] transition-transform active:scale-[0.98]"
          >
            <Key size={13} />
            <span>Set TMDB Key</span>
          </button>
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
            transition={{ duration: 0.28 }}
            className="relative overflow-hidden rounded-3xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)]"
          >
            {heroItem.backdropUrl && (
              <img
                src={heroItem.backdropUrl}
                alt={heroItem.title}
                className="absolute inset-0 h-full w-full object-cover opacity-35"
              />
            )}
            <div className="relative z-10 grid grid-cols-1 items-center gap-6 bg-gradient-to-r from-[#090a0e]/95 via-[#090a0e]/85 to-[#090a0e]/55 p-6 sm:p-8 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="space-y-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-[var(--cinema-gold)]/40 bg-[var(--cinema-gold)]/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[var(--cinema-gold)]">
                  <Star size={12} weight="fill" />
                  <span className="font-mono-num">
                    {heroItem.voteAverage.toFixed(1)} · Spotlight {heroItem.mediaType}
                  </span>
                </div>

                <h1 className="text-3xl font-extrabold tracking-tight text-[var(--cinema-ink)] sm:text-4xl lg:text-5xl lg:leading-[1.06]">
                  {heroItem.title}
                </h1>

                <p className="line-clamp-3 max-w-xl text-sm leading-relaxed text-[var(--cinema-muted)]">
                  {heroItem.overview || "No synopsis provided yet."}
                </p>

                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <Link
                    to="/title/$mediaType/$id"
                    params={{ mediaType: heroItem.mediaType, id: String(heroItem.id) }}
                    className="flex h-10 items-center gap-2 rounded-xl bg-[var(--cinema-gold)] px-5 text-xs font-bold text-[var(--cinema-gold-fg)] transition-transform active:scale-[0.98] hover:bg-[var(--cinema-gold-hover)]"
                  >
                    <Play size={14} weight="fill" />
                    <span>View Details</span>
                  </Link>

                  <button
                    type="button"
                    onClick={() => toggleWatchlist(heroItem)}
                    className={`flex h-10 items-center gap-2 rounded-xl border px-4 text-xs font-bold transition-transform active:scale-[0.98] ${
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
                <div className="w-44 overflow-hidden rounded-2xl border border-white/15 bg-[var(--cinema-elevated)] shadow-2xl">
                  {heroItem.posterUrl ? (
                    <img
                      src={heroItem.posterUrl}
                      alt={heroItem.title}
                      className="aspect-[2/3] w-full object-cover"
                    />
                  ) : (
                    <div className="flex aspect-[2/3] items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(230,179,62,0.22),_transparent_70%)] p-4 text-center text-xs font-bold">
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
      <section className="space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Discovery feeds"
            className="flex flex-1 items-center gap-1 overflow-x-auto pb-1"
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
                  className={`relative shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "text-[var(--cinema-gold-fg)]"
                      : "text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)]"
                  }`}
                >
                  {active && (
                    <m.span
                      layoutId="cinema-active-feed"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[var(--cinema-gold)]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            {feed === "trending" && !debouncedSearch.trim() && (
              <div className="inline-flex rounded-xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] p-0.5 text-xs">
                {(["day", "week"] as const).map((w) => (
                  <button
                    key={w}
                    type="button"
                    onClick={() => setTimeWindow(w)}
                    className={`rounded-lg px-2.5 py-1 font-semibold capitalize ${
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
                size={14}
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-[var(--cinema-muted)]"
              />
              <input
                type="search"
                aria-label="Search movies and TV shows"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search film or series..."
                className="h-9 w-full rounded-xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] pr-8 pl-8 text-xs text-[var(--cinema-ink)] placeholder:text-[var(--cinema-muted)]/60 focus:border-[var(--cinema-gold)] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchInput("");
                    setDebouncedSearch("");
                  }}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)]"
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
            className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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
              className={`shrink-0 rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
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
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {SKELETON_IDS.map((k) => (
            <div
              key={k}
              className="overflow-hidden rounded-2xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)]"
            >
              <div className="aspect-[2/3] animate-pulse bg-[var(--cinema-elevated)]" />
              <div className="space-y-2 p-3.5">
                <div className="h-4 w-4/5 animate-pulse rounded bg-[var(--cinema-elevated)]" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-[var(--cinema-elevated)]" />
              </div>
            </div>
          ))}
        </div>
      ) : feedQuery.isError ? (
        <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-center text-xs text-rose-300">
          Gagal mengambil data TMDB. Pastikan API Key / Read Access Token Anda valid.
        </div>
      ) : items.length === 0 ? (
        <div className="rounded-2xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] p-12 text-center text-xs text-[var(--cinema-muted)]">
          Tidak ada film atau serial yang sesuai dengan filter saat ini.
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
          {items.map((item, idx) => (
            <PosterCard key={`${item.mediaType}-${item.id}`} item={item} index={idx} />
          ))}
        </div>
      )}

      <TmdbKeyModal open={keyModalOpen} onClose={() => setKeyModalOpen(false)} />
    </div>
  );
}
