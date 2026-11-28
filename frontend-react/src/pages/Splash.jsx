import { motion } from "framer-motion";

function Splash() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950">

      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1 }}
        className="text-center"
      >
        <motion.div
          animate={{
            rotate: 360,
          }}
          transition={{
            duration: 6,
            repeat: Infinity,
            ease: "linear",
          }}
          className="w-28 h-28 rounded-full bg-cyan-500 mx-auto mb-8 shadow-[0_0_80px_#06b6d4]"
        />

        <motion.h1
          initial={{ y: 40 }}
          animate={{ y: 0 }}
          transition={{ duration: 1 }}
          className="text-6xl font-extrabold text-white"
        >
          LifeSync AI
        </motion.h1>

        <p className="text-cyan-400 mt-4 text-xl">
          Your Intelligent AI Assistant
        </p>

        <motion.div
          className="mt-10 flex justify-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{
            delay: 1,
            repeat: Infinity,
          }}
        >
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-bounce"></div>
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-bounce delay-150"></div>
          <div className="w-3 h-3 rounded-full bg-cyan-400 animate-bounce delay-300"></div>
        </motion.div>
      </motion.div>

    </div>
  );
}

export default Splash;