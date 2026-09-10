import { forwardRef } from "react";

export const Card = forwardRef(function Card(
  {
    children,
    as: Component = "div",
    interactive = false,
    className = "",
    ...props
  },
  ref
) {
  return (
    <Component
      ref={ref}
      data-interactive={interactive ? "true" : undefined}
      className={`bg-[var(--color-card)] text-[var(--color-card-foreground)] border border-[var(--color-card-border)] rounded-[var(--radius-lg)] p-4 sm:p-5 shadow-[var(--shadow-sm)] transition-all duration-200 ${
        interactive
          ? "cursor-pointer hover:border-[#4338ca] hover:bg-[#141416] hover:shadow-[var(--shadow-md)]"
          : ""
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
});

export const CardHeader = ({ children, className = "" }) => (
  <div className={`mb-3 flex items-center justify-between gap-3 ${className}`}>
    {children}
  </div>
);

export const CardTitle = ({ children, className = "", as: Tag = "h3" }) => (
  <Tag className={`font-semibold text-white tracking-tight text-base sm:text-lg ${className}`}>
    {children}
  </Tag>
);

export const CardDescription = ({ children, className = "" }) => (
  <p className={`text-xs sm:text-sm text-[var(--color-muted-foreground)] ${className}`}>
    {children}
  </p>
);

export const CardContent = ({ children, className = "" }) => (
  <div className={`space-y-3 ${className}`}>{children}</div>
);

export const CardFooter = ({ children, className = "" }) => (
  <div className={`mt-4 pt-3 border-t border-[var(--color-border-subtle)] flex items-center justify-between gap-3 ${className}`}>
    {children}
  </div>
);

export default Card;
