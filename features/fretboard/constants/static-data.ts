/**
 * Application-wide static data
 * This file contains all static data used throughout the application
 */

// ========================================
// MUSICAL NOTES
// ========================================

/**
 * All 12 chromatic notes (sharp notation)
 */
export const NOTES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

/**
 * Chromatic scale with sharps (for calculations and display)
 */
export const CHROMATIC_SHARP = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
];

/**
 * Chromatic scale with flats (for calculations and display)
 */
export const CHROMATIC_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
];

// ========================================
// SCALES
// ========================================

/**
 * All available scale types (for UI selection)
 */
export const SCALES = [
  "Major",
  "Minor",
  "Harmonic Minor",
  "Melodic Minor",
  "Dorian",
  "Phrygian",
  "Lydian",
  "Mixolydian",
  "Locrian",
  "Major Pentatonic",
  "Minor Pentatonic",
  "Blues",
  "Whole Tone",
  "Diminished",
];

/**
 * Scale patterns (interval patterns in semitones)
 * Each array represents the intervals between consecutive notes in the scale
 */
export const SCALE_PATTERNS: Record<string, number[]> = {
  Major: [2, 2, 1, 2, 2, 2, 1],
  Minor: [2, 1, 2, 2, 1, 2, 2],
  "Harmonic Minor": [2, 1, 2, 2, 1, 3, 1],
  "Melodic Minor": [2, 1, 2, 2, 2, 2, 1],
  Dorian: [2, 1, 2, 2, 2, 1, 2],
  Phrygian: [1, 2, 2, 2, 1, 2, 2],
  Lydian: [2, 2, 2, 1, 2, 2, 1],
  Mixolydian: [2, 2, 1, 2, 2, 1, 2],
  Locrian: [1, 2, 2, 1, 2, 2, 2],
  "Major Pentatonic": [2, 2, 3, 2, 3],
  "Minor Pentatonic": [3, 2, 2, 3, 2],
  Blues: [3, 2, 1, 1, 3, 2],
  "Whole Tone": [2, 2, 2, 2, 2, 2],
  Diminished: [2, 1, 2, 1, 2, 1, 2, 1],
};

// ========================================
// INTERVALS
// ========================================

/**
 * Interval names for scale degrees
 * Index represents semitone distance from root
 */
export const INTERVAL_NAMES = [
  "R", // Root
  "b2", // Minor second
  "2", // Major second
  "b3", // Minor third
  "3", // Major third
  "4", // Perfect fourth
  "b5", // Diminished fifth
  "5", // Perfect fifth
  "b6", // Minor sixth
  "6", // Major sixth
  "b7", // Minor seventh
  "7", // Major seventh
];

/**
 * Color coding for each interval
 * Used to visually distinguish different scale degrees
 */
export const INTERVAL_COLORS: Record<string, string> = {
  R: "#FF8A8A", // Root - Soft red
  b2: "#FFD4A3", // Minor second - Soft peach
  "2": "#FFF9C4", // Major second - Soft yellow
  b3: "#A8E6CF", // Minor third - Soft mint
  "3": "#FFB3BA", // Major third - Soft coral
  "4": "#B5EAD7", // Perfect fourth - Mint
  b5: "#A8D8EA", // Diminished fifth - Soft sky blue
  "5": "#A0E7E5", // Perfect fifth - Aqua
  b6: "#E0BBE4", // Minor sixth - Lavender
  "6": "#C7CEEA", // Major sixth - Periwinkle
  b7: "#D8BFD8", // Minor seventh - Thistle
  "7": "#E2F0CB", // Major seventh - Tea green
};

// ========================================
// TUNING PRESETS
// ========================================

/**
 * Common guitar tuning presets
 * Each preset includes a display name and the notes from low to high string
 */
export const TUNING_PRESETS = [
  { name: "Standard (EADGBE)", notes: ["E", "A", "D", "G", "B", "E"] },
  { name: "Drop D", notes: ["D", "A", "D", "G", "B", "E"] },
  { name: "Drop C", notes: ["C", "G", "C", "F", "A", "D"] },
  { name: "Open G", notes: ["D", "G", "D", "G", "B", "D"] },
  { name: "DADGAD", notes: ["D", "A", "D", "G", "A", "D"] },
];

/**
 * Tuning options for settings (simplified display)
 */
/**
 * Tuning options for settings
 * Includes 'notes' array with specific octaves for audio playback and calculation
 */
export const TUNING_OPTIONS = [
  {
    name: "Standard (E)",
    value: "standard",
    notes: ["E2", "A2", "D3", "G3", "B3", "E4"],
  },
  {
    name: "Drop D",
    value: "drop_d",
    notes: ["D2", "A2", "D3", "G3", "B3", "E4"],
  },
  {
    name: "Drop C",
    value: "drop_c",
    notes: ["C2", "G2", "C3", "F3", "A3", "D4"],
  },
  {
    name: "Open G",
    value: "open_g",
    notes: ["D2", "G2", "D3", "G3", "B3", "D4"],
  },
  {
    name: "Open D",
    value: "open_d",
    notes: ["D2", "A2", "D3", "F#3", "A3", "D4"],
  },
  {
    name: "DADGAD",
    value: "dadgad",
    notes: ["D2", "A2", "D3", "G3", "A3", "D4"],
  },
];

/**
 * Default tuning array (Standard E tuning, low to high)
 * Index 0 = String 6 (Low E = E2)
 * Index 1 = String 5 (A = A2)
 * Index 2 = String 4 (D = D3)
 * Index 3 = String 3 (G = G3)
 * Index 4 = String 2 (B = B3)
 * Index 5 = String 1 (High E = E4)
 */
export const DEFAULT_TUNING_ARRAY = ["E", "A", "D", "G", "B", "E"];

// ========================================
// AUDIO SAMPLE MAPPING
// ========================================

/**
 * Available guitar samples for audio playback
 * Maps note names to their corresponding audio file names
 */
export const GUITAR_SAMPLES = {
  A2: "A2.mp3",
  A3: "A3.mp3",
  A4: "A4.mp3",
  "A#2": "As2.mp3",
  "A#3": "As3.mp3",
  "A#4": "As4.mp3",
  B2: "B2.mp3",
  B3: "B3.mp3",
  B4: "B4.mp3",
  C3: "C3.mp3",
  C4: "C4.mp3",
  C5: "C5.mp3",
  "C#3": "Cs3.mp3",
  "C#4": "Cs4.mp3",
  "C#5": "Cs5.mp3",
  D2: "D2.mp3",
  D3: "D3.mp3",
  D4: "D4.mp3",
  D5: "D5.mp3",
  "D#2": "Ds2.mp3",
  "D#3": "Ds3.mp3",
  "D#4": "Ds4.mp3",
  E2: "E2.mp3",
  E3: "E3.mp3",
  E4: "E4.mp3",
  F2: "F2.mp3",
  F3: "F3.mp3",
  F4: "F4.mp3",
  "F#2": "Fs2.mp3",
  "F#3": "Fs3.mp3",
  "F#4": "Fs4.mp3",
  G2: "G2.mp3",
  G3: "G3.mp3",
  G4: "G4.mp3",
  "G#2": "Gs2.mp3",
  "G#3": "Gs3.mp3",
  "G#4": "Gs4.mp3",
};

// ========================================
// PRACTICE EXERCISES
// ========================================

/**
 * Practice exercise interface
 */
export interface PracticeExercise {
  id: string;
  name: string;
  pattern: string;
  description: string;
  sequence: number[] | number[][];
}

/**
 * Pre-defined practice exercises for scale patterns
 * These work with any scale and help with technique development
 */
/**
 * Pre-defined practice exercises for scale patterns
 * These work with any scale and help with technique development
 */
export const PRACTICE_EXERCISES: PracticeExercise[] = [
  // 1. Basic Linear
  {
    id: "ascending",
    name: "Ascending Scale",
    pattern: "Linear Up",
    description: "Play scale degrees in order ascending",
    sequence: [0, 1, 2, 3, 4, 5, 6, 7],
  },
  {
    id: "descending",
    name: "Descending Scale",
    pattern: "Linear Down",
    description: "Play scale degrees in order descending",
    sequence: [7, 6, 5, 4, 3, 2, 1, 0],
  },

  // 2. Intervals (Thirds)
  {
    id: "thirds-ascending",
    name: "Thirds (Ascending)",
    pattern: "1-3, 2-4, 3-5...",
    description:
      "Play intervals of thirds moving up the scale. Breaks linear muscle memory.",
    sequence: [
      [0, 2],
      [1, 3],
      [2, 4],
      [3, 5],
      [4, 6],
      [5, 7],
      [6, 8], // Requires index > 7 handling (next octave)
      [7, 9],
    ],
  },
  {
    id: "thirds-descending",
    name: "Thirds (Descending)",
    pattern: "3-1, 4-2, 5-3...",
    description: "Play intervals of thirds moving down the scale.",
    sequence: [
      [7, 5],
      [6, 4],
      [5, 3],
      [4, 2],
      [3, 1],
      [2, 0],
    ],
  },

  // 3. Sequential Groups (Triplets)
  {
    id: "triplets",
    name: "Groups of Three",
    pattern: "1-2-3, 2-3-4...",
    description:
      "Three notes up, back one, three notes up. Classic soloing sequence.",
    sequence: [
      [0, 1, 2],
      [1, 2, 3],
      [2, 3, 4],
      [3, 4, 5],
      [4, 5, 6],
      [5, 6, 7],
      [6, 7, 8],
    ],
  },

  // 4. Sequential Groups (Quads)
  {
    id: "quads",
    name: "Groups of Four",
    pattern: "1-2-3-4, 2-3-4-5...",
    description: "Four notes up, back one. Builds picking stamina.",
    sequence: [
      [0, 1, 2, 3],
      [1, 2, 3, 4],
      [2, 3, 4, 5],
      [3, 4, 5, 6],
      [4, 5, 6, 7],
    ],
  },

  // 5. Arpeggios (Triads)
  {
    id: "diatonic-triads",
    name: "Diatonic Triads",
    pattern: "1-3-5, 2-4-6...",
    description:
      "Play the chord hidden inside the scale position (Root-3rd-5th).",
    sequence: [
      [0, 2, 4],
      [1, 3, 5],
      [2, 4, 6],
      [3, 5, 7],
      [4, 6, 8],
      [5, 7, 9],
    ],
  },

  // 6. Pedal Point
  {
    id: "pedal-point",
    name: "Pedal Point (Root)",
    pattern: "R-2, R-3, R-4...",
    description:
      "Always return to the Root note. Trains ear to hear key center.",
    sequence: [
      [0, 1],
      [0, 2],
      [0, 3],
      [0, 4],
      [0, 5],
      [0, 6],
      [0, 7],
    ],
  },

  // 7. Interval Jumps: Fourths (Modern/Jazz Sound)
  {
    id: "fourths",
    name: "Fourths",
    pattern: "1-4, 2-5, 3-6...",
    description: "Quartal harmony. Creates a more modern, suspended sound.",
    sequence: [
      [0, 3],
      [1, 4],
      [2, 5],
      [3, 6],
      [4, 7],
      [5, 8],
      [6, 9],
    ],
  },

  // 8. Interval Jumps: Sixths (Soul/Country Sound)
  {
    id: "sixths",
    name: "Sixths",
    pattern: "1-6, 2-7, 3-8...",
    description: "Wide intervals used often in R&B and Country lead playing.",
    sequence: [
      [0, 5],
      [1, 6],
      [2, 7],
      [3, 8],
      [4, 9],
      [5, 10], // Note: 10 represents the 11th scale degree (4th + octave)
    ],
  },

  // 9. Dexterity Pattern: The "Spider" Variation
  {
    id: "pattern-1324",
    name: "Pattern 1-3-2-4",
    pattern: "1-3-2-4, 3-5-4-6...",
    description: "A classic dexterity exercise that twists the fingers.",
    sequence: [
      [0, 2, 1, 3],
      [1, 3, 2, 4],
      [2, 4, 3, 5],
      [3, 5, 4, 6],
      [4, 6, 5, 7],
    ],
  },

  // 10. Visualization: Octaves
  {
    id: "octaves",
    name: "Octave Jumps",
    pattern: "1-8, 2-9...",
    description:
      "Connects the lower and higher registers. Critical for fretboard mapping.",
    sequence: [
      [0, 7],
      [1, 8],
      [2, 9],
      [3, 10],
      [4, 11],
    ],
  },

  // 11. Rock/Pop: Power Stacks
  {
    id: "power-chords",
    name: "Power Stacks (1-5-8)",
    pattern: "1-5-8, 2-6-9...",
    description:
      "Root, Fifth, and Octave. The foundation of rock guitar phrasing.",
    sequence: [
      [0, 4, 7],
      [1, 5, 8],
      [2, 6, 9],
      [3, 7, 10],
    ],
  },
];

// ========================================
// STRING OCTAVE MAPPING
// ========================================

/**
 * String octaves for standard tuning (matches DEFAULT_TUNING_ARRAY indexing)
 * Index 0 = String 6 (Low E = E2) -> octave 2
 * Index 1 = String 5 (A = A2) -> octave 2
 * Index 2 = String 4 (D = D3) -> octave 3
 * Index 3 = String 3 (G = G3) -> octave 3
 * Index 4 = String 2 (B = B3) -> octave 3
 * Index 5 = String 1 (High E = E4) -> octave 4
 *
 * Used for calculating note octaves based on string and fret
 */
export const STRING_OCTAVES_STANDARD = [2, 2, 3, 3, 3, 4];

/**
 * Pattern note display configuration
 */
export interface MiniPatternNote {
  string: number;
  fret: number;
  isRoot: boolean;
}
