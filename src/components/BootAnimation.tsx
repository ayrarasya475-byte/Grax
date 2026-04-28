import { motion } from "motion/react";
import { useState, useEffect } from "react";

export function BootAnimation({ onComplete }: { onComplete: () => void }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(interval);
          setTimeout(onComplete, 500); // Short delay before unmounting
          return 100;
        }
        return p + Math.floor(Math.random() * 15) + 5;
      });
    }, 120);

    return () => clearInterval(interval);
  }, [onComplete]);

  return (
    <motion.div 
      className="fixed inset-0 z-50 bg-[#0A0A0A] flex flex-col items-center justify-center font-mono"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.05 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} // smooth apple-like ease out
    >
      <div className="flex flex-col items-center w-full max-w-sm px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mb-10 relative"
        >
          {/* Glow effect */}
          <div className="absolute inset-0 bg-[#00FF55] blur-[40px] opacity-20 rounded-full" />
          <div className="relative w-20 h-20 bg-[#00FF55] text-black font-black flex items-center justify-center text-4xl tracking-tighter rounded-2xl shadow-xl">
            GX
          </div>
        </motion.div>

        <div className="w-full space-y-3">
          <div className="flex justify-between text-[10px] tracking-widest uppercase font-bold text-gray-500">
            <span>Grax System Init</span>
            <span className="text-[#00FF55]">{progress}%</span>
          </div>
          
          <div className="h-1.5 w-full bg-[#1A1A1A] rounded-full overflow-hidden border border-[#333]">
            <motion.div 
              className="h-full bg-[#00FF55] shadow-[0_0_10px_#00FF55]"
              initial={{ width: "0%" }}
              animate={{ width: `${progress}%` }}
              transition={{ ease: "linear", duration: 0.15 }}
            />
          </div>
        </div>

        <div className="mt-8 text-xs text-[#00FF55]/70 w-full flex flex-col space-y-1.5 h-20 overflow-hidden relative font-mono text-left opacity-80 pl-2 border-l border-white/5">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2"
          >
            <span className="text-gray-500">~</span> Booting sequence...
          </motion.div>
          {progress > 30 && (
            <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}>
              <span className="text-gray-500">~</span> Activating LLM bypass protocols...
            </motion.div>
          )}
          {progress > 60 && (
            <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }}>
              <span className="text-gray-500">~</span> Loading neural templates...
            </motion.div>
          )}
          {progress >= 100 && (
            <motion.div initial={{ opacity: 0, x: -5 }} animate={{ opacity: 1, x: 0 }} className="text-white font-bold">
              <span className="text-[#00FF55]">✓</span> SYSTEM ONLINE.
            </motion.div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
