import {
  detectTmdbKeyKind,
  resolveActiveTmdbKey,
  verifyTmdbApiKey,
} from "@/infrastructure/api/tmdb.client";
import { useMovieStore } from "@/presentation/stores/movie.store";
import { ArrowSquareOut, CheckCircle, Key, WarningCircle, X } from "@phosphor-icons/react";
import { AnimatePresence, m } from "motion/react";
import { useEffect, useState } from "react";

interface TmdbKeyModalProps {
  open: boolean;
  onClose: () => void;
}

export function TmdbKeyModal({ open, onClose }: TmdbKeyModalProps) {
  const apiKey = useMovieStore((s) => s.apiKey);
  const setApiKey = useMovieStore((s) => s.setApiKey);

  const [draft, setDraft] = useState(apiKey);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: "ok" | "err"; message: string } | null>(null);

  useEffect(() => {
    if (open) {
      setDraft(useMovieStore.getState().apiKey);
      setFeedback(null);
    }
  }, [open]);

  const draftKind = detectTmdbKeyKind(draft);
  const activeKind = detectTmdbKeyKind(resolveActiveTmdbKey(apiKey));

  const handleVerifyAndSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) {
      setApiKey("");
      setFeedback({ kind: "ok", message: "Key dihapus. Mode kembali ke Curated Preview." });
      return;
    }

    setTesting(true);
    setFeedback(null);
    try {
      await verifyTmdbApiKey(cleaned);
      setApiKey(cleaned);
      setFeedback({
        kind: "ok",
        message: `Terhubung ke Live TMDB (${detectTmdbKeyKind(cleaned) === "v4_bearer" ? "Bearer v4 Token" : "API v3 Key"}) & disimpan di browser.`,
      });
    } catch {
      setFeedback({
        kind: "err",
        message:
          "TMDB menolak key tersebut (HTTP 401/network error). Periksa v3 API Key atau v4 Read Access Token.",
      });
    } finally {
      setTesting(false);
    }
  };

  const handleClear = () => {
    setDraft("");
    setApiKey("");
    setFeedback({ kind: "ok", message: "Key dihapus. Mode kembali ke Curated Preview." });
  };

  return (
    <AnimatePresence>
      {open && (
        <m.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
        >
          <m.dialog
            open
            aria-labelledby="tmdb-key-dialog-title"
            initial={{ opacity: 0, scale: 0.96, y: 8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 6 }}
            transition={{ type: "spring", stiffness: 360, damping: 28 }}
            className="static w-full max-w-md rounded-2xl border border-[var(--cinema-border)] bg-[var(--cinema-surface)] p-6 text-[var(--cinema-ink)] shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--cinema-gold)]/15 text-[var(--cinema-gold)]">
                  <Key size={18} weight="duotone" />
                </span>
                <div>
                  <h2 id="tmdb-key-dialog-title" className="text-sm font-bold">
                    TMDB API Key Setup
                  </h2>
                  <p className="text-xs text-[var(--cinema-muted)]">
                    Status saat ini:{" "}
                    <span className="font-semibold text-[var(--cinema-ink)]">
                      {activeKind === "none"
                        ? "Preview Mode"
                        : activeKind === "v4_bearer"
                          ? "Live TMDB (v4 Bearer)"
                          : "Live TMDB (v3 Key)"}
                    </span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close TMDB API key dialog"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--cinema-muted)] hover:bg-[var(--cinema-elevated)] hover:text-[var(--cinema-ink)]"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleVerifyAndSave} className="mt-5 space-y-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="tmdb-api-key-field"
                    className="block text-xs font-semibold text-[var(--cinema-ink)]"
                  >
                    API Key v3 atau Read Access Token v4
                  </label>
                  <span className="font-mono-num text-[10px] font-semibold uppercase text-[var(--cinema-gold)]">
                    {draftKind === "none"
                      ? "Empty"
                      : draftKind === "v4_bearer"
                        ? "Auto: v4 Bearer"
                        : "Auto: v3 Key"}
                  </span>
                </div>
                <input
                  id="tmdb-api-key-field"
                  type="password"
                  value={draft}
                  onChange={(e) => setDraft(e.target.value)}
                  placeholder="Tempel 32-char v3 API key atau eyJ... v4 token"
                  className="h-10 w-full rounded-xl border border-[var(--cinema-border)] bg-[var(--cinema-bg)] px-3 text-xs text-[var(--cinema-ink)] placeholder:text-[var(--cinema-muted)]/60 focus:border-[var(--cinema-gold)] focus:outline-none"
                />
                <div className="flex items-center justify-between text-[11px] text-[var(--cinema-muted)]">
                  <span>Hanya disimpan lokal di browser Anda.</span>
                  <a
                    href="https://www.themoviedb.org/settings/api"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[var(--cinema-gold)] hover:underline"
                  >
                    <span>Get TMDB Key</span>
                    <ArrowSquareOut size={11} />
                  </a>
                </div>
              </div>

              {feedback && (
                <div
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs ${
                    feedback.kind === "ok"
                      ? "border-emerald-500/35 bg-emerald-500/10 text-emerald-300"
                      : "border-rose-500/35 bg-rose-500/10 text-rose-300"
                  }`}
                >
                  {feedback.kind === "ok" ? (
                    <CheckCircle size={16} className="shrink-0" />
                  ) : (
                    <WarningCircle size={16} className="shrink-0" />
                  )}
                  <span>{feedback.message}</span>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleClear}
                  className="h-9 rounded-xl border border-[var(--cinema-border)] px-3.5 text-xs font-semibold text-[var(--cinema-muted)] transition-transform active:scale-[0.98] hover:bg-[var(--cinema-elevated)] hover:text-[var(--cinema-ink)]"
                >
                  Clear Key
                </button>
                <button
                  type="submit"
                  disabled={testing}
                  className="h-9 rounded-xl bg-[var(--cinema-gold)] px-4 text-xs font-bold text-[var(--cinema-gold-fg)] transition-transform active:scale-[0.98] hover:bg-[var(--cinema-gold-hover)] disabled:opacity-60"
                >
                  {testing ? "Verifying..." : "Verify & Save"}
                </button>
              </div>
            </form>
          </m.dialog>
        </m.div>
      )}
    </AnimatePresence>
  );
}
