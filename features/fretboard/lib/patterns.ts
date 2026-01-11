import { Note, Interval } from "tonal";
// 1. Import the types directly from your utils to avoid mismatches
import type { ScalePattern, PatternNote } from "@/features/fretboard/lib/utils";
import { PATTERN_SPAN } from "@/features/fretboard/constants/constants";

/**
 * Dynamically generates pattern positions based on number of frets available.
 * Distributes patterns evenly across the fretboard to avoid empty areas.
 */
const generateAnchorPoints = (numFrets: number, patternSpan: number): number[] => {
  // Always start with fret 0
  const anchorPoints: number[] = [0];
  
  // Calculate how many patterns can fit
  // Each pattern takes (patternSpan + 1) frets, leave some space at the end
  const availableSpace = numFrets - patternSpan;
  
  if (availableSpace <= patternSpan + 1) {
    // Very short fretboard (12 frets or less), just use position 0
    return anchorPoints;
  }
  
  // Calculate optimal spacing between patterns
  // We want to distribute patterns evenly across the fretboard
  const idealPatternCount = Math.floor(availableSpace / (patternSpan + 1)) + 1;
  const maxPatterns = Math.min(idealPatternCount, 5); // Cap at 5 for consistency
  
  if (maxPatterns <= 1) {
    return anchorPoints;
  }
  
  // Distribute remaining patterns evenly
  const spacing = Math.floor(availableSpace / (maxPatterns - 1));
  
  for (let i = 1; i < maxPatterns; i++) {
    const nextAnchor = i * spacing;
    if (nextAnchor + patternSpan <= numFrets) {
      anchorPoints.push(nextAnchor);
    }
  }
  
  return anchorPoints;
};

/**
 * Generates practice positions (CAGED-like boxes) for any Scale or Chord.
 * Dynamically adjusts pattern count based on available frets.
 */
export const generatePatterns = (
  root: string,
  type: string,
  mode: "scale" | "chord",
  tuning: string[], // e.g. ["E2", "A2", "D3"...]
  numFrets: number = 24 // Total number of frets on the fretboard
): ScalePattern[] => {
  // 1. Get Target Notes & Intervals from Tonal
  let targetChromas: number[] = [];
  const rootChroma = Note.chroma(root);

  // We need to map Chroma -> Degree Number (e.g., 0 -> 1, 4 -> 3)
  const chromaToDegree = new Map<number, number>();

  if (mode === "chord") {
    const data = require("tonal").Chord.get(`${root} ${type}`);
    targetChromas = data.notes.map(Note.chroma);

    // Map intervals to degrees (e.g. "3M" -> 3)
    data.intervals.forEach((interval: string, index: number) => {
      const noteName = data.notes[index];
      const degreeNum = Interval.get(interval).num; // Returns 1, 3, 5, etc.
      const chroma = Note.chroma(noteName);
      if (chroma !== undefined) chromaToDegree.set(chroma, degreeNum);
    });
  } else {
    const data = require("tonal").Scale.get(`${root} ${type}`);
    targetChromas = data.notes.map(Note.chroma);

    // Map intervals to degrees
    data.intervals.forEach((interval: string, index: number) => {
      const noteName = data.notes[index];
      const degreeNum = Interval.get(interval).num;
      const chroma = Note.chroma(noteName);
      if (chroma !== undefined) chromaToDegree.set(chroma, degreeNum);
    });
  }

  // 2. Generate dynamic anchor points based on fretboard size
  const anchorFrets = generateAnchorPoints(numFrets, PATTERN_SPAN);

  return anchorFrets.map((startFret, i) => {
    const positionNum = i + 1;
    const endFret = startFret + PATTERN_SPAN;

    const patternNotes: PatternNote[] = [];

    // 3. Scan strings and frets within this box
    tuning.forEach((openNote, stringIdx) => {
      // Map array index (0=Low E) to standard string number (6=Low E)
      // Assuming tuning array is [E2, A2... E4] where Index 5 is High E
      const stringNumber = 6 - stringIdx;

      for (let fret = startFret; fret <= endFret; fret++) {
        const noteAtFret = Note.transpose(
          openNote,
          Interval.fromSemitones(fret)
        );
        const chroma = Note.chroma(noteAtFret);

        if (targetChromas.includes(chroma)) {
          // Get the degree we calculated earlier, default to 0 if missing
          const degree = chromaToDegree.get(chroma) || 0;

          patternNotes.push({
            string: stringNumber,
            fret: fret,
            isRoot: chroma === rootChroma,
            degree: degree,
          });
        }
      }
    });

    return {
      position: positionNum,
      description:
        mode === "scale"
          ? `Box ${positionNum}`
          : `Inversion ${positionNum}`,
      name: `Position ${positionNum}`,
      minFret: startFret,
      maxFret: endFret,
      notes: patternNotes,
    };
  });
};
