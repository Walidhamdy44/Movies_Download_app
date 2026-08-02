import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./Modal";

/**
 * Bulk Upload Modal - Add multiple movies at once
 * Progress is shown in the BulkProgressNotification component
 */
export default function BulkUploadModal({
  isOpen,
  onClose,
  onSubmit,
  onGetStatus,
}) {
  const [urls, setUrls] = useState("");
  const [autoExtract, setAutoExtract] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Parse URLs from textarea
  const parseUrls = () => {
    return urls
      .split("\n")
      .map((url) => url.trim())
      .filter((url) => url.length > 0 && url.startsWith("http"));
  };

  const urlCount = parseUrls().length;

  // Handle submit
  const handleSubmit = async () => {
    const urlList = parseUrls();
    if (urlList.length === 0) return;

    setIsSubmitting(true);
    const result = await onSubmit(urlList, autoExtract);

    if (result.success) {
      // Close modal and let the parent handle the floating notification
      setUrls("");
      setIsSubmitting(false);
      onClose();
    } else {
      setIsSubmitting(false);
    }
  };

  // Reset state when modal closes
  const handleClose = () => {
    setUrls("");
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="إضافة أفلام بالجملة"
      size="lg"
    >
      <div className="space-y-6">
        {/* Input Form */}
        <div>
          <label className="block text-slate-300 text-sm font-medium mb-2">
            روابط الأفلام (رابط واحد في كل سطر)
          </label>
          <textarea
            value={urls}
            onChange={(e) => setUrls(e.target.value)}
            placeholder="https://example.com/movie1&#10;https://example.com/movie2&#10;https://example.com/movie3"
            className="w-full h-48 px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none font-mono text-sm"
            dir="ltr"
          />
          <p className="text-slate-500 text-xs mt-2">
            {urlCount > 0 ? (
              <span className="text-purple-400">{urlCount} رابط صالح</span>
            ) : (
              "أدخل روابط صفحات الأفلام، رابط واحد في كل سطر"
            )}
          </p>
        </div>

        {/* Options */}
        <div className="flex items-center gap-3">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={autoExtract}
              onChange={(e) => setAutoExtract(e.target.checked)}
              className="w-4 h-4 rounded border-slate-600 bg-slate-800 text-purple-500 focus:ring-purple-500"
            />
            <span className="text-slate-300 text-sm">
              استخراج روابط التحميل تلقائياً
            </span>
          </label>
        </div>

        {/* Info */}
        <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-purple-400 mt-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div className="text-sm text-slate-400">
              <p>
                • سيتم استخراج معلومات الفيلم (الاسم، الصورة، السنة) من كل رابط
              </p>
              <p>• الحد الأقصى 500 رابط في المرة الواحدة</p>
              <p>• قد تستغرق العملية عدة دقائق حسب عدد الروابط</p>
              <p>• ستظهر حالة الرفع في إشعار عائم على الشاشة</p>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-700">
          <button
            onClick={handleClose}
            className="px-4 py-2 text-slate-400 hover:text-white transition-colors"
          >
            إلغاء
          </button>
          <button
            onClick={handleSubmit}
            disabled={urlCount === 0 || isSubmitting}
            className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            {isSubmitting ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                جاري البدء...
              </>
            ) : (
              <>
                <svg
                  className="w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"
                  />
                </svg>
                بدء الرفع ({urlCount})
              </>
            )}
          </button>
        </div>
      </div>
    </Modal>
  );
}
