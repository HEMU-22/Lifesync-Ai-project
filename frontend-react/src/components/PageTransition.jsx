import { motion, useReducedMotion } from "framer-motion";

/**
 * Premium Page Transition Wrapper
 * 
 * Inspired by Linear and Stripe UI motion design:
 * - Subtle fade and 6px vertical slide
 * - Zero layout shift or flashing
 * - Automatically disables translation when prefers-reduced-motion is active
 */
export default function PageTransition({ children, className = "" }) {
  const shouldReduceMotion = useReducedMotion();

  const variants = {
    initial: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : 8,
      scale: shouldReduceMotion ? 1 : 0.995,
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.28,
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
      },
    },
    exit: {
      opacity: 0,
      y: shouldReduceMotion ? 0 : -6,
      transition: {
        duration: 0.18,
        ease: [0.7, 0, 0.84, 0], // easeInExpo
      },
    },
  };

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`w-full min-h-full ${className}`}
    >
      {children}
    </motion.div>
  );
}
