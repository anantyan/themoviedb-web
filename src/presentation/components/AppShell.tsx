import { detectTmdbKeyKind, resolveActiveTmdbKey } from "@/infrastructure/api/tmdb.client";
import { TmdbKeyModal } from "@/presentation/components/TmdbKeyModal";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { BookmarkSimple, Compass, FilmStrip, Key } from "@phosphor-icons/react";
import { Link, useRouterState } from "@tanstack/react-router";
import { LazyMotion, MotionConfig, domAnimation } from "motion/react";
import { type ReactNode, useState } from "react";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const apiKey = useMovieStore((s) => s.apiKey);
  const watchlistCount = useMovieStore((s) => s.watchlist.length);
  const [modalOpen, setModalOpen] = useState(false);

  const isLiveTmdb = detectTmdbKeyKind(resolveActiveTmdbKey(apiKey)) !== "none";

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <div className="flex min-h-[100dvh] flex-col bg-[var(--cinema-bg)] text-[var(--cinema-ink)]">
          <header className="sticky top-0 z-30 border-b border-[var(--cinema-border)] bg-[var(--cinema-bg)]/90 backdrop-blur-md">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
              <Link to="/" className="flex shrink-0 items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cinema-gold)] text-[var(--cinema-gold-fg)]">
                  <FilmStrip size={19} weight="fill" />
                </span>
                <div>
                  <span className="block text-sm font-extrabold tracking-tight">CineAtlas</span>
                  <span className="hidden text-[11px] text-[var(--cinema-muted)] sm:block">
                    TMDB Discovery
                  </span>
                </div>
              </Link>

              <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 sm:flex">
                <Link
                  to="/"
                  className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                    pathname === "/"
                      ? "bg-[var(--cinema-elevated)] text-[var(--cinema-gold)]"
                      : "text-[var(--cinema-muted)] hover:bg-[var(--cinema-surface)] hover:text-[var(--cinema-ink)]"
                  }`}
                >
                  <Compass size={15} weight={pathname === "/" ? "fill" : "regular"} />
                  <span>Discover</span>
                </Link>

                <Link
                  to="/watchlist"
                  className={`flex h-9 items-center gap-1.5 rounded-xl px-3.5 text-xs font-semibold transition-colors ${
                    pathname === "/watchlist"
                      ? "bg-[var(--cinema-elevated)] text-[var(--cinema-gold)]"
                      : "text-[var(--cinema-muted)] hover:bg-[var(--cinema-surface)] hover:text-[var(--cinema-ink)]"
                  }`}
                >
                  <BookmarkSimple
                    size={15}
                    weight={pathname === "/watchlist" ? "fill" : "regular"}
                  />
                  <span>Watchlist</span>
                  <span className="font-mono-num rounded-full bg-[var(--cinema-surface)] px-1.5 text-[10px] text-[var(--cinema-ink)]">
                    {watchlistCount}
                  </span>
                </Link>
              </nav>

              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className={`flex h-9 shrink-0 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-transform active:scale-[0.98] ${
                  isLiveTmdb
                    ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300"
                    : "border-[var(--cinema-gold)]/50 bg-[var(--cinema-gold)]/12 text-[var(--cinema-gold)]"
                }`}
              >
                <Key size={14} weight="duotone" />
                <span>{isLiveTmdb ? "Live TMDB" : "Add API Key"}</span>
              </button>
            </div>
          </header>

          <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-6 pb-24 sm:px-6 sm:pb-12">
            {children}
          </main>

          <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-30 flex h-16 items-center justify-around border-t border-[var(--cinema-border)] bg-[var(--cinema-surface)]/95 px-4 backdrop-blur-md sm:hidden"
          >
            <Link
              to="/"
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold ${
                pathname === "/" ? "text-[var(--cinema-gold)]" : "text-[var(--cinema-muted)]"
              }`}
            >
              <Compass size={19} weight={pathname === "/" ? "fill" : "regular"} />
              <span>Discover</span>
            </Link>
            <Link
              to="/watchlist"
              className={`flex flex-1 flex-col items-center justify-center gap-0.5 py-1 text-[11px] font-semibold ${
                pathname === "/watchlist"
                  ? "text-[var(--cinema-gold)]"
                  : "text-[var(--cinema-muted)]"
              }`}
            >
              <BookmarkSimple size={19} weight={pathname === "/watchlist" ? "fill" : "regular"} />
              <span>Watchlist ({watchlistCount})</span>
            </Link>
          </nav>

          <TmdbKeyModal open={modalOpen} onClose={() => setModalOpen(false)} />
        </div>
      </MotionConfig>
    </LazyMotion>
  );
}
