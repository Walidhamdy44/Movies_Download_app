import { useState } from "react";
import { ArrowClockwise, FilmReel, PencilSimple, Trash } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/Button";

export default function AdminMovieGrid({
  movies = [],
  selectedMovies = new Set(),
  isSelectMode = false,
  onSelectMovie,
  onEditMovie,
  onDeleteMovie,
  onExtractLinks,
  extractingId,
}) {
  const { language } = useLanguage();

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
      {movies.map((movie) => {
        const isSelected = selectedMovies.has(movie.id);
        const title =
          language === "ar" && movie.name_ar ? movie.name_ar : movie.name || "Untitled";
        const isExtracting = extractingId === movie.id;
        const directCount = Array.isArray(movie.download_links)
          ? movie.download_links.filter((l) => l.is_direct).length
          : 0;

        return (
          <div
            key={movie.id}
            className={`group relative flex flex-col rounded-[var(--radius-lg)] bg-[var(--color-card)] border overflow-hidden transition-colors ${
              isSelected
                ? "border-[var(--color-accent)] ring-1 ring-[var(--color-accent)]"
                : "border-[var(--color-card-border)] hover:border-[#4338ca]"
            }`}
          >
            {/* Selection Checkbox */}
            {isSelectMode && (
              <div className="absolute top-2 ltr:left-2 rtl:right-2 z-20">
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => onSelectMovie(movie.id)}
                  className="w-4 h-4 rounded-[var(--radius-xs)] border-[var(--color-border)] bg-[#09090b]/90 text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer"
                  aria-label={`Select ${title}`}
                />
              </div>
            )}

            {/* Poster Frame */}
            <div
              className="relative aspect-[2/3] w-full bg-[#08080a] cursor-pointer"
              onClick={() =>
                isSelectMode ? onSelectMovie(movie.id) : onEditMovie(movie)
              }
            >
              <PosterImage posterUrl={movie.poster_url} title={title} />

              {/* Quality & Direct Badges overlay */}
              <div className="absolute bottom-2 inset-x-2 flex items-center justify-between gap-1 pointer-events-none">
                {movie.quality && (
                  <Badge variant="quality" size="sm">
                    {movie.quality}
                  </Badge>
                )}

                {directCount > 0 && (
                  <Badge variant="success" size="sm">
                    {directCount} direct
                  </Badge>
                )}
              </div>
            </div>

            {/* Metadata & Actions */}
            <div className="p-2.5 flex flex-col flex-1 justify-between gap-2">
              <div>
                <h3 className="text-xs font-semibold text-white truncate" title={title}>
                  {title}
                </h3>
                <div className="flex items-center gap-2 text-[11px] text-[var(--color-muted-foreground)] font-mono mt-0.5">
                  {movie.year && <span>{movie.year}</span>}
                  {movie.rating && <span>★ {movie.rating}</span>}
                </div>
              </div>

              {/* Action Bar (always accessible, not hover-only) */}
              <div className="flex items-center justify-between gap-1 pt-1.5 border-t border-[var(--color-border-subtle)]">
                <IconButton
                  icon={<ArrowClockwise size={14} className={isExtracting ? "animate-spin" : ""} />}
                  aria-label={language === "ar" ? "استخراج الروابط" : "Extract links"}
                  size="sm"
                  variant="quiet"
                  disabled={isExtracting}
                  onClick={() => onExtractLinks(movie)}
                  title={language === "ar" ? "استخراج الروابط" : "Extract links"}
                />

                <div className="flex items-center gap-1">
                  <IconButton
                    icon={<PencilSimple size={14} />}
                    aria-label={language === "ar" ? "تعديل" : "Edit"}
                    size="sm"
                    variant="quiet"
                    onClick={() => onEditMovie(movie)}
                    title={language === "ar" ? "تعديل" : "Edit"}
                  />
                  <IconButton
                    icon={<Trash size={14} />}
                    aria-label={language === "ar" ? "حذف" : "Delete"}
                    size="sm"
                    variant="danger"
                    onClick={() => onDeleteMovie(movie)}
                    title={language === "ar" ? "حذف" : "Delete"}
                  />
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function PosterImage({ posterUrl, title }) {
  const [hasError, setHasError] = useState(false);

  if (!posterUrl || hasError) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center p-2 text-center bg-[#101014] text-[var(--color-muted-subtle)]">
        <FilmReel size={32} aria-hidden="true" className="opacity-30" />
      </div>
    );
  }

  return (
    <img
      src={posterUrl}
      alt={title}
      onError={() => setHasError(true)}
      loading="lazy"
      className="w-full h-full object-cover"
    />
  );
}
