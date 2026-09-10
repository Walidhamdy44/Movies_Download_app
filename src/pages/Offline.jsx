import { Link } from "react-router-dom";
import { ArrowClockwise, House, WifiSlash } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { Button } from "../components/ui/Button";

/**
 * Offline page - Midnight Film Index Direction
 * Clean recovery actions with translated status messaging
 */
export default function Offline() {
  const { t } = useLanguage();

  const handleRetry = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-[calc(100dvh-10rem)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Offline Icon */}
        <div className="w-16 h-16 rounded-full bg-[var(--color-card)] border border-[var(--color-card-border)] text-[var(--color-accent)] flex items-center justify-center mx-auto shadow-[var(--shadow-lg)]">
          <WifiSlash size={32} weight="bold" aria-hidden="true" />
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t("offline.title")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] leading-relaxed">
            {t("offline.desc")}
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            variant="primary"
            size="md"
            onClick={handleRetry}
            icon={<ArrowClockwise size={16} weight="bold" />}
          >
            {t("offline.tryAgain")}
          </Button>

          <Link to="/">
            <Button
              variant="secondary"
              size="md"
              icon={<House size={16} />}
            >
              {t("offline.goHome")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
