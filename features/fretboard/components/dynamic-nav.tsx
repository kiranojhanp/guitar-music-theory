"use client";

import React, { useMemo } from "react";
import { useAtom, useSetAtom } from "jotai";
import { Scale, Note } from "tonal"; // 1. Import Tonal
import {
  rootNoteAtom,
  scaleAtom,
  numFretsAtom,
  tuningAtom,
  notationPrefAtom,
  activePatternAtom,
  activePatternPositionAtom,
} from "@/store/atoms";
import { TUNING_OPTIONS } from "@/features/fretboard/constants/static-data";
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
    <button
      onClick={(e) => {
        e.stopPropagation();
        setIsOpen(false);
      }}
      className="w-6 h-6 rounded-full bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:scale-110 transition-all cursor-pointer"
    >
      <span className="text-[10px]">✕</span>
    </button>
  );
}

// -----------------------------------------------------------------------------
// Shared Header
// -----------------------------------------------------------------------------
const IslandHeader = ({
  rootNote,
  scale,
  showClose = false,
}: {
  rootNote: string;
  scale: string;
  showClose?: boolean;
}) => (
  <div className="flex items-center justify-between w-full select-none">
    <div className="flex items-center gap-3">
      {/* Badge */}
      <div className="flex items-center justify-center bg-white/10 rounded-full w-8 h-8 shrink-0">
        <span className="text-white text-xs font-semibold">{rootNote}</span>
      </div>

      {/* Text Container */}
      <div className="flex flex-col items-start pr-1">
        <span className="text-xs text-white/90 font-medium whitespace-nowrap capitalize">
          {scale}
        </span>
        <span className="text-[9px] text-white/50 uppercase">Scale</span>
      </div>
    </div>

    {showClose && <CloseButton />}
  </div>
);

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------
export function FretboardSettingsIsland() {
  const [rootNote] = useAtom(rootNoteAtom);
  const [scale] = useAtom(scaleAtom);
  const [numFrets] = useAtom(numFretsAtom);
  const [tuning] = useAtom(tuningAtom);
  const [notationPref] = useAtom(notationPrefAtom);

  const setRootNote = useSetAtom(rootNoteAtom);
  const setScale = useSetAtom(scaleAtom);
  const setNumFrets = useSetAtom(numFretsAtom);
  const setTuning = useSetAtom(tuningAtom);
  const setNotationPref = useSetAtom(notationPrefAtom);
  const setActivePattern = useSetAtom(activePatternAtom);
  const setActivePatternPosition = useSetAtom(activePatternPositionAtom);

  const handleSettingChange = (setter: any, value: any) => {
    setter(value);
    setActivePattern(null);
    setActivePatternPosition(null);
  };

  // ---------------------------------------------------------------------------
  // Tonal Data Integration
  // ---------------------------------------------------------------------------

  // Generate 12 Chromatic Roots (Sharps)
  // Tonal doesn't provide a simple "chromatic list" function, so we generate it.
  const tonalRoots = useMemo(() => {
    return ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
  }, []);

  // Fetch ALL Scale Names from Tonal
  const tonalScales = useMemo(() => {
    // Get all names, sort them alphabetically
    const all = Scale.names().sort();

    // Optional: Prioritize common scales at the top?
    // For now, we just return the full sorted list.
    return all;
  }, []);

  return (
    <DynamicIsland className="w-30 data-[state=open]:w-120 data-[state=open]:h-120">
      {/* ----------------------------------------------------------------- */}
      {/* COLLAPSED VIEW                                                    */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandCollapsed>
        <div className="py-4">
          <IslandHeader rootNote={rootNote} scale={scale} />
        </div>
      </DynamicIslandCollapsed>

      {/* ----------------------------------------------------------------- */}
      {/* EXPANDED VIEW                                                     */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandExpanded className="px-5 py-4">
        {/* Header */}
        <div className="mb-6">
          <IslandHeader rootNote={rootNote} scale={scale} showClose />
        </div>

        {/* Settings Grid */}
        <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar pb-2">
          {/* Root & Scale Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[10px] text-white/40 px-1 uppercase tracking-wider font-medium">
                Root
              </label>
              <Select
                value={rootNote}
                onValueChange={(v) => handleSettingChange(setRootNote, v)}
              >
                <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="max-h-50">
                  {tonalRoots.map((n) => (
                    <SelectItem key={n} value={n}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="text-[10px] text-white/40 px-1 uppercase tracking-wider font-medium">
                Scale
              </label>
              <Select
                value={scale}
                onValueChange={(v) => handleSettingChange(setScale, v)}
              >
                <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-9">
                  <SelectValue className="capitalize" />
                </SelectTrigger>
                <SelectContent className="max-h-50">
                  {tonalScales.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Tuning (Full Width) */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-white/40 px-1 uppercase tracking-wider font-medium">
              Tuning
            </label>
            <Select
              value={tuning}
              onValueChange={(v) => handleSettingChange(setTuning, v)}
            >
              <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-9">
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

          {/* Frets & Notation Row */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-[10px] text-white/40 px-1 uppercase tracking-wider font-medium">
                Frets
              </label>
              <Select
                value={String(numFrets)}
                onValueChange={(v) =>
                  handleSettingChange(setNumFrets, Number(v))
                }
              >
                <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-9">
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

            <div className="space-y-1.5">
              <label className="text-[10px] text-white/40 px-1 uppercase tracking-wider font-medium">
                Notation
              </label>
              <ToggleGroup
                type="single"
                value={notationPref}
                onValueChange={(v) => v && setNotationPref(v as any)}
                className="justify-start gap-2"
              >
                {NOTATION_OPTIONS.map((opt) => (
                  <ToggleGroupItem
                    key={opt}
                    value={opt}
                    className="h-9 flex-1 bg-white/5 data-[state=on]:bg-white/20 data-[state=on]:text-white text-white/50 border border-white/10"
                  >
                    {NOTATION_SYMBOLS[opt]}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>
            </div>
          </div>
        </div>
      </DynamicIslandExpanded>
    </DynamicIsland>
  );
}
