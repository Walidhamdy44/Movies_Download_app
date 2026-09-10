import { useState } from "react";
import { ArrowClockwise, FilmReel, PencilSimple, Trash } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Badge } from "../ui/Badge";
import { IconButton } from "../ui/Button";

export default function AdminMovieList({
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
    <div className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] overflow-hidden shadow-[var(--shadow-sm)]">
      <div className="overflow-x-auto">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="border-b border-[var(--color-border-subtle)] bg-[var(--color-muted)] text-[11px] font-semibold text-[var(--color-muted-foreground)] uppercase tracking-wider">
              {isSelectMode && <th className="p-3 w-10 text-center" scope="col" />}
              <th className="p-3 text-start" scope="col">
                {language === "ar" ? "الفيلم" : "Movie"}
              </th>
              <th className="p-3 text-start hidden sm:table-cell" scope="col">
                {language === "ar" ? "السنة" : "Year"}
              </th>
              <th className="p-3 text-start hidden md:table-cell" scope="col">
                {language === "ar" ? "الجودة" : "Quality"}
              </th>
              <th className="p-3 text-start" scope="col">
                {language === "ar" ? "الروابط" : "Links"}
              </th>
              <th className="p-3 text-end" scope="col">
                {language === "ar" ? "إجراءات" : "Actions"}
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--color-border-subtle)]">
            {movies.map((movie) => {
              const isSelected = selectedMovies.has(movie.id);
              const title =
                language === "ar" && movie.name_ar ? movie.name_ar : movie.name || "Untitled";
              const isExtracting = extractingId === movie.id;
              const directCount = Array.isArray(movie.download_links)
                ? movie.download_links.filter((l) => l.is_direct).length
                : 0;
              const totalLinks = movie.download_links?.length || 0;

              return (
                <tr
                  key={movie.id}
                  className={`hover:bg-[rgba(255,255,255,0.02)] transition-colors ${
                    isSelected ? "bg-[var(--color-muted)]" : ""
                  }`}
                >
                  {/* Select Checkbox */}
                  {isSelectMode && (
                    <td className="p-3 text-center">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onSelectMovie(movie.id)}
                        className="w-4 h-4 rounded-[var(--radius-xs)] border-[var(--color-border)] bg-[#09090b] text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer"
                        aria-label={`Select ${title}`}
                      />
                    </td>
                  )}

                  {/* Title & Thumbnail */}
                  <td className="p-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-14 rounded-[var(--radius-sm)] bg-[#08080a] border border-[var(--color-border-subtle)] overflow-hidden shrink-0">
                        <ThumbnailImage posterUrl={movie.poster_url} title={title} />
                      </div>
                      <div className="min-w-0">
                        <p
                          className="text-xs sm:text-sm font-semibold text-white truncate cursor-pointer hover:underline"
                          onClick={() => onEditMovie(movie)}
                          title={title}
                        >
                          {title}
                        </p>
                        {movie.rating && (
                          <span className="text-[11px] font-mono text-[var(--color-warning-text)]">
                            ★ {movie.rating}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Year */}
                  <td className="p-3 hidden sm:table-cell text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                    {movie.year || "—"}
                  </td>

                  {/* Quality */}
                  <td className="p-3 hidden md:table-cell">
                    {movie.quality ? (
                      <Badge variant="quality" size="sm">
                        {movie.quality}
                      </Badge>
                    ) : (
                      <span className="text-xs text-[var(--color-muted-subtle)]">—</span>
                    )}
                  </td>

                  {/* Links Count */}
                  <td className="p-3">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
                        {totalLinks}
                      </span>
                      {directCount > 0 && (
                        <Badge variant="success" size="sm">
                          {directCount} direct
                        </Badge>
                      )}
                    </div>
                  </td>

                  {/* Actions */}
                  <td className="p-3 text-end">
                    <div className="inline-flex items-center gap-1">
                      <IconButton
                        icon={<ArrowClockwise size={15} className={isExtracting ? "animate-spin" : ""} />}
                        aria-label={language === "ar" ? "استخراج الروابط" : "Extract links"}
                        size="sm"
                        variant="quiet"
                        disabled={isExtracting}
                        onClick={() => onExtractLinks(movie)}
                        title={language === "ar" ? "استخراج الروابط" : "Extract links"}
                      />
                      <IconButton
                        icon={<PencilSimple size={15} />}
                        aria-label={language === "ar" ? "تعديل" : "Edit"}
                        size="sm"
                        variant="quiet"
                        onClick={() => onEditMovie(movie)}
                        title={language === "ar" ? "تعديل" : "Edit"}
                      />
                      <IconButton
                        icon={<Trash size={15} />}
                        aria-label={language === "ar" ? "حذف" : "Delete"}
                        size="sm"
                        variant="danger"
                        onClick={() => onDeleteMovie(movie)}
                        title={language === "ar" ? "حذف" : "Delete"}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function ThumbnailImage({ posterUrl, title }) {
  const [hasError, setHasError] = useState(false);

  if (!posterUrl || hasError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#101014] text-[var(--color-muted-subtle)]">
        <FilmReel size={18} aria-hidden="true" className="opacity-40" />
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
