import { atom } from "jotai";
import {
  generateFretboardData,
  type ScalePattern,
  type FretboardData,
} from "@/features/fretboard/lib";
import {
  DEFAULT_BPM,
  DEFAULT_NOTATION_PREF,
  DEFAULT_NUM_FRETS,
  DEFAULT_ROOT_NOTE,
  DEFAULT_SCALE,
  DEFAULT_TUNING,
} from "@/features/fretboard/constants";

// In-memory cache to avoid recomputing expensive fretboard data during
// development and hydration churn (helps reduce perceived delay).
const fretboardDataCache = new Map<string, unknown>();

// Default atoms (in-memory)
export const rootNoteAtom = atom<string>(DEFAULT_ROOT_NOTE);
export const scaleAtom = atom<string>(DEFAULT_SCALE);
export const numFretsAtom = atom<number>(DEFAULT_NUM_FRETS);
export const tuningAtom = atom<string>(DEFAULT_TUNING);
export const notationPrefAtom = atom<"sharp" | "flat">(
  DEFAULT_NOTATION_PREF as "sharp" | "flat"
);
export const bpmAtom = atom<number>(DEFAULT_BPM);
// Active pattern selection is ephemeral UI state and should not be persisted to localStorage
export const activePatternPositionAtom = atom<number | null>(null);

// Volatile UI state
export const activePatternAtom = atom<ScalePattern | null>(null);

// Derived atom: generated fretboard data based on persisted state
export const fretboardDataAtom = atom<FretboardData>((get) => {
  const root = get(rootNoteAtom);
  const scale = get(scaleAtom);
  const numFrets = get(numFretsAtom);
  const tuning = get(tuningAtom);
  const notationPref = get(notationPrefAtom);

  const key = `${root}|${scale}|${numFrets}|${tuning}|${notationPref}`;
  const cached = fretboardDataCache.get(key);
  if (cached) return cached as FretboardData;

  const tuningArray = tuning.split(",");

  const data = generateFretboardData(
    root,
    scale,
    numFrets,
    tuningArray,
    notationPref
  );

  fretboardDataCache.set(key, data);
  return data;
});
