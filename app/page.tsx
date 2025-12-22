"use client";

import useLocalStorage from "@/hooks/use-localstorage";
import {
  generateFretboardData,
  type ScalePattern,
} from "@/lib/fretboard/utils";
import { MiniMapList } from "@/components/scale-patterns/list";
import {
  DEFAULT_BPM,
  DEFAULT_NOTATION_PREF,
  DEFAULT_NUM_FRETS,
  DEFAULT_ROOT_NOTE,
  DEFAULT_SCALE,
  DEFAULT_TUNING,
} from "@/constants/fretboard/constants";
import { useCallback, useState } from "react";

export default function Home() {
  // State for scale configuration with localStorage persistence
  const [rootNote, setRootNote] = useLocalStorage(
    "rootNote",
    DEFAULT_ROOT_NOTE
  );

  const [scale, setScale] = useLocalStorage("scale", DEFAULT_SCALE);
  const [numFrets, setNumFrets] = useLocalStorage(
    "numFrets",
    DEFAULT_NUM_FRETS
  );

  const [tuning, setTuning] = useLocalStorage("tuning", DEFAULT_TUNING);
  const [notationPref, setNotationPref] = useLocalStorage<"sharp" | "flat">(
    "notationPref",
    DEFAULT_NOTATION_PREF as "sharp" | "flat"
  );

  const [bpm, setBpm] = useLocalStorage("bpm", DEFAULT_BPM);
  const [activePatternPosition, setActivePatternPosition] = useLocalStorage<
    number | null
  >("activePatternPosition", null);
  const [activePattern, setActivePattern] = useState<ScalePattern | null>(null);

  const [playingNote, setPlayingNote] = useState<{
    string: number;
    fret: number;
  } | null>(null);

  // Generate fretboard data
  const tuningArray = tuning.split(",");
  const data = generateFretboardData(
    rootNote,
    scale,
    numFrets,
    tuningArray,
    notationPref
  );

  // Handle pattern selection
  const handlePatternSelect = useCallback(
    (pattern: ScalePattern | null) => {
      setActivePattern(pattern);
      setActivePatternPosition(pattern ? pattern.position : null);
    },
    [setActivePatternPosition]
  );

  return (
    <>
      {/* Top row (fixed height) */}
      <header className="h-32 flex-none flex items-center justify-center px-6"></header>

      {/* Main content: flex-1 makes it take up all available space*/}
      <main className="flex-1 flex flex-col">
        <div className="w-full flex flex-1 bg-secondary"></div>
      </main>

      {/* Bottom row (fixed height) */}
      <footer className="h-36 flex-none flex items-center justify-center px-6">
        <MiniMapList
          patterns={data.patterns}
          activePattern={activePattern}
          onPatternSelect={handlePatternSelect}
          tuning={tuningArray}
          notationPref={notationPref}
          onNotePlay={setPlayingNote}
          bpm={bpm}
          onBpmChange={setBpm}
        />
      </footer>
    </>
  );
}
