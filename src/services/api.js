/**
 * API Service - Handles all HTTP requests to the backend
 */

import { API_BASE_URL, ENDPOINTS, TOKEN_KEY } from "../config/api";

class ApiService {
  constructor() {
    this.baseUrl = API_BASE_URL;
  }

  /**
   * Get auth token from storage
   */
  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  }

  /**
   * Set auth token in storage
   */
  setToken(token) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    } else {
      localStorage.removeItem(TOKEN_KEY);
    }
  }

  /**
   * Get default headers
   */
  getHeaders(includeAuth = true) {
    const headers = {
      "Content-Type": "application/json",
    };

    if (includeAuth) {
      const token = this.getToken();
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  /**
   * Make HTTP request
   */
  async request(endpoint, options = {}) {
    const url = `${this.baseUrl}${endpoint}`;

    const config = {
      ...options,
      headers: {
        ...this.getHeaders(options.auth !== false),
        ...options.headers,
      },
    };

    try {
      const response = await fetch(url, config);

      // Handle 401 - Unauthorized
      if (response.status === 401) {
        this.setToken(null);
        // Could dispatch logout event here
      }

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || data.message || "Request failed");
      }

      return data;
    } catch (error) {
      console.error(`API Error [${endpoint}]:`, error);
      throw error;
    }
  }

  /**
   * GET request
   */
  get(endpoint, params = {}) {
    const queryString = new URLSearchParams(params).toString();
    const url = queryString ? `${endpoint}?${queryString}` : endpoint;
    return this.request(url, { method: "GET" });
  }

  /**
   * POST request
   */
  post(endpoint, data = {}) {
    return this.request(endpoint, {
      method: "POST",
      body: JSON.stringify(data),
    });
  }

  /**
   * PUT request
   */
  put(endpoint, data = {}) {
    return this.request(endpoint, {
      method: "PUT",
      body: JSON.stringify(data),
    });
  }

  /**
   * DELETE request
   */
  delete(endpoint) {
    return this.request(endpoint, { method: "DELETE" });
  }

  // ============== Auth ==============

  async login(email, password) {
    const data = await this.post(ENDPOINTS.LOGIN, { email, password });
    this.setToken(data.access_token);
    return data;
  }

  async register(email, username, password) {
    const data = await this.post(ENDPOINTS.REGISTER, {
      email,
      username,
      password,
    });
    this.setToken(data.access_token);
    return data;
  }

  async getMe() {
    return this.get(ENDPOINTS.ME);
  }

  logout() {
    this.setToken(null);
  }

  // ============== Movies ==============

  async getMovies(page = 1, perPage = 20, search = "") {
    const params = { page, per_page: perPage };
    if (search && search.trim()) {
      params.search = search.trim();
    }
    return this.get(ENDPOINTS.MOVIES, params);
  }

  async getMovie(id) {
    return this.get(ENDPOINTS.MOVIE(id));
  }

  async createMovie(movieData) {
    return this.post(ENDPOINTS.MOVIES, movieData);
  }

  async updateMovie(id, movieData) {
    return this.put(ENDPOINTS.MOVIE(id), movieData);
  }

  async deleteMovie(id) {
    return this.delete(ENDPOINTS.MOVIE(id));
  }

  async extractMovieLinks(id, limit = 10) {
    return this.post(`${ENDPOINTS.MOVIE(id)}/extract?limit=${limit}`);
  }

  async refreshMovieLink(id, linkIndex) {
    return this.post(`${ENDPOINTS.MOVIE(id)}/refresh-link`, {
      link_index: linkIndex,
    });
  }

  // ============== Bulk Operations ==============

  async bulkCreateMovies(urls, autoExtract = true) {
    return this.post(`${ENDPOINTS.MOVIES}/bulk`, {
      urls,
      auto_extract: autoExtract,
    });
  }

  async getBulkJobStatus(jobId) {
    return this.get(`${ENDPOINTS.MOVIES}/bulk/${jobId}`);
  }

  async listBulkJobs() {
    return this.get(`${ENDPOINTS.MOVIES}/bulk`);
  }

  async bulkDeleteMovies(movieIds) {
    return this.post(`${ENDPOINTS.MOVIES}/bulk-delete`, {
      movie_ids: movieIds,
    });
  }

  // ============== Extraction ==============

  async extractFromUrl(url, limit = 10, includeWatchServers = false) {
    return this.get(ENDPOINTS.EXTRACT_URL, {
      url,
      limit,
      include_watch_servers: includeWatchServers,
    });
  }

  async extractInfoFromUrl(url) {
    // Use the unified /extract/info endpoint - auto-detects website type
    return this.get("/extract/info", { url });
  }

  // Wecima-specific extraction (also works via /extract with auto-detection)
  async extractWecima(url, limit = null, includeWatchServers = false) {
    const params = { url };
    if (limit) params.limit = limit;
    if (includeWatchServers) params.include_watch_servers = true;
    return this.get("/extract/wecima", params);
  }
}

// Singleton instance
export const api = new ApiService();
export default api;
