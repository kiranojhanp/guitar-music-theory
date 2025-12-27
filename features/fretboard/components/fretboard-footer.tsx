"use client";

import { useAtomValue } from "jotai";
import { Scale } from "tonal";
import { useMemo } from "react";
import { GuitarFretboard } from "@/components/guitar-fretboard";
import {
  rootNoteAtom,
  scaleAtom,
  numFretsAtom,
  tuningAtom,
} from "@/store/atoms";
import { TUNING_OPTIONS } from "@/features/fretboard/constants/static-data";

// Helper to resolve tuning string to notes array
// This ensures we always have a fallback if the atom value is missing
const getTuningNotes = (tuningValue: string): string[] => {
  const found = TUNING_OPTIONS.find((t) => t.value === tuningValue);
  // Default to Standard Tuning if not found
  return found ? found.notes : ["E2", "A2", "D3", "G3", "B3", "E4"];
};

export const FretboardFooter = () => {
  // 1. Consume Atoms
  const rootNote = useAtomValue(rootNoteAtom);
  const scaleType = useAtomValue(scaleAtom);
  const numFrets = useAtomValue(numFretsAtom);
  const tuningValue = useAtomValue(tuningAtom);

  // 2. Derive Data using Tonal & Memoization
  // We combine the Root + Scale Type (e.g. "C" + "major") to get the notes
  const derivedData = useMemo(() => {
    const scale = Scale.get(`${rootNote} ${scaleType}`);
    const tuningNotes = getTuningNotes(tuningValue);

    return {
      notes: scale.notes, // e.g., ["C", "D", "E", "F", "G", "A", "B"]
      tuning: tuningNotes,
    };
  }, [rootNote, scaleType, tuningValue]);

  return (
    <div className="w-full">
      <GuitarFretboard
        rootNote={rootNote}
        tuning={derivedData.tuning}
        highlightedNotes={derivedData.notes}
        numFrets={numFrets}
        // Optional: If you have a capo/offset atom, pass it here
        tuningOffset={0}
        notationMode="note"
      />
    </div>
  );
};
