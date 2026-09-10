import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useMovies } from "../hooks/useMovies";
import { useLanguage } from "../i18n/LanguageContext";
import { useToast } from "../context/ToastContext";
import { useAuth } from "../hooks/useAuth";
import { getEmbedUrl, getPlaceholderImage } from "../utils/helpers";
import LoadingSpinner from "../components/LoadingSpinner";

/**
 * Movie page - displays individual movie with embedded player and download links
 */
export default function Movie() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t, language, isRTL } = useLanguage();
  const { addToast } = useToast();
  const { authenticated } = useAuth();
  const { getById, refreshLink } = useMovies();

  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [playerLoaded, setPlayerLoaded] = useState(false);
  const [playerError, setPlayerError] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [copiedLink, setCopiedLink] = useState(null);
  const [refreshingIndex, setRefreshingIndex] = useState(null);

  useEffect(() => {
    const fetchMovie = async () => {
      setLoading(true);
      const foundMovie = await getById(id);
      setMovie(foundMovie);
      setLoading(false);
    };
    fetchMovie();
  }, [id, getById]);

  // Get embeddable URL if possible
  const embedUrl = movie ? getEmbedUrl(movie.movie_url) : null;
  const canEmbed = !!embedUrl;

  // Get localized content
  const movieName =
    language === "ar" && movie?.name_ar ? movie.name_ar : movie?.name;
  const movieDescription =
    language === "ar" && movie?.description_ar
      ? movie.description_ar
      : movie?.description;

  // Copy link to clipboard
  const handleCopyLink = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedLink(url);
      addToast(t("download.copied"), "success");
      setTimeout(() => setCopiedLink(null), 2000);
    } catch (err) {
      console.error("Failed to copy:", err);
    }
  };

  // Refresh an expired link
  const handleRefreshLink = async (linkIndex) => {
    if (!authenticated) {
      addToast("يجب تسجيل الدخول لتحديث الروابط", "error");
      return;
    }

    setRefreshingIndex(linkIndex);
    const result = await refreshLink(id, linkIndex);

    if (result.success) {
      setMovie(result.movie);
      setPlayerError(false); // Reset player error to try the new link
      addToast("تم تحديث الرابط بنجاح", "success");
    } else {
      addToast(result.error || "فشل تحديث الرابط", "error");
    }
    setRefreshingIndex(null);
  };

  // Handle video player error (likely expired link)
  const handleVideoError = () => {
    setPlayerLoaded(true);
    setPlayerError(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!movie) {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
        dir={isRTL ? "rtl" : "ltr"}
      >
        <div className="w-20 h-20 bg-slate-800 rounded-full flex items-center justify-center mb-6">
          <svg
            className="w-10 h-10 text-slate-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">
          {t("movie.notFound")}
        </h1>
        <p className="text-slate-400 mb-6">{t("movie.notFoundDesc")}</p>
        <Link
          to="/"
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
        >
          {t("movie.backToHome")}
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen" dir={isRTL ? "rtl" : "ltr"}>
      {/* Back Button */}
      <div className="px-4 py-4 sm:py-6">
        <div className="max-w-6xl mx-auto">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d={isRTL ? "M9 5l7 7-7 7" : "M15 19l-7-7 7-7"}
              />
            </svg>
            {t("back")}
          </button>
        </div>
      </div>

      {/* Movie Content */}
      <div className="px-4 pb-12">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
            {/* Poster */}
            <motion.div
              initial={{ opacity: 0, x: isRTL ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="aspect-[2/3] rounded-2xl overflow-hidden bg-slate-800 shadow-2xl shadow-purple-500/10 max-w-xs mx-auto lg:max-w-none">
                <img
                  src={
                    imageError
                      ? getPlaceholderImage(movie.name)
                      : movie.poster_url
                  }
                  alt={movieName}
                  onError={() => setImageError(true)}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Movie Meta Info */}
              <div className="mt-4 space-y-2">
                {movie.year && (
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>
                      {t("movie.year")}: {movie.year}
                    </span>
                  </div>
                )}
                {movie.quality && (
                  <div className="flex items-center gap-2 text-purple-400 text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                      />
                    </svg>
                    <span>
                      {t("movie.quality")}: {movie.quality}
                    </span>
                  </div>
                )}
                {movie.rating && (
                  <div className="flex items-center gap-2 text-yellow-400 text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="currentColor"
                      viewBox="0 0 20 20"
                    >
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>
                      {t("movie.rating")}: {movie.rating}
                    </span>
                  </div>
                )}
                {movie.duration && (
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <span>
                      {t("movie.duration")}: {movie.duration}
                    </span>
                  </div>
                )}
                {movie.views && (
                  <div className="flex items-center gap-2 text-slate-400 text-sm">
                    <svg
                      className="w-4 h-4"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                      />
                    </svg>
                    <span>
                      {t("movie.views")}: {movie.views}
                    </span>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Player & Info */}
            <motion.div
              initial={{ opacity: 0, x: isRTL ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-2 space-y-6"
            >
              {/* Title */}
              <div>
                <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2">
                  {movieName}
                </h1>
                {movie.genres?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {movie.genres.map((genre, i) => (
                      <span
                        key={i}
                        className="px-3 py-1 bg-slate-800 text-slate-300 text-sm rounded-full"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Description */}
              {movieDescription && (
                <div className="glass rounded-xl p-4">
                  <p className="text-slate-300 leading-relaxed">
                    {movieDescription}
                  </p>
                </div>
              )}

              {/* Player or Watch Button */}
              {(() => {
                // Find first direct link for video player
                const directLinkIndex = movie.download_links?.findIndex(
                  (link) => link.is_direct,
                );
                const directLink =
                  directLinkIndex >= 0
                    ? movie.download_links[directLinkIndex]
                    : null;
                const directVideoUrl = directLink?.direct_link;

                if (directVideoUrl && !playerError) {
                  // We have a direct video link - show video player
                  return (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-black shadow-2xl">
                      {!playerLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
                          <LoadingSpinner size="lg" />
                        </div>
                      )}
                      <video
                        src={directVideoUrl}
                        controls
                        autoPlay={false}
                        onLoadedData={() => setPlayerLoaded(true)}
                        onError={handleVideoError}
                        className="w-full h-full"
                        poster={movie.poster_url}
                      >
                        Your browser does not support the video tag.
                      </video>
                    </div>
                  );
                } else if (playerError && directLink) {
                  // Video failed to load - likely expired link
                  return (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-800 shadow-2xl flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mb-4">
                        <svg
                          className="w-8 h-8 text-red-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                          />
                        </svg>
                      </div>
                      <p className="text-slate-300 mb-2 font-medium">
                        انتهت صلاحية رابط الفيديو
                      </p>
                      <p className="text-slate-400 mb-4 text-sm">
                        روابط CDN تنتهي بعد 24-48 ساعة. اضغط لتحديث الرابط.
                      </p>
                      {authenticated ? (
                        <button
                          onClick={() => handleRefreshLink(directLinkIndex)}
                          disabled={refreshingIndex === directLinkIndex}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50"
                        >
                          {refreshingIndex === directLinkIndex ? (
                            <>
                              <svg
                                className="w-5 h-5 animate-spin"
                                fill="none"
                                viewBox="0 0 24 24"
                              >
                                <circle
                                  className="opacity-25"
                                  cx="12"
                                  cy="12"
                                  r="10"
                                  stroke="currentColor"
                                  strokeWidth="4"
                                />
                                <path
                                  className="opacity-75"
                                  fill="currentColor"
                                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                />
                              </svg>
                              جاري التحديث...
                            </>
                          ) : (
                            <>
                              <svg
                                className="w-5 h-5"
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                              >
                                <path
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  strokeWidth={2}
                                  d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                />
                              </svg>
                              تحديث الرابط
                            </>
                          )}
                        </button>
                      ) : (
                        <Link
                          to="/admin"
                          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
                        >
                          تسجيل الدخول للتحديث
                        </Link>
                      )}
                    </div>
                  );
                } else if (canEmbed) {
                  // Can embed via iframe
                  return (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-800 shadow-2xl">
                      {!playerLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <LoadingSpinner size="lg" />
                        </div>
                      )}
                      <iframe
                        src={embedUrl}
                        title={movieName}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        onLoad={() => setPlayerLoaded(true)}
                        className={`w-full h-full transition-opacity duration-300 ${playerLoaded ? "opacity-100" : "opacity-0"}`}
                      />
                    </div>
                  );
                } else {
                  // No direct link and can't embed - show watch button
                  return (
                    <div className="relative aspect-video rounded-2xl overflow-hidden bg-slate-800 shadow-2xl flex flex-col items-center justify-center p-6 text-center">
                      <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4">
                        <svg
                          className="w-8 h-8 text-slate-400"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                          />
                        </svg>
                      </div>
                      <p className="text-slate-400 mb-4 max-w-md">
                        {t("movie.cannotEmbed")}
                      </p>
                      <a
                        href={movie.movie_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
                      >
                        <svg
                          className="w-5 h-5"
                          fill="currentColor"
                          viewBox="0 0 20 20"
                        >
                          <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                        </svg>
                        {t("movie.watchNow")}
                      </a>
                    </div>
                  );
                }
              })()}

              {/* Download Links Section - Beautiful UI */}
              <div className="glass rounded-2xl overflow-hidden">
                <div className="px-4 sm:px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                    <svg
                      className="w-5 h-5 text-green-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                      />
                    </svg>
                    {t("movie.downloadLinks")}
                  </h2>
                  {movie.download_links?.length > 0 && (
                    <span className="text-sm text-slate-400">
                      {movie.download_links.length}{" "}
                      {movie.download_links.length === 1
                        ? t("home.movie")
                        : t("home.movies")}
                    </span>
                  )}
                </div>

                {!movie.download_links?.length ? (
                  <div className="p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-slate-800 rounded-full flex items-center justify-center">
                      <svg
                        className="w-8 h-8 text-slate-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={1.5}
                          d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                        />
                      </svg>
                    </div>
                    <p className="text-slate-400">
                      {t("movie.noDownloadLinks")}
                    </p>
                  </div>
                ) : (
                  <div className="divide-y divide-slate-700/50">
                    {movie.download_links.map((link, index) => {
                      // Use direct_link from backend
                      const linkUrl = link.direct_link || link.url;
                      const hostName = link.host || new URL(linkUrl).hostname;

                      return (
                        <motion.div
                          key={index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="p-4 hover:bg-slate-800/50 transition-colors"
                        >
                          <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                            {/* Link Info */}
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                {/* Host name */}
                                <span className="px-2 py-0.5 bg-slate-700 text-white rounded text-xs font-medium">
                                  {hostName}
                                </span>
                                <span
                                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${
                                    link.is_direct
                                      ? "bg-green-500/20 text-green-400"
                                      : "bg-yellow-500/20 text-yellow-400"
                                  }`}
                                >
                                  {link.is_direct ? (
                                    <>
                                      <svg
                                        className="w-3 h-3"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M5 13l4 4L19 7"
                                        />
                                      </svg>
                                      {t("download.direct")}
                                    </>
                                  ) : (
                                    <>
                                      <svg
                                        className="w-3 h-3"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                        />
                                      </svg>
                                      {t("download.notDirect")}
                                    </>
                                  )}
                                </span>
                                {link.quality && (
                                  <span className="px-2 py-0.5 bg-purple-500/20 text-purple-400 rounded text-xs font-medium">
                                    {link.quality}
                                  </span>
                                )}
                              </div>
                              <p
                                className="text-slate-400 text-sm truncate"
                                dir="ltr"
                              >
                                {linkUrl}
                              </p>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 sm:gap-3">
                              {/* Refresh Button - show for direct links OR old non-direct links that can be refreshed */}
                              {authenticated &&
                                (link.host_url || !link.is_direct) && (
                                  <button
                                    onClick={() => handleRefreshLink(index)}
                                    disabled={refreshingIndex === index}
                                    className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all disabled:opacity-50 ${
                                      link.is_direct
                                        ? "bg-slate-700 text-slate-300 hover:bg-slate-600"
                                        : "bg-green-500/20 text-green-400 hover:bg-green-500/30 border border-green-500/30"
                                    }`}
                                    title={
                                      link.is_direct
                                        ? "تحديث الرابط (إذا انتهت صلاحيته)"
                                        : "استخراج رابط مباشر"
                                    }
                                  >
                                    {refreshingIndex === index ? (
                                      <svg
                                        className="w-4 h-4 animate-spin"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                      >
                                        <circle
                                          className="opacity-25"
                                          cx="12"
                                          cy="12"
                                          r="10"
                                          stroke="currentColor"
                                          strokeWidth="4"
                                        />
                                        <path
                                          className="opacity-75"
                                          fill="currentColor"
                                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                                        />
                                      </svg>
                                    ) : (
                                      <svg
                                        className="w-4 h-4"
                                        fill="none"
                                        viewBox="0 0 24 24"
                                        stroke="currentColor"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth={2}
                                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                        />
                                      </svg>
                                    )}
                                    {!link.is_direct && (
                                      <span className="hidden sm:inline">
                                        استخراج
                                      </span>
                                    )}
                                  </button>
                                )}

                              {/* Copy Button */}
                              <button
                                onClick={() => handleCopyLink(linkUrl)}
                                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                                  copiedLink === linkUrl
                                    ? "bg-green-500/20 text-green-400"
                                    : "bg-slate-700 text-slate-300 hover:bg-slate-600"
                                }`}
                              >
                                {copiedLink === linkUrl ? (
                                  <>
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M5 13l4 4L19 7"
                                      />
                                    </svg>
                                    {t("download.copied")}
                                  </>
                                ) : (
                                  <>
                                    <svg
                                      className="w-4 h-4"
                                      fill="none"
                                      viewBox="0 0 24 24"
                                      stroke="currentColor"
                                    >
                                      <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"
                                      />
                                    </svg>
                                    <span className="hidden sm:inline">
                                      {t("download.copyLink")}
                                    </span>
                                  </>
                                )}
                              </button>

                              {/* Download/Open Button */}
                              <a
                                href={linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                download={link.is_direct}
                                className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                  link.is_direct
                                    ? "bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:opacity-90"
                                    : "bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:opacity-90"
                                }`}
                              >
                                <svg
                                  className="w-4 h-4"
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d={
                                      link.is_direct
                                        ? "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                        : "M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                                    }
                                  />
                                </svg>
                                {link.is_direct
                                  ? t("movie.download")
                                  : t("download.openInNewTab")}
                              </a>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Source Info */}
              <div className="glass rounded-2xl p-4 sm:p-6">
                <h2 className="text-lg font-semibold text-white mb-3">
                  {t("movie.source")}
                </h2>
                <a
                  href={movie.movie_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-purple-400 hover:text-purple-300 text-sm break-all"
                  dir="ltr"
                >
                  {movie.movie_url}
                </a>
                <p className="text-slate-500 text-xs mt-2">
                  {t("movie.addedOn")}:{" "}
                  {new Date(movie.created_at).toLocaleDateString(
                    language === "ar" ? "ar-SA" : "en-US",
                  )}
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}
