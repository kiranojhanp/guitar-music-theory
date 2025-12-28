"use client";

import { useAtomValue } from "jotai";
import { Scale, Chord } from "tonal";
import { useMemo } from "react";
import { GuitarFretboard } from "@/components/guitar-fretboard";
import {
  rootNoteAtom,
  scaleAtom,
  chordTypeAtom, // Import new atom
  viewModeAtom, // Import new atom
  numFretsAtom,
  tuningAtom,
  notationPrefAtom,
} from "@/store/atoms";
import { TUNING_OPTIONS } from "@/features/fretboard/constants/static-data";

const getTuningNotes = (tuningValue: string): string[] => {
  const found = TUNING_OPTIONS.find((t) => t.value === tuningValue);
  return found ? found.notes : ["E2", "A2", "D3", "G3", "B3", "E4"];
};

export const FretboardFooter = () => {
  // 1. Consume all necessary atoms
  const rootNote = useAtomValue(rootNoteAtom);
  const scaleType = useAtomValue(scaleAtom);
  const chordType = useAtomValue(chordTypeAtom); // Separate state for chords
  const viewMode = useAtomValue(viewModeAtom); // "scale" or "chord"

  const numFrets = useAtomValue(numFretsAtom);
  const tuningValue = useAtomValue(tuningAtom);
  const notationPref = useAtomValue(notationPrefAtom);

  // 2. Derive Data
  const derivedData = useMemo(() => {
    const tuningNotes = getTuningNotes(tuningValue);
    let notes: string[] = [];

    if (viewMode === "chord") {
      // Use Chord Dictionary
      const chord = Chord.get(`${rootNote} ${chordType}`);
      notes = chord.notes; // e.g., ["C", "E", "G", "B"]
    } else {
      // Use Scale Dictionary
      const scale = Scale.get(`${rootNote} ${scaleType}`);
      notes = scale.notes; // e.g., ["C", "D", "E", "F", "G", "A", "B"]
    }

    return { notes, tuning: tuningNotes };
  }, [rootNote, scaleType, chordType, viewMode, tuningValue]);

  return (
    <div className="w-full">
      <GuitarFretboard
        rootNote={rootNote}
        tuning={derivedData.tuning}
        highlightedNotes={derivedData.notes}
        numFrets={numFrets}
        tuningOffset={0}
        notationMode={notationPref}
      />
    </div>
  );
};
