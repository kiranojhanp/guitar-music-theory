"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

const NOTES = [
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
] as const;
const STANDARD_TUNING = [4, 11, 7, 2, 9, 4] as const; // High E (0) to Low E (5)

const STRING_HEIGHT = 36;
const NOTE_SIZE = 24;

const noteColors: Record<string, string> = {
  C: "#f8b4b4",
  "C#": "#f8b4b4",
  D: "#f9e8b3",
  "D#": "#f9e8b3",
  E: "#f7d8ba",
  F: "#bfebe3",
  "F#": "#bfebe3",
  G: "#c6f1d6",
  "G#": "#c6f1d6",
  A: "#d5def5",
  "A#": "#d5def5",
  B: "#ebebeb",
};

interface GuitarFretboardProps extends React.HTMLAttributes<HTMLDivElement> {
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
}

const GuitarFretboard = React.forwardRef<HTMLDivElement, GuitarFretboardProps>(
  (
    {
      tuningOffset = 0,
      highlightedNotes = "all",
      numFrets = 22,
      className,
      ...props
    },
    ref
  ) => {
    const [mounted, setMounted] = React.useState(false);
    const [hoveredNote, setHoveredNote] = React.useState<string | null>(null);

    React.useEffect(() => setMounted(true), []);

    const fretboardMatrix = React.useMemo(() => {
      return STANDARD_TUNING.map((baseIdx) => {
        const rootIdx = (baseIdx + tuningOffset) % 12;
        const normalizedRoot = rootIdx < 0 ? rootIdx + 12 : rootIdx;
        return Array.from({ length: numFrets + 1 }).map((_, fret) => {
          const noteIdx = (normalizedRoot + fret) % 12;
          return NOTES[noteIdx];
        });
      });
    }, [numFrets, tuningOffset]);

    const isHighlighted = React.useCallback(
      (note: string) =>
        highlightedNotes === "all" ||
        (Array.isArray(highlightedNotes) && highlightedNotes.includes(note)),
      [highlightedNotes]
    );

    const STRINGS_HEIGHT = STRING_HEIGHT * STANDARD_TUNING.length;

    if (!mounted) {
      return <div style={{ height: STRINGS_HEIGHT }} className="w-full" />;
    }

    return (
      <div
        ref={ref}
        className={cn(
          "w-full bg-[#181818] rounded-md overflow-hidden border border-white/5 select-none",
          className
        )}
        {...props}
      >
        <ScrollArea className="w-full" style={{ height: STRINGS_HEIGHT }}>
          <div
            className="flex min-w-max relative"
            style={{ height: STRINGS_HEIGHT }}
          >
            <FretboardNut
              fretboardMatrix={fretboardMatrix}
              isHighlighted={isHighlighted}
              height={STRINGS_HEIGHT}
            />

            {Array.from({ length: numFrets }).map((_, fretIdx) => (
              <Fret
                key={fretIdx}
                fretNumber={fretIdx + 1}
                fretIndex={fretIdx}
                fretboardMatrix={fretboardMatrix}
                isHighlighted={isHighlighted}
                hoveredNote={hoveredNote}
                setHoveredNote={setHoveredNote}
                height={STRINGS_HEIGHT}
              />
            ))}
          </div>
          <ScrollBar orientation="horizontal" className="hidden" />
        </ScrollArea>
      </div>
    );
  }
);
GuitarFretboard.displayName = "GuitarFretboard";

interface FretboardNutProps {
  fretboardMatrix: string[][];
  isHighlighted: (note: string) => boolean;
  height: number;
}

const FretboardNut = React.memo<FretboardNutProps>(
  ({ fretboardMatrix, isHighlighted, height }) => {
    return (
      <div
        className="sticky left-0 flex flex-col bg-[#181818] w-14 shrink-0 z-50 shadow-[5px_0_15px_-3px_rgba(0,0,0,0.5)] border-r border-white/5"
        style={{ height }}
      >
        {fretboardMatrix.map((string, i) => (
          <div
            key={i}
            className="flex items-center justify-center border-b border-white/3 last:border-0 relative"
            style={{ height: STRING_HEIGHT }}
          >
            <span
              className={cn(
                "text-[11px] font-bold transition-all",
                isHighlighted(string[0]) ? "text-white/70" : "text-white/15"
              )}
            >
              {string[0]}
            </span>
          </div>
        ))}
      </div>
    );
  }
);
FretboardNut.displayName = "FretboardNut";

interface FretProps {
  fretNumber: number;
  fretIndex: number;
  fretboardMatrix: string[][];
  isHighlighted: (note: string) => boolean;
  hoveredNote: string | null;
  setHoveredNote: (note: string | null) => void;
  height: number;
}

const Fret = React.memo<FretProps>(
  ({
    fretNumber,
    fretIndex,
    fretboardMatrix,
    isHighlighted,
    hoveredNote,
    setHoveredNote,
    height,
  }) => {
    const width = 110 * Math.pow(0.97, fretIndex);

    return (
      <div
        className="relative flex flex-col"
        style={{ width: `${width}px`, height }}
      >
        <FretWire />

        <div className="relative flex flex-col" style={{ height }}>
          <FretMarkers fretNumber={fretNumber} />

          <FretStrings
            fretNumber={fretNumber}
            fretboardMatrix={fretboardMatrix}
            isHighlighted={isHighlighted}
            hoveredNote={hoveredNote}
            setHoveredNote={setHoveredNote}
          />
        </div>
      </div>
    );
  }
);
Fret.displayName = "Fret";

const FretWire = React.memo(() => (
  <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-linear-to-r from-zinc-700 via-zinc-400 to-zinc-700 shadow-sm z-10" />
));
FretWire.displayName = "FretWire";

interface FretMarkersProps {
  fretNumber: number;
}

const FretMarkers = React.memo<FretMarkersProps>(({ fretNumber }) => {
  const isSingleDot = [3, 5, 7, 9, 15, 17, 19, 21].includes(fretNumber);
  const isDoubleDot = fretNumber === 12;

  if (!isSingleDot && !isDoubleDot) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-0">
      {isSingleDot && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#222] shadow-[inset_0_1px_4px_rgba(0,0,0,0.8)]" />
      )}
      {isDoubleDot && (
        <div className="absolute inset-0 flex flex-col justify-evenly items-center py-6">
          <div className="w-3 h-3 rounded-full bg-[#222] shadow-[inset_0_1px_4px_rgba(0,0,0,0.8)]" />
          <div className="w-3 h-3 rounded-full bg-[#222] shadow-[inset_0_1px_4px_rgba(0,0,0,0.8)]" />
        </div>
      )}
    </div>
  );
});
FretMarkers.displayName = "FretMarkers";

interface FretStringsProps {
  fretNumber: number;
  fretboardMatrix: string[][];
  isHighlighted: (note: string) => boolean;
  hoveredNote: string | null;
  setHoveredNote: (note: string | null) => void;
}

const FretStrings = React.memo<FretStringsProps>(
  ({
    fretNumber,
    fretboardMatrix,
    isHighlighted,
    hoveredNote,
    setHoveredNote,
  }) => {
    return (
      <>
        {fretboardMatrix.map((stringNotes, stringIdx) => (
          <GuitarString
            key={stringIdx}
            note={stringNotes[fretNumber]}
            stringIdx={stringIdx}
            fretNumber={fretNumber}
            isHighlighted={isHighlighted}
            hoveredNote={hoveredNote}
            setHoveredNote={setHoveredNote}
          />
        ))}
      </>
    );
  }
);
FretStrings.displayName = "FretStrings";

interface GuitarStringProps {
  note: string;
  stringIdx: number;
  fretNumber: number;
  isHighlighted: (note: string) => boolean;
  hoveredNote: string | null;
  setHoveredNote: (note: string | null) => void;
}

const GuitarString = React.memo<GuitarStringProps>(
  ({
    note,
    stringIdx,
    fretNumber,
    isHighlighted,
    hoveredNote,
    setHoveredNote,
  }) => {
    const active = isHighlighted(note);
    const stringThickness = 1 + stringIdx * 0.5;
    const noteKey = `${fretNumber}-${stringIdx}`;
    const isHovered = hoveredNote === noteKey;

    return (
      <div
        className="relative flex justify-center items-center border-b border-white/2 last:border-0 z-10"
        style={{ height: STRING_HEIGHT }}
      >
        <div
          className="absolute w-full bg-[#555] z-10 shadow-sm"
          style={{ height: `${stringThickness}px` }}
        />

        <NoteMarker
          note={note}
          active={active}
          isHovered={isHovered}
          noteKey={noteKey}
          setHoveredNote={setHoveredNote}
        />
      </div>
    );
  }
);
GuitarString.displayName = "GuitarString";

interface NoteMarkerProps {
  note: string;
  active: boolean;
  isHovered: boolean;
  noteKey: string;
  setHoveredNote: (note: string | null) => void;
}

const NoteMarker = React.memo<NoteMarkerProps>(
  ({ note, active, isHovered, noteKey, setHoveredNote }) => {
    return (
      <motion.div
        initial={false}
        animate={{
          opacity: active ? 1 : 0,
          scale: active ? (isHovered ? 1.1 : 1) : 0.6,
        }}
        transition={{ duration: 0.15 }}
        onMouseEnter={() => setHoveredNote(noteKey)}
        onMouseLeave={() => setHoveredNote(null)}
        className="relative z-30 flex items-center justify-center text-[9px] font-bold rounded-full shadow-md cursor-pointer"
        style={{
          width: NOTE_SIZE,
          height: NOTE_SIZE,
          backgroundColor: active ? noteColors[note] : "transparent",
          color: "#222",
        }}
      >
        {active && note}
      </motion.div>
    );
  }
);
NoteMarker.displayName = "NoteMarker";

export { GuitarFretboard, type GuitarFretboardProps };
