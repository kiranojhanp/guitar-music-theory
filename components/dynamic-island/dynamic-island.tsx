"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChromaticScale } from "@/features/fretboard/components/chromatic-scale";
import { MiniMapList } from "@/features/fretboard/components/list";
import { useAtom, useSetAtom } from "jotai";
import {
  activePatternAtom,
  activePatternPositionAtom,
  rootNoteAtom,
  scaleAtom,
  numFretsAtom,
  tuningAtom,
  notationPrefAtom,
  bpmAtom,
} from "@/store/atoms";
import {
  NOTES,
  SCALES,
  TUNING_OPTIONS,
} from "@/features/fretboard/constants/static-data";
import {
  FRETS_OPTIONS,
  NOTATION_OPTIONS,
  NOTATION_SYMBOLS,
} from "@/features/fretboard/constants/constants";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

export function DynamicIsland() {
  const [isExpanded, setIsExpanded] = useState(false);
  const containerRef = useRef(null);

  // Active pattern (selected by MiniMap/PatternCard)
  const [activePattern] = useAtom(activePatternAtom);
  const pattern = activePattern;

  // Read current settings
  const [rootNote] = useAtom(rootNoteAtom);
  const [scale] = useAtom(scaleAtom);
  const [numFrets] = useAtom(numFretsAtom);
  const [tuning] = useAtom(tuningAtom);
  const [notationPref] = useAtom(notationPrefAtom);
  const [bpm] = useAtom(bpmAtom);

  // Setters
  const setRootNote = useSetAtom(rootNoteAtom);
  const setScale = useSetAtom(scaleAtom);
  const setNumFrets = useSetAtom(numFretsAtom);
  const setTuning = useSetAtom(tuningAtom);
  const setNotationPref = useSetAtom(notationPrefAtom);
  const setBpm = useSetAtom(bpmAtom);
  const setActivePattern = useSetAtom(activePatternAtom);
  const setActivePatternPosition = useSetAtom(activePatternPositionAtom);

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

                  {/* Compact Controls: minimal, inline */}
                  <div className="flex justify-center mt-2">
                    <div className="bg-white/6 px-2 py-1 rounded-lg border border-white/8 flex gap-2 items-center text-xs">
                      {/* Root */}
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-white/40 mb-1 uppercase">
                          Root
                        </span>
                        <Select
                          value={rootNote}
                          onValueChange={(v) => {
                            setRootNote(v);
                            setActivePattern(null);
                            setActivePatternPosition(null);
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            className="bg-transparent text-white px-2 h-8 rounded-md"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {NOTES.map((n) => (
                              <SelectItem key={n} value={n}>
                                {n}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Scale */}
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-white/40 mb-1 uppercase">
                          Scale
                        </span>
                        <Select
                          value={scale}
                          onValueChange={(v) => {
                            setScale(v);
                            setActivePattern(null);
                            setActivePatternPosition(null);
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            className="bg-transparent text-white px-2 h-8 rounded-md min-w-30"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SCALES.map((s) => (
                              <SelectItem key={s} value={s}>
                                {s}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Tuning */}
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-white/40 mb-1 uppercase">
                          Tuning
                        </span>
                        <Select
                          value={tuning}
                          onValueChange={(v) => {
                            setTuning(v);
                            setActivePattern(null);
                            setActivePatternPosition(null);
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            className="bg-transparent text-white px-2 h-8 rounded-md min-w-35"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {TUNING_OPTIONS.map((t) => (
                              <SelectItem key={t.value} value={t.value}>
                                {t.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Frets */}
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-white/40 mb-1 uppercase">
                          Frets
                        </span>
                        <Select
                          value={String(numFrets)}
                          onValueChange={(v) => {
                            setNumFrets(Number(v));
                            setActivePattern(null);
                            setActivePatternPosition(null);
                          }}
                        >
                          <SelectTrigger
                            size="sm"
                            className="bg-transparent text-white px-2 h-8 rounded-md min-w-16"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {FRETS_OPTIONS.map((f) => (
                              <SelectItem key={f} value={String(f)}>
                                {f}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Notation (compact toggle) */}
                      <div className="flex flex-col items-start">
                        <span className="text-[10px] text-white/40 mb-1 uppercase">
                          Notation
                        </span>
                        <ToggleGroup
                          value={notationPref}
                          onValueChange={(v) =>
                            setNotationPref(v as "sharp" | "flat")
                          }
                          type="single"
                          className="bg-transparent"
                        >
                          {NOTATION_OPTIONS.map((opt) => (
                            <ToggleGroupItem
                              key={opt}
                              value={opt}
                              aria-label={opt === "sharp" ? "Sharp" : "Flat"}
                            >
                              {NOTATION_SYMBOLS[opt]}
                            </ToggleGroupItem>
                          ))}
                        </ToggleGroup>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center mt-2">
                    <MiniMapList />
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
                        {rootNote} {scale}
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
