"use client";

import * as React from "react";
import { motion, MotionConfig } from "framer-motion";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import {
  INTERVAL_COLORS,
  INTERVAL_NAMES,
  NOTES,
  STANDARD_TUNING_NOTES,
} from "@/features/fretboard/constants";

interface GuitarFretboardProps extends React.HTMLAttributes<HTMLDivElement> {
  // FIXED: Allow both string[] (new) and number[] (legacy)
  tuning?: string[] | number[];
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
  rootNote?: string;
}

const GuitarFretboard = React.forwardRef<HTMLDivElement, GuitarFretboardProps>(
  (
    {
      tuning = STANDARD_TUNING_NOTES,
      tuningOffset = 0,
      highlightedNotes = "all",
      numFrets = 22,
      rootNote = "C",
      className,
      ...props
    },
    ref
  ) => {
    // 1. Prepare Data
    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);

    // 2. Highlight Logic
    const highlightedSet = React.useMemo(() => {
      if (highlightedNotes === "all") return "all";
      return new Set(highlightedNotes);
    }, [highlightedNotes]);

    // 3. Interval & Color Helper
    const noteColorMap = React.useMemo(() => {
      const rootIndex = NOTES.indexOf(rootNote as any);
      const map: Record<string, string> = {};

      NOTES.forEach((note, noteIndex) => {
        const distance = (noteIndex - rootIndex + 12) % 12;
        const intervalName = INTERVAL_NAMES[distance];
        map[note] = INTERVAL_COLORS[intervalName];
      });

      return map;
    }, [rootNote]);

    const getNoteData = React.useCallback(
      (note: string) => {
        const isVisible = highlightedSet === "all" || highlightedSet.has(note);
        const rootIdx = NOTES.indexOf(rootNote as any);
        const noteIdx = NOTES.indexOf(note as any);
        const interval = INTERVAL_NAMES[(noteIdx - rootIdx + 12) % 12];

        return {
          isVisible,
          color: isVisible ? noteColorMap[note] : undefined,
          interval: isVisible ? interval : "",
        };
      },
      [highlightedSet, noteColorMap, rootNote]
    );

    // 4. Matrix Generation (FIXED LOGIC HERE)
    const fretboardMatrix = React.useMemo(() => {
      return visualTuning.map((val) => {
        let baseIdx: number;

        // CHECK: Is the passed tuning value a number (index) or a string (Note Name)?
        if (typeof val === "number") {
          baseIdx = val;
        } else {
          baseIdx = NOTES.indexOf(val as any);
        }

        // Handle invalid notes gracefully
        if (baseIdx === -1) {
          console.error(`Invalid tuning note: ${val}`);
          return Array(numFrets + 1).fill("?");
        }

        const rootIdx = (baseIdx + tuningOffset) % 12;
        const normalizedRoot = rootIdx < 0 ? rootIdx + 12 : rootIdx;

        return Array.from({ length: numFrets + 1 }).map((_, fret) => {
          const noteIdx = (normalizedRoot + fret) % 12;
          return NOTES[noteIdx];
        });
      });
    }, [numFrets, visualTuning, tuningOffset]);

    const STRING_HEIGHT = 36;
    const STRINGS_HEIGHT = STRING_HEIGHT * tuning.length;

    const nutNotes = React.useMemo(
      () => fretboardMatrix.map((string) => string[0]),
      [fretboardMatrix]
    );

    return (
      <MotionConfig transition={{ duration: 0.15 }}>
        <div
          ref={ref}
          className={cn(
            "w-full bg-[#181818] rounded-md overflow-hidden border border-white/5 select-none font-sans shadow-xl",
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
                notes={nutNotes}
                getNoteData={getNoteData}
                height={STRINGS_HEIGHT}
                rowHeight={STRING_HEIGHT}
              />

              {Array.from({ length: numFrets }).map((_, i) => {
                const fretIndex = i;
                const fretNumber = i + 1;
                const notesAtFret = fretboardMatrix.map(
                  (str) => str[fretNumber]
                );

                return (
                  <Fret
                    key={fretIndex}
                    fretNumber={fretNumber}
                    fretIndex={fretIndex}
                    notes={notesAtFret}
                    getNoteData={getNoteData}
                    height={STRINGS_HEIGHT}
                    rowHeight={STRING_HEIGHT}
                  />
                );
              })}
            </div>
            <ScrollBar orientation="horizontal" className="hidden" />
          </ScrollArea>
        </div>
      </MotionConfig>
    );
  }
);
GuitarFretboard.displayName = "GuitarFretboard";

// ... [Sub-Components remain exactly the same as previous step] ...
const FretboardNut = React.memo<{
  notes: string[];
  getNoteData: (note: string) => any;
  height: number;
  rowHeight: number;
}>(({ notes, getNoteData, height, rowHeight }) => (
  <div
    className="sticky left-0 flex flex-col bg-[#181818] w-12 shrink-0 z-40 shadow-[4px_0_12px_-2px_rgba(0,0,0,0.5)] border-r border-white/5"
    style={{ height }}
  >
    {notes.map((note, i) => {
      const { isVisible, color } = getNoteData(note);
      return (
        <div
          key={i}
          className="flex items-center justify-center relative hover:bg-white/5 transition-colors"
          style={{ height: rowHeight }}
        >
          <span
            className={cn(
              "text-[10px] font-bold transition-colors duration-300",
              isVisible ? "text-white/90" : "text-white/20"
            )}
            style={isVisible && color ? { color } : undefined}
          >
            {note}
          </span>
        </div>
      );
    })}
  </div>
));
FretboardNut.displayName = "FretboardNut";

const Fret = React.memo<{
  fretNumber: number;
  fretIndex: number;
  notes: string[];
  getNoteData: (note: string) => any;
  height: number;
  rowHeight: number;
}>(({ fretNumber, fretIndex, notes, getNoteData, height, rowHeight }) => {
  const width = 110 * Math.pow(0.97, fretIndex);

  return (
    <div
      className="relative flex flex-col shrink-0 border-r border-white/5"
      style={{ width: `${width}px`, height }}
    >
      <div className="absolute right-0 top-0 bottom-0 w-1 bg-linear-to-r from-zinc-600 via-zinc-400 to-zinc-600 z-10 pointer-events-none shadow-sm" />
      <FretMarkers fretNumber={fretNumber} />
      <div className="relative flex flex-col z-20" style={{ height }}>
        {notes.map((note, stringIdx) => (
          <GuitarString
            key={stringIdx}
            note={note}
            visualStringIdx={stringIdx}
            getNoteData={getNoteData}
            rowHeight={rowHeight}
          />
        ))}
      </div>
    </div>
  );
});
Fret.displayName = "Fret";

const GuitarString = React.memo<{
  note: string;
  visualStringIdx: number;
  getNoteData: (note: string) => any;
  rowHeight: number;
}>(({ note, visualStringIdx, getNoteData, rowHeight }) => {
  const { isVisible, color, interval } = getNoteData(note);
  const stringThickness = 1 + visualStringIdx * 0.4;

  return (
    <div
      className="relative flex justify-center items-center group"
      style={{ height: rowHeight }}
    >
      <div
        className="absolute w-full bg-[#555] group-hover:bg-[#777] transition-colors shadow-sm pointer-events-none"
        style={{ height: `${stringThickness}px` }}
      />
      <NoteMarker
        isVisible={isVisible}
        color={color}
        label={interval || note}
      />
    </div>
  );
});
GuitarString.displayName = "GuitarString";

const NoteMarker = React.memo<{
  isVisible: boolean;
  color?: string;
  label: string;
}>(({ isVisible, color, label }) => {
  if (!isVisible) return <div className="w-6 h-6" />;
  return (
    <motion.div
      initial={{ scale: 0.5, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.15, zIndex: 50 }}
      className="relative z-30 flex items-center justify-center w-6 h-6 text-[10px] font-bold rounded-full shadow-md cursor-pointer select-none ring-1 ring-black/10"
      style={{ backgroundColor: color, color: "#1a1a1a" }}
    >
      {label}
    </motion.div>
  );
});
NoteMarker.displayName = "NoteMarker";

const FretMarkers = React.memo<{ fretNumber: number }>(({ fretNumber }) => {
  const isSingleDot = [3, 5, 7, 9, 15, 17, 19, 21].includes(fretNumber);
  const isDoubleDot = fretNumber === 12 || fretNumber === 24;
  if (!isSingleDot && !isDoubleDot) return null;
  return (
    <div className="absolute inset-0 pointer-events-none z-0">
      {isSingleDot && (
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
      )}
      {isDoubleDot && (
        <div className="absolute inset-0 flex flex-col justify-evenly items-center py-4 opacity-80">
          <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
          <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
        </div>
      )}
    </div>
  );
});
FretMarkers.displayName = "FretMarkers";

export { GuitarFretboard };
