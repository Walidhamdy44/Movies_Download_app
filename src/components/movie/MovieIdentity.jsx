import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Star, Clock, CalendarBlank, Eye, FilmReel } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";

export default function MovieIdentity({ movie }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { t, language, isRTL } = useLanguage();
  const navigate = useNavigate();

  const title =
    language === "ar" && movie.name_ar ? movie.name_ar : movie.name || "Untitled";

  return (
    <div className="space-y-4">
      {/* Back button */}
      <div>
        <Button
          variant="quiet"
          size="sm"
          onClick={() => navigate(-1)}
          icon={isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
        >
          {t("back")}
        </Button>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col gap-5 items-start">
        {/* Reserved 2/3 Poster Frame */}
        <div className="relative aspect-[2/3] w-full max-w-[260px] sm:max-w-[220px] lg:max-w-none mx-auto rounded-[var(--radius-xl)] border border-[var(--color-card-border)] bg-[#08080a] overflow-hidden shadow-[var(--shadow-xl)] shrink-0">
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 skeleton" aria-hidden="true" />
          )}

          {movie.poster_url && !imageError ? (
            <img
              src={movie.poster_url}
              alt=""
              onLoad={() => setImageLoaded(true)}
              onError={() => setImageError(true)}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                imageLoaded ? "opacity-100" : "opacity-0"
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#101014] text-[var(--color-muted-subtle)]">
              <FilmReel size={48} aria-hidden="true" className="mb-2 opacity-40" />
              <span className="text-xs font-medium text-[var(--color-muted-foreground)] line-clamp-3">
                {title}
              </span>
            </div>
          )}

          {movie.quality && (
            <div className="absolute top-2.5 ltr:left-2.5 rtl:right-2.5">
              <Badge variant="quality" size="sm">
                {movie.quality}
              </Badge>
            </div>
          )}
        </div>

        {/* Metadata Rail */}
        <div className="w-full space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            {movie.year && (
              <Badge variant="neutral" size="sm" icon={<CalendarBlank size={12} />}>
                {movie.year}
              </Badge>
            )}

            {movie.rating && (
              <Badge variant="warning" size="sm" icon={<Star size={12} weight="fill" />}>
                {movie.rating}
              </Badge>
            )}

            {movie.duration && (
              <Badge variant="neutral" size="sm" icon={<Clock size={12} />}>
                {movie.duration}
              </Badge>
            )}

            {movie.views && (
              <Badge variant="neutral" size="sm" icon={<Eye size={12} />}>
                {movie.views}
              </Badge>
            )}
          </div>

          {/* Genres Chips */}
          {Array.isArray(movie.genres) && movie.genres.length > 0 && (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {movie.genres.map((genre, i) => (
                <span
                  key={i}
                  className="text-[11px] px-2.5 py-1 rounded-[var(--radius-full)] bg-[var(--color-muted)] text-[var(--color-muted-foreground)] border border-[var(--color-border-subtle)]"
                >
                  {genre}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
