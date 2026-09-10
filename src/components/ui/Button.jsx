import { forwardRef } from "react";

const VARIANTS = {
  primary:
    "bg-[var(--color-accent)] text-white hover:bg-[var(--color-accent-hover)] active:opacity-90 border-transparent shadow-[var(--shadow-sm)]",
  secondary:
    "bg-[var(--color-muted)] text-[var(--color-foreground)] border-[var(--color-border-subtle)] hover:border-[var(--color-border)] hover:bg-[#202024]",
  quiet:
    "bg-transparent text-[var(--color-muted-foreground)] hover:text-white hover:bg-[rgba(255,255,255,0.06)] border-transparent",
  danger:
    "bg-[var(--color-danger)] text-white hover:bg-[#dc2626] active:opacity-90 border-transparent shadow-[var(--shadow-sm)]",
};

const SIZES = {
  sm: "h-9 px-3 text-xs gap-1.5 rounded-[var(--radius-sm)]",
  md: "h-11 px-4 text-sm gap-2 rounded-[var(--radius-md)]",
  lg: "h-12 px-6 text-base gap-2.5 rounded-[var(--radius-md)]",
};

export const Button = forwardRef(function Button(
  {
    children,
    variant = "secondary",
    size = "md",
    className = "",
    disabled = false,
    isLoading = false,
    type = "button",
    icon,
    ...props
  },
  ref
) {
  const variantClass = VARIANTS[variant] || VARIANTS.secondary;
  const sizeClass = SIZES[size] || SIZES.md;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || isLoading}
      aria-busy={isLoading ? "true" : undefined}
      className={`inline-flex items-center justify-center font-medium border transition-colors duration-150 select-none cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 min-h-[40px] sm:min-h-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span
          className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
      ) : (
        icon && <span className="inline-flex shrink-0" aria-hidden="true">{icon}</span>
      )}
      <span>{children}</span>
    </button>
  );
});

export const IconButton = forwardRef(function IconButton(
  {
    icon,
    "aria-label": ariaLabel,
    variant = "quiet",
    size = "md",
    className = "",
    disabled = false,
    isLoading = false,
    type = "button",
    ...props
  },
  ref
) {
  const variantClass = VARIANTS[variant] || VARIANTS.quiet;
  const sizeMap = {
    sm: "w-9 h-9 min-w-[36px] p-1.5 rounded-[var(--radius-sm)]",
    md: "w-11 h-11 min-w-[44px] p-2.5 rounded-[var(--radius-md)]",
    lg: "w-12 h-12 min-w-[48px] p-3 rounded-[var(--radius-md)]",
  };
  const sizeClass = sizeMap[size] || sizeMap.md;

  return (
    <button
      ref={ref}
      type={type}
      aria-label={ariaLabel}
      disabled={disabled || isLoading}
      aria-busy={isLoading ? "true" : undefined}
      className={`inline-flex items-center justify-center border transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black ${variantClass} ${sizeClass} ${className}`}
      {...props}
    >
      {isLoading ? (
        <span
          className="inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin"
          aria-hidden="true"
        />
      ) : (
        <span className="inline-flex shrink-0 text-current" aria-hidden="true">
          {icon}
        </span>
      )}
    </button>
  );
});

export default Button;
