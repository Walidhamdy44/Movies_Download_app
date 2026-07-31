import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";
import MovieCard from "./MovieCard";
import EmptyState from "./EmptyState";

/**
 * Responsive grid layout for movie cards
 * Handles empty state and loading states
 */
export default function MovieGrid({ movies, loading = false }) {
  const { isRTL } = useLanguage();

  // Loading skeleton
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="aspect-[2/3] rounded-xl skeleton" />
        ))}
      </div>
    );
  }

  // Empty state
  if (!movies || movies.length === 0) {
    return <EmptyState />;
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-6"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {movies.map((movie, index) => (
        <MovieCard key={movie.id} movie={movie} index={index} />
      ))}
    </motion.div>
  );
}
