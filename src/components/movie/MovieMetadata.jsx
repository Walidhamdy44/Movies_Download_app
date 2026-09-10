import { ArrowSquareOut, CalendarBlank, FileText, Globe } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";

export default function MovieMetadata({ movie }) {
  const { t, language } = useLanguage();

  if (!movie) return null;

  const description =
    language === "ar" && movie.description_ar
      ? movie.description_ar
      : movie.description;

  const formattedDate = movie.created_at
    ? (() => {
        try {
          return new Intl.DateTimeFormat(language === "ar" ? "ar-EG" : "en-US", {
            year: "numeric",
            month: "short",
            day: "numeric",
          }).format(new Date(movie.created_at));
        } catch {
          return movie.created_at;
        }
      })()
    : null;

  return (
    <div className="space-y-4">
      {/* Synopsis / Description */}
      {description && (
        <section
          aria-labelledby="movie-synopsis-heading"
          className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-4 sm:p-5 shadow-[var(--shadow-sm)]"
        >
          <div className="flex items-center gap-2 mb-2.5 text-white">
            <FileText size={18} className="text-[var(--color-accent)]" aria-hidden="true" />
            <h2 id="movie-synopsis-heading" className="text-sm sm:text-base font-semibold tracking-tight">
              {t("movie.overview")}
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] leading-relaxed whitespace-pre-line">
            {description}
          </p>
        </section>
      )}

      {/* Source & Catalog Details */}
      <section
        aria-labelledby="movie-source-heading"
        className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-4 sm:p-5 shadow-[var(--shadow-sm)] space-y-3"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[var(--color-border-subtle)] pb-2.5">
          <div className="flex items-center gap-2 text-white">
            <Globe size={18} className="text-[var(--color-accent)]" aria-hidden="true" />
            <h2 id="movie-source-heading" className="text-sm sm:text-base font-semibold tracking-tight">
              {t("movie.source")}
            </h2>
          </div>

          {formattedDate && (
            <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted-subtle)]">
              <CalendarBlank size={14} aria-hidden="true" />
              <span>
                {t("movie.addedOn")}: {formattedDate}
              </span>
            </div>
          )}
        </div>

        {movie.movie_url && (
          <div className="pt-1">
            <a
              href={movie.movie_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[var(--color-accent)] hover:underline break-anywhere focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded-[var(--radius-sm)]"
              dir="ltr"
            >
              <span>{movie.movie_url}</span>
              <ArrowSquareOut size={14} className="shrink-0" aria-hidden="true" />
            </a>
          </div>
        )}
      </section>
    </div>
  );
}
