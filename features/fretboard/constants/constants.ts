/**
 * Application-wide constants
 * This file contains all constant values used throughout the application
 */

// ========================================
// FRETBOARD LAYOUT CONSTANTS
// ========================================

/**
 * Number of strings
 */
export const STRINGS_NUMBER = 6;

/**
 * Spacing between strings in pixels
 */
export const STRING_SPACING = 56;

/**
 * Guitar scale length in millimeters (used for fret position calculations)
 */
export const SCALE_LENGTH = 650;

/**
 * Nut width as a percentage of the fretboard width
 */
export const NUT_WIDTH_PERCENT = 4;

/**
 * Right margin as a percentage of the fretboard width
 */
export const RIGHT_MARGIN_PERCENT = 5;

/**
 * Nut width in pixels (for legacy calculations)
 */
export const NUT_WIDTH_PX = 50;

/**
 * Available width margin in pixels (for legacy calculations)
 */
export const AVAILABLE_WIDTH_MARGIN_PX = 60;

/**
 * Fret markers for single dot positions (3rd, 5th, 7th, 9th, 15th, 17th, 19th, 21st)
 */
export const FRET_MARKERS_SINGLE = [3, 5, 7, 9, 15, 17, 19, 21];

/**
 * Fret markers for double dot positions (12th, 24th)
 */
export const FRET_MARKERS_DOUBLE = [12, 24];

// ========================================
// PATTERN GENERATION CONSTANTS
// ========================================

/**
 * Typical span of a scale pattern in frets
 */
export const PATTERN_SPAN = 4;

/**
 * Minimum number of notes required for a valid pattern
 */
export const MIN_NOTES_PER_PATTERN = 12;

/**
 * Maximum number of patterns to generate
 */
export const MAX_PATTERNS = 5;

/**
 * Minimum distance between root notes for pattern generation
 */
export const MIN_ROOT_FRET_DISTANCE = 3;

// ========================================
// AUDIO CONSTANTS
// ========================================

/**
 * Base URL for guitar sample CDN
 */
export const AUDIO_SAMPLES_BASE_URL =
  "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/guitar-acoustic/";

/**
 * Release time for audio samples in seconds
 */
export const AUDIO_RELEASE_TIME = 0.5;

/**
 * Default volume level
 */
export const AUDIO_DEFAULT_VOLUME = 0;

/**
 * Default note duration
 */
export const DEFAULT_NOTE_DURATION = "8n";

/**
 * Default chord duration
 */
export const DEFAULT_CHORD_DURATION = "2n";

/**
 * Default arpeggio note interval in seconds
 */
export const DEFAULT_ARPEGGIO_INTERVAL = 0.2;

/**
 * Default BPM for playback
 */
export const DEFAULT_BPM = 60;

// ========================================
// UI/UX CONSTANTS
// ========================================

/**
 * Precision for rounding percentage values (decimal places)
 */
export const PERCENTAGE_PRECISION = 4;

/**
 * Default container width for fretboard in pixels
 */
export const DEFAULT_CONTAINER_WIDTH = 1200;

/**
 * Maximum width for the main content area
 */
export const MAX_CONTENT_WIDTH = "1800px";

/**
 * Minimum width per fret in pixels
 */
export const MIN_FRET_WIDTH = 70;

/**
 * String height in rem units
 */
export const STRING_HEIGHT_REM = 3.5;

// ========================================
// DEFAULT VALUES
// ========================================

/**
 * Default root note
 */
export const DEFAULT_ROOT_NOTE = "C";

/**
 * Default scale type
 */
export const DEFAULT_SCALE = "Major";

/**
 * Default number of frets to display
 */
export const DEFAULT_NUM_FRETS = 13;

/**
 * Common fret counts offered in UI selects
 */
export const FRETS_OPTIONS = [12, 13, 15, 18, 20, 21, 22, 24, 27, 30, 36];

/**
 * Default tuning (Standard E tuning, from low to high)
 */
export const DEFAULT_TUNING = "E,A,D,G,B,E";

/**
 * Default notation preference
 */
export const DEFAULT_NOTATION_PREF = "sharp";

/**
 * Notation options available in the UI
 */
export const NOTATION_OPTIONS = ["sharp", "flat"] as const;

/**
 * Notation symbol glyphs (useful in UI)
 */
export const NOTATION_SYMBOLS: Record<
  (typeof NOTATION_OPTIONS)[number],
  string
> = {
  sharp: "♯",
  flat: "♭",
};

/**
 * Default display notation type
 */
export const DEFAULT_SHOW_NOTATION = "degrees";

/**
 * Default audio enabled state
 */
export const DEFAULT_AUDIO_ENABLED = true;

// ========================================
// MUSIC THEORY CONSTANTS
// ========================================

/**
 * Number of semitones in an octave
 */
export const SEMITONES_PER_OCTAVE = 12;

/**
 * Number of notes in chromatic scale display
 */
export const CHROMATIC_SCALE_LENGTH = 13;

/**
 * Standard tuning octaves for each string (from high E to low E)
 */
export const STANDARD_TUNING_OCTAVES = [4, 3, 3, 3, 2, 2];

/**
 * Standard tuning notes for each string (from high E to low E)
 */
export const STANDARD_TUNING_NOTES = ["E", "B", "G", "D", "A", "E"];

/**
 * Octave adjustment threshold for non-standard tunings
 */
export const OCTAVE_ADJUSTMENT_THRESHOLD_LOW = -6;

/**
 * Octave adjustment threshold for non-standard tunings
 */
export const OCTAVE_ADJUSTMENT_THRESHOLD_HIGH = 6;

// ========================================
// FRETBOARD OPTIONS
// ========================================

/**
 * Available fret count options
 */
export const FRET_COUNT_OPTIONS = [12, 13, 15, 17, 19, 21, 24];
