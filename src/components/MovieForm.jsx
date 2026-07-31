import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";
import { isValidUrl } from "../utils/helpers";

/**
 * Movie form component for adding/editing movies
 * Supports both English and Arabic content
 */
export default function MovieForm({
  movie = null,
  onSubmit,
  onCancel,
  isLoading = false,
}) {
  const { t, isRTL } = useLanguage();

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
  };

  const validate = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = t("form.required");
    }

    if (!formData.poster_url.trim()) {
      newErrors.poster_url = t("form.required");
    } else if (!isValidUrl(formData.poster_url)) {
      newErrors.poster_url = "Invalid URL";
    }

    if (!formData.movie_url.trim()) {
      newErrors.movie_url = t("form.required");
    } else if (!isValidUrl(formData.movie_url)) {
      newErrors.movie_url = "Invalid URL";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (validate()) {
      // Convert genres string to array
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
      {/* Names - English and Arabic */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="name"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.name")} *
          </label>
          <input
            type="text"
            id="name"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Movie Name"
            className={inputClass("name")}
            dir="ltr"
          />
          {errors.name && (
            <motion.p
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-red-400 text-sm mt-1"
            >
              {errors.name}
            </motion.p>
          )}
        </div>
        <div>
          <label
            htmlFor="name_ar"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.nameAr")}
          </label>
          <input
            type="text"
            id="name_ar"
            name="name_ar"
            value={formData.name_ar}
            onChange={handleChange}
            placeholder="اسم الفيلم"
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
          {t("form.posterUrl")} *
        </label>
        <input
          type="url"
          id="poster_url"
          name="poster_url"
          value={formData.poster_url}
          onChange={handleChange}
          placeholder="https://example.com/poster.jpg"
          className={inputClass("poster_url")}
          dir="ltr"
        />
        {errors.poster_url && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm mt-1"
          >
            {errors.poster_url}
          </motion.p>
        )}
      </div>

      {/* Movie URL */}
      <div>
        <label
          htmlFor="movie_url"
          className="block text-sm font-medium text-slate-300 mb-1.5"
        >
          {t("form.movieUrl")} *
        </label>
        <input
          type="url"
          id="movie_url"
          name="movie_url"
          value={formData.movie_url}
          onChange={handleChange}
          placeholder="https://egydead.live/movie/..."
          className={inputClass("movie_url")}
          dir="ltr"
        />
        {errors.movie_url && (
          <motion.p
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-red-400 text-sm mt-1"
          >
            {errors.movie_url}
          </motion.p>
        )}
      </div>

      {/* Year, Quality, Rating, Duration */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div>
          <label
            htmlFor="year"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.year")}
          </label>
          <input
            type="text"
            id="year"
            name="year"
            value={formData.year}
            onChange={handleChange}
            placeholder="2024"
            className={inputClass("year")}
            dir="ltr"
          />
        </div>
        <div>
          <label
            htmlFor="quality"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.quality")}
          </label>
          <select
            id="quality"
            name="quality"
            value={formData.quality}
            onChange={handleChange}
            className={inputClass("quality")}
          >
            <option value="">Select</option>
            <option value="CAM">CAM</option>
            <option value="HDCAM">HDCAM</option>
            <option value="480p">480p</option>
            <option value="720p">720p</option>
            <option value="1080p">1080p</option>
            <option value="4K">4K</option>
            <option value="BluRay">BluRay</option>
            <option value="WEB-DL">WEB-DL</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="rating"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.rating")}
          </label>
          <input
            type="text"
            id="rating"
            name="rating"
            value={formData.rating}
            onChange={handleChange}
            placeholder="8.5"
            className={inputClass("rating")}
            dir="ltr"
          />
        </div>
        <div>
          <label
            htmlFor="duration"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.duration")}
          </label>
          <input
            type="text"
            id="duration"
            name="duration"
            value={formData.duration}
            onChange={handleChange}
            placeholder="2h 15m"
            className={inputClass("duration")}
            dir="ltr"
          />
        </div>
      </div>

      {/* Genres */}
      <div>
        <label
          htmlFor="genres"
          className="block text-sm font-medium text-slate-300 mb-1.5"
        >
          {t("form.genres")}
        </label>
        <input
          type="text"
          id="genres"
          name="genres"
          value={formData.genres}
          onChange={handleChange}
          placeholder="Action, Drama, Thriller"
          className={inputClass("genres")}
          dir="ltr"
        />
      </div>

      {/* Descriptions */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="description"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.description")}
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Movie description in English..."
            rows={3}
            className={inputClass("description")}
            dir="ltr"
          />
        </div>
        <div>
          <label
            htmlFor="description_ar"
            className="block text-sm font-medium text-slate-300 mb-1.5"
          >
            {t("form.descriptionAr")}
          </label>
          <textarea
            id="description_ar"
            name="description_ar"
            value={formData.description_ar}
            onChange={handleChange}
            placeholder="وصف الفيلم بالعربية..."
            rows={3}
            className={inputClass("description_ar")}
            dir="rtl"
          />
        </div>
      </div>

      {/* Preview */}
      {formData.poster_url && isValidUrl(formData.poster_url) && (
        <div className="pt-2">
          <p className="text-sm font-medium text-slate-300 mb-2">Preview</p>
          <div className="w-24 h-36 rounded-lg overflow-hidden bg-slate-800">
            <img
              src={formData.poster_url}
              alt="Preview"
              className="w-full h-full object-cover"
              onError={(e) => (e.target.style.display = "none")}
            />
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 pt-4">
        <button
          type="button"
          onClick={onCancel}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-slate-700 text-white font-medium rounded-xl hover:bg-slate-600 transition-colors disabled:opacity-50"
        >
          {t("cancel")}
        </button>
        <button
          type="submit"
          disabled={isLoading}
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
              {t("loading")}
            </>
          ) : (
            t("save")
          )}
        </button>
      </div>
    </form>
  );
}
