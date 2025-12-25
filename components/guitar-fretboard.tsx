"use client";

import * as React from "react";
import { motion, MotionConfig } from "framer-motion";
import { cn } from "@/lib/utils";
import {
  INTERVAL_COLORS,
  INTERVAL_NAMES,
  NOTES,
  STANDARD_TUNING_NOTES,
} from "@/features/fretboard/constants";

interface GuitarFretboardProps extends React.HTMLAttributes<HTMLDivElement> {
  tuning?: string[] | number[];
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
  rootNote?: string;
}

// --- 1. Physics Engine (Pure Math) ---
const OPEN_STRING_FREQS = [82.41, 110.0, 146.83, 196.0, 246.94, 329.63];
const ODD_HARMONICS = [1, 3, 5, 7, 9, 11, 13];

const calculateStringPhysics = (
  stringIdx: number,
  fretPosition: number,
  elapsedTime: number
) => {
  const lengthRatio = Math.pow(2, -fretPosition / 12);
  const f1 = OPEN_STRING_FREQS[stringIdx] / lengthRatio;
  const d0 = 2.5;
  const d1 = 0.01;

  let y = 0;
  let z = 0;

  for (let i = 0; i < ODD_HARMONICS.length; i++) {
    const n = ODD_HARMONICS[i];
    const amplitude = 1 / n;
    const damping = Math.exp(-(d0 + d1 * n * n) * elapsedTime);
    const omega = 2 * Math.PI * n * f1;

    y += amplitude * Math.cos(omega * elapsedTime) * damping;
    z += 0.25 * amplitude * Math.sin(omega * elapsedTime + 1.5) * damping;
  }

  const amplitudeScale = 6 / (1 + fretPosition * 0.1);
  return { y: y * amplitudeScale, z: z * amplitudeScale };
};

// --- 2. String Vibration Component (Leaf Node) ---
const StringVibration = React.memo<{
  stringIdx: number;
  stringThickness: number;
  vibrationState?: { fretPosition: number; startTime: number };
  activeLengthStart: number;
}>(({ stringIdx, stringThickness, vibrationState, activeLengthStart }) => {
  const stringRef = React.useRef<HTMLDivElement>(null);
  const rafRef = React.useRef<number>(null);

  React.useEffect(() => {
    if (!vibrationState) {
      if (stringRef.current) {
        stringRef.current.style.transform = "translate3d(0,0,0) rotateX(0)";
        stringRef.current.style.filter = "none";
      }
      return;
    }

    const animate = () => {
      const elapsedTime = (Date.now() - vibrationState.startTime) / 1000;
      if (elapsedTime > 3.0) {
        if (stringRef.current) {
          stringRef.current.style.transform = "translate3d(0,0,0) rotateX(0)";
          stringRef.current.style.filter = "none";
        }
        return;
      }

      const { y, z } = calculateStringPhysics(
        stringIdx,
        vibrationState.fretPosition,
        elapsedTime
      );

      if (stringRef.current) {
        stringRef.current.style.transform = `translate3d(0, ${y}px, 0) rotateX(${
          z * 2
        }deg)`;
        const blurAmount = Math.abs(y) > 1.5 ? 0.5 : 0;
        stringRef.current.style.filter = blurAmount
          ? `blur(${blurAmount}px)`
          : "none";
      }
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [vibrationState, stringIdx]);

  return (
    <div
      ref={stringRef}
      className="absolute bg-[#555] shadow-sm will-change-transform"
      style={{
        height: `${stringThickness}px`,
        top: `calc(${stringIdx * 36}px + 18px - ${stringThickness / 2}px)`,
        left: `${activeLengthStart}px`,
        right: "0",
        transformOrigin: "left center",
      }}
    />
  );
});
StringVibration.displayName = "StringVibration";

// --- 3. Strings Layer (Separated to isolate updates) ---
// Only this component re-renders when a note is clicked
const GuitarStringsLayer = React.memo<{
  numStrings: number;
  vibratingStrings: Map<number, { fretPosition: number; startTime: number }>;
  fretCenters: number[];
}>(({ numStrings, vibratingStrings, fretCenters }) => {
  return (
    <div className="absolute inset-0 pointer-events-none z-10 left-12">
      {Array.from({ length: numStrings }).map((_, stringIdx) => {
        const stringThickness = 1 + stringIdx * 0.4;
        const vibrationState = vibratingStrings.get(stringIdx);
        const fretPosition = vibrationState?.fretPosition || 0;
        const activeLengthStart =
          fretPosition === 0 ? 0 : fretCenters[fretPosition];

        return (
          <React.Fragment key={`string-${stringIdx}`}>
            {/* Static String Segment */}
            {vibrationState && fretPosition > 0 && (
              <div
                className="absolute bg-[#555] shadow-sm opacity-60"
                style={{
                  height: `${stringThickness}px`,
                  top: `calc(${stringIdx * 36}px + 18px - ${
                    stringThickness / 2
                  }px)`,
                  left: "0",
                  width: `${activeLengthStart}px`,
                }}
              />
            )}
            {/* Vibrating String Segment */}
            <StringVibration
              stringIdx={stringIdx}
              stringThickness={stringThickness}
              vibrationState={vibrationState}
              activeLengthStart={activeLengthStart}
            />
          </React.Fragment>
        );
      })}
    </div>
  );
});
GuitarStringsLayer.displayName = "GuitarStringsLayer";

// --- 4. Background Layer (Heavy Static Component) ---
// This NEVER re-renders when strings vibrate
const FretboardBackground = React.memo<{
  numFrets: number;
  numStrings: number;
  noteDataMatrix: any[][];
  fretMarkers: { fret: number; type: "single" | "double" }[];
  onNoteClick: (stringIdx: number, fretNumber: number) => void;
}>(({ numFrets, numStrings, noteDataMatrix, fretMarkers, onNoteClick }) => {
  return (
    <div
      className="inline-flex relative bg-[#181818] min-w-max"
      style={{ height: numStrings * 36 }}
    >
      {/* Nut Column */}
      <div
        className="sticky left-0 flex flex-col bg-[#181818] w-12 shrink-0 z-40 shadow-[4px_0_12px_-2px_rgba(0,0,0,0.5)] border-r border-white/5"
        style={{ height: numStrings * 36 }}
      >
        {noteDataMatrix.map((stringNotes, stringIdx) => {
          const noteData = stringNotes[0];
          return (
            <div
              key={`nut-${stringIdx}`}
              className="flex items-center justify-center relative hover:bg-white/5 transition-colors h-[36px]"
            >
              <span
                className={cn(
                  "text-[10px] font-bold transition-colors duration-300",
                  noteData.isVisible ? "text-white/90" : "text-white/20"
                )}
                style={
                  noteData.isVisible && noteData.color
                    ? { color: noteData.color }
                    : undefined
                }
              >
                {noteData.note}
              </span>
            </div>
          );
        })}
      </div>

      {/* Frets */}
      {Array.from({ length: numFrets }).map((_, fretIdx) => {
        const fretNumber = fretIdx + 1;
        const width = 110 * Math.pow(0.97, fretIdx);
        const marker = fretMarkers.find((m) => m.fret === fretNumber);

        return (
          <div
            key={`fret-${fretIdx}`}
            className="relative flex flex-col shrink-0 border-r border-white/5"
            style={{ width: `${width}px`, height: numStrings * 36 }}
          >
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-gradient-to-r from-zinc-600 via-zinc-400 to-zinc-600 z-30 pointer-events-none shadow-sm" />

            {marker && (
              <div className="absolute inset-0 pointer-events-none z-0">
                {marker.type === "single" && (
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                )}
                {marker.type === "double" && (
                  <div className="absolute inset-0 flex flex-col justify-evenly items-center py-4 opacity-80">
                    <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                    <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]" />
                  </div>
                )}
              </div>
            )}

            <div className="relative flex flex-col z-20 h-full">
              {noteDataMatrix.map((stringNotes, stringIdx) => {
                const noteData = stringNotes[fretNumber];
                return (
                  <div
                    key={`${fretIdx}-${stringIdx}`}
                    className="relative flex justify-center items-center group h-[36px]"
                  >
                    {noteData.isVisible && (
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        whileHover={{ scale: 1.15, zIndex: 50 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => onNoteClick(stringIdx, fretNumber)}
                        className="relative z-30 flex items-center justify-center w-6 h-6 text-[10px] font-bold rounded-full shadow-md cursor-pointer select-none ring-1 ring-black/10"
                        style={{
                          backgroundColor: noteData.color,
                          color: "#1a1a1a",
                        }}
                      >
                        {noteData.interval || noteData.note}
                      </motion.div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
});
FretboardBackground.displayName = "FretboardBackground";

// --- 5. Main Parent Component ---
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
    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);
    const numStrings = tuning.length;

    // This state updates frequently
    const [vibratingStrings, setVibratingStrings] = React.useState<
      Map<number, { fretPosition: number; startTime: number }>
    >(new Map());

    // --- Heavy Calculations (Memoized) ---
    const highlightedSet = React.useMemo(() => {
      if (highlightedNotes === "all") return "all";
      return new Set(highlightedNotes);
    }, [highlightedNotes]);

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

    const fretboardMatrix = React.useMemo(() => {
      return visualTuning.map((val) => {
        let baseIdx: number;
        if (typeof val === "number") baseIdx = val;
        else baseIdx = NOTES.indexOf(val as any);

        if (baseIdx === -1) return Array(numFrets + 1).fill("?");

        const rootIdx = (baseIdx + tuningOffset) % 12;
        const normalizedRoot = rootIdx < 0 ? rootIdx + 12 : rootIdx;

        return Array.from({ length: numFrets + 1 }).map((_, fret) => {
          const noteIdx = (normalizedRoot + fret) % 12;
          return NOTES[noteIdx];
        });
      });
    }, [numFrets, visualTuning, tuningOffset]);

    const noteDataMatrix = React.useMemo(() => {
      return fretboardMatrix.map((stringNotes) =>
        stringNotes.map((note) => {
          const isVisible =
            highlightedSet === "all" || highlightedSet.has(note);
          const rootIdx = NOTES.indexOf(rootNote as any);
          const noteIdx = NOTES.indexOf(note as any);
          const interval = INTERVAL_NAMES[(noteIdx - rootIdx + 12) % 12];
          return {
            note,
            isVisible,
            color: isVisible ? noteColorMap[note] : undefined,
            interval: isVisible ? interval : "",
          };
        })
      );
    }, [fretboardMatrix, highlightedSet, noteColorMap, rootNote]);

    const fretMarkers = React.useMemo(() => {
      const markers: { fret: number; type: "single" | "double" }[] = [];
      [3, 5, 7, 9, 15, 17, 19, 21].forEach((f) => {
        if (f <= numFrets) markers.push({ fret: f, type: "single" });
      });
      [12, 24].forEach((f) => {
        if (f <= numFrets) markers.push({ fret: f, type: "double" });
      });
      return markers;
    }, [numFrets]);

    const fretBoundaries = React.useMemo(() => {
      const boundaries = [0];
      let currentPos = 0;
      for (let i = 0; i < numFrets; i++) {
        const width = 110 * Math.pow(0.97, i);
        currentPos += width;
        boundaries.push(currentPos);
      }
      return boundaries;
    }, [numFrets]);

    const fretCenters = React.useMemo(() => {
      return fretBoundaries.map((end, i) => {
        if (i === 0) return 0;
        const start = fretBoundaries[i - 1];
        return (start + end) / 2;
      });
    }, [fretBoundaries]);

    // Stable Callback - Essential for FretboardBackground Memoization
    const handleNoteClick = React.useCallback(
      (stringIdx: number, fretNumber: number) => {
        setVibratingStrings((prev) => {
          const next = new Map(prev);
          next.set(stringIdx, {
            fretPosition: fretNumber,
            startTime: Date.now(),
          });
          return next;
        });

        setTimeout(() => {
          setVibratingStrings((prev) => {
            const current = prev.get(stringIdx);
            if (current && Date.now() - current.startTime >= 3000) {
              const next = new Map(prev);
              next.delete(stringIdx);
              return next;
            }
            return prev;
          });
        }, 3100);
      },
      [] // No dependencies, completely stable
    );

    return (
      <MotionConfig transition={{ duration: 0.15 }}>
        <div
          ref={ref}
          className={cn(
            "w-full bg-[#181818] rounded-md overflow-x-auto overflow-y-hidden border border-white/5 shadow-xl select-none font-sans relative",
            className
          )}
          style={{ height: numStrings * 36 }}
          {...props}
        >
          {/* 1. Heavy Static Background (Memoized) */}
          <FretboardBackground
            numFrets={numFrets}
            numStrings={numStrings}
            noteDataMatrix={noteDataMatrix}
            fretMarkers={fretMarkers}
            onNoteClick={handleNoteClick}
          />

          {/* 2. Lightweight Active Strings Layer (Updates frequently) */}
          <GuitarStringsLayer
            numStrings={numStrings}
            vibratingStrings={vibratingStrings}
            fretCenters={fretCenters}
          />
        </div>
      </MotionConfig>
    );
  }
);

GuitarFretboard.displayName = "GuitarFretboard";

export { GuitarFretboard };
