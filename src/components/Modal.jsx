import { Dialog } from "./ui/Dialog";
import { useLanguage } from "../i18n";

/**
 * Modal component backed by accessible Dialog primitive
 */
export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "md",
}) {
  const { t } = useLanguage();

  const sizeMap = {
    sm: "max-w-sm",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
  };

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      description={description}
      maxWidth={sizeMap[size] || "max-w-lg"}
      closeLabel={t("close") || "Close dialog"}
    >
      {children}
    </Dialog>
  );
}
