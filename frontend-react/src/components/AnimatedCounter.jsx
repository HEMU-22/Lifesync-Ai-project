import { useEffect, useState } from "react";
import { useReducedMotion } from "framer-motion";

/**
 * AnimatedCounter
 * 
 * Smoothly animates numbers from 0 (or previous value) to target value.
 * Uses requestAnimationFrame with easeOutExpo curve.
 */
export default function AnimatedCounter({ value, duration = 800, prefix = "", suffix = "" }) {
  const shouldReduceMotion = useReducedMotion();
  const target = typeof value === "number" ? value : parseFloat(value) || 0;
  const [displayValue, setDisplayValue] = useState(() => (shouldReduceMotion ? target : 0));

  useEffect(() => {
    if (shouldReduceMotion) {
      setDisplayValue(target);
      return;
    }

    let start = null;
    const startValue = 0;
    let animId;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);

      // easeOutExpo
      const eased = progress === 1 ? 1 : 1 - Math.pow(2, -10 * progress);
      const current = Math.round(startValue + (target - startValue) * eased);
      setDisplayValue(current);

      if (progress < 1) {
        animId = requestAnimationFrame(step);
      }
    };

    animId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(animId);
  }, [target, duration, shouldReduceMotion]);

  return (
    <span className="tabular-nums font-mono">
      {prefix}
      {displayValue}
      {suffix}
    </span>
  );
}
