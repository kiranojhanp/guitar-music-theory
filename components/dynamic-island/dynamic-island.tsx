"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChromaticScale } from "@/features/fretboard/components/chromatic-scale";

export function DynamicIsland() {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef(null);
  const pattern = { name: "C major" };

  const getPatternLabel = (p: any) =>
    p?.name || (typeof p === "string" ? p : "None");

  return (
    <div className="absolute top-0 left-0 w-full h-full flex justify-center pointer-events-none z-50">
      <div className="pt-10 pointer-events-auto">
        <motion.div
          layout
          ref={containerRef}
          className={`bg-black/90 backdrop-blur-xl border border-white/10 shadow-2xl overflow-hidden relative ${
            isExpanded ? "w-140 h-85" : "w-110 h-16"
          }`}
          style={{ borderRadius: 32 }}
          transition={{
            type: "spring",
            stiffness: 350,
            damping: 30,
          }}
        >
          <AnimatePresence mode="popLayout">
            {!isExpanded ? (
              /* --- COMPACT STATE --- */
              <motion.div
                key="compact"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                /* FIX: Instant Exit */
                /* duration: 0 removes the element from the DOM immediately */
                exit={{ opacity: 0, transition: { duration: 0 } }}
                className="w-full h-full flex items-center justify-center cursor-pointer group"
                onClick={() => setIsExpanded(true)}
              >
                <div className="scale-[0.95] origin-center opacity-80 group-hover:opacity-100 transition-opacity">
                  <ChromaticScale />
                </div>
              </motion.div>
            ) : (
              /* --- EXPANDED STATE --- */
              <motion.div
                key="expanded"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2, delay: 0.1 }}
                className="w-full h-full flex flex-col p-6"
              >
                {/* Header */}
                <div className="flex items-center justify-end mb-4 shrink-0">
                  <motion.button
                    whileHover={{
                      scale: 1.1,
                      backgroundColor: "rgba(255,255,255,0.15)",
                    }}
                    whileTap={{ scale: 0.9 }}
                    className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white/60 transition-colors cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsExpanded(false);
                    }}
                  >
                    <span className="text-xs">✕</span>
                  </motion.button>
                </div>

                {/* Content */}
                <div className="flex-1 flex flex-col gap-4 min-h-0">
                  <div className="flex justify-center ">
                    <ChromaticScale />
                  </div>

                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="grid grid-cols-2 gap-2 shrink-0 mt-4"
                  >
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col justify-center">
                      <span className="text-white/40 text-[10px] uppercase tracking-wider mb-1">
                        Name
                      </span>
                      <span className="text-white font-medium text-sm truncate">
                        {getPatternLabel(pattern)}
                      </span>
                    </div>
                    <div className="bg-white/5 p-3 rounded-xl border border-white/5 flex flex-col justify-center">
                      <span className="text-white/40 text-[10px] uppercase tracking-wider mb-1">
                        Key
                      </span>
                      <span className="text-white font-medium text-sm">
                        C Major
                      </span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
