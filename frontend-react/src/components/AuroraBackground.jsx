import { motion } from "framer-motion";

export default function AuroraBackground() {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden bg-[#050816]">
      {/* Aurora 1 */}
      <motion.div
        className="absolute w-[700px] h-[700px] rounded-full bg-cyan-500/20 blur-[150px]"
        animate={{
          x: [-150, 250, -150],
          y: [-100, 150, -100],
        }}
        transition={{
          duration: 18,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Aurora 2 */}
      <motion.div
        className="absolute right-0 bottom-0 w-[700px] h-[700px] rounded-full bg-purple-500/20 blur-[150px]"
        animate={{
          x: [100, -250, 100],
          y: [150, -150, 150],
        }}
        transition={{
          duration: 22,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />

      {/* Aurora 3 */}
      <motion.div
        className="absolute left-1/2 top-1/3 w-[500px] h-[500px] rounded-full bg-blue-500/20 blur-[120px]"
        animate={{
          scale: [1, 1.3, 1],
          rotate: [0, 180, 360],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "linear",
        }}
      />
    </div>
  );
}