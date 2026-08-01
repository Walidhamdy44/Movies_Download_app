import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePWA } from "../hooks/usePWA";

const DISMISS_KEY = "pwa-install-dismissed";
const DISMISS_DURATION = 7 * 24 * 60 * 60 * 1000; // 7 days

/**
 * شريط طلب تثبيت التطبيق كـ PWA
 * يظهر عندما يكون التطبيق قابلاً للتثبيت ولم يتم تثبيته بعد
 */
export default function InstallPrompt() {
  const { isInstallable, isIOS, promptInstall } = usePWA();
  const [isDismissed, setIsDismissed] = useState(true); // Start hidden
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  // Check if dismissed recently
  useEffect(() => {
    const dismissedAt = localStorage.getItem(DISMISS_KEY);
    if (dismissedAt) {
      const elapsed = Date.now() - parseInt(dismissedAt, 10);
      if (elapsed < DISMISS_DURATION) {
        setIsDismissed(true);
        return;
      }
    }
    // Show after a short delay for better UX
    const timer = setTimeout(() => {
      setIsDismissed(false);
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  // Don't show if not installable or dismissed
  if (!isInstallable || isDismissed) return null;

  const handleDismiss = () => {
    localStorage.setItem(DISMISS_KEY, Date.now().toString());
    setIsDismissed(true);
  };

  const handleInstall = async () => {
    if (isIOS) {
      setShowIOSInstructions(true);
      return;
    }

    const installed = await promptInstall();
    if (installed) {
      handleDismiss();
    }
  };

  return (
    <AnimatePresence>
      {/* iOS Instructions Modal */}
      {showIOSInstructions && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
          onClick={() => setShowIOSInstructions(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            className="glass rounded-2xl p-6 max-w-sm w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-white font-bold text-lg mb-4 text-center">
              تثبيت موفي هب على iOS
            </h3>
            <div className="space-y-4 text-slate-300 text-sm">
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
                  1
                </span>
                <p>
                  اضغط على زر المشاركة
                  <svg
                    className="w-5 h-5 inline mx-1 text-purple-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                    />
                  </svg>
                  في أسفل الشاشة
                </p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
                  2
                </span>
                <p>اختر "إضافة إلى الشاشة الرئيسية"</p>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs flex-shrink-0">
                  3
                </span>
                <p>اضغط "إضافة" للتأكيد</p>
              </div>
            </div>
            <button
              onClick={() => setShowIOSInstructions(false)}
              className="mt-6 w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl"
            >
              فهمت
            </button>
          </motion.div>
        </motion.div>
      )}

      {/* Install Banner */}
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 p-4 z-40"
      >
        <div className="max-w-md mx-auto glass rounded-2xl p-4 shadow-xl shadow-purple-500/10 border border-purple-500/20">
          <div className="flex items-start gap-4">
            {/* أيقونة التطبيق */}
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center flex-shrink-0">
              <svg
                className="w-6 h-6 text-white"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm3 2h6v4H7V5zm8 8v2h-2v-2h2zm-2-2h2v-2h-2v2zm-4 4h-2v-2h2v2zm0-4h-2v-2h2v2zM5 9V5h2v4H5zm0 2h2v2H5v-2zm0 4h2v2H5v-2z" />
              </svg>
            </div>

            {/* المحتوى */}
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-semibold text-sm">
                تثبيت موفي هب
              </h3>
              <p className="text-slate-400 text-xs mt-1">
                ثبّت التطبيق للحصول على تجربة أفضل مع دعم العمل بدون إنترنت
              </p>
            </div>

            {/* الأزرار */}
            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={handleDismiss}
                className="p-2 text-slate-400 hover:text-white transition-colors"
                aria-label="تجاهل"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
              <button
                onClick={handleInstall}
                className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm font-medium rounded-lg hover:opacity-90 transition-opacity"
              >
                تثبيت
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
