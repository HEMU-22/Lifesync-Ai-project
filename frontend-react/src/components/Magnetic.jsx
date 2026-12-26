import React, { useRef, useState, useEffect } from "react";
import { motion, useSpring, useMotionValue, useReducedMotion } from "framer-motion";

/**
 * Reusable Magnetic UI Wrapper
 * 
 * Provides physics-based magnetic attraction toward the cursor when hovering
 * or moving near interactive elements, with gentle spring-back on exit.
 *
 * @param {React.ReactNode} children - Target element to make magnetic
 * @param {number} strength - Attraction strength factor (0.1 for cards, 0.25-0.35 for buttons)
 * @param {number} maxDistance - Maximum translation distance in pixels (clamp)
 * @param {number} radius - Detection proximity radius around the center in pixels
 * @param {boolean} glow - Whether to add a subtle reactive glow sheen
 * @param {string} className - Optional container className
 * @param {boolean} disabled - Disable magnetic effect
 * @param {number} scaleOnHover - Subtle scale factor on hover (e.g. 1.02)
 */
export default function Magnetic({
  children,
  strength = 0.25,
  maxDistance = 16,
  radius = 120,
  glow = false,
  className = "",
  disabled = false,
  scaleOnHover = 1.02,
  ...props
}) {
  const ref = useRef(null);
  const shouldReduceMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  // Detect touch devices to avoid interfering with mobile scrolling
  useEffect(() => {
    const isTouch =
      "ontouchstart" in window ||
      navigator.maxTouchPoints > 0 ||
      window.matchMedia("(pointer: coarse)").matches;
    setIsTouchDevice(isTouch);
  }, []);

  // Motion values for smooth 2D displacement
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const rawGlowX = useMotionValue(50);
  const rawGlowY = useMotionValue(50);

  // Natural spring configuration: high responsiveness with slight natural bounce
  const springConfig = { stiffness: 220, damping: 18, mass: 0.35 };
  const springX = useSpring(rawX, springConfig);
  const springY = useSpring(rawY, springConfig);

  const handleMouseMove = (e) => {
    if (disabled || shouldReduceMotion || isTouchDevice || !ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distX = e.clientX - centerX;
    const distY = e.clientY - centerY;
    const distance = Math.hypot(distX, distY);

    const effectiveRadius = radius || Math.max(rect.width, rect.height) * 1.2;

    if (distance < effectiveRadius) {
      // Calculate gentle falloff so attraction is smoothest at edges
      const factor = Math.max(0, 1 - distance / effectiveRadius);
      const pullX = distX * strength * (1 + factor * 0.5);
      const pullY = distY * strength * (1 + factor * 0.5);

      // Clamp to maxDistance
      const clampedX = Math.max(-maxDistance, Math.min(maxDistance, pullX));
      const clampedY = Math.max(-maxDistance, Math.min(maxDistance, pullY));

      rawX.set(clampedX);
      rawY.set(clampedY);

      if (glow) {
        const percentX = ((e.clientX - rect.left) / rect.width) * 100;
        const percentY = ((e.clientY - rect.top) / rect.height) * 100;
        rawGlowX.set(percentX);
        rawGlowY.set(percentY);
      }
    } else {
      rawX.set(0);
      rawY.set(0);
    }
  };

  const handleMouseEnter = () => {
    if (!isTouchDevice && !disabled) {
      setIsHovered(true);
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    rawX.set(0);
    rawY.set(0);
  };

  // On touch devices, provide gentle scale and active feedback without translation
  const touchMotionProps = isTouchDevice
    ? {
        whileTap: { scale: 0.97, transition: { duration: 0.1 } },
      }
    : {
        style: {
          x: shouldReduceMotion || disabled ? 0 : springX,
          y: shouldReduceMotion || disabled ? 0 : springY,
        },
        animate: {
          scale: isHovered && !disabled && !shouldReduceMotion ? scaleOnHover : 1,
        },
        transition: {
          scale: { duration: 0.2, ease: "easeOut" },
        },
      };

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative inline-block ${className}`}
      {...touchMotionProps}
      {...props}
    >
      {children}
      {glow && isHovered && !isTouchDevice && (
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1 rounded-2xl opacity-60 blur-md transition-opacity duration-300"
          style={{
            background: `radial-gradient(120px circle at ${rawGlowX.get()}% ${rawGlowY.get()}%, rgba(56, 189, 248, 0.25), transparent 70%)`,
          }}
        />
      )}
    </motion.div>
  );
}
