import { Note, Interval } from "tonal";
// 1. Import the types directly from your utils to avoid mismatches
import type { ScalePattern, PatternNote } from "@/features/fretboard/lib/utils";
import { CAGED_ANCHOR_POINTS } from "@/features/fretboard/constants/constants";

/**
 * Generates 5 practice positions (CAGED-like boxes) for any Scale or Chord.
 */
export const generatePatterns = (
  root: string,
  type: string,
  mode: "scale" | "chord",
  tuning: string[] // e.g. ["E2", "A2", "D3"...]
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

  // 2. Define "Anchor Points" for the 5 Positions (CAGED system approx)
  const anchorFrets = CAGED_ANCHOR_POINTS;

  return anchorFrets.map((startFret, i) => {
    const positionNum = i + 1;
    const endFret = startFret + 4; // 4-5 fret span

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
            degree: degree, // Now passing a number!
          });
        }
      }
    });

    return {
      position: positionNum,
      description:
        mode === "scale"
          ? `CAGED Box ${positionNum}`
          : `Inversion ${positionNum}`,
      name: `Position ${positionNum}`,
      minFret: startFret,
      maxFret: endFret,
      notes: patternNotes,
    };
  });
};
