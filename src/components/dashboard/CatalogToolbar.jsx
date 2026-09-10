import { SquaresFour, List, CheckSquare, Plus, CloudArrowUp } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Button, IconButton } from "../ui/Button";

export default function CatalogToolbar({
  viewMode = "list",
  onViewModeChange,
  isSelectMode = false,
  onToggleSelectMode,
  onOpenBulkUpload,
  onOpenAddMovie,
}) {
  const { language, t } = useLanguage();

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-2">
      {/* View Switchers & Select Mode */}
      <div className="flex items-center gap-2">
        {/* Multi-Select Toggle */}
        <Button
          variant={isSelectMode ? "primary" : "secondary"}
          size="sm"
          onClick={onToggleSelectMode}
          aria-pressed={isSelectMode}
          icon={<CheckSquare size={16} weight={isSelectMode ? "fill" : "regular"} />}
        >
          {language === "ar" ? "تحديد متعدد" : "Select"}
        </Button>

        {/* View Mode Segmented Control */}
        <div
          role="group"
          aria-label={language === "ar" ? "طريقة العرض" : "View Mode"}
          className="flex items-center bg-[var(--color-muted)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] p-0.5"
        >
          <IconButton
            icon={<List size={16} />}
            aria-label={language === "ar" ? "عرض قائمة" : "List view"}
            aria-pressed={viewMode === "list"}
            size="sm"
            variant={viewMode === "list" ? "primary" : "quiet"}
            onClick={() => onViewModeChange("list")}
          />
          <IconButton
            icon={<SquaresFour size={16} />}
            aria-label={language === "ar" ? "عرض شبكة" : "Grid view"}
            aria-pressed={viewMode === "grid"}
            size="sm"
            variant={viewMode === "grid" ? "primary" : "quiet"}
            onClick={() => onViewModeChange("grid")}
          />
        </div>
      </div>

      {/* Primary Actions */}
      <div className="flex items-center gap-2">
        {/* Bulk Upload */}
        <Button
          variant="secondary"
          size="sm"
          onClick={onOpenBulkUpload}
          icon={<CloudArrowUp size={16} weight="bold" />}
        >
          <span className="hidden sm:inline">
            {language === "ar" ? "رفع بالجملة" : "Bulk Upload"}
          </span>
          <span className="sm:hidden">
            {language === "ar" ? "جملة" : "Bulk"}
          </span>
        </Button>

        {/* Add Movie */}
        <Button
          variant="primary"
          size="sm"
          onClick={onOpenAddMovie}
          icon={<Plus size={16} weight="bold" />}
        >
          <span>{t("dashboard.addMovie")}</span>
        </Button>
      </div>
    </div>
  );
}
