import type { MediaSummary } from "@/domain/entities/media.entity";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { BookmarkSimple, FilmSlate, Star } from "@phosphor-icons/react";
import { Link } from "@tanstack/react-router";
import { m } from "motion/react";

interface PosterCardProps {
  item: MediaSummary;
  index?: number;
}

export function PosterCard({ item, index = 0 }: PosterCardProps) {
  const inWatchlist = useMovieStore((s) =>
    s.watchlist.some((w) => w.id === item.id && w.mediaType === item.mediaType),
  );
  const toggleWatchlist = useMovieStore((s) => s.toggleWatchlist);
  const year = item.releaseDate ? item.releaseDate.slice(0, 4) : "TBA";

  return (
    <m.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, delay: Math.min(index * 0.025, 0.2) }}
      whileHover={{ y: -5 }}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] transition-colors hover:border-[var(--cinema-gold)]/50"
    >
      <Link
        to="/title/$mediaType/$id"
        params={{ mediaType: item.mediaType, id: String(item.id) }}
        className="block overflow-hidden"
      >
        <div className="relative aspect-[2/3] w-full overflow-hidden bg-[var(--cinema-elevated)]">
          {item.posterUrl ? (
            <img
              src={item.posterUrl}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[radial-gradient(circle_at_top,_rgba(230,179,62,0.16),_transparent_70%)] p-4 text-center">
              <FilmSlate size={30} weight="duotone" className="text-[var(--cinema-gold)]" />
              <span className="line-clamp-3 text-xs font-bold tracking-tight text-[var(--cinema-ink)]">
                {item.title}
              </span>
            </div>
          )}

          <div className="absolute top-2.5 left-2.5 flex items-center gap-1 rounded-lg bg-black/75 px-2 py-1 text-[11px] font-bold text-[var(--cinema-gold)] backdrop-blur-sm">
            <Star size={11} weight="fill" />
            <span className="font-mono-num">{item.voteAverage.toFixed(1)}</span>
          </div>
        </div>
      </Link>

      <button
        type="button"
        onClick={() => toggleWatchlist(item)}
        aria-label={inWatchlist ? `Remove ${item.title} from watchlist` : `Save ${item.title}`}
        className={`absolute top-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition-transform active:scale-90 ${
          inWatchlist
            ? "border-[var(--cinema-gold)] bg-[var(--cinema-gold)] text-[var(--cinema-gold-fg)]"
            : "border-white/25 bg-black/60 text-white hover:border-[var(--cinema-gold)]"
        }`}
      >
        <BookmarkSimple size={15} weight={inWatchlist ? "fill" : "regular"} />
      </button>

      <div className="flex flex-1 flex-col justify-between gap-1.5 p-3.5">
        <Link
          to="/title/$mediaType/$id"
          params={{ mediaType: item.mediaType, id: String(item.id) }}
        >
          <h3 className="line-clamp-1 text-sm font-bold text-[var(--cinema-ink)] transition-colors group-hover:text-[var(--cinema-gold)]">
            {item.title}
          </h3>
        </Link>

        <div className="flex items-center justify-between text-[11px] text-[var(--cinema-muted)]">
          <span className="font-mono-num">{year}</span>
          <span className="rounded bg-[var(--cinema-elevated)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
            {item.mediaType}
          </span>
        </div>
      </div>
    </m.article>
  );
}
