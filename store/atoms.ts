import { atom } from "jotai";
import {
  generateFretboardData,
  type ScalePattern,
  type FretboardData,
} from "@/features/fretboard/lib";
import {
  DEFAULT_BPM,
  DEFAULT_NUM_FRETS,
  DEFAULT_ROOT_NOTE,
  DEFAULT_SCALE,
  DEFAULT_TUNING,
} from "@/features/fretboard/constants";

// ============================================================================
// TYPES
// ============================================================================

export type ViewMode = "scale" | "chord";
export type NotationMode = "interval" | "note";
export type AccidentalMode = "auto" | "sharp" | "flat";

// ============================================================================
// ATOMS
// ============================================================================

// In-memory cache to avoid recomputing expensive fretboard data
const fretboardDataCache = new Map<string, unknown>();

// --- Core Settings ---
export const rootNoteAtom = atom<string>(DEFAULT_ROOT_NOTE);
export const numFretsAtom = atom<number>(DEFAULT_NUM_FRETS);
export const tuningAtom = atom<string>(DEFAULT_TUNING);
export const bpmAtom = atom<number>(DEFAULT_BPM);

// --- Mode Switching ---
export const viewModeAtom = atom<ViewMode>("scale"); // Toggle between Scale and Chord view

// --- Scale State ---
export const scaleAtom = atom<string>(DEFAULT_SCALE);

// --- Chord State ---
export const chordTypeAtom = atom<string>("major"); // Stores "maj7", "min7", etc.

// --- Visual Preferences ---
// Controls whether we see "3m" (Interval) or "C#" (Note)
export const notationPrefAtom = atom<NotationMode>("interval");

// Controls spellings: "Auto" (Smart Tonal), "Sharp" (Force #), "Flat" (Force b)
export const accidentalModeAtom = atom<AccidentalMode>("auto");

// ----------------------------------------------------------------------------

// --- Active Pattern State (Ephemeral) ---
// Position index in the sequence (e.g., currently playing note index 3 of 8)
export const activePatternPositionAtom = atom<number | null>(null);

// The actual pattern object currently selected
export const activePatternAtom = atom<ScalePattern | null>(null);

// --- Derived Data ---
// Note: This relies on your existing `generateFretboardData` lib function.
// If that function strictly requires "sharp"|"flat", you may need to map
// `accidentalMode` to it. I have passed `accidentalMode` here assuming
// you might update the lib function to handle 'auto', or fall back to 'sharp'.
export const fretboardDataAtom = atom<FretboardData>((get) => {
  const root = get(rootNoteAtom);
  const scale = get(scaleAtom);
  const chord = get(chordTypeAtom);
  const viewMode = get(viewModeAtom);
  const numFrets = get(numFretsAtom);
  const tuning = get(tuningAtom);

  // Visual params
  const notationMode = get(notationPrefAtom);
  const accidentalMode = get(accidentalModeAtom);

  // 1. Create a unique cache key that includes ALL dependencies
  const key = `${root}|${scale}|${chord}|${viewMode}|${numFrets}|${tuning}|${notationMode}|${accidentalMode}`;

  // 2. Check Cache
  const cached = fretboardDataCache.get(key);
  if (cached) return cached as FretboardData;

  // 3. Prepare args
  const tuningArray = tuning.split(",");

  // 4. Generate Data
  // NOTE: If generateFretboardData relies on `scale` specifically,
  // you might want to switch the `scale` arg based on `viewMode`.
  // For now, I'm passing the active scale state.
  const data = generateFretboardData(
    root,
    scale, // You might want to pass `chord` here if viewMode === 'chord'
    numFrets,
    tuningArray,
    // We pass accidentalMode (auto/sharp/flat) instead of the old notation pref
    accidentalMode as "sharp" | "flat"
  );

  fretboardDataCache.set(key, data);
  return data;
});
