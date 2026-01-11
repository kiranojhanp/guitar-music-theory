/**
 * Application-wide static data
 * This file contains all static data used throughout the application
 * Data is imported from the centralized fretboard-data.json file
 */

import { Scale } from "tonal";
import fretboardData from "../../../data/fretboard-data.json";

// ========================================
// MUSICAL NOTES
// ========================================

/**
 * All 12 chromatic notes (sharp notation)
 * Used for root note selection in UI
 */
export const NOTES = fretboardData.musicTheory.notes;

// ========================================
// SCALES
// ========================================

/**
 * All available scale types (for UI selection)
 * Generated dynamically from Tonal.js
 */
export const SCALES = Scale.names();

// ========================================
// INTERVALS
// ========================================

/**
 * Color coding for each interval using Tonal.js notation
 * Used to visually distinguish different scale degrees
 * Format: "1P" (perfect unison), "2M" (major 2nd), "3m" (minor 3rd), etc.
 */
export const INTERVAL_COLORS: Record<string, string> = fretboardData.musicTheory.intervalColors as Record<string, string>;

// ========================================
// TUNING OPTIONS
// ========================================

/**
 * Tuning options for settings.
 * IMPORTANT: The 'value' must match the CSV string format used in DEFAULT_TUNING
 * to ensure the UI Select component finds a matching value.
 */
export const TUNING_OPTIONS = fretboardData.tuning.options;

// ========================================
// AUDIO SAMPLE MAPPING
// ========================================

/**
 * Available guitar samples for audio playback
 * Maps note names to their corresponding audio file names
 */
export const GUITAR_SAMPLES = fretboardData.audio.samples as Record<string, string>;
