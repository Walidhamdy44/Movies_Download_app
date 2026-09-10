import MovieCard from "./MovieCard";
import EmptyState from "./EmptyState";
import { Skeleton } from "./ui/Status";

/**
 * MovieGrid - Responsive catalog grid
 */
export default function MovieGrid({
  movies,
  loading = false,
  emptyTitle,
  emptyDescription,
  onClearSearch,
}) {
  if (loading) {
    return (
      <div
        className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5"
        aria-busy="true"
      >
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col rounded-[var(--radius-lg)] border border-[var(--color-card-border)] bg-[var(--color-card)] overflow-hidden"
          >
            <Skeleton className="w-full aspect-[2/3] !rounded-none" />
            <div className="p-3 space-y-2">
              <Skeleton height={14} width="85%" />
              <Skeleton height={10} width="40%" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <EmptyState
        title={emptyTitle}
        description={emptyDescription}
        showAction={Boolean(onClearSearch)}
        onAction={onClearSearch}
      />
    );
  }

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4 md:gap-5"
    >
      {movies.map((movie, index) => (
        <MovieCard key={movie.id} movie={movie} index={index} />
      ))}
    </div>
  );
}
