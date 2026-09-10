import { useState } from "react";
import { CloudArrowUp, Info } from "@phosphor-icons/react";
import Modal from "./Modal";
import { Button } from "./ui/Button";
import { useLanguage } from "../i18n";

/**
 * Bulk Upload Modal - Add multiple movies at once
 */
export default function BulkUploadModal({ isOpen, onClose, onSubmit }) {
  const [urls, setUrls] = useState("");
  const [autoExtract, setAutoExtract] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { language, t } = useLanguage();

  // Parse URLs from textarea
  const parseUrls = () => {
    return urls
      .split("\n")
      .map((url) => url.trim())
      .filter((url) => url.length > 0);
  };

  const rawLines = parseUrls();
  const validUrls = rawLines.filter((url) => url.startsWith("http://") || url.startsWith("https://"));
  const invalidCount = rawLines.length - validUrls.length;

  const handleSubmit = async () => {
    if (validUrls.length === 0) return;

    setIsSubmitting(true);
    const result = await onSubmit(validUrls, autoExtract);

    if (result && result.success) {
      setUrls("");
      setIsSubmitting(false);
      onClose();
    } else {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setUrls("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={language === "ar" ? "إضافة أفلام بالجملة" : "Bulk Upload Movies"}
      size="lg"
    >
      <div className="space-y-5">
        {/* Textarea */}
        <div className="space-y-2">
          <label
            htmlFor="bulk-urls-input"
            className="block text-xs sm:text-sm font-medium text-white"
          >
            {language === "ar"
              ? "روابط الأفلام (رابط واحد في كل سطر)"
              : "Movie URLs (one per line)"}
          </label>
          <textarea
            id="bulk-urls-input"
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            placeholder={"https://tv10.egydead.live/movie/...\nhttps://wecima.cx/watch/..."}
            rows={6}
            className="w-full px-3.5 py-2.5 bg-[var(--color-muted)] text-[var(--color-foreground)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] text-xs sm:text-sm font-mono placeholder:text-[var(--color-muted-subtle)] focus-visible:outline-none focus-visible:border-[var(--color-accent)] focus-visible:ring-2 focus-visible:ring-[rgba(225,29,72,0.25)] resize-y"
            dir="ltr"
          />

          {/* Validation summary */}
          <div className="flex items-center justify-between text-xs">
            <span className="text-[var(--color-muted-foreground)]">
              {validUrls.length > 0 ? (
                <span className="text-[var(--color-success-text)] font-medium">
                  {language === "ar"
                    ? `${validUrls.length} رابط صالح`
                    : `${validUrls.length} valid URL${validUrls.length > 1 ? "s" : ""}`}
                </span>
              ) : (
                language === "ar"
                  ? "أدخل روابط صفحات الأفلام، رابط واحد في كل سطر"
                  : "Enter movie URLs, one per line"
              )}
            </span>

            {invalidCount > 0 && (
              <span className="text-[var(--color-warning-text)]">
                {language === "ar"
                  ? `${invalidCount} سطر غير صالح`
                  : `${invalidCount} invalid line${invalidCount > 1 ? "s" : ""}`}
              </span>
            )}
          </div>
        </div>

        {/* Options */}
        <div className="flex items-center gap-2.5 pt-1">
          <input
            id="auto-extract-toggle"
            type="checkbox"
            checked={autoExtract}
            onChange={(e) => setAutoExtract(e.target.checked)}
            className="w-4 h-4 rounded-[var(--radius-xs)] border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer"
          />
          <label
            htmlFor="auto-extract-toggle"
            className="text-xs sm:text-sm text-slate-300 select-none cursor-pointer"
          >
            {language === "ar"
              ? "استخراج روابط التحميل تلقائياً في الخلفية"
              : "Auto-extract download links in background"}
          </label>
        </div>

        {/* Informational Box */}
        <div className="rounded-[var(--radius-md)] bg-[var(--color-muted)] border border-[var(--color-border-subtle)] p-3.5 flex items-start gap-2.5 text-xs text-[var(--color-muted-foreground)] leading-relaxed">
          <Info size={16} className="text-[var(--color-accent)] shrink-0 mt-0.5" aria-hidden="true" />
          <p>
            {language === "ar"
              ? "يدعم النظام الروابط من EgyDead و Wecima. ستتم معالجة الأفلام في الخلفية دون تعطيل الصفحة."
              : "Supports EgyDead and Wecima URLs. Movies are processed in the background without blocking the UI."}
          </p>
        </div>

        {/* Action Buttons - Docked at bottom so actions are always visible */}
        <div className="sticky bottom-0 z-10 -mx-4 -mb-4 sm:-mx-6 sm:-mb-6 p-4 sm:p-5 bg-[var(--color-card)]/95 backdrop-blur-md border-t border-[var(--color-border)] flex items-center justify-end gap-3 mt-4">
          <Button variant="secondary" size="sm" onClick={handleClose}>
            {t("cancel")}
          </Button>
          <Button
            variant="primary"
            size="sm"
            isLoading={isSubmitting}
            disabled={validUrls.length === 0}
            onClick={handleSubmit}
            icon={<CloudArrowUp size={16} weight="bold" />}
          >
            {language === "ar"
              ? `رفع (${validUrls.length})`
              : `Upload (${validUrls.length})`}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
