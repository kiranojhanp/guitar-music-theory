"use client";

import * as React from "react";
import { motion, MotionConfig } from "framer-motion";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

import {
  INTERVAL_COLORS,
  INTERVAL_NAMES,
  NOTES,
  STANDARD_TUNING_NOTES,
} from "@/features/fretboard/constants";

// ============================================================================
// 1. CONSTANTS & CONFIG
// ============================================================================

const PHYSICS = {
  OPEN_STRING_FREQUENCIES: [
    82.41, 110.0, 146.83, 196.0, 246.94, 329.63,
  ] as const,
  ODD_HARMONICS: [1, 3, 5, 7, 9, 11, 13] as const,
  BASE_DAMPING: 2.5,
  HARMONIC_DAMPING: 0.01,
  LATERAL_AMPLITUDE_SCALE: 0.25,
  LATERAL_PHASE_OFFSET: 1.5,
  VIBRATION_DURATION_MS: 3000,
  FAST_VIBRATION_THRESHOLD: 1.5,
  FAST_VIBRATION_BLUR: 0.5,
  VIBRATION_SEGMENTS: 80,
} as const;

const LAYOUT = {
  STRING_SPACING: 36,
  STRING_BASE_THICKNESS: 1,
  STRING_THICKNESS_INCREMENT: 0.4,
  NUT_WIDTH: 12,
  NUT_OFFSET: 48, // NUT_WIDTH * 4
  FRET_BASE_WIDTH: 110,
  FRET_WIDTH_RATIO: 0.97,
  SEMITONE_RATIO: Math.pow(2, 1 / 12),
  NOTE_INDICATOR_SIZE: 24,
  MARKER_SIZE: 12,
} as const;

const FRET_MARKERS = {
  SINGLE: [3, 5, 7, 9, 15, 17, 19, 21],
  DOUBLE: [12, 24],
} as const;

// ============================================================================
// 2. TYPES
// ============================================================================

export interface GuitarFretboardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  tuning?: string[];
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
  rootNote?: string;
}

interface VibrationState {
  fretPosition: number;
  startTime: number;
}

interface NoteData {
  note: string;
  isVisible: boolean;
  color?: string;
  interval: string;
}

interface FretMarker {
  fret: number;
  type: "single" | "double";
}

// ============================================================================
// 3. PHYSICS ENGINE
// ============================================================================

const calculateStringPhysics = (
  stringIndex: number,
  fretPosition: number,
  elapsedTime: number
) => {
  const lengthRatio = Math.pow(LAYOUT.SEMITONE_RATIO, -fretPosition);
  const fundamentalFrequency =
    PHYSICS.OPEN_STRING_FREQUENCIES[stringIndex] / lengthRatio;

  let verticalDisplacement = 0;
  // let lateralDisplacement = 0; // Kept for future expansion, unused for now to save partial calc

  for (const harmonic of PHYSICS.ODD_HARMONICS) {
    const amplitude = 1 / harmonic;
    const damping = Math.exp(
      -(PHYSICS.BASE_DAMPING + PHYSICS.HARMONIC_DAMPING * harmonic * harmonic) *
        elapsedTime
    );
    const angularFrequency = 2 * Math.PI * harmonic * fundamentalFrequency;

    verticalDisplacement +=
      amplitude * Math.cos(angularFrequency * elapsedTime) * damping;
    // lateralDisplacement += ... (omitted for perf if not drawing 3D)
  }

  const amplitudeScale = 6 / (1 + fretPosition * 0.1);
  return { y: verticalDisplacement * amplitudeScale };
};

// ============================================================================
// 4. CANVAS STRING LAYER
// ============================================================================

const CanvasStringsLayer = React.memo<{
  numStrings: number;
  vibratingStrings: Map<number, VibrationState>;
  fretBoundaries: number[];
  totalWidth: number;
}>(({ numStrings, vibratingStrings, fretBoundaries, totalWidth }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rafRef = React.useRef<number | null>(null);
  const vibrationsRef = React.useRef(vibratingStrings);

  // 1. Keep the ref in sync with props without triggering re-renders
  React.useEffect(() => {
    vibrationsRef.current = vibratingStrings;
  }, [vibratingStrings]);

  // 2. Main Animation Logic
  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Handle High DPI
    const dpr =
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;

    // Check if we need to resize to avoid clearing unnecessarily
    if (
      canvas.width !== totalWidth * dpr ||
      canvas.height !== numStrings * LAYOUT.STRING_SPACING * dpr
    ) {
      canvas.width = totalWidth * dpr;
      canvas.height = numStrings * LAYOUT.STRING_SPACING * dpr;
      ctx.scale(dpr, dpr);
    }

    // The Draw Function
    const renderFrame = () => {
      // Clear
      ctx.clearRect(0, 0, totalWidth, numStrings * LAYOUT.STRING_SPACING);

      let isAnimating = false;
      const currentVibrations = vibrationsRef.current;
      const now = Date.now();

      for (let stringIndex = 0; stringIndex < numStrings; stringIndex++) {
        const centerY =
          stringIndex * LAYOUT.STRING_SPACING + LAYOUT.STRING_SPACING / 2;
        const thickness =
          LAYOUT.STRING_BASE_THICKNESS +
          stringIndex * LAYOUT.STRING_THICKNESS_INCREMENT;
        const vibrationState = currentVibrations.get(stringIndex);

        ctx.strokeStyle = "#a1a1aa"; // Zinc-400
        ctx.lineWidth = thickness;
        ctx.lineCap = "round";
        ctx.shadowBlur = 0;

        if (vibrationState) {
          const elapsedTime = (now - vibrationState.startTime) / 1000;

          if (elapsedTime <= PHYSICS.VIBRATION_DURATION_MS / 1000) {
            isAnimating = true; // Signal to keep the loop running

            const physics = calculateStringPhysics(
              stringIndex,
              vibrationState.fretPosition,
              elapsedTime
            );

            // Determine active vibrating length
            const fretPos = vibrationState.fretPosition;
            let activeStart = LAYOUT.NUT_OFFSET;

            if (fretPos > 0) {
              // If fretted, start drawing from the fret wire
              activeStart = LAYOUT.NUT_OFFSET + fretBoundaries[fretPos];
            }

            // A. Draw Static Part (Nut to Fret) - No vibration
            if (fretPos > 0) {
              ctx.beginPath();
              ctx.moveTo(LAYOUT.NUT_OFFSET, centerY);
              ctx.lineTo(activeStart, centerY);
              ctx.stroke();
            }

            // B. Draw Vibrating Part (Fret to Bridge)
            ctx.beginPath();
            ctx.shadowBlur = 2;
            ctx.shadowColor = "rgba(0, 0, 0, 0.5)";

            // Motion blur
            if (Math.abs(physics.y) > PHYSICS.FAST_VIBRATION_THRESHOLD) {
              ctx.filter = `blur(${PHYSICS.FAST_VIBRATION_BLUR}px)`;
            } else {
              ctx.filter = "none";
            }

            const vibrationLength = totalWidth - activeStart;

            if (vibrationLength > 0) {
              ctx.moveTo(activeStart, centerY);

              for (let i = 1; i <= PHYSICS.VIBRATION_SEGMENTS; i++) {
                const progress = i / PHYSICS.VIBRATION_SEGMENTS;
                const x = activeStart + vibrationLength * progress;
                const envelope = Math.sin(progress * Math.PI);
                const yOffset = physics.y * envelope;
                ctx.lineTo(x, centerY + yOffset);
              }
              ctx.stroke();
            }
            ctx.filter = "none";
          } else {
            // Resting state (timeout finished)
            drawRestingString(ctx, LAYOUT.NUT_OFFSET, totalWidth, centerY);
          }
        } else {
          // Resting state (no vibration data)
          drawRestingString(ctx, LAYOUT.NUT_OFFSET, totalWidth, centerY);
        }
      }

      if (isAnimating) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        rafRef.current = null; // Loop stopped
      }
    };

    // Helper
    const drawRestingString = (
      ctx: CanvasRenderingContext2D,
      start: number,
      end: number,
      y: number
    ) => {
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.lineTo(end, y);
      ctx.stroke();
    };

    // Check if we need to start the loop
    if (vibrationsRef.current.size > 0 && !rafRef.current) {
      renderFrame();
    } else if (vibrationsRef.current.size === 0) {
      // Even if no vibrations, draw the initial resting state once
      renderFrame();
    }

    // Cleanup
    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [numStrings, fretBoundaries, totalWidth, vibratingStrings]);
  // ^ Added vibratingStrings back to dependency array.
  // Why is this okay now? Because we use `rafRef` to prevent double-starting the loop,
  // and the browser's requestAnimationFrame handles the pacing.

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-30"
      style={{ width: totalWidth, height: numStrings * LAYOUT.STRING_SPACING }}
    />
  );
});
CanvasStringsLayer.displayName = "CanvasStringsLayer";

// ============================================================================
// 5. FRETBOARD BACKGROUND
// ============================================================================

const FretboardBackground = React.memo<{
  numFrets: number;
  numStrings: number;
  noteDataMatrix: NoteData[][];
  fretBoundaries: number[];
  fretMarkers: FretMarker[];
  onNoteClick: (stringIndex: number, fretNumber: number) => void;
}>(
  ({
    numFrets,
    numStrings,
    noteDataMatrix,
    fretBoundaries,
    fretMarkers,
    onNoteClick,
  }) => {
    const fretboardHeight = numStrings * LAYOUT.STRING_SPACING;

    return (
      <section
        className="inline-flex relative bg-[#181818] min-w-max select-none"
        style={{ height: fretboardHeight }}
        role="application"
        aria-label="Guitar fretboard"
      >
        {/* Nut Column */}
        <aside
          className="sticky left-0 flex flex-col bg-[#181818] shrink-0 z-50 shadow-[4px_0_12px_-2px_rgba(0,0,0,0.5)] border-r border-white/5"
          style={{ width: LAYOUT.NUT_OFFSET, height: fretboardHeight }}
        >
          {noteDataMatrix.map((stringNotes, stringIndex) => {
            const noteData = stringNotes[0];
            return (
              <div
                key={`nut-${stringIndex}`}
                className="flex items-center justify-center relative hover:bg-white/5 transition-colors cursor-pointer group"
                style={{ height: LAYOUT.STRING_SPACING }}
                onClick={() => onNoteClick(stringIndex, 0)}
              >
                {/* String Nut Slot Visual */}
                <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1 h-2 bg-neutral-400/50 rounded-sm" />

                <span
                  className={cn(
                    "text-[10px] font-bold transition-colors duration-300",
                    noteData.isVisible ? "text-white/90" : "text-white/20"
                  )}
                  style={{
                    color: noteData.isVisible ? noteData.color : undefined,
                  }}
                >
                  {noteData.note}
                </span>
              </div>
            );
          })}
        </aside>

        {/* Frets */}
        {fretBoundaries.map((boundaryEnd, i) => {
          // Boundary array includes fret 0 (0px). We need widths.
          if (i === 0) return null;
          const fretIndex = i - 1;
          const fretNumber = i;
          const prevBoundary = fretBoundaries[i - 1];
          const width = boundaryEnd - prevBoundary;

          const marker = fretMarkers.find((m) => m.fret === fretNumber);

          return (
            <article
              key={`fret-${fretIndex}`}
              className="relative flex flex-col shrink-0 border-r border-white/5"
              style={{ width: `${width}px`, height: fretboardHeight }}
            >
              {/* Fret Wire */}
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-linear-to-r from-zinc-600 via-zinc-400 to-zinc-600 z-30 pointer-events-none shadow-sm translate-x-[50%]" />

              {/* Fret Markers */}
              {marker && (
                <div className="absolute inset-0 pointer-events-none z-0 flex items-center justify-center">
                  {marker.type === "single" && (
                    <div
                      className="rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                      style={{
                        width: LAYOUT.MARKER_SIZE,
                        height: LAYOUT.MARKER_SIZE,
                      }}
                    />
                  )}
                  {marker.type === "double" && (
                    <div className="flex flex-col justify-evenly h-full py-4 opacity-80">
                      <div
                        className="rounded-full bg-[#2a2a2a] shadow-inner"
                        style={{
                          width: LAYOUT.MARKER_SIZE,
                          height: LAYOUT.MARKER_SIZE,
                        }}
                      />
                      <div
                        className="rounded-full bg-[#2a2a2a] shadow-inner"
                        style={{
                          width: LAYOUT.MARKER_SIZE,
                          height: LAYOUT.MARKER_SIZE,
                        }}
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Note Positions */}
              <div className="relative flex flex-col z-40 h-full">
                {noteDataMatrix.map((stringNotes, stringIndex) => {
                  const noteData = stringNotes[fretNumber];
                  return (
                    <div
                      key={`${fretIndex}-${stringIndex}`}
                      className="relative flex justify-center items-center group"
                      style={{ height: LAYOUT.STRING_SPACING }}
                    >
                      {noteData.isVisible && (
                        <motion.button
                          type="button"
                          initial={{ scale: 0.5, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          whileHover={{ scale: 1.15, zIndex: 50 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => onNoteClick(stringIndex, fretNumber)}
                          className="relative z-30 flex items-center justify-center text-[10px] font-bold rounded-full shadow-md cursor-pointer select-none ring-1 ring-black/10"
                          style={{
                            width: LAYOUT.NOTE_INDICATOR_SIZE,
                            height: LAYOUT.NOTE_INDICATOR_SIZE,
                            backgroundColor: noteData.color,
                            color: "#1a1a1a",
                          }}
                        >
                          {noteData.interval || noteData.note}
                        </motion.button>
                      )}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </section>
    );
  }
);
FretboardBackground.displayName = "FretboardBackground";

// ============================================================================
// 6. MAIN COMPONENT
// ============================================================================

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
    // 1. Data Preparation
    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);
    const numStrings = tuning.length;

    // 2. Pre-calculate Geometry (Deterministic, no DOM measuring needed)
    const fretBoundaries = React.useMemo(() => {
      // Position 0 is the nut start (0px relative to fretboard start)
      const boundaries = [0];
      let currentPos = 0;

      for (let i = 0; i < numFrets; i++) {
        const width =
          LAYOUT.FRET_BASE_WIDTH * Math.pow(LAYOUT.FRET_WIDTH_RATIO, i);
        currentPos += width;
        boundaries.push(currentPos);
      }
      return boundaries;
    }, [numFrets]);

    const totalFretboardWidth =
      LAYOUT.NUT_OFFSET + fretBoundaries[fretBoundaries.length - 1];

    // 3. State Management
    const [vibratingStrings, setVibratingStrings] = React.useState<
      Map<number, VibrationState>
    >(new Map());

    // 4. Derived Data (Notes & Colors)
    const noteDataMatrix = React.useMemo(() => {
      const rootIndex = NOTES.indexOf(rootNote as any);
      const highlightedSet =
        highlightedNotes === "all" ? "all" : new Set(highlightedNotes);

      // Build color map once
      const colorMap: Record<string, string> = {};
      NOTES.forEach((note, idx) => {
        const intervalDist = (idx - rootIndex + 12) % 12;
        colorMap[note] = INTERVAL_COLORS[INTERVAL_NAMES[intervalDist]];
      });

      return visualTuning.map((tuningVal) => {
        const baseIndex =
          typeof tuningVal === "number"
            ? tuningVal
            : NOTES.indexOf(tuningVal as any);
        const openStringIndex = (baseIndex + tuningOffset + 12) % 12; // Handle neg offset safety

        return Array.from({ length: numFrets + 1 }).map((_, fretPos) => {
          const noteIndex = (openStringIndex + fretPos) % 12;
          const note = NOTES[noteIndex];
          const isVisible =
            highlightedSet === "all" || highlightedSet.has(note);
          const intervalDist = (noteIndex - rootIndex + 12) % 12;

          return {
            note,
            isVisible,
            color: isVisible ? colorMap[note] : undefined,
            interval: isVisible ? INTERVAL_NAMES[intervalDist] : "",
          };
        });
      });
    }, [visualTuning, tuningOffset, numFrets, rootNote, highlightedNotes]);

    const fretMarkers = React.useMemo(() => {
      return [
        ...FRET_MARKERS.SINGLE.filter((f) => f <= numFrets).map((f) => ({
          fret: f,
          type: "single" as const,
        })),
        ...FRET_MARKERS.DOUBLE.filter((f) => f <= numFrets).map((f) => ({
          fret: f,
          type: "double" as const,
        })),
      ];
    }, [numFrets]);

    // 5. Handlers
    const handleNoteClick = React.useCallback(
      (stringIndex: number, fretNumber: number) => {
        const now = Date.now();
        setVibratingStrings((prev) => {
          const next = new Map(prev);
          next.set(stringIndex, { fretPosition: fretNumber, startTime: now });
          return next;
        });

        // Cleanup timer
        setTimeout(() => {
          setVibratingStrings((prev) => {
            const current = prev.get(stringIndex);
            if (current && current.startTime === now) {
              const next = new Map(prev);
              next.delete(stringIndex);
              return next;
            }
            return prev;
          });
        }, PHYSICS.VIBRATION_DURATION_MS + 100);
      },
      []
    );

    return (
      <MotionConfig transition={{ duration: 0.15 }}>
        <div
          ref={ref}
          className={cn(
            "w-full bg-[#181818] rounded-md border border-white/5 shadow-xl select-none font-sans relative",
            className
          )}
          {...props}
        >
          <ScrollArea className="w-full whitespace-nowrap rounded-md pb-2">
            <div
              className="relative inline-block"
              style={{ width: totalFretboardWidth }}
            >
              <FretboardBackground
                numFrets={numFrets}
                numStrings={numStrings}
                noteDataMatrix={noteDataMatrix}
                fretBoundaries={fretBoundaries}
                fretMarkers={fretMarkers}
                onNoteClick={handleNoteClick}
              />

              <CanvasStringsLayer
                numStrings={numStrings}
                vibratingStrings={vibratingStrings}
                fretBoundaries={fretBoundaries} // Pass boundaries to canvas
                totalWidth={totalFretboardWidth}
              />
            </div>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>
        </div>
      </MotionConfig>
    );
  }
);

GuitarFretboard.displayName = "GuitarFretboard";

export { GuitarFretboard };
