import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";
import { getPlaceholderImage } from "../utils/helpers";

/**
 * Movie card component with lazy loading poster
 * Displays movie poster and name with hover effects
 */
export default function MovieCard({ movie, index = 0 }) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const { language } = useLanguage();

  // Get localized movie name
  const movieName =
    language === "ar" && movie.name_ar ? movie.name_ar : movie.name;
  const hasDownloads = movie.download_links?.length > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
    >
      <Link to={`/movie/${movie.id}`} className="group block">
        <motion.div
          whileHover={{ y: -8 }}
          whileTap={{ scale: 0.98 }}
          className="relative aspect-[2/3] rounded-xl overflow-hidden bg-slate-800 shadow-lg shadow-slate-900/50"
        >
          {/* Loading skeleton */}
          {!imageLoaded && !imageError && (
            <div className="absolute inset-0 skeleton" />
          )}

          {/* Movie Poster */}
          <img
            src={
              imageError ? getPlaceholderImage(movie.name) : movie.poster_url
            }
            alt={movieName}
            loading="lazy"
            onLoad={() => setImageLoaded(true)}
            onError={() => setImageError(true)}
            className={`w-full h-full object-cover transition-all duration-500 ${
              imageLoaded ? "opacity-100" : "opacity-0"
            } group-hover:scale-110`}
          />

          {/* Quality Badge */}
          {movie.quality && (
            <div className="absolute top-2 left-2 px-2 py-0.5 bg-purple-500/90 text-white text-xs font-medium rounded">
              {movie.quality}
            </div>
          )}

          {/* Download Available Badge */}
          {hasDownloads && (
            <div className="absolute top-2 right-2 p-1.5 bg-green-500/90 rounded-full">
              <svg
                className="w-3 h-3 text-white"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2.5}
                  d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
                />
              </svg>
            </div>
          )}

          {/* Hover Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          {/* Play Button on Hover */}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <motion.div
              initial={{ scale: 0 }}
              whileHover={{ scale: 1.1 }}
              className="w-14 h-14 sm:w-16 sm:h-16 bg-purple-500/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg shadow-purple-500/30"
            >
              <svg
                className="w-6 h-6 sm:w-7 sm:h-7 text-white ml-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
              </svg>
            </motion.div>
          </div>

          {/* Movie Title Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-4 bg-gradient-to-t from-slate-900 to-transparent">
            <h3 className="text-white font-semibold text-sm sm:text-base line-clamp-2 group-hover:text-purple-300 transition-colors">
              {movieName}
            </h3>
            {movie.year && (
              <p className="text-slate-400 text-xs mt-1">{movie.year}</p>
            )}
          </div>
        </motion.div>
      </Link>
    </motion.div>
  );
}
