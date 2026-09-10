const BADGE_VARIANTS = {
  quality:
    "bg-[#1e1b4b] text-[#c7d2fe] border-[#312e81] font-mono font-semibold tracking-wider uppercase",
  accent:
    "bg-[rgba(225,29,72,0.15)] text-[#fda4af] border-[rgba(225,29,72,0.35)]",
  success:
    "bg-[var(--color-success-bg)] text-[var(--color-success-text)] border-[var(--color-success-border)]",
  warning:
    "bg-[var(--color-warning-bg)] text-[var(--color-warning-text)] border-[var(--color-warning-border)]",
  info:
    "bg-[var(--color-info-bg)] text-[var(--color-info-text)] border-[var(--color-info-border)]",
  danger:
    "bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] border-[var(--color-danger-border)]",
  neutral:
    "bg-[var(--color-muted)] text-[var(--color-muted-foreground)] border-[var(--color-border-subtle)]",
};

const BADGE_SIZES = {
  sm: "text-[10px] px-1.5 py-0.5 rounded-[var(--radius-xs)]",
  md: "text-xs px-2 py-0.5 rounded-[var(--radius-sm)]",
  lg: "text-sm px-2.5 py-1 rounded-[var(--radius-sm)]",
};

export function Badge({
  children,
  variant = "neutral",
  size = "md",
  icon,
  className = "",
  ...props
}) {
  const variantClass = BADGE_VARIANTS[variant] || BADGE_VARIANTS.neutral;
  const sizeClass = BADGE_SIZES[size] || BADGE_SIZES.md;

  return (
    <span
      className={`inline-flex items-center gap-1 font-medium border leading-none break-anywhere select-none ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {icon && (
        <span className="shrink-0 inline-flex" aria-hidden="true">
          {icon}
        </span>
      )}
      <span>{children}</span>
    </span>
  );
}

export default Badge;
