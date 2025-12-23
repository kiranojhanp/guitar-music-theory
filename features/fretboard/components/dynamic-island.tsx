"use client";

import React, { useRef } from "react";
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
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";

import {
  DynamicIsland as DynamicIslandRoot,
  DynamicIslandTrigger,
  DynamicIslandContent,
  DynamicIslandClose,
  useDynamicIslandSize,
  SIZE_PRESETS,
} from "@/components/ui/dynamic-island";

export function DynamicIsland() {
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

  // Trigger content reads `open` from DynamicIsland context so
  // the parent component doesn't re-render when the island opens.
  type TriggerContentProps = {
    className?: string;
    onClick?: React.MouseEventHandler<HTMLDivElement>;
    layoutId?: string;
    "data-dynamic-island-trigger"?: boolean;
    id?: string;
    role?: string;
    style?: React.CSSProperties;
  };

  const TriggerContent = React.forwardRef<HTMLDivElement, TriggerContentProps>(
    function TriggerContent(props, ref) {
      const { open } = useDynamicIslandSize();
      const {
        className,
        onClick,
        layoutId,
        id,
        role,
        style,
        "data-dynamic-island-trigger": dataAttr,
      } = props;

      const forwardedOnClick: React.MouseEventHandler<HTMLDivElement> = (e) => {
        // forward the event to the original handler
        onClick?.(e as any);
      };

      return (
        <motion.div
          ref={ref}
          onClick={forwardedOnClick}
          layout={false}
          layoutId={layoutId}
          id={id}
          role={role}
          data-dynamic-island-trigger={dataAttr}
          className={cn(
            "bg-black/90 backdrop-blur-xl border shadow-2xl overflow-hidden relative h-12",
            className
          )}
          style={{ ...style, borderRadius: 32, pointerEvents: open ? "auto" : "none" }}
          animate={{
            opacity: open ? 0 : 1,
            scale: open ? 0.995 : 1,
            borderColor: open
              ? "rgba(255,255,255,0.06)"
              : "rgba(255,255,255,0.10)",
            boxShadow: open
              ? "0 20px 40px rgba(0,0,0,0.6)"
              : "0 8px 20px rgba(0,0,0,0.5)",
            borderRadius: 32,
          }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          {/* Compact view (trigger) */}
          <div className="w-full h-full flex items-center justify-center cursor-pointer group">
            {/* keep the outer motion wrapper for layoutId and interaction, but fade the actual scale while open */}
            <motion.div
              layout={false}
              animate={{ scale: open ? 0.995 : 1 }}
              transition={{ duration: 0.12 }}
              className="origin-center opacity-80 group-hover:opacity-100 transition-opacity w-full max-w-72 overflow-hidden"
              style={{ willChange: "transform", pointerEvents: open ? "none" : "auto" }}
            >
              <div className="w-full" style={{ transformOrigin: "center" }}>
                <motion.div
                  layout={false}
                  initial={{ opacity: 1, scale: 1 }}
                  animate={{
                    opacity: open ? 0 : 1,
                    scale: open ? 0.95 : 1,
                  }}
                  transition={
                    open
                      ? { duration: 0 }
                      : { duration: 0.16, ease: "easeOut", delay: 0.12 }
                  }
                  style={{
                    willChange: "opacity, transform",
                    pointerEvents: open ? "none" : "auto",
                  }}
                  className="w-full"
                >
                  {/* Compact root + scale display (smaller) */}
                  <div className="flex items-center gap-2 px-3">
                    <div className="flex items-center justify-center bg-white/6 rounded-full w-8 h-8">
                      <span className="text-white text-xs font-semibold">
                        {rootNote}
                      </span>
                    </div>
                    <div className="flex flex-col items-start">
                      <span className="text-xs text-white/90 font-medium">
                        {scale}
                      </span>
                      <span className="text-[9px] text-white/50 uppercase">
                        Scale
                      </span>
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      );
    }
  );

  TriggerContent.displayName = "TriggerContent";

  const getPatternLabel = (p: unknown) => {
    if (typeof p === "string") return p;
    if (
      p &&
      typeof p === "object" &&
      "name" in p &&
      typeof p.name === "string"
    ) {
      return p.name;
    }
    return "None";
  };

  return (
    <div className="absolute top-0 left-0 w-full h-full flex justify-center pointer-events-none z-50">
      <div className="pt-10 pointer-events-auto">
        <DynamicIslandRoot>
          <DynamicIslandTrigger asChild>
            <TriggerContent ref={containerRef} />
          </DynamicIslandTrigger>

          <DynamicIslandContent side="bottom" align="center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2, delay: 0.05 }}
              className="w-140 h-85 flex flex-col p-6"
            >
              {/* Header: close only (size controls hidden for FEWA) */}
              <div className="flex items-center justify-end mb-4 shrink-0">
                <DynamicIslandClose>
                  <motion.div
                    whileHover={{
                      scale: 1.1,
                      backgroundColor: "rgba(255,255,255,0.15)",
                    }}
                    whileTap={{ scale: 0.9 }}
                    className="w-7 h-7 rounded-full bg-white/10 flex items-center justify-center text-white/60 transition-colors cursor-pointer"
                  >
                    <span className="text-xs">✕</span>
                  </motion.div>
                </DynamicIslandClose>
              </div>

              {/* Content */}
              <div className="flex-1 flex flex-col gap-4 min-h-0">
                <div className="flex justify-center mt-10">
                  <motion.div
                    layout={false}
                    initial={{ scale: 0.95 }}
                    animate={{ scale: 1 }}
                    transition={{ duration: 0.15 }}
                    className="origin-center w-full max-w-105 overflow-x-auto"
                    style={{ willChange: "transform" }}
                  >
                    <div className="w-full">
                      <ChromaticScale />
                    </div>
                  </motion.div>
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
              </div>
            </motion.div>
          </DynamicIslandContent>
        </DynamicIslandRoot>
      </div>
    </div>
  );
}
