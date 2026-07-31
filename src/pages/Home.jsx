import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { useMovies } from "../hooks/useMovies";
import { useLanguage } from "../i18n";
import MovieGrid from "../components/MovieGrid";
import SearchBar from "../components/SearchBar";

/**
 * Home Page - Displays all movies in a responsive grid
 */
export default function Home() {
  const { movies, loading, search, pagination, goToPage } = useMovies();
  const { t, isRTL } = useLanguage();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = useCallback(
    async (query) => {
      setSearchQuery(query);
      setIsSearching(!!query.trim());
      await search(query);
    },
    [search],
  );

  const clearSearch = useCallback(() => {
    setSearchQuery("");
    setIsSearching(false);
    search("");
  }, [search]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-12 sm:py-16 md:py-20 px-4 overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-b from-purple-900/20 via-transparent to-transparent" />

        {/* Decorative elements */}
        <div
          className={`absolute top-0 ${isRTL ? "left-1/4" : "right-1/4"} w-64 h-64 bg-purple-500/10 rounded-full blur-3xl`}
        />
        <div
          className={`absolute bottom-0 ${isRTL ? "right-1/4" : "left-1/4"} w-64 h-64 bg-pink-500/10 rounded-full blur-3xl`}
        />

        <div className="relative max-w-7xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4"
          >
            {t("home.welcome")}{" "}
            <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {t("appName")}
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-base sm:text-lg md:text-xl max-w-2xl mx-auto mb-8"
          >
            {t("home.subtitle")}
          </motion.p>

          {/* Search Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex justify-center"
          >
            <SearchBar
              onSearch={handleSearch}
              placeholder={t("home.searchPlaceholder")}
            />
          </motion.div>
        </div>
      </section>

      {/* Movies Section */}
      <section className="px-4 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto">
          {/* Section Header */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex items-center justify-between mb-6 sm:mb-8"
          >
            <h2 className="text-xl sm:text-2xl font-semibold text-white">
              {isSearching
                ? `${t("home.searchResults")} (${pagination.total})`
                : t("home.allMovies")}
            </h2>
            <span className="text-slate-500 text-sm">
              {pagination.total}{" "}
              {pagination.total === 1 ? t("home.movie") : t("home.movies")}
            </span>
          </motion.div>

          {/* Movie Grid */}
          <MovieGrid movies={movies} loading={loading} />

          {/* No Results */}
          {isSearching && movies.length === 0 && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <p className="text-slate-400">{t("home.noResults")}</p>
              <button
                onClick={clearSearch}
                className="mt-4 text-purple-400 hover:text-purple-300 transition-colors"
              >
                {t("home.clearSearch")}
              </button>
            </motion.div>
          )}

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex justify-center gap-2 mt-8"
            >
              <button
                onClick={() => goToPage(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRTL ? "→" : "←"}
              </button>

              <span className="px-4 py-2 text-slate-400">
                {pagination.page} / {pagination.totalPages}
              </span>

              <button
                onClick={() => goToPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.totalPages}
                className="px-4 py-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-slate-700 hover:text-white disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isRTL ? "←" : "→"}
              </button>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
