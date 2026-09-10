import { FilmStrip } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { Button } from "./ui/Button";

/**
 * EmptyState - Midnight Film Index
 * Clean, restrained empty state with accessible messaging and optional action
 */
export default function EmptyState({
  title,
  description,
  icon,
  showAction = false,
  actionLabel,
  onAction,
  className = "",
}) {
  const { t } = useLanguage();

  const displayTitle = title || t("home.noResults");
  const displayDescription = description || "";

  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center py-16 px-4 text-center ${className}`}
    >
      <div
        className="w-16 h-16 rounded-full bg-[var(--color-primary)] border border-[var(--color-border)] flex items-center justify-center mb-4 text-[var(--color-muted-foreground)]"
        aria-hidden="true"
      >
        {icon || <FilmStrip size={32} />}
      </div>

      <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight mb-1 max-w-md">
        {displayTitle}
      </h3>

      {displayDescription && (
        <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] max-w-md mb-6 leading-relaxed">
          {displayDescription}
        </p>
      )}

      {showAction && onAction && (
        <Button variant="secondary" size="md" onClick={onAction}>
          {actionLabel || t("home.clearSearch")}
        </Button>
      )}
    </div>
  );
}
