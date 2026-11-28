import { motion } from "framer-motion";

function AnimatedBackground() {
  return (
    <div className="fixed inset-0 overflow-hidden z-0">

      {/* Background */}
      <div className="absolute inset-0 bg-[#050816]" />

      {/* Purple Glow */}
      <motion.div
        animate={{
          x: [0, 120, -80, 0],
          y: [0, -120, 80, 0],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute w-[500px] h-[500px] rounded-full blur-[140px]
        bg-purple-600/30 top-[-150px] left-[-120px]"
      />

      {/* Cyan Glow */}
      <motion.div
        animate={{
          x: [0, -100, 120, 0],
          y: [0, 120, -100, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
        className="absolute w-[450px] h-[450px] rounded-full blur-[140px]
        bg-cyan-500/30 bottom-[-120px] right-[-120px]"
      />

      {/* Blue Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
        }}
        transition={{
          duration: 8,
          repeat: Infinity,
        }}
        className="absolute w-[350px] h-[350px]
        rounded-full blur-[120px]
        bg-blue-500/20
        top-1/2 left-1/2
        -translate-x-1/2
        -translate-y-1/2"
      />

    </div>
  );
}

export default AnimatedBackground;