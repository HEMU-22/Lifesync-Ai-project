import { motion } from "framer-motion";

/**
 * Skeleton Loader Component
 * 
 * Shimmering skeleton placeholders inspired by Linear and Stripe:
 * - Fluid gradient shimmer animation
 * - Configurable shapes (card, text, avatar, button)
 */
export function Skeleton({ className = "", rounded = "rounded-xl" }) {
  return (
    <div
      className={`relative overflow-hidden bg-slate-800/40 border border-white/[0.04] ${rounded} ${className}`}
    >
      <motion.div
        aria-hidden="true"
        className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/[0.07] to-transparent"
        animate={{ translateX: ["-100%", "100%"] }}
        transition={{
          repeat: Infinity,
          duration: 1.6,
          ease: "easeInOut",
        }}
      />
    </div>
  );
}

/**
 * Skeleton Card for KPI / Dashboard sections
 */
export function SkeletonCard({ className = "" }) {
  return (
    <div className={`rounded-3xl border border-white/[0.08] bg-white/[0.035] p-5 backdrop-blur-xl ${className}`}>
      <div className="flex items-center gap-3 mb-4">
        <Skeleton className="h-10 w-10 shrink-0" rounded="rounded-xl" />
        <div className="space-y-1.5 flex-1">
          <Skeleton className="h-4 w-1/3" rounded="rounded-md" />
          <Skeleton className="h-3 w-1/2" rounded="rounded-md" />
        </div>
      </div>
      <div className="space-y-2 mt-4">
        <Skeleton className="h-12 w-full" rounded="rounded-2xl" />
        <Skeleton className="h-12 w-full" rounded="rounded-2xl" />
      </div>
    </div>
  );
}

/**
 * Skeleton Grid for notes or study materials
 */
export function SkeletonGrid({ count = 4, className = "grid gap-4 sm:grid-cols-2" }) {
  return (
    <div className={className}>
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5 backdrop-blur-xl space-y-3"
        >
          <div className="flex items-center justify-between">
            <Skeleton className="h-4 w-20" rounded="rounded-md" />
            <Skeleton className="h-6 w-6" rounded="rounded-lg" />
          </div>
          <Skeleton className="h-5 w-3/4" rounded="rounded-md" />
          <Skeleton className="h-14 w-full" rounded="rounded-xl" />
          <div className="flex items-center justify-between pt-2">
            <Skeleton className="h-3 w-16" rounded="rounded-md" />
            <Skeleton className="h-4 w-4" rounded="rounded-md" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default Skeleton;
