import { useState, useEffect, useCallback, useRef } from "react";
import api from "../services/api";

// Cache keys
const CACHE_KEY = "moviehub_cache";
const CACHE_EXPIRY = 5 * 60 * 1000; // 5 minutes

/**
 * Get cached data from sessionStorage
 */
function getCache() {
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;

    const data = JSON.parse(cached);
    const now = Date.now();

    // Check if cache is expired
    if (now - data.timestamp > CACHE_EXPIRY) {
      sessionStorage.removeItem(CACHE_KEY);
      return null;
    }

    return data;
  } catch {
    return null;
  }
}

/**
 * Save data to cache
 */
function setCache(data) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({
        ...data,
        timestamp: Date.now(),
      }),
    );
  } catch {
    // Ignore storage errors
  }
}

/**
 * Clear the cache
 */
function clearCache() {
  try {
    sessionStorage.removeItem(CACHE_KEY);
  } catch {
    // Ignore storage errors
  }
}

/**
 * Custom hook for managing movies with Backend API
 * Provides CRUD operations, search, and pagination with caching
 */
export function useMovies() {
  const [movies, setMovies] = useState(() => {
    const cached = getCache();
    return cached?.movies || [];
  });
  const [loading, setLoading] = useState(() => {
    const cached = getCache();
    return !(cached?.movies && cached?.pagination);
  });
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(() => {
    const cached = getCache();
    return cached?.pagination || {
      page: 1,
      perPage: 20,
      total: 0,
      totalPages: 1,
    };
  });
  const [searchQuery, setSearchQuery] = useState(() => {
    const cached = getCache();
    return cached?.searchQuery || "";
  });

  // Track if initial load is done
  const initialLoadDone = useRef(false);

  // Fetch movies from API
  const fetchMovies = useCallback(
    async (page = 1, search = "") => {
      setLoading(true);
      setError(null);

      try {
        const data = await api.getMovies(page, pagination.perPage, search);
        setMovies(data.movies);
        setPagination({
          page: data.page,
          perPage: data.per_page,
          total: data.total,
          totalPages: data.total_pages,
        });
        setSearchQuery(search);

        // Save to cache
        setCache({
          movies: data.movies,
          pagination: {
            page: data.page,
            perPage: data.per_page,
            total: data.total,
            totalPages: data.total_pages,
          },
          searchQuery: search,
        });
      } catch (err) {
        setError(err.message || "Failed to load movies");
        console.error("Fetch movies error:", err);
      } finally {
        setLoading(false);
      }
    },
    [pagination.perPage],
  );

  // Initial load - check cache first
  useEffect(() => {
    if (initialLoadDone.current) return;
    initialLoadDone.current = true;

    const cached = getCache();
    if (!cached || !cached.movies || !cached.pagination) {
      let isMounted = true;
      api.getMovies(1, pagination.perPage, "")
        .then((data) => {
          if (!isMounted) return;
          setMovies(data.movies);
          setPagination({
            page: data.page,
            perPage: data.per_page,
            total: data.total,
            totalPages: data.total_pages,
          });
          setCache({
            movies: data.movies,
            pagination: {
              page: data.page,
              perPage: data.per_page,
              total: data.total,
              totalPages: data.total_pages,
            },
            searchQuery: "",
          });
          setLoading(false);
        })
        .catch((err) => {
          if (!isMounted) return;
          setError(err.message || "Failed to load movies");
          setLoading(false);
        });

      return () => {
        isMounted = false;
      };
    }
  }, [pagination.perPage]);

  // Refresh movies (clears cache)
  const refresh = useCallback(() => {
    clearCache();
    fetchMovies(pagination.page, searchQuery);
  }, [fetchMovies, pagination.page, searchQuery]);

  // Search movies
  const search = useCallback(
    (query) => {
      setSearchQuery(query);
      return fetchMovies(1, query);
    },
    [fetchMovies],
  );

  // Change page
  const goToPage = useCallback(
    (page) => {
      fetchMovies(page, searchQuery);
    },
    [fetchMovies, searchQuery],
  );

  // Add a new movie
  const add = useCallback(async (movieData) => {
    try {
      const newMovie = await api.createMovie(movieData);
      setMovies((prev) => [newMovie, ...prev]);
      clearCache(); // Invalidate cache
      return { success: true, movie: newMovie };
    } catch (err) {
      console.error("Add movie error:", err);
      return { success: false, error: err.message || "Failed to add movie" };
    }
  }, []);

  // Update a movie
  const update = useCallback(async (id, updates) => {
    try {
      const updated = await api.updateMovie(id, updates);
      setMovies((prev) => prev.map((m) => (m.id === id ? updated : m)));
      clearCache(); // Invalidate cache
      return { success: true, movie: updated };
    } catch (err) {
      console.error("Update movie error:", err);
      return { success: false, error: err.message || "Failed to update movie" };
    }
  }, []);

  // Delete a movie
  const remove = useCallback(async (id) => {
    try {
      await api.deleteMovie(id);
      setMovies((prev) => prev.filter((m) => m.id !== id));
      clearCache(); // Invalidate cache
      return { success: true };
    } catch (err) {
      console.error("Delete movie error:", err);
      return { success: false, error: err.message || "Failed to delete movie" };
    }
  }, []);

  // Extract download links
  const extractLinks = useCallback(async (id, limit = 10) => {
    try {
      const updated = await api.extractMovieLinks(id, limit);
      setMovies((prev) => prev.map((m) => (m.id === id ? updated : m)));
      clearCache(); // Invalidate cache
      return { success: true, movie: updated };
    } catch (err) {
      console.error("Extract links error:", err);
      return {
        success: false,
        error: err.message || "Failed to extract links",
      };
    }
  }, []);

  // Refresh a specific download link (for expired CDN links)
  const refreshLink = useCallback(async (id, linkIndex) => {
    try {
      const updated = await api.refreshMovieLink(id, linkIndex);
      setMovies((prev) => prev.map((m) => (m.id === id ? updated : m)));
      clearCache(); // Invalidate cache
      return { success: true, movie: updated };
    } catch (err) {
      console.error("Refresh link error:", err);
      return {
        success: false,
        error: err.message || "Failed to refresh link",
      };
    }
  }, []);

  // Bulk create movies
  const bulkCreate = useCallback(async (urls, autoExtract = true) => {
    try {
      const result = await api.bulkCreateMovies(urls, autoExtract);
      clearCache(); // Invalidate cache
      return { success: true, ...result };
    } catch (err) {
      console.error("Bulk create error:", err);
      return {
        success: false,
        error: err.message || "Failed to start bulk upload",
      };
    }
  }, []);

  // Get bulk job status
  const getBulkJobStatus = useCallback(async (jobId) => {
    try {
      const status = await api.getBulkJobStatus(jobId);
      return { success: true, ...status };
    } catch (err) {
      console.error("Get bulk job status error:", err);
      return {
        success: false,
        error: err.message || "Failed to get job status",
      };
    }
  }, []);

  // Bulk delete movies
  const bulkDelete = useCallback(async (movieIds) => {
    try {
      const result = await api.bulkDeleteMovies(movieIds);
      // Remove deleted movies from local state
      setMovies((prev) => prev.filter((m) => !movieIds.includes(m.id)));
      clearCache(); // Invalidate cache
      return { success: true, ...result };
    } catch (err) {
      console.error("Bulk delete error:", err);
      return {
        success: false,
        error: err.message || "Failed to delete movies",
      };
    }
  }, []);

  // Get single movie
  const getById = useCallback(async (id) => {
    try {
      const movie = await api.getMovie(id);
      return movie;
    } catch (err) {
      console.error("Get movie error:", err);
      return null;
    }
  }, []);

  return {
    movies,
    loading,
    error,
    pagination,
    searchQuery,
    refresh,
    search,
    goToPage,
    add,
    update,
    remove,
    extractLinks,
    refreshLink,
    bulkCreate,
    bulkDelete,
    getBulkJobStatus,
    getById,
    clearCache,
  };
}

export default useMovies;
