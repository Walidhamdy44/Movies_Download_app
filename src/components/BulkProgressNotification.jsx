import { useState, useEffect, useRef } from "react";
import { CheckCircle, CircleNotch, CaretUp, CaretDown, X } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { Progress } from "./ui/Status";

/**
 * Floating notification for bulk upload progress - Midnight Film Index
 * Non-blocking live status region with expandable details
 */
export default function BulkProgressNotification({
  jobId,
  onGetStatus,
  onComplete,
}) {
  const { language } = useLanguage();
  const [jobStatus, setJobStatus] = useState(() =>
    jobId
      ? {
          status: "pending",
          total: 0,
          processed: 0,
          successful: 0,
          failed: 0,
        }
      : null,
  );
  const [isExpanded, setIsExpanded] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const pollInterval = useRef(null);

  useEffect(() => {
    if (!jobId) return;

    const poll = async () => {
      const status = await onGetStatus(jobId);
      if (status && status.success) {
        setJobStatus(status);
        if (status.status === "completed") {
          if (pollInterval.current) {
            clearInterval(pollInterval.current);
          }
          setTimeout(() => {
            setIsVisible(false);
            if (onComplete) onComplete();
          }, 8000);
        }
      }
    };

    poll();
    pollInterval.current = setInterval(poll, 2000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [jobId, onGetStatus, onComplete]);

  if (!jobId || !isVisible) return null;

  const total = jobStatus?.total || 0;
  const processed = jobStatus?.processed || 0;
  const successful = jobStatus?.successful || 0;
  const failed = jobStatus?.failed || 0;
  const isCompleted = jobStatus?.status === "completed";
  const progressPercent = total > 0 ? Math.round((processed / total) * 100) : 0;

  return (
    <aside
      aria-label={language === "ar" ? "حالة الرفع بالجملة" : "Bulk upload status"}
      aria-live="polite"
      className="fixed bottom-5 ltr:right-5 rtl:left-5 z-50 w-full max-w-[340px] pointer-events-auto select-none"
    >
      <div className="rounded-[var(--radius-xl)] bg-[var(--color-card)] border border-[var(--color-card-border)] shadow-[var(--shadow-xl)] overflow-hidden">
        {/* Masthead Header */}
        <div className="flex items-center justify-between p-3.5 bg-[var(--color-muted)] border-b border-[var(--color-border-subtle)]">
          <div className="flex items-center gap-2.5">
            {isCompleted ? (
              <CheckCircle size={22} className="text-[var(--color-success-text)]" weight="fill" aria-hidden="true" />
            ) : (
              <CircleNotch size={22} className="text-[var(--color-accent)] animate-spin" aria-hidden="true" />
            )}
            <div>
              <p className="text-xs sm:text-sm font-semibold text-white tracking-tight">
                {isCompleted
                  ? language === "ar"
                    ? "اكتمل الرفع بالجملة"
                    : "Bulk upload complete"
                  : language === "ar"
                  ? "جاري معالجة الأفلام..."
                  : "Processing movies..."}
              </p>
              <p className="text-[11px] font-mono text-[var(--color-muted-foreground)] tabular-nums">
                {processed} / {total} ({progressPercent}%)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setIsExpanded((prev) => !prev)}
              className="p-1 text-[var(--color-muted-foreground)] hover:text-white rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              aria-label={isExpanded ? "Collapse notification" : "Expand notification"}
            >
              {isExpanded ? <CaretDown size={16} /> : <CaretUp size={16} />}
            </button>
            <button
              type="button"
              onClick={() => setIsVisible(false)}
              className="p-1 text-[var(--color-muted-foreground)] hover:text-white rounded-[var(--radius-sm)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-white"
              aria-label="Close notification"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Expanded Progress Body */}
        {isExpanded && (
          <div className="p-3.5 space-y-3">
            {/* Progress bar */}
            <Progress value={progressPercent} max={100} label="Upload progress" />

            {/* Counts breakdown */}
            <div className="grid grid-cols-3 gap-2 text-center pt-1">
              <div className="rounded-[var(--radius-md)] bg-[#09090b] border border-[var(--color-border-subtle)] p-2">
                <span className="text-[10px] text-[var(--color-muted-subtle)] block">
                  {language === "ar" ? "المجموع" : "Total"}
                </span>
                <span className="text-xs font-mono font-bold text-white tabular-nums">
                  {total}
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] bg-[#09090b] border border-[var(--color-border-subtle)] p-2">
                <span className="text-[10px] text-[var(--color-success-text)] block">
                  {language === "ar" ? "ناجح" : "Success"}
                </span>
                <span className="text-xs font-mono font-bold text-[var(--color-success-text)] tabular-nums">
                  {successful}
                </span>
              </div>
              <div className="rounded-[var(--radius-md)] bg-[#09090b] border border-[var(--color-border-subtle)] p-2">
                <span className="text-[10px] text-[var(--color-danger-text)] block">
                  {language === "ar" ? "فشل" : "Failed"}
                </span>
                <span className="text-xs font-mono font-bold text-[var(--color-danger-text)] tabular-nums">
                  {failed}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
