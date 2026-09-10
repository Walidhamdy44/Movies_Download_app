import { useCallback } from "react";
import { CaretLeft, CaretRight, ArrowClockwise } from "@phosphor-icons/react";
import { useMovies } from "../hooks/useMovies";
import { useLanguage } from "../i18n";
import SearchBar from "../components/SearchBar";
import MovieGrid from "../components/MovieGrid";
import { Button } from "../components/ui/Button";
import { StatusMessage } from "../components/ui/Status";

/**
 * Home - Midnight Film Index Catalog
 * Compact masthead, immediate poster row visibility, accessible pagination
 */
export default function Home() {
  const {
    movies,
    loading,
    error,
    search,
    pagination,
    goToPage,
    searchQuery,
    refresh,
  } = useMovies();
  const { t, isRTL } = useLanguage();

  const isSearching = Boolean(searchQuery && searchQuery.trim());

  const handleSearch = useCallback(
    async (query) => {
      await search(query);
    },
    [search]
  );

  const clearSearch = useCallback(() => {
    search("");
  }, [search]);

  return (
    <div className="flex-1 flex flex-col">
      {/* Compact Editorial Catalog Masthead */}
      <section className="border-b border-[var(--color-border-subtle)] bg-[#040406] py-6 sm:py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>{t("home.welcome")}</span>
            </h1>
            <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] max-w-xl">
              {t("home.subtitle")}
            </p>
          </div>

          {/* Focal Search Control */}
          <div className="w-full md:w-auto">
            <SearchBar
              key={searchQuery}
              defaultValue={searchQuery}
              onSearch={handleSearch}
              placeholder={t("home.searchPlaceholder")}
            />
          </div>
        </div>
      </section>

      {/* Main Catalog Surface */}
      <section className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col">
        {/* Error notification if request fails */}
        {error && (
          <div className="mb-6">
            <StatusMessage
              type="danger"
              title={t("error.generic")}
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={refresh}
                  icon={<ArrowClockwise size={14} />}
                >
                  {t("back")}
                </Button>
              }
            >
              {error}
            </StatusMessage>
          </div>
        )}

        {/* Catalog Subheader / Count */}
        <div className="flex items-center justify-between gap-3 mb-5 pb-3 border-b border-[var(--color-border-subtle)]">
          <div className="flex items-baseline gap-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight">
              {isSearching ? t("home.searchResults") : t("home.allMovies")}
            </h2>
            {isSearching && (
              <span className="text-xs text-[var(--color-muted-foreground)]">
                &ldquo;{searchQuery}&rdquo;
              </span>
            )}
          </div>

          {/* Result Count and Live Announcement */}
          <div className="flex items-center gap-2 text-xs text-[var(--color-muted-foreground)] tabular-nums" aria-live="polite">
            <span className="font-semibold text-white">{pagination.total}</span>
            <span>
              {pagination.total === 1 ? t("home.movie") : t("home.movies")}
            </span>
          </div>
        </div>

        {/* Movie Grid */}
        <div className="flex-1">
          <MovieGrid
            movies={movies}
            loading={loading}
            emptyTitle={isSearching ? t("home.noResults") : t("dashboard.noMovies")}
            emptyDescription={
              isSearching
                ? `${t("home.noResults")} (${searchQuery})`
                : t("home.subtitle")
            }
            onClearSearch={isSearching ? clearSearch : undefined}
          />
        </div>

        {/* Accessible Pagination */}
        {pagination.totalPages > 1 && (
          <nav
            aria-label={t("pagination.ariaLabel")}
            className="mt-8 pt-6 border-t border-[var(--color-border-subtle)] flex flex-wrap items-center justify-between gap-3"
          >
            {/* Page info */}
            <div className="text-xs text-[var(--color-muted-foreground)] tabular-nums">
              <span>{t("pagination.page")}</span>{" "}
              <strong className="text-white font-semibold">{pagination.page}</strong>{" "}
              <span>{t("pagination.of")}</span>{" "}
              <strong className="text-white font-semibold">{pagination.totalPages}</strong>
            </div>

            {/* Stepper Buttons */}
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page <= 1 || loading}
                onClick={() => goToPage(pagination.page - 1)}
                icon={isRTL ? <CaretRight size={14} /> : <CaretLeft size={14} />}
              >
                {t("pagination.previous")}
              </Button>

              <Button
                variant="secondary"
                size="sm"
                disabled={pagination.page >= pagination.totalPages || loading}
                onClick={() => goToPage(pagination.page + 1)}
                icon={isRTL ? <CaretLeft size={14} /> : <CaretRight size={14} />}
              >
                {t("pagination.next")}
              </Button>
            </div>
          </nav>
        )}
      </section>
    </div>
  );
}
