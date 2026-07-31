import { motion } from "framer-motion";
import { useLanguage } from "../i18n/LanguageContext";

/**
 * Empty state component shown when no movies exist
 */
export default function EmptyState({
  title,
  description,
  showAction = false,
  actionLabel,
  onAction,
}) {
  const { t, isRTL } = useLanguage();

  const displayTitle = title || t("home.noResults");
  const displayDescription = description || t("dashboard.addFirstMovie");
  const displayActionLabel = actionLabel || t("dashboard.addMovie");
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 px-4 text-center"
      dir={isRTL ? "rtl" : "ltr"}
    >
      {/* Icon */}
      <div className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-800 rounded-full flex items-center justify-center mb-6">
        <svg
          className="w-10 h-10 sm:w-12 sm:h-12 text-slate-600"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z"
          />
        </svg>
      </div>

      {/* Title */}
      <h3 className="text-xl sm:text-2xl font-semibold text-white mb-2">
        {displayTitle}
      </h3>
      <p className="text-slate-400 text-sm sm:text-base max-w-md mb-6">
        {displayDescription}
      </p>

      {/* Action Button */}
      {showAction && (
        <button
          onClick={onAction}
          className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
        >
          {displayActionLabel}
        </button>
      )}
    </motion.div>
  );
}
