import { useState } from "react";
import { Link } from "react-router-dom";
import { Play, DownloadSimple, FilmReel } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { Badge } from "./ui/Badge";

/**
 * MovieCard - Midnight Film Index
 * Poster-led, reserved aspect ratio, accessible touch & keyboard navigation
 */
export default function MovieCard({ movie, index = 0 }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { language, t } = useLanguage();

  const title =
    language === "ar" && movie.name_ar ? movie.name_ar : movie.name || "Untitled";
  const hasDownloads = Boolean(
    movie.download_links && movie.download_links.length > 0
  );

  return (
    <article
      className="group relative flex flex-col h-full animate-in fade-in duration-200"
      style={{ animationDelay: `${Math.min(index, 6) * 40}ms` }}
    >
      <Link
        to={`/movie/${movie.id}`}
        className="flex flex-col h-full rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] hover:border-[#4338ca] hover:bg-[#141416] transition-all duration-200 overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
        aria-label={`${title} (${movie.year || "Unknown year"})`}
      >
        {/* Poster Frame with reserved 2/3 aspect ratio */}
        <div className="relative aspect-[2/3] w-full bg-[#08080a] overflow-hidden">
          {/* Skeleton while poster loads */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 skeleton" aria-hidden="true" />
          )}

          {/* Poster Image */}
          {movie.poster_url && !imageError ? (
            <img
              src={movie.poster_url}
              alt=""
              loading={index < 6 ? "eager" : "lazy"}
              decoding="async"
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-[#101014] text-[var(--color-muted-subtle)]">
              <FilmReel size={36} aria-hidden="true" className="mb-2 opacity-50" />
              <span className="text-xs line-clamp-2 px-1 font-medium text-[var(--color-muted-foreground)]">
                {title}
              </span>
            </div>
          )}

          {/* Badges Overlay */}
          <div className="absolute top-2 inset-x-2 flex items-center justify-between gap-1.5 pointer-events-none">
            {movie.quality ? (
              <Badge variant="quality" size="sm">
                {movie.quality}
              </Badge>
            ) : <span />}

            {hasDownloads && (
              <Badge
                variant="success"
                size="sm"
                icon={<DownloadSimple size={12} weight="bold" />}
                title={t("movie.downloadAvailable")}
              >
                <span className="sr-only sm:not-sr-only text-[10px]">
                  {t("movie.download")}
                </span>
              </Badge>
            )}
          </div>

          {/* Hover / Pointer play affordance */}
          <div
            className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center pointer-events-none"
            aria-hidden="true"
          >
            <div className="w-12 h-12 rounded-full bg-[var(--color-accent)] text-white flex items-center justify-center shadow-[var(--shadow-lg)] transform scale-90 group-hover:scale-100 transition-transform duration-200">
              <Play size={22} weight="fill" className="ltr:ml-0.5 rtl:mr-0.5" />
            </div>
          </div>
        </div>

        {/* Content rail */}
        <div className="p-3 sm:p-3.5 flex flex-col flex-1 justify-between gap-1">
          <h3 className="text-xs sm:text-sm font-semibold text-white tracking-tight line-clamp-2 leading-snug group-hover:text-[#fda4af] transition-colors">
            {title}
          </h3>

          <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-muted-foreground)] pt-1 border-t border-[var(--color-border-subtle)]">
            <span className="tabular-nums font-mono">
              {movie.year || "—"}
            </span>

            {movie.rating ? (
              <span className="tabular-nums font-mono text-[var(--color-warning-text)]">
                ★ {movie.rating}
              </span>
            ) : movie.duration ? (
              <span className="truncate">{movie.duration}</span>
            ) : null}
          </div>
        </div>
      </Link>
    </article>
  );
}
