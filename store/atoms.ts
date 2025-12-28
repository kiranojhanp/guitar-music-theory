import { atom } from "jotai";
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
export const rootNoteAtom = atom<string>(DEFAULT_ROOT_NOTE);
export const numFretsAtom = atom<number>(DEFAULT_NUM_FRETS);
export const tuningAtom = atom<string>(DEFAULT_TUNING);
export const bpmAtom = atom<number>(DEFAULT_BPM);

// --- Mode Switching ---
export const viewModeAtom = atom<ViewMode>("scale");

// --- Scale State ---
export const scaleAtom = atom<string>(DEFAULT_SCALE);

// --- Chord State ---
export const chordTypeAtom = atom<string>("major");

// --- Visual Preferences ---
// Controls whether the UI renders "3m" (Interval) or "C#" (Note)
export const notationPrefAtom = atom<NotationMode>("note");

// Controls spelling logic: "Auto" (Smart Tonal), "Sharp" (Force #), "Flat" (Force b)
export const accidentalModeAtom = atom<AccidentalMode>("sharp (♯)");

// ----------------------------------------------------------------------------

// --- Active Pattern State (Ephemeral) ---
// Position index in the sequence (e.g., currently playing note index 3 of 8)
export const activePatternPositionAtom = atom<number | null>(null);

// The actual pattern object currently selected
export const activePatternAtom = atom<ScalePattern | null>(null);
