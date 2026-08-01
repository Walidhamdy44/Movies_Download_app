import { motion } from "framer-motion";
import Navbar from "./Navbar";
import InstallPrompt from "./InstallPrompt";
import { useLanguage } from "../i18n";

/**
 * المكون الرئيسي للتخطيط الذي يغلف جميع الصفحات
 * يتضمن شريط التنقل ومنطقة المحتوى الرئيسية
 */
export default function Layout({ children }) {
  const { t, isRTL } = useLanguage();

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col">
      <Navbar />

      {/* المحتوى الرئيسي مع انتقالات الصفحات */}
      <motion.main
        className="flex-1 pt-16 sm:pt-20"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        {children}
      </motion.main>

      {/* رسالة تثبيت التطبيق */}
      <InstallPrompt />

      {/* التذييل */}
      <footer className="py-8 px-4 border-t border-slate-800/50 bg-slate-900/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3">
              <div className="w-8 h-8">
                <svg viewBox="0 0 48 48" className="w-full h-full">
                  <defs>
                    <linearGradient
                      id="footerGradient"
                      x1="0%"
                      y1="0%"
                      x2="100%"
                      y2="100%"
                    >
                      <stop offset="0%" stopColor="#a855f7" />
                      <stop offset="100%" stopColor="#ec4899" />
                    </linearGradient>
                  </defs>
                  <circle
                    cx="24"
                    cy="24"
                    r="22"
                    fill="url(#footerGradient)"
                    opacity="0.8"
                  />
                  <circle cx="24" cy="24" r="17" fill="#0f172a" />
                  <path
                    d="M20 15 L20 33 L35 24 Z"
                    fill="url(#footerGradient)"
                  />
                </svg>
              </div>
              <span className="text-lg font-bold text-white">
                Any<span className="text-purple-400">Movie</span>
              </span>
            </div>

            {/* Copyright */}
            <p className="text-slate-500 text-sm text-center">
              © {new Date().getFullYear()} AnyMovie. {t("footer.rights")}.
            </p>

            {/* Disclaimer */}
            <p className="text-slate-600 text-xs">{t("footer.disclaimer")}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
