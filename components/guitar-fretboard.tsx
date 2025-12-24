"use client";

import * as React from "react";
import { motion, MotionConfig } from "framer-motion";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";

// --- Constants & Types ---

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

// Logical Order: Low E (Bottom) to High E (Top)
// [E, A, D, G, B, E]
const STANDARD_TUNING = [4, 9, 2, 7, 11, 4];

const NOTE_COLORS: Record<string, string> = {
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
  tuning?: number[]; // Expects Low String -> High String order
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
}

const GuitarFretboard = React.forwardRef<HTMLDivElement, GuitarFretboardProps>(
  (
    {
      tuning = STANDARD_TUNING,
      tuningOffset = 0,
      highlightedNotes = "all",
      numFrets = 22,
      className,
      ...props
    },
    ref
  ) => {
    // We reverse the tuning array for VISUAL rendering (Standard Tab view)
    // Input: [Low E, ... , High E]
    // Visual: [High E, ... , Low E] (Top to Bottom)
    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);

    // Matrix Calculation: [VisualStringIndex][FretIndex]
    const fretboardMatrix = React.useMemo(() => {
      return visualTuning.map((baseIdx) => {
        const rootIdx = (baseIdx + tuningOffset) % 12;
        const normalizedRoot = rootIdx < 0 ? rootIdx + 12 : rootIdx;
        return Array.from({ length: numFrets + 1 }).map((_, fret) => {
          const noteIdx = (normalizedRoot + fret) % 12;
          return NOTES[noteIdx];
        });
      });
    }, [numFrets, visualTuning, tuningOffset]);

    const highlightedSet = React.useMemo(() => {
      if (highlightedNotes === "all") return "all";
      return new Set(highlightedNotes);
    }, [highlightedNotes]);

    const isHighlighted = React.useCallback(
      (note: string) => highlightedSet === "all" || highlightedSet.has(note),
      [highlightedSet]
    );

    const STRING_HEIGHT = 36;
    const STRINGS_HEIGHT = STRING_HEIGHT * tuning.length;

    return (
      <MotionConfig transition={{ duration: 0.15 }}>
        <div
          ref={ref}
          className={cn(
            "w-full bg-[#181818] rounded-md overflow-hidden border border-white/5 select-none font-sans",
            className
          )}
          {...props}
        >
          <ScrollArea
            className="w-full whitespace-nowrap"
            style={{ height: STRINGS_HEIGHT }}
          >
            <div
              className="flex min-w-max relative bg-[#181818]"
              style={{ height: STRINGS_HEIGHT }}
            >
              <FretboardNut
                fretboardMatrix={fretboardMatrix}
                isHighlighted={isHighlighted}
                height={STRINGS_HEIGHT}
                rowHeight={STRING_HEIGHT}
              />

              {Array.from({ length: numFrets }).map((_, fretIdx) => (
                <Fret
                  key={fretIdx}
                  fretNumber={fretIdx + 1}
                  fretIndex={fretIdx}
                  fretboardMatrix={fretboardMatrix}
                  isHighlighted={isHighlighted}
                  height={STRINGS_HEIGHT}
                  rowHeight={STRING_HEIGHT}
                />
              ))}
            </div>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>
        </div>
      </MotionConfig>
    );
  }
);
GuitarFretboard.displayName = "GuitarFretboard";

// --- Sub-Components ---

interface FretboardNutProps {
  fretboardMatrix: string[][];
  isHighlighted: (note: string) => boolean;
  height: number;
  rowHeight: number;
}

const FretboardNut = React.memo<FretboardNutProps>(
  ({ fretboardMatrix, isHighlighted, height, rowHeight }) => {
    return (
      <div
        className="sticky left-0 flex flex-col bg-[#181818] w-12 shrink-0 z-40 shadow-[4px_0_12px_-2px_rgba(0,0,0,0.5)] border-r border-white/5"
        style={{ height }}
      >
        {fretboardMatrix.map((string, i) => (
          <div
            key={i}
            className="flex items-center justify-center border-b border-white/5 last:border-0 relative"
            style={{ height: rowHeight }}
          >
            <span
              className={cn(
                "text-[10px] font-bold transition-colors duration-300",
                isHighlighted(string[0]) ? "text-white/90" : "text-white/20"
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
  height: number;
  rowHeight: number;
}

const Fret = React.memo<FretProps>(
  ({
    fretNumber,
    fretIndex,
    fretboardMatrix,
    isHighlighted,
    height,
    rowHeight,
  }) => {
    const width = 110 * Math.pow(0.97, fretIndex);

    return (
      <div
        className="relative flex flex-col shrink-0"
        style={{ width: `${width}px`, height }}
      >
        <div className="absolute right-0 top-0 bottom-0 w-0.5 bg-linear-to-r from-zinc-600 via-zinc-400 to-zinc-600 shadow-sm z-10 pointer-events-none" />

        <FretMarkers fretNumber={fretNumber} />

        <div className="relative flex flex-col z-20" style={{ height }}>
          {fretboardMatrix.map((stringNotes, stringIdx) => (
            <GuitarString
              key={stringIdx}
              note={stringNotes[fretNumber]}
              visualStringIdx={stringIdx}
              isHighlighted={isHighlighted}
              rowHeight={rowHeight}
            />
          ))}
        </div>

        <div className="absolute bottom-1 left-1/2 -translate-x-1/2 translate-y-full text-[9px] text-white/20 select-none">
          {fretNumber}
        </div>
      </div>
    );
  }
);
Fret.displayName = "Fret";

const FretMarkers = React.memo<{ fretNumber: number }>(({ fretNumber }) => {
  const isSingleDot = [3, 5, 7, 9, 15, 17, 19, 21].includes(fretNumber);
  const isDoubleDot = fretNumber === 12;

  if (!isSingleDot && !isDoubleDot) return null;

  return (
    <div className="absolute inset-0 pointer-events-none z-0">
      {isSingleDot && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#222] shadow-inner" />
      )}
      {isDoubleDot && (
        <div className="absolute inset-0 flex flex-col justify-evenly items-center py-4 opacity-80">
          <div className="w-3 h-3 rounded-full bg-[#222] shadow-inner" />
          <div className="w-3 h-3 rounded-full bg-[#222] shadow-inner" />
        </div>
      )}
    </div>
  );
});
FretMarkers.displayName = "FretMarkers";

interface GuitarStringProps {
  note: string;
  visualStringIdx: number;
  isHighlighted: (note: string) => boolean;
  rowHeight: number;
}

const GuitarString = React.memo<GuitarStringProps>(
  ({ note, visualStringIdx, isHighlighted, rowHeight }) => {
    const active = isHighlighted(note);

    // Visual Index 0 is the TOP of the screen (High E).
    // Visual Index 5 is the BOTTOM of the screen (Low E).
    // So thickness increases as index increases.
    const stringThickness = 1 + visualStringIdx * 0.4;

    return (
      <div
        className="relative flex justify-center items-center border-b border-white/5 last:border-0"
        style={{ height: rowHeight }}
      >
        <div
          className="absolute w-full bg-[#555] shadow-sm pointer-events-none"
          style={{ height: `${stringThickness}px` }}
        />
        <NoteMarker note={note} active={active} />
      </div>
    );
  }
);
GuitarString.displayName = "GuitarString";

interface NoteMarkerProps {
  note: string;
  active: boolean;
}

const NoteMarker = React.memo<NoteMarkerProps>(({ note, active }) => {
  if (!active) return <div className="w-6 h-6" />;

  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.15, zIndex: 50 }}
      className="relative z-30 flex items-center justify-center w-6 h-6 text-[10px] font-bold rounded-full shadow-md cursor-pointer select-none"
      style={{
        backgroundColor: NOTE_COLORS[note],
        color: "#1a1a1a",
      }}
    >
      {note}
    </motion.div>
  );
});
NoteMarker.displayName = "NoteMarker";

export { GuitarFretboard, type GuitarFretboardProps };
