/**
 * Application-wide constants
 * This file contains all constant values used throughout the application
 * Data is imported from the centralized fretboard-data.json file
 */

import fretboardData from "../../../data/fretboard-data.json";

// ========================================
// FRETBOARD LAYOUT CONSTANTS
// ========================================

export const STRINGS_NUMBER = fretboardData.fretboardLayout.stringsNumber;
export const STRING_SPACING = fretboardData.fretboardLayout.stringSpacing;
export const SCALE_LENGTH = fretboardData.fretboardLayout.scaleLength;
export const NUT_WIDTH_PERCENT = fretboardData.fretboardLayout.nutWidthPercent;
export const RIGHT_MARGIN_PERCENT = fretboardData.fretboardLayout.rightMarginPercent;
export const NUT_WIDTH_PX = fretboardData.fretboardLayout.nutWidthPx;
export const AVAILABLE_WIDTH_MARGIN_PX = fretboardData.fretboardLayout.availableWidthMarginPx;
export const FRET_MARKERS_SINGLE = fretboardData.fretboardLayout.fretMarkersSingle;
export const FRET_MARKERS_DOUBLE = fretboardData.fretboardLayout.fretMarkersDouble;

// ========================================
// PATTERN GENERATION CONSTANTS
// ========================================

export const PATTERN_SPAN = fretboardData.patternGeneration.patternSpan;
export const MIN_NOTES_PER_PATTERN = fretboardData.patternGeneration.minNotesPerPattern;
export const MAX_PATTERNS = fretboardData.patternGeneration.maxPatterns;
export const MIN_ROOT_FRET_DISTANCE = fretboardData.patternGeneration.minRootFretDistance;

// ========================================
// AUDIO CONSTANTS
// ========================================

export const AUDIO_SAMPLES_BASE_URL = fretboardData.audio.samplesBaseUrl;
export const AUDIO_RELEASE_TIME = fretboardData.audio.releaseTime;
export const AUDIO_DEFAULT_VOLUME = fretboardData.audio.defaultVolume;
export const DEFAULT_NOTE_DURATION = fretboardData.audio.defaultNoteDuration;
export const DEFAULT_CHORD_DURATION = fretboardData.audio.defaultChordDuration;
export const DEFAULT_ARPEGGIO_INTERVAL = fretboardData.audio.defaultArpeggioInterval;

// ========================================
// UI/UX CONSTANTS
// ========================================

export const PERCENTAGE_PRECISION = fretboardData.ui.percentagePrecision;
export const DEFAULT_CONTAINER_WIDTH = fretboardData.ui.defaultContainerWidth;
export const MAX_CONTENT_WIDTH = fretboardData.ui.maxContentWidth;
export const MIN_FRET_WIDTH = fretboardData.ui.minFretWidth;
export const STRING_HEIGHT_REM = fretboardData.ui.stringHeightRem;

// ========================================
// DEFAULT VALUES & SETTINGS
// ========================================

export const DEFAULT_ROOT_NOTE = fretboardData.defaults.rootNote;
export const DEFAULT_SCALE = fretboardData.defaults.scale;
export const DEFAULT_NUM_FRETS = fretboardData.defaults.numFrets;
export const DEFAULT_BPM = fretboardData.defaults.bpm;
export const DEFAULT_AUDIO_ENABLED = fretboardData.defaults.audioEnabled;

/**
 * Default tuning string.
 * IMPORTANT: This must exactly match one of the 'value' fields in TUNING_OPTIONS
 * (in static-data.ts) for the dropdown to prefill correctly.
 */
export const DEFAULT_TUNING = fretboardData.defaults.tuning;

// ========================================
// NOTATION & VIEW MODES
// ========================================

/**
 * Available options for the "Notation Display" toggle
 */
export const NOTATION_OPTIONS = fretboardData.notation.options as ["note", "interval"];

/**
 * Labels for the Notation toggle
 */
export const NOTATION_SYMBOLS: Record<
  (typeof NOTATION_OPTIONS)[number],
  string
> = fretboardData.notation.symbols as Record<"note" | "interval", string>;

/**
 * Available options for the "Accidentals" sub-toggle
 */
export const ACCIDENTAL_OPTIONS = fretboardData.notation.accidentalOptions as ["auto", "sharp", "flat"];

/**
 * Default notation preference
 */
export const DEFAULT_NOTATION_PREF = fretboardData.defaults.notationPref;
export const DEFAULT_SHOW_NOTATION = fretboardData.defaults.showNotation;

// ========================================
// MUSIC THEORY CONSTANTS
// ========================================

export const SEMITONES_PER_OCTAVE = fretboardData.musicTheory.semitonesPerOctave;
export const CHROMATIC_SCALE_LENGTH = fretboardData.musicTheory.chromaticScaleLength;
export const STANDARD_TUNING_OCTAVES = fretboardData.tuning.standard.octaves;
export const STANDARD_TUNING_NOTES = fretboardData.tuning.standard.notes;
export const OCTAVE_ADJUSTMENT_THRESHOLD_LOW = fretboardData.musicTheory.octaveAdjustmentThresholdLow;
export const OCTAVE_ADJUSTMENT_THRESHOLD_HIGH = fretboardData.musicTheory.octaveAdjustmentThresholdHigh;

// ========================================
// DROPDOWN OPTION LISTS
// ========================================

export const FRETS_OPTIONS = fretboardData.dropdownOptions.frets;
export const FRET_COUNT_OPTIONS = fretboardData.dropdownOptions.fretCount;

/**
 * String octaves for standard tuning (matches DEFAULT_TUNING indexing)
 * Used for calculating note octaves based on string and fret
 */
export const STRING_OCTAVES_STANDARD = fretboardData.tuning.standard.stringOctavesStandard;

/**
 * Pattern note display configuration interface
 */
export interface MiniPatternNote {
  string: number;
  fret: number;
  isRoot: boolean;
}

// ========================================
// CAGED PATTERN ANCHOR POINTS
// ========================================

export const CAGED_ANCHOR_POINTS = fretboardData.patternGeneration.cagedAnchorPoints;
