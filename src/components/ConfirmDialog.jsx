import { WarningCircle } from "@phosphor-icons/react";
import { Dialog } from "./ui/Dialog";
import { Button } from "./ui/Button";
import { useLanguage } from "../i18n";

/**
 * Confirmation dialog component backed by accessible Dialog primitive
 * Used for delete confirmations and other destructive actions
 */
export default function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmLabel,
  cancelLabel,
  variant = "danger",
  isLoading = false,
}) {
  const { t } = useLanguage();

  const displayTitle = title || t("dashboard.deleteConfirm") || "Confirm Action";
  const displayMessage = message || t("dashboard.deleteMessage") || "Are you sure?";
  const displayConfirmLabel = confirmLabel || t("delete") || "Confirm";
  const displayCancelLabel = cancelLabel || t("cancel") || "Cancel";

  const buttonVariant =
    variant === "danger" ? "danger" : variant === "warning" ? "primary" : "primary";

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={displayTitle}
      maxWidth="max-w-md"
      closeLabel={displayCancelLabel}
    >
      <div className="space-y-5">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-full bg-[var(--color-danger-bg)] border border-[var(--color-danger-border)] text-[var(--color-danger-text)] flex items-center justify-center shrink-0">
            <WarningCircle size={22} weight="bold" aria-hidden="true" />
          </div>
          <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)] leading-relaxed pt-1">
            {displayMessage}
          </p>
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--color-border-subtle)]">
          <Button
            variant="secondary"
            size="sm"
            onClick={onClose}
            disabled={isLoading}
          >
            {displayCancelLabel}
          </Button>
          <Button
            variant={buttonVariant}
            size="sm"
            isLoading={isLoading}
            onClick={() => {
              onConfirm();
            }}
          >
            {displayConfirmLabel}
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
