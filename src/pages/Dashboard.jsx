import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../hooks/useAuth";
import { useMovies } from "../hooks/useMovies";
import { useToast } from "../components/Toast";
import { useLanguage } from "../i18n/LanguageContext";
import Modal from "../components/Modal";
import MovieForm from "../components/MovieForm";
import ConfirmDialog from "../components/ConfirmDialog";
import LoadingSpinner from "../components/LoadingSpinner";
import BulkUploadModal from "../components/BulkUploadModal";
import BulkProgressNotification from "../components/BulkProgressNotification";
import { getPlaceholderImage, truncateText } from "../utils/helpers";

/**
 * Admin dashboard page
 * Manage movies: add, edit, delete
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const { t, language, isRTL } = useLanguage();
  const { authenticated, loading: authLoading, user } = useAuth();
  const {
    movies,
    loading: moviesLoading,
    add,
    update,
    remove,
    extractLinks,
    bulkCreate,
    bulkDelete,
    getBulkJobStatus,
    pagination,
    goToPage,
    refresh,
  } = useMovies();
  const { addToast } = useToast();

  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [extractingId, setExtractingId] = useState(null);

  // View mode state (list or grid)
  const [viewMode, setViewMode] = useState("list");

  // Multi-select state
  const [selectedMovies, setSelectedMovies] = useState(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Bulk upload notification state
  const [activeBulkJobId, setActiveBulkJobId] = useState(null);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authenticated && !authLoading) {
      navigate("/admin");
    }
  }, [authenticated, authLoading, navigate]);

  // Handle add movie - then auto-extract download links
  const handleAddMovie = async (formData) => {
    setIsSubmitting(true);

    const result = await add(formData);
    if (result.success) {
      addToast(t("dashboard.movieAdded"), "success");
      setIsAddModalOpen(false);

      // Auto-extract download links in background
      if (result.movie?.id) {
        addToast(
          "Extracting download links... (this may take a few minutes)",
          "info",
        );
        extractLinks(result.movie.id, 10).then((extractResult) => {
          if (extractResult.success) {
            addToast(t("dashboard.linksExtracted"), "success");
          } else {
            addToast(
              "Links extraction failed: " + extractResult.error,
              "error",
            );
          }
        });
      }
    } else {
      addToast(result.error, "error");
    }
    setIsSubmitting(false);
  };

  // Handle edit movie
  const handleEditMovie = async (formData) => {
    if (!selectedMovie) return;

    setIsSubmitting(true);

    const result = await update(selectedMovie.id, formData);
    if (result.success) {
      addToast(t("dashboard.movieUpdated"), "success");
      setIsEditModalOpen(false);
      setSelectedMovie(null);
    } else {
      addToast(result.error, "error");
    }
    setIsSubmitting(false);
  };

  // Handle delete movie
  const handleDeleteMovie = async () => {
    if (!selectedMovie) return;

    const result = await remove(selectedMovie.id);
    if (result.success) {
      addToast(t("dashboard.movieDeleted"), "success");
    } else {
      addToast(result.error, "error");
    }
    setSelectedMovie(null);
  };

  // Handle extract links
  const handleExtractLinks = async (movie) => {
    setExtractingId(movie.id);
    const result = await extractLinks(movie.id, 10);
    if (result.success) {
      addToast(t("dashboard.linksExtracted"), "success");
    } else {
      addToast(result.error, "error");
    }
    setExtractingId(null);
  };

  // Handle bulk upload
  const handleBulkUpload = async (urls, autoExtract) => {
    const result = await bulkCreate(urls, autoExtract);
    if (result.success) {
      addToast(`بدأت معالجة ${result.total} فيلم`, "info");
      // Set the job ID to show floating notification
      setActiveBulkJobId(result.job_id);
    } else {
      addToast(result.error, "error");
    }
    return result;
  };

  // Handle bulk job completed
  const handleBulkComplete = () => {
    refresh(); // Refresh movies list
    setActiveBulkJobId(null);
  };

  // Handle select/deselect movie
  const handleSelectMovie = (movieId) => {
    setSelectedMovies((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(movieId)) {
        newSet.delete(movieId);
      } else {
        newSet.add(movieId);
      }
      return newSet;
    });
  };

  // Handle select all movies on current page
  const handleSelectAll = () => {
    if (selectedMovies.size === movies.length) {
      setSelectedMovies(new Set());
    } else {
      setSelectedMovies(new Set(movies.map((m) => m.id)));
    }
  };

  // Handle bulk delete
  const handleBulkDelete = async () => {
    const movieIds = Array.from(selectedMovies);
    const result = await bulkDelete(movieIds);
    if (result.success) {
      addToast(`تم حذف ${result.deleted_count} فيلم`, "success");
      setSelectedMovies(new Set());
      setIsSelectMode(false);
    } else {
      addToast(result.error, "error");
    }
    setIsBulkDeleteDialogOpen(false);
  };

  // Toggle select mode
  const toggleSelectMode = () => {
    setIsSelectMode(!isSelectMode);
    if (isSelectMode) {
      setSelectedMovies(new Set());
    }
  };

  // Count direct links for a movie
  const getDirectLinksCount = (movie) => {
    if (!movie.download_links) return 0;
    return movie.download_links.filter((link) => link.is_direct).length;
  };

  // Open edit modal
  const openEditModal = (movie) => {
    setSelectedMovie(movie);
    setIsEditModalOpen(true);
  };

  // Open delete dialog
  const openDeleteDialog = (movie) => {
    setSelectedMovie(movie);
    setIsDeleteDialogOpen(true);
  };

  // Get localized movie name
  const getMovieName = (movie) => {
    if (!movie) return "";
    if (language === "ar" && movie.name_ar) return movie.name_ar;
    return movie.name || "";
  };

  if (authLoading || !authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen px-4 py-6 sm:py-8" dir={isRTL ? "rtl" : "ltr"}>
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8"
        >
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              {t("dashboard.title")}
            </h1>
            <p className="text-slate-400 mt-1">{t("dashboard.subtitle")}</p>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Select Mode Toggle */}
            <button
              onClick={toggleSelectMode}
              className={`inline-flex items-center justify-center gap-2 px-3 py-2.5 border rounded-xl transition-colors ${
                isSelectMode
                  ? "bg-purple-500/20 border-purple-500 text-purple-400"
                  : "bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700"
              }`}
              title="تحديد متعدد"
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"
                />
              </svg>
            </button>

            {/* View Mode Toggle */}
            <div className="flex items-center bg-slate-800 border border-slate-700 rounded-xl p-1">
              <button
                onClick={() => setViewMode("list")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "list"
                    ? "bg-purple-500 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
                title="عرض قائمة"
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
                    d="M4 6h16M4 12h16M4 18h16"
                  />
                </svg>
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-2 rounded-lg transition-colors ${
                  viewMode === "grid"
                    ? "bg-purple-500 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
                title="عرض شبكة"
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
                    d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                  />
                </svg>
              </button>
            </div>

            {/* Bulk Upload Button */}
            <button
              onClick={() => setIsBulkModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-3 sm:px-4 py-2.5 sm:py-3 bg-slate-800 border border-slate-700 text-white font-medium rounded-xl hover:bg-slate-700 transition-colors"
              title="إضافة أفلام بالجملة"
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
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                />
              </svg>
              <span className="hidden sm:inline">رفع بالجملة</span>
            </button>

            {/* Add Single Movie Button */}
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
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
                  d="M12 4v16m8-8H4"
                />
              </svg>
              <span className="hidden sm:inline">
                {t("dashboard.addMovie")}
              </span>
              <span className="sm:hidden">{t("add")}</span>
            </button>
          </div>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-8"
        >
          <div className="glass rounded-xl p-4">
            <p className="text-slate-400 text-sm">
              {t("dashboard.totalMovies")}
            </p>
            <p className="text-2xl font-bold text-white mt-1">
              {pagination.total}
            </p>
          </div>
          <div className="glass rounded-xl p-4">
            <p className="text-slate-400 text-sm">{t("dashboard.thisMonth")}</p>
            <p className="text-2xl font-bold text-white mt-1">
              {
                movies.filter((m) => {
                  const date = new Date(m.created_at);
                  const now = new Date();
                  return (
                    date.getMonth() === now.getMonth() &&
                    date.getFullYear() === now.getFullYear()
                  );
                }).length
              }
            </p>
          </div>
          <div className="glass rounded-xl p-4">
            <p className="text-slate-400 text-sm">{t("dashboard.status")}</p>
            <p className="text-lg font-semibold text-green-400 mt-1">
              {t("dashboard.active")}
            </p>
          </div>
          <div className="glass rounded-xl p-4">
            <p className="text-slate-400 text-sm">{t("dashboard.role")}</p>
            <p className="text-lg font-semibold text-purple-400 mt-1">
              {t("dashboard.admin")}
            </p>
          </div>
        </motion.div>

        {/* Movies Table/List */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-2xl overflow-hidden"
        >
          {/* Table Header */}
          <div className="px-4 sm:px-6 py-4 border-b border-slate-700/50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isSelectMode && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={
                      selectedMovies.size === movies.length && movies.length > 0
                    }
                    onChange={handleSelectAll}
                    className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
                  />
                  <span className="text-slate-400 text-sm">تحديد الكل</span>
                </label>
              )}
              <h2 className="text-lg font-semibold text-white">
                {t("dashboard.allMovies")}
              </h2>
            </div>
            {isSelectMode && selectedMovies.size > 0 && (
              <button
                onClick={() => setIsBulkDeleteDialogOpen(true)}
                className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-500/30 transition-colors"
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
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
                حذف ({selectedMovies.size})
              </button>
            )}
          </div>

          {moviesLoading ? (
            <div className="py-12 flex items-center justify-center">
              <LoadingSpinner />
            </div>
          ) : movies.length === 0 ? (
            <div className="py-12 text-center">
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
                    d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
                  />
                </svg>
              </div>
              <p className="text-slate-400 mb-4">{t("dashboard.noMovies")}</p>
              <button
                onClick={() => setIsAddModalOpen(true)}
                className="text-purple-400 hover:text-purple-300 transition-colors"
              >
                {t("dashboard.addFirstMovie")}
              </button>
            </div>
          ) : (
            <>
              {/* Grid View */}
              {viewMode === "grid" ? (
                <div className="p-4 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  <AnimatePresence>
                    {movies.map((movie, index) => (
                      <motion.div
                        key={movie.id}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ delay: index * 0.03 }}
                        className={`relative group rounded-xl overflow-hidden bg-slate-800/50 border transition-all ${
                          selectedMovies.has(movie.id)
                            ? "border-purple-500 ring-2 ring-purple-500/50"
                            : "border-slate-700/50 hover:border-slate-600"
                        }`}
                      >
                        {/* Selection Checkbox */}
                        {isSelectMode && (
                          <div className="absolute top-2 left-2 z-10">
                            <input
                              type="checkbox"
                              checked={selectedMovies.has(movie.id)}
                              onChange={() => handleSelectMovie(movie.id)}
                              className="w-5 h-5 rounded border-slate-600 bg-slate-800/80 text-purple-500 focus:ring-purple-500 cursor-pointer"
                            />
                          </div>
                        )}

                        {/* Poster */}
                        <div
                          className="aspect-[2/3] cursor-pointer"
                          onClick={() =>
                            isSelectMode
                              ? handleSelectMovie(movie.id)
                              : openEditModal(movie)
                          }
                        >
                          <img
                            src={movie.poster_url}
                            alt={getMovieName(movie)}
                            onError={(e) =>
                              (e.target.src = getPlaceholderImage(movie.name))
                            }
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Info Overlay */}
                        <div className="p-3">
                          <h3 className="text-white text-sm font-medium truncate">
                            {getMovieName(movie)}
                          </h3>
                          <div className="flex items-center gap-2 mt-2 flex-wrap">
                            {movie.year && (
                              <span className="text-slate-500 text-xs bg-slate-800 px-1.5 py-0.5 rounded">
                                {movie.year}
                              </span>
                            )}
                            {movie.quality && (
                              <span className="text-purple-400 text-xs bg-purple-500/10 px-1.5 py-0.5 rounded">
                                {movie.quality}
                              </span>
                            )}
                          </div>
                          {/* Direct Links Badge */}
                          <div className="flex items-center justify-between mt-2">
                            <div className="flex items-center gap-1">
                              {movie.download_links?.length > 0 && (
                                <span className="text-slate-400 text-xs flex items-center gap-1">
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
                                      d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                    />
                                  </svg>
                                  {movie.download_links.length}
                                </span>
                              )}
                              {getDirectLinksCount(movie) > 0 && (
                                <span className="text-green-400 text-xs bg-green-500/10 px-1.5 py-0.5 rounded flex items-center gap-1">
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
                                  {getDirectLinksCount(movie)} مباشر
                                </span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions Overlay */}
                        {!isSelectMode && (
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end justify-center p-3 gap-2">
                            <button
                              onClick={() => handleExtractLinks(movie)}
                              disabled={extractingId === movie.id}
                              className="p-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-colors"
                              title={t("movie.extractLinks")}
                            >
                              {extractingId === movie.id ? (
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
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                              )}
                            </button>
                            <button
                              onClick={() => openEditModal(movie)}
                              className="p-2 bg-slate-700/80 text-white rounded-lg hover:bg-slate-600 transition-colors"
                              title={t("edit")}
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
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => openDeleteDialog(movie)}
                              className="p-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 transition-colors"
                              title={t("delete")}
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
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ) : (
                /* List View */
                <div className="divide-y divide-slate-700/50">
                  <AnimatePresence>
                    {movies.map((movie, index) => (
                      <motion.div
                        key={movie.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, x: isRTL ? 20 : -20 }}
                        transition={{ delay: index * 0.05 }}
                        className={`flex items-center gap-3 sm:gap-4 p-3 sm:p-4 hover:bg-slate-800/50 transition-colors ${
                          selectedMovies.has(movie.id) ? "bg-purple-500/10" : ""
                        }`}
                      >
                        {/* Selection Checkbox */}
                        {isSelectMode && (
                          <input
                            type="checkbox"
                            checked={selectedMovies.has(movie.id)}
                            onChange={() => handleSelectMovie(movie.id)}
                            className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500 cursor-pointer flex-shrink-0"
                          />
                        )}

                        {/* Poster Thumbnail */}
                        <div className="w-12 h-18 sm:w-16 sm:h-24 flex-shrink-0 rounded-lg overflow-hidden bg-slate-800">
                          <img
                            src={movie.poster_url}
                            alt={getMovieName(movie)}
                            onError={(e) =>
                              (e.target.src = getPlaceholderImage(movie.name))
                            }
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="text-white font-medium truncate">
                            {getMovieName(movie)}
                          </h3>
                          <div className="flex items-center gap-2 mt-1 flex-wrap">
                            {movie.year && (
                              <span className="text-slate-500 text-xs bg-slate-800 px-2 py-0.5 rounded">
                                {movie.year}
                              </span>
                            )}
                            {movie.quality && (
                              <span className="text-purple-400 text-xs bg-purple-500/10 px-2 py-0.5 rounded">
                                {movie.quality}
                              </span>
                            )}
                            {movie.download_links?.length > 0 && (
                              <span className="text-slate-400 text-xs bg-slate-800 px-2 py-0.5 rounded flex items-center gap-1">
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
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                                {movie.download_links.length}
                              </span>
                            )}
                            {getDirectLinksCount(movie) > 0 && (
                              <span className="text-green-400 text-xs bg-green-500/10 px-2 py-0.5 rounded flex items-center gap-1">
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
                                {getDirectLinksCount(movie)} مباشر
                              </span>
                            )}
                          </div>
                          <p className="text-slate-500 text-xs mt-1">
                            {new Date(movie.created_at).toLocaleDateString(
                              language === "ar" ? "ar-SA" : "en-US",
                            )}
                          </p>
                        </div>

                        {/* Actions */}
                        {!isSelectMode && (
                          <div className="flex items-center gap-1 sm:gap-2">
                            {/* Extract Links Button */}
                            <button
                              onClick={() => handleExtractLinks(movie)}
                              disabled={extractingId === movie.id}
                              className="p-2 text-slate-400 hover:text-green-400 hover:bg-green-500/10 rounded-lg transition-colors disabled:opacity-50"
                              aria-label={t("movie.extractLinks")}
                              title={t("movie.extractLinks")}
                            >
                              {extractingId === movie.id ? (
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
                                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                                  />
                                </svg>
                              ) : (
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
                                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                                  />
                                </svg>
                              )}
                            </button>
                            <button
                              onClick={() => openEditModal(movie)}
                              className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-colors"
                              aria-label={`${t("edit")} ${getMovieName(movie)}`}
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
                                  d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                />
                              </svg>
                            </button>
                            <button
                              onClick={() => openDeleteDialog(movie)}
                              className="p-2 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                              aria-label={`${t("delete")} ${getMovieName(movie)}`}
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
                                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                />
                              </svg>
                            </button>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="px-4 sm:px-6 py-4 border-t border-slate-700/50 flex items-center justify-center gap-2">
              <button
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="p-2 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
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
              </button>
              <span className="text-slate-400 text-sm">
                {pagination.page} / {pagination.totalPages}
              </span>
              <button
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="p-2 text-slate-400 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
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
                    d={isRTL ? "M15 19l-7-7 7-7" : "M9 5l7 7-7 7"}
                  />
                </svg>
              </button>
            </div>
          )}
        </motion.div>
      </div>

      {/* Add Movie Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={t("form.addTitle")}
        size="lg"
      >
        <MovieForm
          onSubmit={handleAddMovie}
          onCancel={() => setIsAddModalOpen(false)}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Edit Movie Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedMovie(null);
        }}
        title={t("form.editTitle")}
        size="lg"
      >
        <MovieForm
          movie={selectedMovie}
          onSubmit={handleEditMovie}
          onCancel={() => {
            setIsEditModalOpen(false);
            setSelectedMovie(null);
          }}
          isLoading={isSubmitting}
        />
      </Modal>

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedMovie(null);
        }}
        onConfirm={handleDeleteMovie}
        title={t("dashboard.deleteConfirm")}
        message={t("dashboard.deleteMessage").replace(
          "{name}",
          getMovieName(selectedMovie) || "",
        )}
        confirmLabel={t("delete")}
        variant="danger"
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkModalOpen}
        onClose={() => {
          setIsBulkModalOpen(false);
          refresh(); // Refresh list when modal closes
        }}
        onSubmit={handleBulkUpload}
        onGetStatus={getBulkJobStatus}
      />

      {/* Bulk Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isBulkDeleteDialogOpen}
        onClose={() => setIsBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title="حذف أفلام متعددة"
        message={`هل أنت متأكد من حذف ${selectedMovies.size} فيلم؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف الكل"
        variant="danger"
      />

      {/* Bulk Upload Progress Notification */}
      {activeBulkJobId && (
        <BulkProgressNotification
          jobId={activeBulkJobId}
          onGetStatus={getBulkJobStatus}
          onComplete={handleBulkComplete}
        />
      )}
    </div>
  );
}
