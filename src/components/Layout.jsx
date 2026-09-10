import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "./Navbar";
import InstallPrompt from "./InstallPrompt";
import { useLanguage } from "../i18n";

/**
 * Shell Layout - 100dvh, skip-link, route focus management, and restrained footer
 */
export default function Layout({ children }) {
  const { t } = useLanguage();
  const location = useLocation();
  const mainRef = useRef(null);

  // Focus management on route changes
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.focus({ preventScroll: true });
    }
  }, [location.pathname]);

  return (
    <div className="min-h-[100dvh] bg-[var(--color-background)] text-[var(--color-foreground)] flex flex-col selection:bg-[var(--color-accent)] selection:text-white">
      {/* Skip to Content */}
      <a href="#main-content" className="skip-link">
        {t("nav.skipToContent")}
      </a>

      {/* Main Header Masthead */}
      <Navbar />

      {/* Main Content Area */}
      <main
        id="main-content"
        ref={mainRef}
        tabIndex={-1}
        className="flex-1 pt-14 sm:pt-16 outline-none focus:outline-none flex flex-col"
      >
        {children}
      </main>

      {/* Non-blocking PWA install prompt */}
      <InstallPrompt />

      {/* Editorial Footer */}
      <footer className="py-6 sm:py-8 px-4 border-t border-[var(--color-border-subtle)] bg-[#050508] mt-auto">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
            {/* Logo & Brand */}
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 shrink-0" aria-hidden="true">
                <svg viewBox="0 0 48 48" className="w-full h-full">
                  <circle cx="24" cy="24" r="22" fill="#0F0F23" stroke="#312E81" strokeWidth="2" />
                  <circle cx="24" cy="24" r="16" fill="#000000" />
                  <path d="M21 16 L21 32 L33 24 Z" fill="#E11D48" />
                </svg>
              </div>
              <span className="font-semibold text-white tracking-tight">
                Any<span className="text-[var(--color-accent)]">Movie</span>
              </span>
            </div>

            {/* Copyright */}
            <p className="text-[var(--color-muted-foreground)] text-center">
              © {new Date().getFullYear()} AnyMovie. {t("footer.rights")}.
            </p>

            {/* Factual Disclaimer */}
            <p className="text-[var(--color-muted-subtle)] text-xs text-center sm:text-right">
              {t("footer.disclaimer")}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
