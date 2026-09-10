import { ShieldCheck } from "@phosphor-icons/react";
import { useLanguage } from "../../i18n";
import { Badge } from "../ui/Badge";

export default function DashboardHeader() {
  const { t } = useLanguage();

  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--color-border-subtle)]">
      <div className="space-y-1">
        <div className="flex items-center gap-2.5">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            {t("dashboard.title")}
          </h1>
          <Badge variant="quality" size="sm" icon={<ShieldCheck size={12} weight="bold" />}>
            {t("dashboard.admin")}
          </Badge>
        </div>
        <p className="text-xs sm:text-sm text-[var(--color-muted-foreground)]">
          {t("dashboard.subtitle")}
        </p>
      </div>
    </div>
  );
}
