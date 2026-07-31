import { motion } from "framer-motion";
import Navbar from "./Navbar";
import InstallPrompt from "./InstallPrompt";

/**
 * المكون الرئيسي للتخطيط الذي يغلف جميع الصفحات
 * يتضمن شريط التنقل ومنطقة المحتوى الرئيسية
 */
export default function Layout({ children }) {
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
      <footer className="py-6 px-4 border-t border-slate-800">
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-slate-500 text-sm">
            © {new Date().getFullYear()} موفي هب. جميع الحقوق محفوظة.
          </p>
        </div>
      </footer>
    </div>
  );
}
