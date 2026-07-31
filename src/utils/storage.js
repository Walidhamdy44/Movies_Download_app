import { demoMovies } from "../data/demoMovies";

const MOVIES_KEY = "moviehub_movies";
const AUTH_KEY = "moviehub_auth";

/**
 * Initialize movies in Local Storage with demo data if empty
 */
export function initializeMovies() {
  const stored = localStorage.getItem(MOVIES_KEY);
  if (!stored) {
    localStorage.setItem(MOVIES_KEY, JSON.stringify(demoMovies));
    return demoMovies;
  }
  return JSON.parse(stored);
}

/**
 * Get all movies from Local Storage
 */
export function getMovies() {
  const stored = localStorage.getItem(MOVIES_KEY);
  if (!stored) {
    return initializeMovies();
  }
  return JSON.parse(stored);
}

/**
 * Get a single movie by ID
 */
export function getMovieById(id) {
  const movies = getMovies();
  return movies.find((movie) => movie.id === id) || null;
}

/**
 * Add a new movie to Local Storage
 */
export function addMovie(movie) {
  const movies = getMovies();
  const newMovie = {
    ...movie,
    id: generateId(),
    createdAt: Date.now(),
  };
  const updated = [...movies, newMovie];
  localStorage.setItem(MOVIES_KEY, JSON.stringify(updated));
  return newMovie;
}

/**
 * Update an existing movie in Local Storage
 */
export function updateMovie(id, updates) {
  const movies = getMovies();
  const index = movies.findIndex((movie) => movie.id === id);
  if (index === -1) return null;

  const updatedMovie = { ...movies[index], ...updates };
  movies[index] = updatedMovie;
  localStorage.setItem(MOVIES_KEY, JSON.stringify(movies));
  return updatedMovie;
}

/**
 * Delete a movie from Local Storage
 */
export function deleteMovie(id) {
  const movies = getMovies();
  const filtered = movies.filter((movie) => movie.id !== id);
  localStorage.setItem(MOVIES_KEY, JSON.stringify(filtered));
  return true;
}

/**
 * Search movies by name
 */
export function searchMovies(query) {
  const movies = getMovies();
  if (!query.trim()) return movies;

  const lowerQuery = query.toLowerCase();
  return movies.filter((movie) =>
    movie.name.toLowerCase().includes(lowerQuery),
  );
}

/**
 * Generate a unique ID for new movies
 */
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

/**
 * Check if user is authenticated as admin
 */
export function isAuthenticated() {
  return localStorage.getItem(AUTH_KEY) === "true";
}

/**
 * Set authentication status
 */
export function setAuthenticated(status) {
  if (status) {
    localStorage.setItem(AUTH_KEY, "true");
  } else {
    localStorage.removeItem(AUTH_KEY);
  }
}

/**
 * Logout admin
 */
export function logout() {
  localStorage.removeItem(AUTH_KEY);
}
