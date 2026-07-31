import { motion } from "framer-motion";

/**
 * Animated loading spinner component
 * @param {string} size - Size variant: 'sm', 'md', 'lg'
 */
export default function LoadingSpinner({ size = "md" }) {
  const sizes = {
    sm: "w-5 h-5",
    md: "w-8 h-8",
    lg: "w-12 h-12",
  };

  return (
    <div
      className="flex items-center justify-center"
      role="status"
      aria-label="Loading"
    >
      <motion.div
        className={`${sizes[size]} border-3 border-purple-500/30 border-t-purple-500 rounded-full`}
        animate={{ rotate: 360 }}
        transition={{
          duration: 1,
          repeat: Infinity,
          ease: "linear",
        }}
      />
      <span className="sr-only">Loading...</span>
    </div>
  );
}
