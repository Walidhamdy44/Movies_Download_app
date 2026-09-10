import { forwardRef, useState, useId } from "react";
import { Eye, EyeSlash } from "@phosphor-icons/react";

export function Field({
  id: customId,
  label,
  hint,
  error,
  required = false,
  children,
  className = "",
}) {
  const generatedId = useId();
  const id = customId || generatedId;
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      {label && (
        <label
          htmlFor={id}
          className="text-xs sm:text-sm font-medium text-[var(--color-foreground)] flex items-center gap-1"
        >
          <span>{label}</span>
          {required && (
            <span className="text-[var(--color-accent)]" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}

      {/* Render children passing id, aria-describedby, aria-invalid if function or clone */}
      {typeof children === "function"
        ? children({ id, hintId, errorId, hasError: Boolean(error) })
        : children}

      {hint && !error && (
        <p id={hintId} className="text-xs text-[var(--color-muted-foreground)]">
          {hint}
        </p>
      )}

      {error && (
        <p
          id={errorId}
          role="alert"
          className="text-xs text-[var(--color-danger-text)] font-medium flex items-center gap-1"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export const Input = forwardRef(function Input(
  {
    type = "text",
    className = "",
    error,
    disabled = false,
    showPasswordToggle = true,
    ...props
  },
  ref
) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";
  const effectiveType = isPassword && showPassword ? "text" : type;

  return (
    <div className="relative w-full">
      <input
        ref={ref}
        type={effectiveType}
        disabled={disabled}
        aria-invalid={error ? "true" : undefined}
        className={`w-full min-h-[44px] px-3.5 py-2.5 bg-[var(--color-muted)] text-[var(--color-foreground)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] text-sm placeholder:text-[var(--color-muted-subtle)] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[var(--color-accent)] focus-visible:ring-2 focus-visible:ring-[rgba(225,29,72,0.25)] disabled:opacity-50 disabled:cursor-not-allowed ${
          error ? "border-[var(--color-danger)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[rgba(239,68,68,0.25)]" : ""
        } ${isPassword && showPasswordToggle ? "ltr:pr-11 rtl:pl-11" : ""} ${className}`}
        {...props}
      />
      {isPassword && showPasswordToggle && (
        <button
          type="button"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? "Hide password" : "Show password"}
          className="absolute inset-y-0 ltr:right-0 rtl:left-0 flex items-center px-3 text-[var(--color-muted-foreground)] hover:text-white transition-colors cursor-pointer"
        >
          {showPassword ? (
            <EyeSlash size={18} aria-hidden="true" />
          ) : (
            <Eye size={18} aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
});

export const Textarea = forwardRef(function Textarea(
  { className = "", error, disabled = false, rows = 3, ...props },
  ref
) {
  return (
    <textarea
      ref={ref}
      rows={rows}
      disabled={disabled}
      aria-invalid={error ? "true" : undefined}
      className={`w-full px-3.5 py-2.5 bg-[var(--color-muted)] text-[var(--color-foreground)] border border-[var(--color-border-subtle)] rounded-[var(--radius-md)] text-sm placeholder:text-[var(--color-muted-subtle)] transition-colors duration-150 focus-visible:outline-none focus-visible:border-[var(--color-accent)] focus-visible:ring-2 focus-visible:ring-[rgba(225,29,72,0.25)] disabled:opacity-50 disabled:cursor-not-allowed resize-y ${
        error ? "border-[var(--color-danger)] focus-visible:border-[var(--color-danger)] focus-visible:ring-[rgba(239,68,68,0.25)]" : ""
      } ${className}`}
      {...props}
    />
  );
});

export default Input;
