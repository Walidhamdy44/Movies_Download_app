import { DownloadSimple, Copy, Check, ArrowClockwise, HardDrives } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { useAuth } from "../../hooks/useAuth";
import { Badge } from "../ui/Badge";
import { Button, IconButton } from "../ui/Button";

export default function DownloadList({
  links = [],
  copiedUrl,
  onCopyLink,
  onRefreshLink,
  refreshingIndex,
  onExtractLinks,
  isExtracting,
}) {
  const { t, language } = useLanguage();
  const { authenticated } = useAuth();

  return (
    <div className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] overflow-hidden shadow-[var(--shadow-sm)]">
      {/* Header */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-[var(--color-border-subtle)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <HardDrives size={18} className="text-[var(--color-accent)]" aria-hidden="true" />
          <h2 className="text-sm sm:text-base font-semibold text-white tracking-tight">
            {t("movie.downloadLinks")}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          {links.length > 0 && (
            <span className="text-xs text-[var(--color-muted-foreground)] tabular-nums font-mono">
              {links.length} {links.length === 1 ? t("home.movie") : t("home.movies")}
            </span>
          )}

          {/* Extract links CTA if authenticated */}
          {authenticated && onExtractLinks && (
            <Button
              variant="secondary"
              size="sm"
              isLoading={isExtracting}
              onClick={onExtractLinks}
              icon={<ArrowClockwise size={14} />}
            >
              {isExtracting ? t("movie.extracting") : t("movie.extractLinks")}
            </Button>
          )}
        </div>
      </div>

      {/* Rows */}
      {links.length === 0 ? (
        <div className="p-8 text-center text-[var(--color-muted-foreground)] space-y-3">
          <p className="text-xs sm:text-sm">{t("movie.noDownloadLinks")}</p>
          {authenticated && onExtractLinks && (
            <Button
              variant="primary"
              size="sm"
              isLoading={isExtracting}
              onClick={onExtractLinks}
              icon={<ArrowClockwise size={14} />}
            >
              {isExtracting ? t("movie.extracting") : t("movie.extractLinks")}
            </Button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-[var(--color-border-subtle)]">
          {links.map((link, index) => {
            const url = link.direct_link || link.url || "";
            let hostname = link.host || "";
            if (!hostname && url) {
              try {
                hostname = new URL(url).hostname;
              } catch {
                hostname = "Download";
              }
            }
            const isDirect = Boolean(link.is_direct);
            const isCopied = copiedUrl === url;
            const isRowRefreshing = refreshingIndex === index;

            return (
              <div
                key={index}
                className="p-3.5 sm:p-4 hover:bg-[rgba(255,255,255,0.02)] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                {/* Information */}
                <div className="flex-1 min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {hostname && (
                      <Badge variant="neutral" size="sm">
                        {hostname}
                      </Badge>
                    )}

                    <Badge variant={isDirect ? "success" : "warning"} size="sm">
                      {isDirect ? t("download.direct") : t("download.notDirect")}
                    </Badge>

                    {link.quality && (
                      <Badge variant="quality" size="sm">
                        {link.quality}
                      </Badge>
                    )}
                  </div>

                  <p
                    className="text-xs text-[var(--color-muted-foreground)] break-anywhere line-clamp-1 font-mono select-all"
                    dir="ltr"
                  >
                    {url}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {/* Refresh Button for direct links */}
                  {authenticated && onRefreshLink && (link.host_url || !isDirect) && (
                    <IconButton
                      icon={<ArrowClockwise size={16} className={isRowRefreshing ? "animate-spin" : ""} />}
                      aria-label={t("movie.refreshLink")}
                      size="sm"
                      variant="quiet"
                      disabled={isRowRefreshing}
                      onClick={() => onRefreshLink(index)}
                      title={language === "ar" ? "تحديث الرابط" : "Refresh Link"}
                    />
                  )}

                  {/* Copy Link Button */}
                  <IconButton
                    icon={isCopied ? <Check size={16} className="text-[var(--color-success-text)]" /> : <Copy size={16} />}
                    aria-label={t("download.copyLink")}
                    size="sm"
                    variant="quiet"
                    onClick={() => onCopyLink(url)}
                    title={t("download.copyLink")}
                  />

                  {/* Primary Download Action */}
                  <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    download
                    className="inline-block"
                  >
                    <Button
                      variant="primary"
                      size="sm"
                      icon={<DownloadSimple size={14} weight="bold" />}
                    >
                      {t("movie.download")}
                    </Button>
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
