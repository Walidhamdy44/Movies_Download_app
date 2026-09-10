import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CaretLeft, CaretRight, FilmReel } from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { useMovies } from "../hooks/useMovies";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../i18n";
import Modal from "../components/Modal";
import MovieForm from "../components/MovieForm";
import ConfirmDialog from "../components/ConfirmDialog";
import BulkUploadModal from "../components/BulkUploadModal";
import BulkProgressNotification from "../components/BulkProgressNotification";
import DashboardHeader from "../components/dashboard/DashboardHeader";
import CatalogStats from "../components/dashboard/CatalogStats";
import CatalogToolbar from "../components/dashboard/CatalogToolbar";
import SelectionToolbar from "../components/dashboard/SelectionToolbar";
import AdminMovieGrid from "../components/dashboard/AdminMovieGrid";
import AdminMovieList from "../components/dashboard/AdminMovieList";
import { Button } from "../components/ui/Button";

/**
 * Dashboard page - Midnight Film Index Operator Console
 * Dense, 12-column grid, modular sections, accessible bulk and movie actions
 */
export default function Dashboard() {
  const navigate = useNavigate();
  const { t, language, isRTL } = useLanguage();
  const { authenticated, loading: authLoading } = useAuth();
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

  // Dialog & drawer states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isBulkDeleteDialogOpen, setIsBulkDeleteDialogOpen] = useState(false);
  const [isBulkModalOpen, setIsBulkModalOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [extractingId, setExtractingId] = useState(null);

  // View & selection modes
  const [viewMode, setViewMode] = useState("list");
  const [selectedMovies, setSelectedMovies] = useState(new Set());
  const [isSelectMode, setIsSelectMode] = useState(false);

  // Bulk progress tracking
  const [activeBulkJobId, setActiveBulkJobId] = useState(null);

  // Auth guard: redirect unauthenticated users
  useEffect(() => {
    if (!authenticated && !authLoading) {
      navigate("/admin");
    }
  }, [authenticated, authLoading, navigate]);

  // Handle add movie with auto-extraction
  const handleAddMovie = async (formData) => {
    setIsSubmitting(true);
    const result = await add(formData);
    if (result.success) {
      addToast(t("dashboard.movieAdded"), "success");
      setIsAddModalOpen(false);

      if (result.movie?.id) {
        addToast(
          language === "ar"
            ? "جاري استخراج روابط التحميل في الخلفية..."
            : "Extracting download links in background...",
          "info",
        );
        extractLinks(result.movie.id, 10).then((res) => {
          if (res.success) {
            addToast(t("dashboard.linksExtracted"), "success");
          } else {
            addToast(
              language === "ar"
                ? `فشل استخراج الروابط: ${res.error}`
                : `Links extraction failed: ${res.error}`,
              "error",
            );
          }
        });
      }
    } else {
      addToast(result.error || "Failed to add movie", "error");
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
      addToast(result.error || "Failed to update movie", "error");
    }
    setIsSubmitting(false);
  };

  // Handle delete movie
  const handleDeleteMovie = async () => {
    if (!selectedMovie) return;
    setIsSubmitting(true);
    const result = await remove(selectedMovie.id);
    if (result.success) {
      addToast(t("dashboard.movieDeleted"), "success");
      setIsDeleteDialogOpen(false);
      setSelectedMovie(null);
    } else {
      addToast(result.error || "Failed to delete movie", "error");
    }
    setIsSubmitting(false);
  };

  // Handle extract links for a single movie
  const handleExtractLinks = async (movie) => {
    setExtractingId(movie.id);
    const result = await extractLinks(movie.id, 10);
    if (result.success) {
      addToast(t("dashboard.linksExtracted"), "success");
    } else {
      addToast(result.error || "Failed to extract links", "error");
    }
    setExtractingId(null);
  };

  // Handle bulk upload
  const handleBulkUpload = async (urls, autoExtract) => {
    const result = await bulkCreate(urls, autoExtract);
    if (result.success) {
      addToast(
        language === "ar"
          ? `بدأت معالجة ${result.total} فيلم`
          : `Started processing ${result.total} movies`,
        "info",
      );
      setActiveBulkJobId(result.job_id);
    } else {
      addToast(result.error || "Bulk upload failed", "error");
    }
    return result;
  };

  // Bulk complete handler
  const handleBulkComplete = () => {
    refresh();
    setActiveBulkJobId(null);
  };

  // Selection handlers
  const handleSelectMovie = (movieId) => {
    setSelectedMovies((prev) => {
      const next = new Set(prev);
      if (next.has(movieId)) {
        next.delete(movieId);
      } else {
        next.add(movieId);
      }
      return next;
    });
  };

  const handleSelectAll = () => {
    if (selectedMovies.size === movies.length && movies.length > 0) {
      setSelectedMovies(new Set());
    } else {
      setSelectedMovies(new Set(movies.map((m) => m.id)));
    }
  };

  const handleBulkDelete = async () => {
    setIsSubmitting(true);
    const ids = Array.from(selectedMovies);
    const result = await bulkDelete(ids);
    if (result.success) {
      addToast(
        language === "ar"
          ? `تم حذف ${result.deleted_count} فيلم`
          : `Deleted ${result.deleted_count} movies`,
        "success",
      );
      setSelectedMovies(new Set());
      setIsSelectMode(false);
    } else {
      addToast(result.error || "Failed to delete selected movies", "error");
    }
    setIsBulkDeleteDialogOpen(false);
    setIsSubmitting(false);
  };

  const toggleSelectMode = () => {
    setIsSelectMode((prev) => !prev);
    if (isSelectMode) {
      setSelectedMovies(new Set());
    }
  };

  const openEditModal = (movie) => {
    setSelectedMovie(movie);
    setIsEditModalOpen(true);
  };

  const openDeleteDialog = (movie) => {
    setSelectedMovie(movie);
    setIsDeleteDialogOpen(true);
  };

  // Calculate this month count
  const thisMonthCount = movies.filter((m) => {
    try {
      const d = new Date(m.created_at);
      const now = new Date();
      return (
        d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear()
      );
    } catch {
      return false;
    }
  }).length;

  if (authLoading || !authenticated) {
    return (
      <div
        className="min-h-[70vh] flex items-center justify-center p-6"
        aria-busy="true"
        aria-label={language === "ar" ? "جاري التحقق من الحساب" : "Checking authentication"}
      >
        <div className="w-10 h-10 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const selectedMovieName =
    language === "ar" && selectedMovie?.name_ar
      ? selectedMovie.name_ar
      : selectedMovie?.name || "";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
      {/* 1. Dashboard Header */}
      <DashboardHeader />

      {/* 2. Catalog Stats */}
      <CatalogStats
        totalMovies={pagination.total || 0}
        thisMonthCount={thisMonthCount}
      />

      {/* 3. Catalog Toolbar */}
      <CatalogToolbar
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        isSelectMode={isSelectMode}
        onToggleSelectMode={toggleSelectMode}
        onOpenBulkUpload={() => setIsBulkModalOpen(true)}
        onOpenAddMovie={() => setIsAddModalOpen(true)}
      />

      {/* 4. Multi-Select Active Toolbar */}
      {isSelectMode && (
        <SelectionToolbar
          selectedCount={selectedMovies.size}
          totalOnPage={movies.length}
          isAllSelected={selectedMovies.size === movies.length && movies.length > 0}
          onSelectAll={handleSelectAll}
          onCancel={toggleSelectMode}
          onDeleteSelected={() => setIsBulkDeleteDialogOpen(true)}
        />
      )}

      {/* 5. Main Catalog Content */}
      <section aria-label={t("dashboard.allMovies")} className="space-y-4">
        {moviesLoading ? (
          <div
            className="p-12 text-center rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] space-y-3"
            aria-busy="true"
          >
            <div className="w-8 h-8 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-[var(--color-muted-foreground)]">
              {language === "ar" ? "جاري تحميل الأفلام..." : "Loading catalog..."}
            </p>
          </div>
        ) : movies.length === 0 ? (
          <div className="p-12 text-center rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] space-y-4">
            <div className="w-14 h-14 rounded-full bg-[var(--color-muted)] border border-[var(--color-border-subtle)] text-[var(--color-muted-subtle)] flex items-center justify-center mx-auto shadow-[var(--shadow-sm)]">
              <FilmReel size={32} aria-hidden="true" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-white tracking-tight">
                {t("dashboard.noMovies")}
              </h2>
              <p className="text-xs text-[var(--color-muted-foreground)]">
                {language === "ar"
                  ? "ابدأ بإضافة أول فيلم إلى دليلك السينمائي"
                  : "Start building your film index by adding the first title."}
              </p>
            </div>
            <div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setIsAddModalOpen(true)}
              >
                {t("dashboard.addFirstMovie")}
              </Button>
            </div>
          </div>
        ) : viewMode === "grid" ? (
          <AdminMovieGrid
            movies={movies}
            selectedMovies={selectedMovies}
            isSelectMode={isSelectMode}
            onSelectMovie={handleSelectMovie}
            onEditMovie={openEditModal}
            onDeleteMovie={openDeleteDialog}
            onExtractLinks={handleExtractLinks}
            extractingId={extractingId}
          />
        ) : (
          <AdminMovieList
            movies={movies}
            selectedMovies={selectedMovies}
            isSelectMode={isSelectMode}
            onSelectMovie={handleSelectMovie}
            onEditMovie={openEditModal}
            onDeleteMovie={openDeleteDialog}
            onExtractLinks={handleExtractLinks}
            extractingId={extractingId}
          />
        )}

        {/* 6. Pagination Stepper */}
        {pagination.totalPages > 1 && (
          <nav
            aria-label={t("pagination.ariaLabel") || "Catalog navigation"}
            className="flex items-center justify-between pt-4 border-t border-[var(--color-border-subtle)]"
          >
            <Button
              variant="quiet"
              size="sm"
              disabled={pagination.page <= 1}
              onClick={() => goToPage(pagination.page - 1)}
              icon={isRTL ? <CaretRight size={14} /> : <CaretLeft size={14} />}
            >
              {t("pagination.previous")}
            </Button>

            <span className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums">
              {t("pagination.page")} {pagination.page} {t("pagination.of")}{" "}
              {pagination.totalPages}
            </span>

            <Button
              variant="quiet"
              size="sm"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => goToPage(pagination.page + 1)}
              icon={isRTL ? <CaretLeft size={14} /> : <CaretRight size={14} />}
            >
              {t("pagination.next")}
            </Button>
          </nav>
        )}
      </section>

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

      {/* Single Movie Delete Confirmation */}
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        onClose={() => {
          setIsDeleteDialogOpen(false);
          setSelectedMovie(null);
        }}
        onConfirm={handleDeleteMovie}
        title={t("dashboard.deleteConfirm")}
        message={
          language === "ar"
            ? `هل أنت متأكد من حذف "${selectedMovieName}"؟ لا يمكن التراجع عن هذا الإجراء.`
            : `Are you sure you want to delete "${selectedMovieName}"? This action cannot be undone.`
        }
        confirmLabel={t("delete")}
        cancelLabel={t("cancel")}
        variant="danger"
        isLoading={isSubmitting}
      />

      {/* Bulk Delete Confirmation */}
      <ConfirmDialog
        isOpen={isBulkDeleteDialogOpen}
        onClose={() => setIsBulkDeleteDialogOpen(false)}
        onConfirm={handleBulkDelete}
        title={
          language === "ar"
            ? `حذف ${selectedMovies.size} فيلم؟`
            : `Delete ${selectedMovies.size} movies?`
        }
        message={
          language === "ar"
            ? `هل أنت متأكد من حذف ${selectedMovies.size} فيلم محدد؟ لا يمكن التراجع عن هذا الإجراء.`
            : `Are you sure you want to delete ${selectedMovies.size} selected movies? This action cannot be undone.`
        }
        confirmLabel={language === "ar" ? "تأكيد الحذف" : "Confirm Delete"}
        cancelLabel={t("cancel")}
        variant="danger"
        isLoading={isSubmitting}
      />

      {/* Bulk Upload Modal */}
      <BulkUploadModal
        isOpen={isBulkModalOpen}
        onClose={() => setIsBulkModalOpen(false)}
        onSubmit={handleBulkUpload}
      />

      {/* Floating Bulk Progress Notification */}
      <BulkProgressNotification
        jobId={activeBulkJobId}
        onGetStatus={getBulkJobStatus}
        onComplete={handleBulkComplete}
      />
    </div>
  );
}
