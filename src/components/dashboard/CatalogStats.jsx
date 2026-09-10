import { FilmStrip, CalendarBlank, CheckCircle, ShieldCheck } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";

export default function CatalogStats({ totalMovies = 0, thisMonthCount = 0 }) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Total Movies */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-3.5 sm:p-4 shadow-[var(--shadow-sm)] flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] sm:text-xs font-medium text-[var(--color-muted-foreground)]">
            {t("dashboard.totalMovies")}
          </p>
          <p className="text-xl sm:text-2xl font-mono font-bold text-white tabular-nums">
            {totalMovies.toLocaleString()}
          </p>
        </div>
        <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] text-[var(--color-accent)] flex items-center justify-center shrink-0">
          <FilmStrip size={20} aria-hidden="true" />
        </div>
      </div>

      {/* This Month */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-3.5 sm:p-4 shadow-[var(--shadow-sm)] flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] sm:text-xs font-medium text-[var(--color-muted-foreground)]">
            {t("dashboard.thisMonth")}
          </p>
          <p className="text-xl sm:text-2xl font-mono font-bold text-white tabular-nums">
            {thisMonthCount.toLocaleString()}
          </p>
        </div>
        <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] text-[#c7d2fe] flex items-center justify-center shrink-0">
          <CalendarBlank size={20} aria-hidden="true" />
        </div>
      </div>

      {/* System Status */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-3.5 sm:p-4 shadow-[var(--shadow-sm)] flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] sm:text-xs font-medium text-[var(--color-muted-foreground)]">
            {t("dashboard.status")}
          </p>
          <p className="text-sm sm:text-base font-semibold text-[var(--color-success-text)] flex items-center gap-1.5 pt-1">
            <span className="w-2 h-2 rounded-full bg-[var(--color-success-text)] animate-pulse" aria-hidden="true" />
            <span>{t("dashboard.active")}</span>
          </p>
        </div>
        <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--color-success-bg)] border border-[var(--color-success-border)] text-[var(--color-success-text)] flex items-center justify-center shrink-0">
          <CheckCircle size={20} aria-hidden="true" />
        </div>
      </div>

      {/* Role */}
      <div className="rounded-[var(--radius-lg)] bg-[var(--color-card)] border border-[var(--color-card-border)] p-3.5 sm:p-4 shadow-[var(--shadow-sm)] flex items-center justify-between gap-3">
        <div className="space-y-0.5">
          <p className="text-[11px] sm:text-xs font-medium text-[var(--color-muted-foreground)]">
            {t("dashboard.role")}
          </p>
          <p className="text-sm sm:text-base font-semibold text-white pt-1">
            {t("dashboard.admin")}
          </p>
        </div>
        <div className="w-9 h-9 rounded-[var(--radius-md)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] text-[#c7d2fe] flex items-center justify-center shrink-0">
          <ShieldCheck size={20} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}
