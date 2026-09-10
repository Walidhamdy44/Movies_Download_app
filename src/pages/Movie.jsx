import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, FilmReel, WarningCircle } from "@phosphor-icons/react";
import { useMovies } from "../hooks/useMovies";
import { useLanguage } from "../i18n";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../hooks/useAuth";
import { getEmbedUrl } from "../utils/helpers";
import { Button } from "../components/ui/Button";
import MovieIdentity from "../components/movie/MovieIdentity";
import MoviePlayer from "../components/movie/MoviePlayer";
import DownloadList from "../components/movie/DownloadList";
import MovieMetadata from "../components/movie/MovieMetadata";

/**
 * Movie detail page - Midnight Film Index layout
 */
export default function Movie() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language, isRTL } = useLanguage();
  const { addToast } = useToast();
  const { authenticated } = useAuth();
  const { getById, refreshLink, extractLinks } = useMovies();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(null);
  const [refreshingIndex, setRefreshingIndex] = useState(null);
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchMovie = async () => {
      setLoading(true);
      setError(null);
      try {
        const found = await getById(id);
        if (isMounted) {
          setMovie(found || null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || "Failed to load movie");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchMovie();
    return () => {
      isMounted = false;
    };
  }, [id, getById]);

  // Derived title
  const title =
    movie && language === "ar" && movie.name_ar
      ? movie.name_ar
      : movie?.name || "";

  // Video embed or direct stream targets
  const embedUrl = movie ? getEmbedUrl(movie.movie_url) : null;
  const directLinkIndex = movie?.download_links?.findIndex((l) => l.is_direct);
  const directVideoUrl =
    directLinkIndex >= 0 ? movie.download_links[directLinkIndex]?.direct_link : null;

  // Copy link
  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(url);
      addToast(t("download.copied"), "success");
      setTimeout(() => setCopiedUrl(null), 2500);
    } catch {
      addToast(t("error.generic") || "Failed to copy link", "error");
    }
  };

  // Refresh link
  const handleRefreshLink = async (linkIndex) => {
    if (!authenticated) {
      addToast(
        language === "ar"
          ? "يجب تسجيل الدخول لتحديث الروابط"
          : "Sign in required to refresh links",
        "warning",
      );
      return;
    }

    setRefreshingIndex(linkIndex);
    const result = await refreshLink(id, linkIndex);

    if (result.success && result.movie) {
      setMovie(result.movie);
      addToast(
        language === "ar"
          ? "تم تحديث الرابط بنجاح"
          : "Link refreshed successfully",
        "success",
      );
    } else {
      addToast(
        result.error ||
          (language === "ar" ? "فشل تحديث الرابط" : "Failed to refresh link"),
        "error",
      );
    }
    setRefreshingIndex(null);
  };

  // Extract links
  const handleExtractLinks = async () => {
    if (!authenticated) {
      addToast(
        language === "ar"
          ? "يجب تسجيل الدخول لاستخراج الروابط"
          : "Sign in required to extract links",
        "warning",
      );
      return;
    }

    setIsExtracting(true);
    const result = await extractLinks(id);

    if (result.success && result.movie) {
      setMovie(result.movie);
      addToast(
        t("dashboard.linksExtracted") || "Download links extracted!",
        "success",
      );
    } else {
      addToast(
        result.error ||
          (language === "ar" ? "فشل استخراج الروابط" : "Failed to extract links"),
        "error",
      );
    }
    setIsExtracting(false);
  };

  // 1. Loading Skeleton State
  if (loading) {
    return (
      <div
        className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6"
        aria-busy="true"
        aria-label={language === "ar" ? "جاري تحميل تفاصيل الفيلم" : "Loading movie details"}
      >
        <div className="w-24 h-9 skeleton rounded-[var(--radius-md)]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="aspect-[2/3] max-w-[260px] mx-auto lg:max-w-none skeleton rounded-[var(--radius-xl)]" />
            <div className="h-6 w-3/4 skeleton rounded-[var(--radius-sm)]" />
          </div>
          <div className="lg:col-span-8 space-y-6">
            <div className="h-10 w-2/3 skeleton rounded-[var(--radius-md)]" />
            <div className="aspect-video w-full skeleton rounded-[var(--radius-xl)]" />
            <div className="h-40 w-full skeleton rounded-[var(--radius-xl)]" />
          </div>
        </div>
      </div>
    );
  }

  // 2. Error State
  if (error) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-[var(--color-danger-bg)] border border-[var(--color-danger-border)] text-[var(--color-danger-text)] flex items-center justify-center mx-auto">
          <WarningCircle size={32} aria-hidden="true" />
        </div>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          {t("error.generic")}
        </h1>
        <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)]">
          {error}
        </p>
        <div className="pt-2">
          <Button
            variant="secondary"
            size="md"
            onClick={() => navigate(0)}
          >
            {language === "ar" ? "إعادة المحاولة" : "Try Again"}
          </Button>
        </div>
      </div>
    );
  }

  // 3. Not Found State
  if (!movie) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-[var(--color-card)] border border-[var(--color-card-border)] text-[var(--color-muted-subtle)] flex items-center justify-center mx-auto shadow-[var(--shadow-md)]">
          <FilmReel size={36} aria-hidden="true" />
        </div>
        <div className="space-y-1.5">
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            {t("movie.notFound")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)]">
            {t("movie.notFoundDesc")}
          </p>
        </div>
        <div>
          <Link to="/">
            <Button
              variant="primary"
              size="md"
              icon={isRTL ? <ArrowRight size={16} /> : <ArrowLeft size={16} />}
            >
              {t("movie.backToHome")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  // 4. Render Movie Detail
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* Mobile Title */}
      <div className="space-y-1 lg:hidden">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Poster & Quick Identity */}
        <aside className="lg:col-span-4 w-full">
          <MovieIdentity movie={movie} />
        </aside>

        {/* Right Column: Title (Desktop), Player, Download List, Details */}
        <div className="lg:col-span-8 space-y-6 w-full min-w-0">
          {/* Desktop Title */}
          <div className="hidden lg:block">
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-white">
              {title}
            </h1>
          </div>

          {/* Player Container */}
          <section aria-label={t("movie.playTrailer") || "Video Player"}>
            <MoviePlayer
              movie={movie}
              embedUrl={embedUrl}
              directVideoUrl={directVideoUrl}
              directLinkIndex={directLinkIndex}
              onRefreshLink={handleRefreshLink}
              isRefreshing={refreshingIndex === directLinkIndex}
            />
          </section>

          {/* Download Links Section */}
          <section aria-label={t("movie.downloadLinks")}>
            <DownloadList
              links={movie.download_links || []}
              copiedUrl={copiedUrl}
              onCopyLink={handleCopyLink}
              onRefreshLink={handleRefreshLink}
              refreshingIndex={refreshingIndex}
              onExtractLinks={handleExtractLinks}
              isExtracting={isExtracting}
            />
          </section>

          {/* Synopsis & Metadata Details */}
          <MovieMetadata movie={movie} />
        </div>
      </div>
    </div>
  );
}
