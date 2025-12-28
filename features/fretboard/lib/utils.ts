// Generate fretboard data on the server
import {
  generateScaleNotes,
  generateNoteToIntervalMap,
  getNoteAtFret,
  generateChromaticScale,
} from "@/features/fretboard/lib/music-theory";
import {
  SCALE_LENGTH,
  NUT_WIDTH_PERCENT,
  RIGHT_MARGIN_PERCENT,
  NUT_WIDTH_PX,
  AVAILABLE_WIDTH_MARGIN_PX,
  FRET_MARKERS_SINGLE,
  FRET_MARKERS_DOUBLE,
  PATTERN_SPAN,
  MIN_NOTES_PER_PATTERN,
  MIN_ROOT_FRET_DISTANCE,
  PERCENTAGE_PRECISION,
  DEFAULT_CONTAINER_WIDTH,
  STRING_HEIGHT_REM,
} from "@/features/fretboard/constants";
import { INTERVAL_COLORS } from "@/features/fretboard/constants";
import { AccidentalMode } from "@/store/atoms";

export interface FretNote {
  note: string;
  interval: string;
  color: string;
  isRoot: boolean;
  fret: number;
  stringIdx: number;
  xPercent: number; // Using percentage instead of pixels
  y: number;
}

export interface ChromaticNote {
  note: string;
  isInScale: boolean;
  interval: string;
  color: string;
}

export interface PatternNote {
  string: number; // 1-6 (1 is high E, 6 is low E)
  fret: number;
  degree: number; // 0-based index in scale
  isRoot: boolean;
}

export interface ScalePattern {
  position: number;
  name: string;
  description: string;
  notes: PatternNote[];
  minFret: number;
  maxFret: number;
}

export interface FretboardData {
  notes: FretNote[];
  chromaticScale: ChromaticNote[];
  fretPositionsPercent: number[]; // Percentages for responsive scaling
  markers: {
    type: "single" | "double";
    fret: number;
    xPercent: number; // Using percentage
  }[];
  scaleNotes: string[];
  noteToInterval: Record<string, string>;
  patterns: ScalePattern[]; // Generated patterns from actual fretboard
}

/**
 * Calculate fret positions as percentages (0-100)
 * This allows CSS to handle responsive scaling without JavaScript
 */
export function calculateFretPositionsAsPercentages(
  numFrets: number
): number[] {
  const positions: number[] = [0];

  for (let i = 1; i <= numFrets; i++) {
    const distance = SCALE_LENGTH * (1 - Math.pow(2, -i / 12));
    positions.push(distance);
  }

  const totalLength = positions[positions.length - 1];
  const availablePercent = 100 - NUT_WIDTH_PERCENT - RIGHT_MARGIN_PERCENT;

  // Convert to percentages and round to 4 decimal places for consistent hydration
  return positions.map((pos) => {
    const percent = NUT_WIDTH_PERCENT + (pos / totalLength) * availablePercent;
    return Math.round(percent * 10000) / 10000;
  });
}

/**
 * Calculate fret positions based on scale length (legacy, for server-side initial render)
 */
export function calculateFretPositions(
  numFrets: number,
  containerWidth: number = DEFAULT_CONTAINER_WIDTH
): number[] {
  const positions: number[] = [0];

  for (let i = 1; i <= numFrets; i++) {
    const distance = SCALE_LENGTH * (1 - Math.pow(2, -i / 12));
    positions.push(distance);
  }

  const totalLength = positions[positions.length - 1];
  const availableWidth =
    containerWidth - NUT_WIDTH_PX - AVAILABLE_WIDTH_MARGIN_PX;

  return positions.map(
    (pos) => NUT_WIDTH_PX + (pos / totalLength) * availableWidth
  );
}

/**
 * Generate complete fretboard data
 */
export function generateFretboardData(
  rootNote: string,
  scale: string,
  numFrets: number,
  tuning: string[],
  notationPref: AccidentalMode
): FretboardData {
  const scaleNotes = generateScaleNotes(rootNote, scale, notationPref);
  const noteToInterval = generateNoteToIntervalMap(
    scaleNotes,
    rootNote,
    notationPref
  );
  const fretPositionsPercent = calculateFretPositionsAsPercentages(numFrets);

  const stringHeight = STRING_HEIGHT_REM;
  const notes: FretNote[] = [];
  const markers: FretboardData["markers"] = [];

  // Generate markers
  for (let fret = 1; fret <= numFrets; fret++) {
    const fretXPercent = fretPositionsPercent[fret];
    const prevFretXPercent = fretPositionsPercent[fret - 1];
    const noteXPercent =
      Math.round(((prevFretXPercent + fretXPercent) / 2) * 10000) / 10000;

    if (FRET_MARKERS_SINGLE.includes(fret)) {
      markers.push({ type: "single", fret, xPercent: noteXPercent });
    } else if (FRET_MARKERS_DOUBLE.includes(fret)) {
      markers.push({ type: "double", fret, xPercent: noteXPercent });
    }
  }

  // Generate notes for each fret and string
  for (let fret = 0; fret <= numFrets; fret++) {
    const fretXPercent = fretPositionsPercent[fret];
    const prevFretXPercent =
      fret > 0 ? fretPositionsPercent[fret - 1] : fretPositionsPercent[0];
    const noteXPercent =
      fret === 0
        ? fretXPercent
        : Math.round(((prevFretXPercent + fretXPercent) / 2) * 10000) / 10000;

    tuning.forEach((stringNote, stringIdx) => {
      const note = getNoteAtFret(stringNote, fret, notationPref);
      const isInScale = scaleNotes.includes(note);

      if (isInScale) {
        const interval = noteToInterval[note];
        const isRoot = interval === "R";
        const color = INTERVAL_COLORS[interval];

        notes.push({
          note,
          interval,
          color,
          isRoot,
          fret,
          stringIdx,
          xPercent: noteXPercent,
          y: (tuning.length - 1 - stringIdx) * stringHeight + stringHeight / 2,
        });
      }
    });
  }

  // Generate chromatic scale
  const chromaticScaleNotes = generateChromaticScale(rootNote, notationPref);
  const chromaticScale: ChromaticNote[] = chromaticScaleNotes.map((note) => {
    const isInScale = scaleNotes.includes(note);
    const interval = noteToInterval[note] || "-";
    const color = isInScale ? INTERVAL_COLORS[interval] : "#2d2d2d";

    return { note, isInScale, interval, color };
  });

  // Generate patterns from actual fretboard notes
  const patterns = generatePatternsFromFretboard(
    notes,
    scaleNotes,
    tuning,
    numFrets
  );

  return {
    notes,
    chromaticScale,
    fretPositionsPercent,
    markers,
    scaleNotes,
    noteToInterval,
    patterns,
  };
}

/**
 * Generate scale patterns from the actual fretboard notes
 * Patterns are created by analyzing note clusters on the fretboard
 * Only complete patterns within the fret range are returned
 */
function generatePatternsFromFretboard(
  fretboardNotes: FretNote[],
  scaleNotes: string[],
  tuning: string[],
  maxFrets: number
): ScalePattern[] {
  const patterns: ScalePattern[] = [];

  // Find all root note positions on the fretboard
  const rootPositions = fretboardNotes
    .filter((note) => note.isRoot)
    .map((note) => ({
      fret: note.fret,
      string: note.stringIdx + 1, // Convert to string number (1-6)
    }))
    .sort((a, b) => a.fret - b.fret);

  // For each root position, try to create a pattern
  let patternNum = 1;
  const usedRootFrets = new Set<number>();

  for (const rootPos of rootPositions) {
    // Skip if we've already used a root near this fret
    if (
      Array.from(usedRootFrets).some(
        (usedFret) => Math.abs(usedFret - rootPos.fret) < MIN_ROOT_FRET_DISTANCE
      )
    ) {
      continue;
    }

    // Define pattern range (slightly before and after root)
    const patternStartFret = Math.max(0, rootPos.fret - 1);
    const patternEndFret = patternStartFret + PATTERN_SPAN;

    // Check if pattern is fully within fretboard
    if (patternEndFret > maxFrets) {
      continue; // Discard partial patterns
    }

    // Collect all notes in this pattern range
    const patternNotes: PatternNote[] = [];

    for (const note of fretboardNotes) {
      if (note.fret >= patternStartFret && note.fret <= patternEndFret) {
        const stringNum = note.stringIdx + 1;
        const degree = scaleNotes.indexOf(note.note);

        patternNotes.push({
          string: stringNum,
          fret: note.fret,
          degree,
          isRoot: note.isRoot,
        });
      }
    }

    // Only include if pattern has enough notes
    if (patternNotes.length >= MIN_NOTES_PER_PATTERN) {
      patterns.push({
        position: patternNum,
        name: `Position ${patternNum}`,
        description: `Pattern starting at fret ${patternStartFret}`,
        notes: patternNotes,
        minFret: patternStartFret,
        maxFret: patternEndFret,
      });

      usedRootFrets.add(rootPos.fret);
      patternNum++;

      // Limit to 5 patterns maximum
      // if (patterns.length >= 5) break;
    }
  }

  return patterns;
}
