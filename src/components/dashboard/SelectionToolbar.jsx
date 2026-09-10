import { Trash, X } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Button } from "../ui/Button";

export default function SelectionToolbar({
  selectedCount = 0,
  totalOnPage = 0,
  isAllSelected = false,
  onSelectAll,
  onCancel,
  onDeleteSelected,
}) {
  const { language } = useLanguage();

  if (selectedCount === 0 && totalOnPage === 0) return null;

  return (
    <div
      role="region"
      aria-label={language === "ar" ? "أدوات التحديد المتعدد" : "Multi-selection controls"}
      className="rounded-[var(--radius-lg)] bg-[#1e1b4b]/60 border border-[#312e81] p-3 flex flex-wrap items-center justify-between gap-3"
    >
      <div className="flex items-center gap-3">
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isAllSelected}
            onChange={onSelectAll}
            className="w-4 h-4 rounded-[var(--radius-xs)] border-[var(--color-border)] bg-[var(--color-muted)] text-[var(--color-accent)] focus:ring-[var(--color-accent)] cursor-pointer"
          />
          <span className="text-xs sm:text-sm font-medium text-white">
            {language === "ar" ? "تحديد كل الصفحة" : "Select all on page"}
          </span>
        </label>

        <span
          role="status"
          aria-live="polite"
          className="text-xs font-mono text-[var(--color-muted-foreground)] tabular-nums px-2 py-0.5 rounded-[var(--radius-sm)] bg-[var(--color-muted)]"
        >
          {language === "ar"
            ? `${selectedCount} محدد`
            : `${selectedCount} selected`}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Button variant="quiet" size="sm" onClick={onCancel} icon={<X size={14} />}>
          {language === "ar" ? "إلغاء" : "Cancel"}
        </Button>

        <Button
          variant="danger"
          size="sm"
          disabled={selectedCount === 0}
          onClick={onDeleteSelected}
          icon={<Trash size={14} />}
        >
          {language === "ar"
            ? `حذف (${selectedCount})`
            : `Delete (${selectedCount})`}
        </Button>
      </div>
    </div>
  );
}
