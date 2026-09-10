import { useState, useCallback, useRef, useEffect } from "react";
import { CheckCircle, WarningCircle, Info, X } from "@phosphor-icons/react";
import { ToastContext } from "../context/ToastContext";

/**
 * Toast Notification System - Midnight Film Index
 * Single live region, pause on hover/focus, visible dismiss, logical placement
 */
function ToastItem({ id, message, type, onClose, duration = 4000 }) {
  const timerRef = useRef(null);
  const startTimeRef = useRef(0);
  const remainingTimeRef = useRef(duration);

  const startTimer = useCallback(() => {
    if (duration <= 0) return;
    startTimeRef.current = Date.now();
    timerRef.current = setTimeout(() => {
      onClose(id);
    }, remainingTimeRef.current);
  }, [duration, id, onClose]);

  const pauseTimer = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
      const elapsed = Date.now() - startTimeRef.current;
      remainingTimeRef.current = Math.max(500, remainingTimeRef.current - elapsed);
    }
  }, []);

  // Mount timer
  useEffect(() => {
    startTimer();
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [startTimer]);

  const icons = {
    success: <CheckCircle size={18} className="text-[var(--color-success-text)] shrink-0" weight="fill" />,
    error: <WarningCircle size={18} className="text-[var(--color-danger-text)] shrink-0" weight="fill" />,
    warning: <WarningCircle size={18} className="text-[var(--color-warning-text)] shrink-0" weight="fill" />,
    info: <Info size={18} className="text-[#c7d2fe] shrink-0" weight="fill" />,
  };

  const borderStyles = {
    success: "border-[var(--color-success-border)]",
    error: "border-[var(--color-danger-border)]",
    warning: "border-[var(--color-warning-border)]",
    info: "border-[var(--color-card-border)]",
  };

  return (
    <div
      role={type === "error" ? "alert" : "status"}
      onMouseEnter={pauseTimer}
      onMouseLeave={startTimer}
      onFocus={pauseTimer}
      onBlur={startTimer}
      tabIndex={0}
      className={`flex items-center justify-between gap-3 px-3.5 py-3 rounded-[var(--radius-lg)] bg-[var(--color-card)] border ${
        borderStyles[type] || borderStyles.info
      } shadow-[var(--shadow-xl)] min-w-[260px] max-w-sm text-xs sm:text-sm text-white focus:outline-none focus:ring-1 focus:ring-white transition-all`}
    >
      <div className="flex items-center gap-2.5 min-w-0">
        {icons[type] || icons.info}
        <p className="truncate leading-snug">{message}</p>
      </div>

      <button
        type="button"
        onClick={() => onClose(id)}
        className="p-1 rounded-[var(--radius-xs)] text-[var(--color-muted-foreground)] hover:text-white transition-colors cursor-pointer shrink-0"
        aria-label="Dismiss notification"
      >
        <X size={14} aria-hidden="true" />
      </button>
    </div>
  );
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (message, type = "info", duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, type, duration }]);
      return id;
    },
    [],
  );

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}

      {/* Toast Region - fixed at bottom inline-start */}
      <div
        className="fixed bottom-5 ltr:left-5 rtl:right-5 z-50 flex flex-col gap-2 pointer-events-auto"
        aria-live="polite"
        aria-atomic="false"
      >
        {toasts.map((toast) => (
          <ToastItem
            key={toast.id}
            id={toast.id}
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={removeToast}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export default ToastProvider;
