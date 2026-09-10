import { CheckCircle, Warning, Info, XCircle } from "@phosphor-icons/react";

export function Skeleton({ className = "", width, height, rounded = "md" }) {
  const roundedClass =
    rounded === "full"
      ? "rounded-full"
      : rounded === "lg"
      ? "rounded-[var(--radius-lg)]"
      : rounded === "sm"
      ? "rounded-[var(--radius-sm)]"
      : "rounded-[var(--radius-md)]";

  return (
    <div
      className={`skeleton ${roundedClass} ${className}`}
      style={{
        width: width !== undefined ? width : undefined,
        height: height !== undefined ? height : undefined,
      }}
      aria-hidden="true"
    />
  );
}

const STATUS_ICONS = {
  success: CheckCircle,
  warning: Warning,
  info: Info,
  danger: XCircle,
};

const STATUS_STYLES = {
  success:
    "bg-[var(--color-success-bg)] border-[var(--color-success-border)] text-[var(--color-success-text)]",
  warning:
    "bg-[var(--color-warning-bg)] border-[var(--color-warning-border)] text-[var(--color-warning-text)]",
  info:
    "bg-[var(--color-info-bg)] border-[var(--color-info-border)] text-[var(--color-info-text)]",
  danger:
    "bg-[var(--color-danger-bg)] border-[var(--color-danger-border)] text-[var(--color-danger-text)]",
};

export function StatusMessage({
  type = "info",
  title,
  children,
  action,
  className = "",
}) {
  const Icon = STATUS_ICONS[type] || Info;
  const styleClass = STATUS_STYLES[type] || STATUS_STYLES.info;
  const role = type === "danger" ? "alert" : "status";

  return (
    <div
      role={role}
      className={`p-3 sm:p-4 border rounded-[var(--radius-md)] flex items-start gap-3 text-sm ${styleClass} ${className}`}
    >
      <Icon size={20} className="shrink-0 mt-0.5" aria-hidden="true" />
      <div className="flex-1 space-y-1">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-xs sm:text-sm opacity-90">{children}</div>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function Progress({
  value = 0,
  max = 100,
  label,
  showLabel = false,
  variant = "accent",
  className = "",
}) {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));
  const barColor =
    variant === "success"
      ? "bg-[var(--color-success)]"
      : variant === "danger"
      ? "bg-[var(--color-danger)]"
      : "bg-[var(--color-accent)]";

  return (
    <div className={`w-full space-y-1.5 ${className}`}>
      {(label || showLabel) && (
        <div className="flex items-center justify-between text-xs text-[var(--color-muted-foreground)]">
          {label && <span>{label}</span>}
          {showLabel && <span className="tabular-nums">{percentage}%</span>}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={label || `${percentage}%`}
        className="h-2 w-full bg-[var(--color-muted)] rounded-[var(--radius-full)] overflow-hidden"
      >
        <div
          className={`h-full transition-all duration-300 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
