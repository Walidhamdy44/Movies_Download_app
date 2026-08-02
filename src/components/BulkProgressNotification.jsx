import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

/**
 * Floating notification for bulk upload progress
 * Shows as a small fixed notification that can be expanded
 */
export default function BulkProgressNotification({
  jobId,
  onGetStatus,
  onComplete,
}) {
  const [jobStatus, setJobStatus] = useState(null);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isVisible, setIsVisible] = useState(true);
  const pollInterval = useRef(null);

  // Start polling when jobId is set
  useEffect(() => {
    if (!jobId) return;

    // Initial status
    setJobStatus({
      status: "pending",
      total: 0,
      processed: 0,
      successful: 0,
      failed: 0,
    });

    // Poll for status
    const poll = async () => {
      const status = await onGetStatus(jobId);
      if (status.success) {
        setJobStatus(status);
        if (status.status === "completed") {
          clearInterval(pollInterval.current);
          // Auto-close after 10 seconds when completed
          setTimeout(() => {
            setIsVisible(false);
            if (onComplete) onComplete();
          }, 10000);
        }
      }
    };

    poll(); // Initial poll
    pollInterval.current = setInterval(poll, 2000);

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [jobId, onGetStatus, onComplete]);

  // Calculate progress
  const progress = jobStatus?.total
    ? Math.round((jobStatus.processed / jobStatus.total) * 100)
    : 0;

  if (!jobId || !isVisible) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 100, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 100, scale: 0.9 }}
        className="fixed bottom-4 right-4 z-50"
      >
        <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl overflow-hidden min-w-[280px] max-w-[320px]">
          {/* Header */}
          <div
            className="flex items-center justify-between px-4 py-3 bg-slate-800/50 cursor-pointer"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            <div className="flex items-center gap-3">
              {jobStatus?.status === "completed" ? (
                <div className="w-8 h-8 rounded-full bg-green-500/20 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-green-400"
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
                </div>
              ) : (
                <div className="w-8 h-8 rounded-full bg-purple-500/20 flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-purple-400 animate-spin"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    />
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                    />
                  </svg>
                </div>
              )}
              <div>
                <p className="text-white text-sm font-medium">
                  {jobStatus?.status === "completed"
                    ? "اكتمل الرفع"
                    : "جاري الرفع..."}
                </p>
                <p className="text-slate-400 text-xs">
                  {jobStatus?.processed || 0} / {jobStatus?.total || 0}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-purple-400 text-sm font-medium">
                {progress}%
              </span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setIsVisible(false);
                  if (onComplete) onComplete();
                }}
                className="p-1 hover:bg-slate-700 rounded-lg transition-colors"
              >
                <svg
                  className="w-4 h-4 text-slate-400"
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
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-1 bg-slate-800">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              className={`h-full ${
                jobStatus?.status === "completed"
                  ? "bg-green-500"
                  : "bg-gradient-to-r from-purple-500 to-pink-500"
              }`}
            />
          </div>

          {/* Expanded Content */}
          <AnimatePresence>
            {isExpanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="p-4 space-y-3">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-slate-800/50 rounded-lg">
                      <p className="text-lg font-bold text-white">
                        {jobStatus?.processed || 0}
                      </p>
                      <p className="text-slate-500 text-xs">تمت معالجته</p>
                    </div>
                    <div className="text-center p-2 bg-green-500/10 rounded-lg border border-green-500/20">
                      <p className="text-lg font-bold text-green-400">
                        {jobStatus?.successful || 0}
                      </p>
                      <p className="text-slate-500 text-xs">نجح</p>
                    </div>
                    <div className="text-center p-2 bg-red-500/10 rounded-lg border border-red-500/20">
                      <p className="text-lg font-bold text-red-400">
                        {jobStatus?.failed || 0}
                      </p>
                      <p className="text-slate-500 text-xs">فشل</p>
                    </div>
                  </div>

                  {/* Recent Results */}
                  {jobStatus?.results?.length > 0 && (
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {jobStatus.results.slice(-3).map((result, index) => (
                        <div
                          key={index}
                          className={`p-2 rounded-lg text-xs flex items-center gap-2 ${
                            result.success
                              ? "bg-green-500/10 text-green-300"
                              : "bg-red-500/10 text-red-300"
                          }`}
                        >
                          {result.success ? (
                            <svg
                              className="w-3 h-3 flex-shrink-0"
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
                              className="w-3 h-3 flex-shrink-0"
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
                          <span className="truncate">
                            {result.title || result.url}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
