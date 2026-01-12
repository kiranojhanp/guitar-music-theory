import React, { useMemo, useEffect } from "react";
import { useAtom, useSetAtom } from "jotai";
import { Scale, ChordType } from "tonal";
import { ChevronUp, X } from "lucide-react";
import {
  rootNoteAtom,
  scaleAtom,
  chordTypeAtom,
  viewModeAtom,
  numFretsAtom,
  tuningAtom,
  notationPrefAtom,
  accidentalModeAtom,
  activePatternAtom,
  activePatternPositionAtom,
  AccidentalMode,
  NotationMode,
} from "@/store/atoms";
import { TUNING_OPTIONS, NOTES } from "@/features/fretboard/constants/static-data";
import {
  FRETS_OPTIONS,
  NOTATION_OPTIONS,
} from "@/features/fretboard/constants/constants";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "@/components/ui/select";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  DynamicIsland,
  DynamicIslandCollapsed,
  DynamicIslandExpanded,
  useDynamicIsland,
} from "@/components/ui/dynamic-island";
import { PatternCard } from "./pattern-card";
import { generatePatterns } from "@/features/fretboard/lib/patterns";

// -----------------------------------------------------------------------------
// Helper: Tuning Lookup
// -----------------------------------------------------------------------------
const getTuningNotes = (val: string) =>
  TUNING_OPTIONS.find((t) => t.value === val)?.notes || [
    "E2",
    "A2",
    "D3",
    "G3",
    "B3",
    "E4",
  ];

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
      <X className="w-2.5 h-2.5" />
    </button>
  );
}

// -----------------------------------------------------------------------------
// Shared Header
// -----------------------------------------------------------------------------
const IslandHeader = ({
  rootNote,
  title,
  subtitle,
  showClose = false,
  showExpand = false,
}: {
  rootNote: string;
  title: string;
  subtitle: string;
  showClose?: boolean;
  showExpand?: boolean;
}) => (
  <div className="flex items-center justify-between w-full select-none px-1">
    <div className="flex items-center gap-3">
      {/* Badge */}
      <div className="flex items-center justify-center bg-white/10 rounded-full w-8 h-8 shrink-0 shadow-inner ring-1 ring-white/5">
        <span className="text-white text-xs font-bold">{rootNote}</span>
      </div>
      {/* Text Container */}
      <div className="flex flex-col items-start pr-1">
        <span className="text-xs text-white/90 font-medium whitespace-nowrap capitalize">
          {title}
        </span>
        <span className="text-[9px] text-white/50 uppercase tracking-wider">
          {subtitle}
        </span>
      </div>
    </div>
    {/* Right Side Actions */}
    <div className="flex items-center pl-2">
      {showExpand && (
        <ChevronUp className="w-5 h-5 text-white/40 animate-pulse mr-2" />
      )}
      {showClose && <CloseButton />}
    </div>
  </div>
);

// -----------------------------------------------------------------------------
// Main Component
// -----------------------------------------------------------------------------
interface FretboardSettingsIslandProps {
  disablePortal?: boolean;
  wrapperClassName?: string;
}

export function FretboardSettingsIsland({
  disablePortal,
  wrapperClassName,
}: FretboardSettingsIslandProps) {
  const [rootNote, setRootNote] = useAtom(rootNoteAtom);

  // Scale & Chord State
  const [scale, setScale] = useAtom(scaleAtom);
  const [chordType, setChordType] = useAtom(chordTypeAtom);
  const [viewMode, setViewMode] = useAtom(viewModeAtom);

  // Board Settings
  const [numFrets, setNumFrets] = useAtom(numFretsAtom);
  const [tuning, setTuning] = useAtom(tuningAtom);

  // Notation & Visuals
  const [notationPref, setNotationPref] = useAtom(notationPrefAtom);
  const [accidentalMode, setAccidentalMode] = useAtom(accidentalModeAtom);

  // Pattern Reset Setters
  const [activePatternPosition, setActivePatternPosition] = useAtom(activePatternPositionAtom);
  const setActivePattern = useSetAtom(activePatternAtom);

  // Helper to reset patterns when structural settings change
  const handleSettingChange = (setter: (val: any) => void, value: any) => {
    setter(value);
    setActivePattern(null);
    setActivePatternPosition(null);
  };

  // ---------------------------------------------------------------------------
  // Data Sources & Patterns
  // ---------------------------------------------------------------------------
  const tonalRoots = useMemo(() => NOTES, []);
  const scaleOptions = useMemo(() => Scale.names().sort(), []);
  const chordOptions = useMemo(() => ChordType.names().sort(), []);

  const isScaleMode = viewMode === "scale";
  const currentTitle = isScaleMode ? scale : chordType;
  const currentSubtitle = isScaleMode ? "Scale" : "Chord";
  const typeOptions = isScaleMode ? scaleOptions : chordOptions;
  const currentTypeValue = isScaleMode ? scale : chordType;
  const setCurrentType = isScaleMode ? setScale : setChordType;

  const patterns = useMemo(() => {
    const type = isScaleMode ? scale : chordType;
    const tuningNotes = getTuningNotes(tuning);
    return generatePatterns(rootNote, type, viewMode, tuningNotes, numFrets);
  }, [rootNote, scale, chordType, viewMode, tuning, numFrets, isScaleMode]);

  // Restore activePattern from persisted position on mount or when patterns change
  useEffect(() => {
    if (activePatternPosition !== null && patterns.length > 0) {
      const matchingPattern = patterns.find(p => p.position === activePatternPosition);
      if (matchingPattern) {
        setActivePattern(matchingPattern);
      } else {
        // Position no longer valid (e.g., fewer patterns now), clear it
        setActivePattern(null);
        setActivePatternPosition(null);
      }
    } else if (activePatternPosition === null) {
      setActivePattern(null);
    }
  }, [patterns, activePatternPosition, setActivePattern, setActivePatternPosition]);

  return (
    <DynamicIsland
      disablePortal={disablePortal}
      wrapperClassName={wrapperClassName}
      className="min-w-35 bg-black/80 backdrop-blur-xl border border-white/10 shadow-[0_0_15px_rgba(0,0,0,0.5)] ring-1 ring-white/5 data-[state=open]:w-130 data-[state=open]:h-130 transition-all duration-300"
    >
      {/* ----------------------------------------------------------------- */}
      {/* COLLAPSED VIEW                                                    */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandCollapsed>
        <div className="w-full h-full flex items-center justify-center px-1">
          <IslandHeader
            rootNote={rootNote}
            title={currentTitle}
            subtitle={currentSubtitle}
            showExpand
          />
        </div>
      </DynamicIslandCollapsed>

      {/* ----------------------------------------------------------------- */}
      {/* EXPANDED VIEW                                                     */}
      {/* ----------------------------------------------------------------- */}
      <DynamicIslandExpanded className="px-5 py-4">
        {/* Header */}
        <div className="mb-4">
          <IslandHeader
            rootNote={rootNote}
            title={currentTitle}
            subtitle={currentSubtitle}
            showClose
          />
        </div>

        {/* 1. Mode Switcher Tabs */}
        <div className="mb-5">
          <Tabs
            value={viewMode}
            onValueChange={(v) => handleSettingChange(setViewMode, v)}
            className="w-full"
          >
            <TabsList className="w-full bg-white/5 border border-white/10 h-9 p-0.5">
              <TabsTrigger
                value="scale"
                className="flex-1 h-full text-xs data-[state=active]:bg-white/20"
              >
                Scales
              </TabsTrigger>
              <TabsTrigger
                value="chord"
                className="flex-1 h-full text-xs data-[state=active]:bg-white/20"
              >
                Chords
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Settings Grid */}
        <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar pb-2">
          {/* Row 1: Root & Dynamic Type */}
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
                {currentSubtitle} Type
              </label>
              <Select
                value={currentTypeValue}
                onValueChange={(v) => handleSettingChange(setCurrentType, v)}
              >
                <SelectTrigger className="w-full bg-white/5 border-white/10 text-white h-9">
                  <SelectValue className="capitalize" />
                </SelectTrigger>
                <SelectContent className="max-h-50">
                  {typeOptions.map((s) => (
                    <SelectItem key={s} value={s} className="capitalize">
                      {s[0].toUpperCase() + s.slice(1)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Row 2: Tuning & Frets */}
          <div className="grid grid-cols-[1fr_80px] gap-3">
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
          </div>

          {/* Row 3: Notation & Spelling */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between px-1">
              <label className="text-[10px] text-white/40 uppercase tracking-wider font-medium">
                Notation
              </label>
            </div>

            <div className="flex items-center gap-2 p-1 bg-white/5 border border-white/10 rounded-md">
              {/* Notation: Use TEXT Labels for clarity */}
              <ToggleGroup
                type="single"
                value={notationPref}
                onValueChange={(v) => v && setNotationPref(v as NotationMode)}
                className="justify-start"
              >
                {NOTATION_OPTIONS.map((n) => (
                  <ToggleGroupItem
                    key={n}
                    value={String(n)}
                    className="h-7 px-3 text-[10px] font-medium bg-transparent data-[state=on]:bg-white/20 data-[state=on]:text-white text-white/50 hover:bg-white/5 transition-all"
                  >
                    {n}
                  </ToggleGroupItem>
                ))}
              </ToggleGroup>

              {/* Accidentals: Use SYMBOLS (Only visible if 'Note' is selected) */}
              {notationPref === "note" && (
                <>
                  <div className="w-px h-4 bg-white/10 mx-1" />
                  <ToggleGroup
                    type="single"
                    value={accidentalMode}
                    onValueChange={(v) =>
                      v && setAccidentalMode(v as AccidentalMode)
                    }
                    className="justify-start flex-1"
                  >
                    <ToggleGroupItem
                      value="sharp (♯)"
                      className="h-7 flex-1 text-sm font-serif bg-transparent data-[state=on]:bg-white/20 data-[state=on]:text-white text-white/50 hover:bg-white/5"
                    >
                      ♯
                    </ToggleGroupItem>
                    <ToggleGroupItem
                      value="flat (♭)"
                      className="h-7 flex-1 text-sm font-serif bg-transparent data-[state=on]:bg-white/20 data-[state=on]:text-white text-white/50 hover:bg-white/5"
                    >
                      ♭
                    </ToggleGroupItem>
                  </ToggleGroup>
                </>
              )}
            </div>
          </div>

          {/* Pattern Selector */}
          <div className="space-y-3 pt-2 border-t border-white/10 mt-2">
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-white/50 uppercase tracking-wider">
                Practice Positions
              </span>
              <span className="text-[10px] text-white/30">
                {isScaleMode ? "CAGED System" : "Arpeggio Shapes"}
              </span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar snap-x px-1">
              {patterns.map((pattern) => (
                <PatternCard key={pattern.position} pattern={pattern} />
              ))}
            </div>
          </div>
        </div>
      </DynamicIslandExpanded>
    </DynamicIsland>
  );
}
