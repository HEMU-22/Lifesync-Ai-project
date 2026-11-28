import { motion } from "framer-motion";

export default function FloatingOrb() {
  return (
    <motion.div
      animate={{
        y: [0, -20, 0],
        scale: [1, 1.08, 1],
      }}
      transition={{
        duration: 4,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="fixed bottom-10 right-10 z-50"
    >
      <div className="relative w-24 h-24">

        {/* Outer Glow */}
        <div className="absolute inset-0 rounded-full bg-cyan-400 blur-3xl opacity-50 animate-pulse"></div>

        {/* Main Orb */}
        <div className="relative w-24 h-24 rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-purple-600 flex items-center justify-center shadow-[0_0_60px_rgba(34,211,238,0.7)]">

          <span className="text-4xl">🤖</span>

        </div>

      </div>
    </motion.div>
  );
}