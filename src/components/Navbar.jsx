import { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Translate, SignOut, List, X } from "@phosphor-icons/react";
import { useAuth } from "../hooks/useAuth";
import { useLanguage } from "../i18n";

/**
 * Navigation masthead - Midnight Film Index
 * High-contrast, OLED cinema dark, accessible bilingual navigation
 */
export default function Navbar() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  const [prevLocationKey, setPrevLocationKey] = useState(location.key);
  if (location.key !== prevLocationKey) {
    setPrevLocationKey(location.key);
    setIsMobileMenuOpen(false);
  }

  const { authenticated, logout, user } = useAuth();
  const { t, language, toggleLanguage, isRTL } = useLanguage();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 12);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navLinks = [
    { to: "/", label: t("nav.home") },
    ...(authenticated ? [{ to: "/dashboard", label: t("nav.dashboard") }] : []),
    ...(!authenticated ? [{ to: "/admin", label: t("nav.login") }] : []),
  ];

  return (
    <header
      className={`fixed top-0 inset-x-0 z-[var(--z-header)] transition-colors duration-200 ${
        isScrolled
          ? "bg-black/95 border-b border-[var(--color-border-subtle)] shadow-[var(--shadow-md)] backdrop-blur-md"
          : "bg-black/80 border-b border-white/5 backdrop-blur-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14 sm:h-16">
          {/* Brand */}
          <Link
            to="/"
            className="flex items-center gap-2.5 group select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] focus-visible:ring-offset-2 focus-visible:ring-offset-black rounded-[var(--radius-sm)]"
            aria-label={t("appName")}
          >
            <div className="relative w-8 h-8 sm:w-9 sm:h-9 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 48 48" className="w-full h-full" aria-hidden="true">
                <circle cx="24" cy="24" r="22" fill="#0F0F23" stroke="#312E81" strokeWidth="2" />
                <circle cx="24" cy="24" r="16" fill="#000000" />
                <path d="M21 16 L21 32 L33 24 Z" fill="#E11D48" />
                <circle cx="24" cy="6" r="2" fill="#E11D48" />
                <circle cx="24" cy="42" r="2" fill="#E11D48" />
                <circle cx="6" cy="24" r="2" fill="#E11D48" />
                <circle cx="42" cy="24" r="2" fill="#E11D48" />
              </svg>
            </div>
            <span className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Any<span className="text-[var(--color-accent)]">Movie</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden sm:flex items-center gap-1.5" aria-label="Main navigation">
            {navLinks.map((link) => {
              const isCurrent = location.pathname === link.to;
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  aria-current={isCurrent ? "page" : undefined}
                  className={`px-3 py-1.5 text-sm font-medium rounded-[var(--radius-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] ${
                    isCurrent
                      ? "text-white bg-[rgba(255,255,255,0.08)] border border-[rgba(255,255,255,0.12)]"
                      : "text-[var(--color-muted-foreground)] hover:text-white hover:bg-[rgba(255,255,255,0.04)]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}

            <div className="h-4 w-px bg-[var(--color-border-subtle)] mx-2" aria-hidden="true" />

            {/* Language Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={language === "en" ? t("language.switchToAr") : t("language.switchToEn")}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs sm:text-sm font-medium text-[var(--color-muted-foreground)] hover:text-white rounded-[var(--radius-md)] border border-transparent hover:border-[var(--color-border-subtle)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] cursor-pointer"
            >
              <Translate size={16} aria-hidden="true" />
              <span>{language === "en" ? "العربية" : "English"}</span>
            </button>

            {authenticated && (
              <div className="flex items-center gap-2 ltr:ml-2 rtl:mr-2">
                <span className="text-xs text-[var(--color-muted-foreground)] tabular-nums px-2 py-1 bg-[var(--color-muted)] rounded-[var(--radius-sm)] border border-[var(--color-border-subtle)] max-w-[120px] truncate">
                  {user?.username || t("dashboard.admin")}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[var(--color-muted-foreground)] hover:text-[var(--color-danger-text)] rounded-[var(--radius-md)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] cursor-pointer"
                >
                  <SignOut size={16} aria-hidden="true" />
                  <span>{t("nav.logout")}</span>
                </button>
              </div>
            )}
          </nav>

          {/* Mobile Navigation Controls */}
          <div className="flex items-center gap-1 sm:hidden">
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={language === "en" ? t("language.switchToAr") : t("language.switchToEn")}
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-xs font-semibold text-[var(--color-muted-foreground)] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] rounded-[var(--radius-md)] cursor-pointer"
            >
              <Translate size={18} aria-hidden="true" className="inline ltr:mr-1 rtl:ml-1" />
              <span>{language === "en" ? "عربي" : "EN"}</span>
            </button>

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              aria-label={isMobileMenuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-navigation"
              className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[var(--color-muted-foreground)] hover:text-white rounded-[var(--radius-md)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-ring)] cursor-pointer"
            >
              {isMobileMenuOpen ? (
                <X size={22} aria-hidden="true" />
              ) : (
                <List size={22} aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.15 }}
            className="sm:hidden bg-[#0c0c0d] border-t border-[var(--color-border-subtle)] overflow-hidden"
          >
            <div className="px-4 py-3 space-y-1">
              {navLinks.map((link) => {
                const isCurrent = location.pathname === link.to;
                return (
                  <Link
                    key={link.to}
                    to={link.to}
                    aria-current={isCurrent ? "page" : undefined}
                    onClick={() => setIsMobileMenuOpen(false)}
                    className={`flex items-center min-h-[44px] px-3.5 rounded-[var(--radius-md)] text-sm font-medium transition-colors ${
                      isCurrent
                        ? "bg-[rgba(225,29,72,0.15)] text-[var(--color-foreground)] border border-[rgba(225,29,72,0.3)]"
                        : "text-[var(--color-muted-foreground)] hover:bg-[#181818] hover:text-white"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {authenticated && (
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    logout();
                  }}
                  className={`w-full flex items-center gap-2 min-h-[44px] px-3.5 rounded-[var(--radius-md)] text-sm font-medium text-[var(--color-muted-foreground)] hover:bg-[#181818] hover:text-[var(--color-danger-text)] transition-colors ${
                    isRTL ? "text-right" : "text-left"
                  }`}
                >
                  <SignOut size={18} aria-hidden="true" />
                  <span>{t("nav.logout")}</span>
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
