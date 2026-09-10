import { useState, useEffect, useRef } from "react";
import { MagnifyingGlass, X } from "@phosphor-icons/react";
import { useLanguage } from "../i18n";
import { IconButton } from "./ui/Button";

/**
 * SearchBar - Compact focal search control with 300ms debounce
 */
export default function SearchBar({
  onSearch,
  defaultValue = "",
  placeholder,
  className = "",
}) {
  const [query, setQuery] = useState(defaultValue);
  const { t } = useLanguage();
  const isFirstRender = useRef(true);
  const onSearchRef = useRef(onSearch);

  useEffect(() => {
    onSearchRef.current = onSearch;
  }, [onSearch]);

  const effectivePlaceholder = placeholder || t("home.searchPlaceholder");

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    const timer = setTimeout(() => {
      onSearchRef.current(query);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleChange = (e) => {
    setQuery(e.target.value);
  };

  const handleClear = () => {
    setQuery("");
    onSearchRef.current("");
  };

  return (
    <form
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        onSearchRef.current(query);
      }}
      className={`relative w-full max-w-xl ${className}`}
    >
      <label htmlFor="catalog-search" className="sr-only">
        {effectivePlaceholder}
      </label>

      {/* Leading Search Icon */}
      <div
        className="absolute inset-y-0 ltr:left-3.5 rtl:right-3.5 flex items-center pointer-events-none text-[var(--color-muted-foreground)]"
        aria-hidden="true"
      >
        <MagnifyingGlass size={18} />
      </div>

      {/* Input */}
      <input
        id="catalog-search"
        type="search"
        value={query}
        onChange={handleChange}
        placeholder={effectivePlaceholder}
        autoComplete="off"
        className="w-full min-h-[44px] sm:min-h-[48px] ltr:pl-10 ltr:pr-10 rtl:pr-10 rtl:pl-10 bg-[var(--color-muted)] text-[var(--color-foreground)] border border-[var(--color-border-subtle)] rounded-[var(--radius-lg)] text-sm placeholder:text-[var(--color-muted-subtle)] transition-colors focus-visible:outline-none focus-visible:border-[var(--color-accent)] focus-visible:ring-2 focus-visible:ring-[rgba(225,29,72,0.25)]"
      />

      {/* Trailing Clear Button */}
      {query && (
        <div className="absolute inset-y-0 ltr:right-1.5 rtl:left-1.5 flex items-center">
          <IconButton
            icon={<X size={16} />}
            aria-label={t("home.clearSearch")}
            size="sm"
            variant="quiet"
            onClick={handleClear}
          />
        </div>
      )}
    </form>
  );
}
