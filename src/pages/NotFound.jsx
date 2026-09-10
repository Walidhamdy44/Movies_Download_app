import { Link } from "react-router-dom";
import { FilmReel, House } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { Button } from "../components/ui/Button";

/**
 * 404 Not Found page - Midnight Film Index Direction
 * Clean restrained typography and clear recovery navigation
 */
export default function NotFound() {
  const { t } = useLanguage();

  return (
    <div className="min-h-[calc(100dvh-10rem)] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        {/* 404 Visual */}
        <div className="space-y-3">
          <div className="w-16 h-16 rounded-full bg-[var(--color-card)] border border-[var(--color-card-border)] text-[var(--color-muted-subtle)] flex items-center justify-center mx-auto shadow-[var(--shadow-md)]">
            <FilmReel size={32} aria-hidden="true" />
          </div>
          <span className="text-6xl sm:text-7xl font-mono font-bold text-white tracking-tight block">
            404
          </span>
        </div>

        {/* Message */}
        <div className="space-y-2">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {t("notFound.title")}
          </h1>
          <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] leading-relaxed">
            {t("notFound.desc")}
          </p>
        </div>

        {/* Recovery Action */}
        <div className="pt-2">
          <Link to="/">
            <Button
              variant="primary"
              size="md"
              icon={<House size={16} />}
            >
              {t("notFound.backHome")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
