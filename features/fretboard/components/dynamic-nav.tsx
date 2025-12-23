"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

// Updated Imports based on the new API
import {
  DynamicIsland,
  DynamicIslandCollapsed,
  DynamicIslandExpanded,
  useDynamicIsland,
} from "@/components/ui/dynamic-island";

// -----------------------------------------------------------------------------
// Helper: Close Button
// -----------------------------------------------------------------------------
function CloseButton() {
  const { setIsOpen } = useDynamicIsland();
  return (
    <motion.div
      whileHover={{ scale: 1.1, backgroundColor: "rgba(255,255,255,0.15)" }}
      whileTap={{ scale: 0.9 }}
      onClick={(e) => {
        e.stopPropagation(); // Prevent triggering other clicks
        setIsOpen(false);
      }}
      className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/60 transition-colors cursor-pointer"
    >
      <span className="text-[10px]">✕</span>
    </motion.div>
  );
}

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------
export function FretboardDynamicIsland() {
  // Read state
  const [rootNote] = useAtom(rootNoteAtom);
  const [scale] = useAtom(scaleAtom);
  const [numFrets] = useAtom(numFretsAtom);
  const [tuning] = useAtom(tuningAtom);
  const [notationPref] = useAtom(notationPrefAtom);

  // Setters
  const setRootNote = useSetAtom(rootNoteAtom);
  const setScale = useSetAtom(scaleAtom);
  const setNumFrets = useSetAtom(numFretsAtom);
  const setTuning = useSetAtom(tuningAtom);
  const setNotationPref = useSetAtom(notationPrefAtom);
  const setActivePattern = useSetAtom(activePatternAtom);
  const setActivePatternPosition = useSetAtom(activePatternPositionAtom);

  // Helper to reset pattern when settings change
  const handleSettingChange = (setter: any, value: any) => {
    setter(value);
    setActivePattern(null);
    setActivePatternPosition(null);
  };

  return (
    <DynamicIsland className="z-50">
      {/* ----------------------------------------------------------------- */}
      {/* COLLAPSED VIEW                                                    */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandCollapsed>
        <div
          className={cn(
            "relative flex items-center gap-3 px-4 h-12 w-fit",
            "z-10"
          )}
        >
          {/* Morphing Root Badge (Source) */}
          <motion.div
            layoutId="root-badge"
            className="flex items-center justify-center bg-white/10 rounded-full w-8 h-8 shrink-0"
          >
            <motion.span
              layoutId="root-text"
              className="text-white text-xs font-semibold"
            >
              {rootNote}
            </motion.span>
          </motion.div>

          {/* Scale Info */}
          <div className="flex flex-col items-start pr-1">
            <motion.span
              layoutId="scale-value"
              className="text-xs text-white/90 font-medium"
            >
              {scale}
            </motion.span>
            <motion.span
              layoutId="scale-label"
              className="text-[9px] text-white/50 uppercase"
            >
              Scale
            </motion.span>
          </div>
        </div>
      </DynamicIslandCollapsed>

      {/* ----------------------------------------------------------------- */}
      {/* EXPANDED VIEW                                                     */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandExpanded>
        <div className="flex flex-col p-6 w-full max-w-200 min-w-150">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              {/* Morphing Root Badge (Destination) */}
              <motion.div
                layoutId="root-badge"
                className="flex items-center justify-center bg-white/10 rounded-full w-8 h-8"
              >
                <motion.span
                  layoutId="root-text"
                  className="text-white text-xs font-semibold"
                >
                  {rootNote}
                </motion.span>
              </motion.div>

              {/* Scale Info */}
              <div className="flex flex-col items-start">
                <motion.span
                  layoutId="scale-value"
                  className="text-xs text-white/90 font-medium"
                >
                  {scale}
                </motion.span>
                <motion.span
                  layoutId="scale-label"
                  className="text-[9px] text-white/50 uppercase"
                >
                  Scale
                </motion.span>
              </div>
            </div>

            <CloseButton />
          </div>

          {/* Content Body */}
          <div className="flex-1 flex flex-col gap-6">
            {/* Chromatic Scale */}
            <div className="w-full">
              <ChromaticScale />
            </div>

            {/* Controls Row */}
            <div className="flex items-center gap-2 p-2 rounded-xl bg-white/5 border border-white/10">
              {/* 1. Root Selector */}
              <div className="flex flex-col gap-1.5 flex-1">
                <span className="text-[10px] text-white/40 px-2 uppercase tracking-wider font-medium">
                  Root
                </span>
                <Select
                  value={rootNote}
                  onValueChange={(v) => handleSettingChange(setRootNote, v)}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-9 bg-transparent border-none text-white hover:bg-white/5 focus:ring-0"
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

              <div className="w-px h-8 bg-white/10" />

              {/* 2. Scale Selector */}
              <div className="flex flex-col gap-1.5 flex-[1.5]">
                <span className="text-[10px] text-white/40 px-2 uppercase tracking-wider font-medium">
                  Scale
                </span>
                <Select
                  value={scale}
                  onValueChange={(v) => handleSettingChange(setScale, v)}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-9 bg-transparent border-none text-white hover:bg-white/5 focus:ring-0"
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

              <div className="w-px h-8 bg-white/10" />

              {/* 3. Tuning Selector */}
              <div className="flex flex-col gap-1.5 flex-[1.5]">
                <span className="text-[10px] text-white/40 px-2 uppercase tracking-wider font-medium">
                  Tuning
                </span>
                <Select
                  value={tuning}
                  onValueChange={(v) => handleSettingChange(setTuning, v)}
                >
                  <SelectTrigger
                    size="sm"
                    className="h-9 bg-transparent border-none text-white hover:bg-white/5 focus:ring-0"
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

              <div className="w-px h-8 bg-white/10" />

              {/* 4. Frets Selector */}
              <div className="flex flex-col gap-1.5 w-20">
                <span className="text-[10px] text-white/40 px-2 uppercase tracking-wider font-medium">
                  Frets
                </span>
                <Select
                  value={String(numFrets)}
                  onValueChange={(v) =>
                    handleSettingChange(setNumFrets, Number(v))
                  }
                >
                  <SelectTrigger
                    size="sm"
                    className="h-9 bg-transparent border-none text-white hover:bg-white/5 focus:ring-0"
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

              <div className="w-px h-8 bg-white/10" />

              {/* 5. Notation Toggle */}
              <div className="flex flex-col gap-1.5 w-24">
                <span className="text-[10px] text-white/40 px-2 uppercase tracking-wider font-medium">
                  Notation
                </span>
                <ToggleGroup
                  value={notationPref}
                  onValueChange={(v) =>
                    v && setNotationPref(v as "sharp" | "flat")
                  }
                  type="single"
                  className="bg-transparent gap-1 px-1"
                >
                  {NOTATION_OPTIONS.map((opt) => (
                    <ToggleGroupItem
                      key={opt}
                      value={opt}
                      size="sm"
                      className={cn(
                        "h-7 w-7 p-0 rounded hover:bg-white/10",
                        notationPref === opt && "bg-white/20 text-white"
                      )}
                      aria-label={opt === "sharp" ? "Sharp" : "Flat"}
                    >
                      {NOTATION_SYMBOLS[opt]}
                    </ToggleGroupItem>
                  ))}
                </ToggleGroup>
              </div>
            </div>

            {/* MiniMap List */}
            <div className="w-full">
              <MiniMapList />
            </div>
          </div>
        </div>
      </DynamicIslandExpanded>
    </DynamicIsland>
  );
}
