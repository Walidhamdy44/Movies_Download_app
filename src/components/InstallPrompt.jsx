import { useState, useEffect } from "react";
import { DownloadSimple, X, ShareNetwork, PlusSquare, Check } from "@phosphor-icons/react";
import { usePWA } from "../hooks/usePWA";
import { useLanguage } from "../i18n";
import { Button, IconButton } from "./ui/Button";
import { Dialog } from "./ui/Dialog";

const DISMISS_KEY = "pwa-install-dismissed";
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

export default function InstallPrompt() {
  const { isInstallable, isIOS, promptInstall } = usePWA();
  const { t } = useLanguage();
  const [isDismissed, setIsDismissed] = useState(true);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    const dismissedAt = localStorage.getItem(DISMISS_KEY);
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < DISMISS_DURATION) {
        return;
      }
    }
    const timer = setTimeout(() => {
      setIsDismissed(false);
    }, 2500);
    return () => clearTimeout(timer);
  }, []);

  if (!isInstallable || isDismissed) return null;

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setIsDismissed(true);
  };

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }

    const installed = await promptInstall();
    if (installed) {
      handleDismiss();
    }
  };

  return (
    <>
      {/* iOS Instructions Dialog */}
      <Dialog
        isOpen={showIOSInstructions}
        onClose={() => setShowIOSInstructions(false)}
        title={t("pwa.iosTitle")}
      >
        <div className="space-y-4 text-xs sm:text-sm text-[var(--color-foreground)]">
          <div className="flex items-start gap-3 p-3 bg-[var(--color-muted)] rounded-[var(--radius-md)] border border-[var(--color-border-subtle)]">
            <span className="w-6 h-6 rounded-full bg-[var(--color-secondary)] text-[var(--color-on-secondary)] font-semibold flex items-center justify-center shrink-0 text-xs">
              1
            </span>
            <div className="flex-1 flex items-center gap-2">
              <span>{t("pwa.iosStep1")}</span>
              <ShareNetwork size={18} className="text-[var(--color-accent)] shrink-0" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[var(--color-muted)] rounded-[var(--radius-md)] border border-[var(--color-border-subtle)]">
            <span className="w-6 h-6 rounded-full bg-[var(--color-secondary)] text-[var(--color-on-secondary)] font-semibold flex items-center justify-center shrink-0 text-xs">
              2
            </span>
            <div className="flex-1 flex items-center gap-2">
              <span>{t("pwa.iosStep2")}</span>
              <PlusSquare size={18} className="text-[var(--color-accent)] shrink-0" aria-hidden="true" />
            </div>
          </div>

          <div className="flex items-start gap-3 p-3 bg-[var(--color-muted)] rounded-[var(--radius-md)] border border-[var(--color-border-subtle)]">
            <span className="w-6 h-6 rounded-full bg-[var(--color-secondary)] text-[var(--color-on-secondary)] font-semibold flex items-center justify-center shrink-0 text-xs">
              3
            </span>
            <div className="flex-1 flex items-center gap-2">
              <span>{t("pwa.iosStep3")}</span>
              <Check size={18} className="text-[var(--color-success-text)] shrink-0" aria-hidden="true" />
            </div>
          </div>

          <div className="pt-2">
            <Button
              variant="primary"
              className="w-full"
              onClick={() => setShowIOSInstructions(false)}
            >
              {t("pwa.iosGotIt")}
            </Button>
          </div>
        </div>
      </Dialog>

      {/* Non-blocking Banner */}
      <aside
        aria-label={t("pwa.title")}
        className="fixed bottom-4 inset-x-4 sm:inset-x-auto ltr:sm:right-4 rtl:sm:left-4 z-[var(--z-drawer)] max-w-md bg-[var(--color-card)] border border-[var(--color-border)] rounded-[var(--radius-xl)] p-4 shadow-[var(--shadow-xl)]"
      >
        <div className="flex items-start gap-3.5">
          {/* App Icon */}
          <div className="w-10 h-10 rounded-[var(--radius-md)] bg-[var(--color-primary)] border border-[var(--color-border)] flex items-center justify-center shrink-0">
            <DownloadSimple size={20} className="text-[var(--color-accent)]" aria-hidden="true" />
          </div>

          {/* Copy */}
          <div className="flex-1 min-w-0 space-y-1">
            <h2 className="text-sm font-semibold text-white tracking-tight leading-none">
              {t("pwa.title")}
            </h2>
            <p className="text-xs text-[var(--color-muted-foreground)] leading-relaxed">
              {t("pwa.desc")}
            </p>
          </div>

          {/* Dismiss button */}
          <IconButton
            icon={<X size={16} />}
            aria-label={t("pwa.dismiss")}
            size="sm"
            variant="quiet"
            onClick={handleDismiss}
          />
        </div>

        {/* Action button */}
        <div className="mt-3 flex items-center justify-end gap-2">
          <Button variant="quiet" size="sm" onClick={handleDismiss}>
            {t("pwa.dismiss")}
          </Button>
          <Button variant="primary" size="sm" onClick={handleInstall}>
            {t("pwa.install")}
          </Button>
        </div>
      </aside>
    </>
  );
}
