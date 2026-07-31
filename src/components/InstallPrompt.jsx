import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePWA } from "../hooks/usePWA";

/**
 * شريط طلب تثبيت التطبيق كـ PWA
 * يظهر عندما يكون التطبيق قابلاً للتثبيت ولم يتم تثبيته بعد
 */
export default function InstallPrompt() {
  const { isInstallable, promptInstall } = usePWA();
  const [isDismissed, setIsDismissed] = useState(false);

  // لا تعرض إذا لم يكن قابلاً للتثبيت أو تم تجاهله
  if (!isInstallable || isDismissed) return null;

  const handleInstall = async () => {
    const installed = await promptInstall();
    if (installed) {
      setIsDismissed(true);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 100, opacity: 0 }}
        className="fixed bottom-0 left-0 right-0 p-4 z-40"
      >
        <div className="max-w-md mx-auto glass rounded-2xl p-4 shadow-xl shadow-purple-500/10">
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
                onClick={() => setIsDismissed(true)}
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
