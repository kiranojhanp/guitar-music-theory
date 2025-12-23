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

import {
  DynamicIsland,
  DynamicIslandContent,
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
      onClick={() => setIsOpen(false)}
      className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white/60 transition-colors cursor-pointer"
    >
      <span className="text-xs">✕</span>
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
    <DynamicIsland vertical="top" id="fretboard-island">
      <DynamicIslandContent>
        {/* ----------------------------------------------------------------- */}
        {/* COLLAPSED VIEW                                                    */}
        {/* ----------------------------------------------------------------- */}
        <DynamicIslandCollapsed>
          <div
            className={cn(
              "relative flex items-center gap-2 px-3 h-12 w-fit rounded-[32px]",
              "bg-black/90 backdrop-blur-xl border border-white/10 shadow-lg",
              "hover:bg-neutral-900 transition-colors"
            )}
          >
            {/* Morphing Root Badge (Source) */}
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
            <div className="flex flex-col items-start pr-2">
              <motion.span layout className="text-xs text-white/90 font-medium">
                {scale}
              </motion.span>
              <motion.span
                layout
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
          <div className="w-150 flex flex-col p-6 bg-neutral-950 rounded-[32px]">
            {/* Header */}
            <div className="flex items-center justify-between mb-4 shrink-0">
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
                <div className="flex flex-col items-start pr-2">
                  <motion.span
                    layout
                    className="text-xs text-white/90 font-medium"
                  >
                    {scale}
                  </motion.span>
                  <motion.span
                    layout
                    className="text-[9px] text-white/50 uppercase"
                  >
                    Scale
                  </motion.span>
                </div>
              </div>
              <CloseButton />
            </div>

            {/* Content Body */}
            <div className="flex-1 flex flex-col gap-4 min-h-0">
              {/* Chromatic Scale */}
              <div className="flex justify-center w-full overflow-x-auto mt-2">
                <ChromaticScale />
              </div>

              {/* Controls Row - ALL ITEMS RESTORED */}
              <div className="flex justify-center mt-2">
                <div className="bg-white/6 px-2 py-1 rounded-lg border border-white/8 flex gap-2 items-center text-xs">
                  {/* 1. Root Selector */}
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/40 mb-1 uppercase">
                      Root
                    </span>
                    <Select
                      value={rootNote}
                      onValueChange={(v) => handleSettingChange(setRootNote, v)}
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

                  {/* 2. Scale Selector */}
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/40 mb-1 uppercase">
                      Scale
                    </span>
                    <Select
                      value={scale}
                      onValueChange={(v) => handleSettingChange(setScale, v)}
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

                  {/* 3. Tuning Selector */}
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/40 mb-1 uppercase">
                      Tuning
                    </span>
                    <Select
                      value={tuning}
                      onValueChange={(v) => handleSettingChange(setTuning, v)}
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

                  {/* 4. Frets Selector */}
                  <div className="flex flex-col items-start">
                    <span className="text-[10px] text-white/40 mb-1 uppercase">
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

                  {/* 5. Notation Toggle */}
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

              {/* MiniMap List */}
              <div className="flex justify-center mt-2">
                <MiniMapList />
              </div>
            </div>
          </div>
        </DynamicIslandExpanded>
      </DynamicIslandContent>
    </DynamicIsland>
  );
}
