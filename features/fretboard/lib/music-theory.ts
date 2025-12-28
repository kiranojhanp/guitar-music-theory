// Pure music theory utilities - can run on server
import {
  SCALE_PATTERNS,
  CHROMATIC_SHARP,
  CHROMATIC_FLAT,
  INTERVAL_NAMES,
  INTERVAL_COLORS,
  TUNING_PRESETS,
} from "@/features/fretboard/constants";
import { AccidentalMode } from "@/store/atoms";

// Re-export for backward compatibility
export const scalePatterns = SCALE_PATTERNS;
export const chromaticSharp = CHROMATIC_SHARP;
export const chromaticFlat = CHROMATIC_FLAT;
export const intervalNames = INTERVAL_NAMES;
export const intervalColors = INTERVAL_COLORS;
export const tuningPresets = TUNING_PRESETS;

/**
 * Generate scale notes from a root note and scale pattern
 */
export function generateScaleNotes(
  rootNote: string,
  scale: string,
  notationPref: AccidentalMode
): string[] {
  const chromatic = notationPref === "sharp" ? CHROMATIC_SHARP : CHROMATIC_FLAT;
  const rootIdx = chromatic.indexOf(rootNote);
  const pattern = SCALE_PATTERNS[scale] || SCALE_PATTERNS.Major;

  const scaleNotes: string[] = [];
  let currentIdx = rootIdx;
  scaleNotes.push(chromatic[currentIdx]);

  for (const interval of pattern) {
    currentIdx = (currentIdx + interval) % 12;
    scaleNotes.push(chromatic[currentIdx]);
  }

  return scaleNotes;
}

/**
 * Map notes to their intervals relative to root
 */
export function generateNoteToIntervalMap(
  scaleNotes: string[],
  rootNote: string,
  notationPref: AccidentalMode
): Record<string, string> {
  const chromatic = notationPref === "sharp" ? CHROMATIC_SHARP : CHROMATIC_FLAT;
  const rootIdx = chromatic.indexOf(rootNote);
  const noteToInterval: Record<string, string> = {};

  scaleNotes.forEach((note) => {
    const noteIdx = chromatic.indexOf(note);
    const semitones = (noteIdx - rootIdx + 12) % 12;
    noteToInterval[note] = INTERVAL_NAMES[semitones] || "R";
  });

  return noteToInterval;
}

/**
 * Get note at a specific fret on a string
 */
export function getNoteAtFret(
  stringNote: string,
  fret: number,
  notationPref: AccidentalMode
): string {
  const chromatic = notationPref === "sharp" ? CHROMATIC_SHARP : CHROMATIC_FLAT;
  const startIdx = chromatic.indexOf(stringNote);
  return chromatic[(startIdx + fret) % 12];
}

/**
 * Generate all chromatic notes starting from root
 */
export function generateChromaticScale(
  rootNote: string,
  notationPref: AccidentalMode
): string[] {
  const chromatic = notationPref === "sharp" ? CHROMATIC_SHARP : CHROMATIC_FLAT;
  const rootIdx = chromatic.indexOf(rootNote);

  return Array.from({ length: 13 }).map((_, i) => {
    return chromatic[(rootIdx + i) % 12];
  });
}
