import { useState, useEffect } from "react";
import { useLanguage } from "../i18n/LanguageContext";
import { isValidUrl } from "../utils/helpers";
import { API_BASE_URL } from "../config/api";

/**
 * Movie form component - Paste URL and auto-fetch data
 * Uses the FAST /extract/info endpoint (movie info only, no download links)
 */
export default function MovieForm({
  movie = null,
  onSubmit,
  onCancel,
  isLoading = false,
}) {
  const { isRTL } = useLanguage();

  const [formData, setFormData] = useState({
    name: "",
    name_ar: "",
    poster_url: "",
    movie_url: "",
    year: "",
    quality: "",
    rating: "",
    duration: "",
    genres: "",
    description: "",
    description_ar: "",
  });
  const [errors, setErrors] = useState({});
  const [isFetching, setIsFetching] = useState(false);
  const [fetchStatus, setFetchStatus] = useState("");

  // Fill form when editing
  useEffect(() => {
    if (movie) {
      setFormData({
        name: movie.name || "",
        name_ar: movie.name_ar || "",
        poster_url: movie.poster_url || "",
        movie_url: movie.movie_url || "",
        year: movie.year || "",
        quality: movie.quality || "",
        rating: movie.rating || "",
        duration: movie.duration || "",
        genres: Array.isArray(movie.genres)
          ? movie.genres.join(", ")
          : movie.genres || "",
        description: movie.description || "",
        description_ar: movie.description_ar || "",
      });
    }
  }, [movie]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    setFetchStatus("");
  };

  // Fetch movie data from URL using Railway API (FAST endpoint - info only)
  const handleFetchData = async () => {
    if (!formData.movie_url.trim()) {
      setErrors({ movie_url: "URL is required" });
      return;
    }
    if (!isValidUrl(formData.movie_url)) {
      setErrors({ movie_url: "Invalid URL" });
      return;
    }

    setIsFetching(true);
    setFetchStatus("⏳ Connecting to server...");

    try {
      // Use FAST /extract/info endpoint (movie info only, no download link processing)
      const url = `${API_BASE_URL}/extract/info?url=${encodeURIComponent(formData.movie_url)}`;

      setFetchStatus("⏳ Fetching movie info... (30-60 sec)");

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 120000); // 2 min timeout (fast endpoint)

      const response = await fetch(url, {
        method: "GET",
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `Server error: ${response.status}`);
      }

      const result = await response.json();

      if (result.success && result.movie) {
        const movieInfo = result.movie;
        setFormData((prev) => ({
          ...prev,
          name: movieInfo.title || prev.name,
          year: movieInfo.year || prev.year,
          quality: movieInfo.quality || prev.quality,
          rating: movieInfo.rating || prev.rating,
          poster_url: movieInfo.image || prev.poster_url,
          duration: movieInfo.duration || prev.duration,
          genres: movieInfo.genres?.length
            ? movieInfo.genres.join(", ")
            : prev.genres,
        }));
        setFetchStatus(
          `✅ Movie data loaded! (${result.total_links} download links available)`,
        );
      } else {
        setFetchStatus("⚠️ " + (result.message || "Could not extract data"));
      }
    } catch (err) {
      console.error("Fetch error:", err);
      if (err.name === "AbortError") {
        setFetchStatus("❌ Timeout - try again or fill manually");
      } else {
        setFetchStatus("❌ " + (err.message || "Failed to fetch"));
      }
    } finally {
      setIsFetching(false);
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.name.trim()) {
      newErrors.name = "Required";
    }
    if (!formData.movie_url.trim()) {
      newErrors.movie_url = "Required";
    } else if (!isValidUrl(formData.movie_url)) {
      newErrors.movie_url = "Invalid URL";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      const submitData = {
        ...formData,
        genres: formData.genres
          ? formData.genres
              .split(",")
              .map((g) => g.trim())
              .filter(Boolean)
          : [],
      };
      onSubmit(submitData);
    }
  };

  const inputClass = (fieldName) =>
    `w-full px-4 py-3 bg-slate-800/50 border rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
      errors[fieldName]
        ? "border-red-500 focus:ring-red-500/20"
        : "border-slate-700 focus:border-purple-500 focus:ring-purple-500/20"
    }`;

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Movie URL with Fetch Button */}
      <div>
        <label
          htmlFor="movie_url"
          className="block text-sm font-medium text-slate-300 mb-1.5"
        >
          EgyDead URL *
        </label>
        <div className="flex gap-2">
          <input
            type="url"
            id="movie_url"
            name="movie_url"
            value={formData.movie_url}
            onChange={handleChange}
            placeholder="https://tv10.egydead.live/movie/..."
            className={`flex-1 ${inputClass("movie_url")}`}
            dir="ltr"
            disabled={isFetching}
          />
          <button
            type="button"
            onClick={handleFetchData}
            disabled={isFetching || !formData.movie_url}
            className="px-4 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2 whitespace-nowrap min-w-[100px] justify-center"
          >
            {isFetching ? (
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
              <>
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
                Fetch
              </>
            )}
          </button>
        </div>
        {errors.movie_url && (
          <p className="text-red-400 text-sm mt-1">{errors.movie_url}</p>
        )}
        {fetchStatus && (
          <p
            className={`text-sm mt-1 ${fetchStatus.startsWith("✅") ? "text-green-400" : fetchStatus.startsWith("❌") ? "text-red-400" : "text-yellow-400"}`}
          >
            {fetchStatus}
          </p>
        )}
      </div>

      {/* Movie Name */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            Movie Name *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Spider-Man Far From Home"
            className={inputClass("name")}
            dir="ltr"
          />
          {errors.name && (
            <p className="text-red-400 text-sm mt-1">{errors.name}</p>
          )}
        </div>
        <div>
          <label
            htmlFor="name_ar"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            Arabic Name
          </label>
          <input
            type="text"
            id="name_ar"
            name="name_ar"
            value={formData.name_ar}
            onChange={handleChange}
            placeholder="سبايدرمان"
            className={inputClass("name_ar")}
            dir="rtl"
          />
        </div>
      </div>

      {/* Poster URL */}
      <div>
        <label
          htmlFor="poster_url"
          className="block text-sm font-medium text-slate-300 mb-1.5"
        >
          Poster URL
        </label>
        <input
          type="url"
          id="poster_url"
          name="poster_url"
          value={formData.poster_url}
          onChange={handleChange}
          placeholder="https://image.tmdb.org/..."
          className={inputClass("poster_url")}
          dir="ltr"
        />
      </div>

      {/* Year, Quality, Rating */}
      <div className="grid grid-cols-3 gap-4">
        <div>
          <label
            htmlFor="year"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            Year
          </label>
          <input
            type="text"
            id="year"
            name="year"
            value={formData.year}
            onChange={handleChange}
            placeholder="2019"
            className={inputClass("year")}
          />
        </div>
        <div>
          <label
            htmlFor="quality"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            Quality
          </label>
          <input
            type="text"
            id="quality"
            name="quality"
            value={formData.quality}
            onChange={handleChange}
            placeholder="1080p"
            className={inputClass("quality")}
          />
        </div>
        <div>
          <label
            htmlFor="rating"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            Rating
          </label>
          <input
            type="text"
            id="rating"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            placeholder="7.5"
            className={inputClass("rating")}
          />
        </div>
      </div>

      {/* Poster Preview */}
      {formData.poster_url && isValidUrl(formData.poster_url) && (
        <div>
          <p className="text-sm text-slate-400 mb-2">Poster Preview:</p>
          <img
            src={formData.poster_url}
            alt="Poster"
            className="w-24 h-36 object-cover rounded-lg bg-slate-800"
            onError={(e) => (e.target.style.display = "none")}
          />
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading || isFetching}
          className="flex-1 px-4 py-3 bg-slate-700 text-white font-medium rounded-xl hover:bg-slate-600 transition-colors disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isLoading || isFetching}
          className="flex-1 px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {isLoading ? (
            <>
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
              Saving...
            </>
          ) : (
            "Save Movie"
          )}
        </button>
      </div>
    </form>
  );
}
