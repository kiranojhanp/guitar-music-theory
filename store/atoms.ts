import { atom } from "jotai";
import { atomWithStorage } from "jotai/utils";
import {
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
export type AccidentalMode = "sharp (♯)" | "flat (♭)";

// ============================================================================
// ATOMS
// ============================================================================

// In-memory cache to avoid recomputing expensive fretboard data
const fretboardDataCache = new Map<string, unknown>();

// --- Core Settings ---
export const rootNoteAtom = atomWithStorage<string>("fretboard:rootNote", DEFAULT_ROOT_NOTE);
export const numFretsAtom = atomWithStorage<number>("fretboard:numFrets", DEFAULT_NUM_FRETS);
export const tuningAtom = atomWithStorage<string>("fretboard:tuning", DEFAULT_TUNING);
export const bpmAtom = atomWithStorage<number>("fretboard:bpm", DEFAULT_BPM);

// --- Mode Switching ---
export const viewModeAtom = atomWithStorage<ViewMode>("fretboard:viewMode", "scale");

// --- Scale State ---
export const scaleAtom = atomWithStorage<string>("fretboard:scale", DEFAULT_SCALE);

// --- Chord State ---
export const chordTypeAtom = atomWithStorage<string>("fretboard:chordType", "major");

// --- Visual Preferences ---
// Controls whether the UI renders "3m" (Interval) or "C#" (Note)
export const notationPrefAtom = atomWithStorage<NotationMode>("fretboard:notationPref", "note");

// Controls spelling logic: "Auto" (Smart Tonal), "Sharp" (Force #), "Flat" (Force b)
export const accidentalModeAtom = atomWithStorage<AccidentalMode>("fretboard:accidentalMode", "sharp (♯)");

// ----------------------------------------------------------------------------

// --- Active Pattern State (Persistent with Smart Reset) ---
// Position index in the pattern array (persists across reloads)
export const activePatternPositionAtom = atomWithStorage<number | null>("fretboard:activePatternPosition", null);

// The actual pattern object currently selected (ephemeral - recomputed from position)
export const activePatternAtom = atom<ScalePattern | null>(null);
