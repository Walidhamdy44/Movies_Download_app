import { useState, useEffect, useCallback } from "react";
import api from "../services/api";

/**
 * Custom hook for managing movies with Backend API
 * Provides CRUD operations, search, and pagination
 */
export function useMovies() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    page: 1,
    perPage: 20,
    total: 0,
    totalPages: 1,
  });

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
      } catch (err) {
        setError(err.message || "Failed to load movies");
        console.error("Fetch movies error:", err);
      } finally {
        setLoading(false);
      }
    },
    [pagination.perPage],
  );

  // Initial load
  useEffect(() => {
    fetchMovies();
  }, []);

  // Refresh movies
  const refresh = useCallback(() => {
    fetchMovies(pagination.page);
  }, [fetchMovies, pagination.page]);

  // Search movies
  const search = useCallback(
    (query) => {
      return fetchMovies(1, query);
    },
    [fetchMovies],
  );

  // Change page
  const goToPage = useCallback(
    (page) => {
      fetchMovies(page);
    },
    [fetchMovies],
  );

  // Add a new movie
  const add = useCallback(async (movieData) => {
    try {
      const newMovie = await api.createMovie(movieData);
      setMovies((prev) => [newMovie, ...prev]);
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
      return { success: true, movie: updated };
    } catch (err) {
      console.error("Extract links error:", err);
      return {
        success: false,
        error: err.message || "Failed to extract links",
      };
    }
  }, []);

  // Bulk create movies
  const bulkCreate = useCallback(async (urls, autoExtract = true) => {
    try {
      const result = await api.bulkCreateMovies(urls, autoExtract);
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
    refresh,
    search,
    goToPage,
    add,
    update,
    remove,
    extractLinks,
    bulkCreate,
    bulkDelete,
    getBulkJobStatus,
    getById,
  };
}

export default useMovies;
