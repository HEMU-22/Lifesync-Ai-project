import React from "react";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

/**
 * Premium Button Component
 * 
 * Inspired by Linear & Stripe:
 * - Spring-like press and hover micro-interactions
 * - Accessible focus rings
 * - Automatic loading state & duplicate submission prevention
 */
export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  onClick,
  type = "button",
  ...props
}) {
  const baseStyles =
    "relative inline-flex items-center justify-center font-semibold rounded-2xl transition-colors duration-150 outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950 disabled:opacity-50 disabled:pointer-events-none cursor-pointer";

  const sizeStyles = {
    sm: "px-3.5 py-1.5 text-xs gap-1.5",
    md: "px-5 py-2.5 text-sm gap-2",
    lg: "px-6 py-3.5 text-base gap-2.5",
  };

  const variantStyles = {
    primary:
      "bg-gradient-to-r from-cyan-400 to-sky-500 text-slate-950 shadow-[0_8px_25px_rgba(34,211,238,0.35)] hover:shadow-[0_12px_35px_rgba(34,211,238,0.5)]",
    secondary:
      "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_8px_25px_rgba(79,70,229,0.35)] hover:shadow-[0_12px_35px_rgba(79,70,229,0.5)]",
    gradient:
      "bg-gradient-to-r from-cyan-400 via-sky-500 to-violet-500 text-white shadow-[0_8px_30px_rgba(56,189,248,0.35)] hover:shadow-[0_10px_40px_rgba(139,92,246,0.45)]",
    outline:
      "border border-white/20 bg-white/[0.04] text-white hover:bg-white/[0.09] hover:border-white/35 backdrop-blur-md",
    ghost:
      "text-slate-300 hover:text-white hover:bg-white/[0.06]",
    danger:
      "bg-rose-600 hover:bg-rose-500 text-white shadow-[0_8px_25px_rgba(244,63,94,0.35)]",
  };

  return (
    <motion.button
      type={type}
      whileHover={disabled || loading ? undefined : { scale: 1.02, y: -1 }}
      whileTap={disabled || loading ? undefined : { scale: 0.97 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
      onClick={loading || disabled ? undefined : onClick}
      disabled={disabled || loading}
      className={`${baseStyles} ${sizeStyles[size] || sizeStyles.md} ${
        variantStyles[variant] || variantStyles.primary
      } ${className}`}
      {...props}
    >
      {loading && (
        <Loader2 className="h-4 w-4 animate-spin text-current shrink-0" />
      )}
      <span className={loading ? "opacity-80" : ""}>{children}</span>
    </motion.button>
  );
}
