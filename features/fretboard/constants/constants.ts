/**
 * Application-wide constants
 * This file contains all constant values used throughout the application
 */

// ========================================
// FRETBOARD LAYOUT CONSTANTS
// ========================================

export const STRINGS_NUMBER = 6;
export const STRING_SPACING = 56;
export const SCALE_LENGTH = 650;
export const NUT_WIDTH_PERCENT = 4;
export const RIGHT_MARGIN_PERCENT = 5;
export const NUT_WIDTH_PX = 50;
export const AVAILABLE_WIDTH_MARGIN_PX = 60;
export const FRET_MARKERS_SINGLE = [3, 5, 7, 9, 15, 17, 19, 21];
export const FRET_MARKERS_DOUBLE = [12, 24];

// ========================================
// PATTERN GENERATION CONSTANTS
// ========================================

export const PATTERN_SPAN = 4;
export const MIN_NOTES_PER_PATTERN = 12;
export const MAX_PATTERNS = 5;
export const MIN_ROOT_FRET_DISTANCE = 3;

// ========================================
// AUDIO CONSTANTS
// ========================================

export const AUDIO_SAMPLES_BASE_URL =
  "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/guitar-acoustic/";
export const AUDIO_RELEASE_TIME = 0.5;
export const AUDIO_DEFAULT_VOLUME = 0; // Restored (Fixed the build error)
export const DEFAULT_NOTE_DURATION = "8n";
export const DEFAULT_CHORD_DURATION = "2n";
export const DEFAULT_ARPEGGIO_INTERVAL = 0.2;

// ========================================
// UI/UX CONSTANTS
// ========================================

export const PERCENTAGE_PRECISION = 4;
export const DEFAULT_CONTAINER_WIDTH = 1200;
export const MAX_CONTENT_WIDTH = "1800px";
export const MIN_FRET_WIDTH = 70;
export const STRING_HEIGHT_REM = 3.5;

// ========================================
// DEFAULT VALUES & SETTINGS
// ========================================

export const DEFAULT_ROOT_NOTE = "C";
export const DEFAULT_SCALE = "major";
export const DEFAULT_NUM_FRETS = 24; // Updated to 24 to match a standard option
export const DEFAULT_BPM = 120;
export const DEFAULT_AUDIO_ENABLED = true;

/**
 * Default tuning string.
 * IMPORTANT: This must exactly match one of the 'value' fields in TUNING_OPTIONS
 * (in static-data.ts) for the dropdown to prefill correctly.
 */
export const DEFAULT_TUNING = "E2,A2,D3,G3,B3,E4";

// ========================================
// NOTATION & VIEW MODES
// ========================================

/**
 * Available options for the "Notation Display" toggle
 */
export const NOTATION_OPTIONS = ["note", "interval"] as const;

/**
 * Labels for the Notation toggle
 */
export const NOTATION_SYMBOLS: Record<
  (typeof NOTATION_OPTIONS)[number],
  string
> = {
  note: "Note",
  interval: "Int",
};

/**
 * Available options for the "Accidentals" sub-toggle
 */
export const ACCIDENTAL_OPTIONS = ["auto", "sharp", "flat"] as const;

/**
 * Default notation preference
 */
export const DEFAULT_NOTATION_PREF = "note";
export const DEFAULT_SHOW_NOTATION = "degrees";

// ========================================
// MUSIC THEORY CONSTANTS
// ========================================

export const SEMITONES_PER_OCTAVE = 12;
export const CHROMATIC_SCALE_LENGTH = 13;
export const STANDARD_TUNING_OCTAVES = [4, 3, 3, 3, 2, 2];
export const STANDARD_TUNING_NOTES = ["E", "B", "G", "D", "A", "E"];
export const OCTAVE_ADJUSTMENT_THRESHOLD_LOW = -6;
export const OCTAVE_ADJUSTMENT_THRESHOLD_HIGH = 6;

// ========================================
// DROPDOWN OPTION LISTS
// ========================================

export const FRETS_OPTIONS = [12, 13, 15, 18, 20, 21, 22, 24, 27, 30, 36];
export const FRET_COUNT_OPTIONS = [12, 13, 15, 17, 19, 21, 24];

/**
 * String octaves for standard tuning (matches DEFAULT_TUNING indexing)
 * Used for calculating note octaves based on string and fret
 */
export const STRING_OCTAVES_STANDARD = [2, 2, 3, 3, 3, 4];

/**
 * Pattern note display configuration interface
 */
export interface MiniPatternNote {
  string: number;
  fret: number;
  isRoot: boolean;
}
