import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Modal from "./Modal";

/**
 * Bulk Upload Modal - Add multiple movies at once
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
  const [jobId, setJobId] = useState(null);
  const [jobStatus, setJobStatus] = useState(null);
  const pollInterval = useRef(null);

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
      setJobId(result.job_id);
      setJobStatus({
        status: "pending",
        total: result.total,
        processed: 0,
        successful: 0,
        failed: 0,
      });
      // Start polling for status
      startPolling(result.job_id);
    }
    setIsSubmitting(false);
  };

  // Poll for job status
  const startPolling = (id) => {
    pollInterval.current = setInterval(async () => {
      const status = await onGetStatus(id);
      if (status.success) {
        setJobStatus(status);
        if (status.status === "completed") {
          clearInterval(pollInterval.current);
        }
      }
    }, 2000);
  };

  // Cleanup polling on unmount or close
  useEffect(() => {
    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, []);

  // Reset state when modal closes
  const handleClose = () => {
    if (pollInterval.current) {
      clearInterval(pollInterval.current);
    }
    setUrls("");
    setJobId(null);
    setJobStatus(null);
    onClose();
  };

  // Calculate progress percentage
  const progress = jobStatus
    ? Math.round((jobStatus.processed / jobStatus.total) * 100)
    : 0;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="إضافة أفلام بالجملة"
      size="lg"
    >
      <div className="space-y-6">
        {!jobId ? (
          // Input Form
          <>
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
                    • سيتم استخراج معلومات الفيلم (الاسم، الصورة، السنة) من كل
                    رابط
                  </p>
                  <p>• الحد الأقصى 500 رابط في المرة الواحدة</p>
                  <p>• قد تستغرق العملية عدة دقائق حسب عدد الروابط</p>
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
          </>
        ) : (
          // Progress View
          <div className="space-y-6">
            {/* Progress Bar */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-slate-300 text-sm">
                  {jobStatus?.status === "completed"
                    ? "اكتمل"
                    : "جاري المعالجة..."}
                </span>
                <span className="text-purple-400 text-sm font-medium">
                  {progress}%
                </span>
              </div>
              <div className="h-3 bg-slate-800 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progress}%` }}
                  className="h-full bg-gradient-to-r from-purple-500 to-pink-500"
                />
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="text-center p-4 bg-slate-800/50 rounded-xl">
                <p className="text-2xl font-bold text-white">
                  {jobStatus?.processed || 0}
                </p>
                <p className="text-slate-500 text-xs mt-1">تمت معالجته</p>
              </div>
              <div className="text-center p-4 bg-green-500/10 rounded-xl border border-green-500/20">
                <p className="text-2xl font-bold text-green-400">
                  {jobStatus?.successful || 0}
                </p>
                <p className="text-slate-500 text-xs mt-1">نجح</p>
              </div>
              <div className="text-center p-4 bg-red-500/10 rounded-xl border border-red-500/20">
                <p className="text-2xl font-bold text-red-400">
                  {jobStatus?.failed || 0}
                </p>
                <p className="text-slate-500 text-xs mt-1">فشل</p>
              </div>
            </div>

            {/* Results List */}
            {jobStatus?.results?.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2">
                <AnimatePresence>
                  {jobStatus.results.map((result, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`p-3 rounded-lg text-sm flex items-center gap-3 ${
                        result.success
                          ? "bg-green-500/10 border border-green-500/20"
                          : "bg-red-500/10 border border-red-500/20"
                      }`}
                    >
                      {result.success ? (
                        <svg
                          className="w-5 h-5 text-green-400 flex-shrink-0"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      ) : (
                        <svg
                          className="w-5 h-5 text-red-400 flex-shrink-0"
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
                      )}
                      <div className="flex-1 min-w-0">
                        <p
                          className={`truncate ${result.success ? "text-green-300" : "text-red-300"}`}
                        >
                          {result.title || result.url}
                        </p>
                        {result.error && (
                          <p className="text-red-400 text-xs truncate">
                            {result.error}
                          </p>
                        )}
                        {result.links_extracted && (
                          <p className="text-green-400 text-xs">
                            {result.links_extracted} روابط تحميل
                          </p>
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Done Button */}
            {jobStatus?.status === "completed" && (
              <div className="flex justify-end pt-4 border-t border-slate-700">
                <button
                  onClick={handleClose}
                  className="px-6 py-2 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-medium rounded-xl hover:opacity-90 transition-opacity"
                >
                  تم
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
