import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowClockwise, ArrowSquareOut, WarningCircle } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";

export default function MoviePlayer({
  movie,
  embedUrl,
  directVideoUrl,
  directLinkIndex,
  onRefreshLink,
  isRefreshing,
}) {
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const { t, language } = useLanguage();
  const { authenticated } = useAuth();

  const title =
    language === "ar" && movie.name_ar ? movie.name_ar : movie.name || "Movie";

  // Expired / Error state on direct link
  if (playerError && directVideoUrl) {
    return (
      <div className="relative aspect-video w-full rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-xl)] flex flex-col items-center justify-center p-6 text-center">
        <div className="w-12 h-12 rounded-full bg-[var(--color-danger-bg)] border border-[var(--color-danger-border)] flex items-center justify-center mb-3 text-[var(--color-danger-text)]">
          <WarningCircle size={28} aria-hidden="true" />
        </div>
        <h3 className="text-sm sm:text-base font-semibold text-white mb-1">
          {language === "ar" ? "انتهت صلاحية رابط البث المباشر" : "Direct stream link expired"}
        </h3>
        <p className="text-xs text-[var(--color-muted-foreground)] max-w-sm mb-4 leading-relaxed">
          {language === "ar"
            ? "تنتهي روابط الفيديو المباشرة بعد 24-48 ساعة. اضغط لتحديث الرابط."
            : "CDN links expire periodically. Refresh to fetch a renewed stream URL."}
        </p>
        {authenticated ? (
          <Button
            variant="primary"
            size="sm"
            isLoading={isRefreshing}
            onClick={() => {
              setPlayerError(false);
              onRefreshLink(directLinkIndex);
            }}
            icon={<ArrowClockwise size={14} />}
          >
            {t("movie.refreshLink")}
          </Button>
        ) : (
          <Link to="/admin">
            <Button variant="secondary" size="sm">
              {t("nav.login")}
            </Button>
          </Link>
        )}
      </div>
    );
  }

  // Direct video player
  if (directVideoUrl && !playerError) {
    return (
      <div className="relative aspect-video w-full rounded-[var(--radius-xl)] bg-black border border-[var(--color-card-border)] overflow-hidden shadow-[var(--shadow-xl)]">
        {!playerLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#09090b]">
            <span className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <video
          src={directVideoUrl}
          controls
          autoPlay={false}
          onLoadedData={() => setPlayerLoaded(true)}
          onError={() => {
            setPlayerLoaded(true);
            setPlayerError(true);
          }}
          className="w-full h-full object-contain"
          poster={movie.poster_url}
        >
          Your browser does not support the video tag.
        </video>
      </div>
    );
  }

  // Embed iframe (YouTube, Vimeo, etc.)
  if (embedUrl) {
    return (
      <div className="relative aspect-video w-full rounded-[var(--radius-xl)] bg-black border border-[var(--color-card-border)] overflow-hidden shadow-[var(--shadow-xl)]">
        {!playerLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#09090b]">
            <span className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
          </div>
        )}
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setPlayerLoaded(true)}
          className={`w-full h-full transition-opacity duration-300 ${
            playerLoaded ? "opacity-100" : "opacity-0"
          }`}
        />
      </div>
    );
  }

  // Non-embeddable fallback
  return (
    <div className="relative aspect-video w-full rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-border)] shadow-[var(--shadow-xl)] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-12 h-12 rounded-full bg-[var(--color-primary)] border border-[var(--color-border)] flex items-center justify-center mb-3 text-[var(--color-muted-foreground)]">
        <ArrowSquareOut size={24} aria-hidden="true" />
      </div>
      <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] max-w-sm mb-4 leading-relaxed">
        {t("movie.cannotEmbed")}
      </p>
      {movie.movie_url && (
        <a
          href={movie.movie_url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block"
        >
          <Button variant="primary" size="md" icon={<ArrowSquareOut size={16} />}>
            {t("movie.watchNow")}
          </Button>
        </a>
      )}
    </div>
  );
}
