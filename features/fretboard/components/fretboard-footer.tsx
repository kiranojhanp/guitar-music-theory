"use client";

import { useAtomValue } from "jotai";
import { Scale, Chord } from "tonal";
import { useMemo } from "react";
import { GuitarFretboard } from "@/components/guitar-fretboard";
import {
  rootNoteAtom,
  scaleAtom,
  chordTypeAtom,
  viewModeAtom,
  numFretsAtom,
  tuningAtom,
  notationPrefAtom,
  activePatternAtom,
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
  const chordType = useAtomValue(chordTypeAtom);
  const viewMode = useAtomValue(viewModeAtom);

  const numFrets = useAtomValue(numFretsAtom);
  const tuningValue = useAtomValue(tuningAtom);
  const notationPref = useAtomValue(notationPrefAtom);

  // 2. Get active pattern
  const activePattern = useAtomValue(activePatternAtom);

  // 3. Derive Data
  const derivedData = useMemo(() => {
    const tuningNotes = getTuningNotes(tuningValue);
    let notes: string[] = [];

    if (viewMode === "chord") {
      const chord = Chord.get(`${rootNote} ${chordType}`);
      notes = chord.notes;
    } else {
      const scale = Scale.get(`${rootNote} ${scaleType}`);
      notes = scale.notes;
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
        activePattern={activePattern}
      />
    </div>
  );
};
