import { useTmdbTitleDetailQuery } from "@/application/hooks/use-tmdb";
import type { MediaType } from "@/domain/entities/media.entity";
import { PosterCard } from "@/presentation/components/PosterCard";
import { useMovieStore } from "@/presentation/stores/movie.store";
import {
  ArrowLeft,
  BookmarkSimple,
  Clock,
  FilmSlate,
  Heart,
  Play,
  Star,
  X,
} from "@phosphor-icons/react";
import { Link, useParams } from "@tanstack/react-router";
import { AnimatePresence, m } from "motion/react";
import { useState } from "react";

export function TitleDetailPage() {
  const { mediaType, id } = useParams({ from: "/title/$mediaType/$id" });
  const normalizedType: MediaType = mediaType === "tv" ? "tv" : "movie";
  const numericId = Number(id);

  const detailQuery = useTmdbTitleDetailQuery(normalizedType, numericId);
  const item = detailQuery.data;

  const inWatchlist = useMovieStore((s) =>
    s.watchlist.some((w) => w.id === numericId && w.mediaType === normalizedType),
  );
  const inFavorites = useMovieStore((s) =>
    s.favorites.some((f) => f.id === numericId && f.mediaType === normalizedType),
  );
  const toggleWatchlist = useMovieStore((s) => s.toggleWatchlist);
  const toggleFavorite = useMovieStore((s) => s.toggleFavorite);

  const [trailerOpen, setTrailerOpen] = useState(false);

  if (detailQuery.isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-36 animate-pulse rounded-xl bg-[var(--cinema-elevated)]" />
        <div className="h-72 animate-pulse rounded-3xl bg-[var(--cinema-surface)]" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="rounded-3xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] p-12 text-center">
        <p className="text-base font-bold">Judul tidak ditemukan.</p>
        <Link
          to="/"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-[var(--cinema-gold)] px-4 py-2 text-xs font-bold text-[var(--cinema-gold-fg)]"
        >
          <ArrowLeft size={14} />
          <span>Back to Discover</span>
        </Link>
      </div>
    );
  }

  return (
    <m.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className="space-y-6 lg:space-y-5"
    >
      <div>
        <Link
          to="/"
          className="fluent-control fluent-touch inline-flex h-11 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold text-[var(--cinema-muted)] hover:text-[var(--cinema-ink)] lg:h-8 lg:px-3 lg:text-xs"
        >
          <ArrowLeft size={14} />
          <span>Back to Discover</span>
        </Link>
      </div>

      {/* Backdrop + Metadata Split */}
      <section className="fluent-card relative overflow-hidden rounded-xl">
        {item.backdropUrl && (
          <img
            src={item.backdropUrl}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover opacity-25"
          />
        )}
        <div className="relative z-10 grid grid-cols-1 gap-5 bg-gradient-to-t from-[#090a0e] via-[#090a0e]/85 to-[#090a0e]/60 p-5 lg:grid-cols-[200px_1fr] lg:gap-6 lg:p-5">
          <div className="mx-auto w-44 overflow-hidden rounded-xl border border-white/15 bg-[var(--cinema-elevated)] shadow-2xl lg:w-full">
            {item.posterUrl ? (
              <img
                src={item.posterUrl}
                alt={item.title}
                className="aspect-[2/3] w-full object-cover"
              />
            ) : (
              <div className="flex aspect-[2/3] flex-col items-center justify-center gap-2 p-4 text-center">
                <FilmSlate size={34} weight="duotone" className="text-[var(--cinema-gold)]" />
                <span className="text-xs font-bold">{item.title}</span>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 rounded-md bg-[var(--cinema-gold)] px-2.5 py-1 font-bold text-[var(--cinema-gold-fg)]">
                  <Star size={12} weight="fill" />
                  <span className="font-mono-num">{item.voteAverage.toFixed(1)}</span>
                </span>
                {item.releaseDate && (
                  <span className="font-mono-num rounded-md border border-[var(--cinema-border)] bg-[var(--cinema-elevated)] px-2.5 py-1 text-[var(--cinema-muted)]">
                    {item.releaseDate}
                  </span>
                )}
                {item.runtimeMinutes && (
                  <span className="font-mono-num inline-flex items-center gap-1 rounded-md border border-[var(--cinema-border)] bg-[var(--cinema-elevated)] px-2.5 py-1 text-[var(--cinema-muted)]">
                    <Clock size={12} />
                    {item.runtimeMinutes}m
                  </span>
                )}
                {item.genres.map((g) => (
                  <span
                    key={g.id}
                    className="rounded-md border border-[var(--cinema-border)] px-2.5 py-1 text-[11px] text-[var(--cinema-muted)]"
                  >
                    {g.name}
                  </span>
                ))}
              </div>

              <h1 className="text-2xl font-extrabold tracking-tight lg:text-3xl">{item.title}</h1>
              {item.tagline && (
                <p className="text-sm italic text-[var(--cinema-gold)]/90">{item.tagline}</p>
              )}
              <p className="max-w-3xl text-[15px] leading-relaxed text-[var(--cinema-muted)] lg:text-[13px]">
                {item.overview}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              {item.trailerYoutubeKey && (
                <button
                  type="button"
                  onClick={() => setTrailerOpen(true)}
                  className="fluent-touch flex h-11 items-center gap-2 rounded-lg bg-[var(--cinema-gold)] px-5 text-sm font-bold text-[var(--cinema-gold-fg)] shadow-sm transition-transform active:scale-[0.98] hover:bg-[var(--cinema-gold-hover)] lg:h-8 lg:px-4 lg:text-xs"
                >
                  <Play size={14} weight="fill" />
                  <span>Watch Trailer</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => toggleWatchlist(item)}
                className={`fluent-touch flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-bold transition-transform active:scale-[0.98] lg:h-8 lg:px-3.5 lg:text-xs ${
                  inWatchlist
                    ? "border-[var(--cinema-gold)] bg-[var(--cinema-gold)]/15 text-[var(--cinema-gold)]"
                    : "border-[var(--cinema-border)] bg-[var(--cinema-elevated)] text-[var(--cinema-ink)]"
                }`}
              >
                <BookmarkSimple size={15} weight={inWatchlist ? "fill" : "regular"} />
                <span>{inWatchlist ? "In Watchlist" : "Add to Watchlist"}</span>
              </button>

              <button
                type="button"
                onClick={() => toggleFavorite(item)}
                className={`fluent-touch flex h-11 items-center gap-2 rounded-lg border px-4 text-sm font-bold transition-transform active:scale-[0.98] lg:h-8 lg:px-3.5 lg:text-xs ${
                  inFavorites
                    ? "border-rose-500/50 bg-rose-500/15 text-rose-300"
                    : "border-[var(--cinema-border)] bg-[var(--cinema-elevated)] text-[var(--cinema-ink)]"
                }`}
              >
                <Heart size={15} weight={inFavorites ? "fill" : "regular"} />
                <span>{inFavorites ? "Favorited" : "Favorite"}</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Top Cast */}
      {item.cast.length > 0 && (
        <section className="space-y-3.5">
          <h2 className="text-base font-bold">Top Cast</h2>
          <div className="flex gap-3.5 overflow-x-auto pb-2">
            {item.cast.map((actor) => (
              <div key={actor.id} className="fluent-card w-36 shrink-0 overflow-hidden rounded-xl">
                {actor.profileUrl ? (
                  <img
                    src={actor.profileUrl}
                    alt={actor.name}
                    loading="lazy"
                    className="aspect-[3/4] w-full object-cover"
                  />
                ) : (
                  <div className="flex aspect-[3/4] items-center justify-center bg-[var(--cinema-elevated)] text-lg font-extrabold text-[var(--cinema-gold)]">
                    {actor.name.slice(0, 2).toUpperCase()}
                  </div>
                )}
                <div className="p-2.5">
                  <p className="truncate text-xs font-bold">{actor.name}</p>
                  <p className="truncate text-[11px] text-[var(--cinema-muted)]">
                    {actor.character}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recommendations */}
      {item.recommendations.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base font-bold">Recommended Next</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
            {item.recommendations.map((rec, idx) => (
              <PosterCard key={`${rec.mediaType}-${rec.id}`} item={rec} index={idx} />
            ))}
          </div>
        </section>
      )}

      {/* Trailer Modal */}
      <AnimatePresence>
        {trailerOpen && item.trailerYoutubeKey && (
          <m.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          >
            <m.dialog
              open
              aria-label={`${item.title} trailer player`}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              className="static w-full max-w-3xl overflow-hidden rounded-2xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-[var(--cinema-border)] px-4 py-3 text-[var(--cinema-ink)]">
                <span className="text-xs font-bold">{item.title} — Trailer</span>
                <button
                  type="button"
                  onClick={() => setTrailerOpen(false)}
                  aria-label="Close trailer modal"
                  className="rounded-lg p-1 text-[var(--cinema-muted)] hover:bg-[var(--cinema-elevated)] hover:text-[var(--cinema-ink)]"
                >
                  <X size={16} />
                </button>
              </div>
              <div className="aspect-video bg-black">
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${item.trailerYoutubeKey}?autoplay=1`}
                  title={`${item.title} official trailer`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="h-full w-full border-0"
                />
              </div>
            </m.dialog>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}
