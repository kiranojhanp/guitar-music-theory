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
// 2. PHYSICS CONSTANTS
// ============================================================================

const OPEN_STRING_FREQUENCIES = [
  82.41, 110.0, 146.83, 196.0, 246.94, 329.63,
] as const;

const ODD_HARMONICS = [1, 3, 5, 7, 9, 11, 13] as const;
const BASE_DAMPING = 2.5;
const HARMONIC_DAMPING = 0.01;
const LATERAL_AMPLITUDE_SCALE = 0.25;
const LATERAL_PHASE_OFFSET = 1.5;
const VIBRATION_DURATION_MS = 3000;
const CLEANUP_DELAY_MS = 100;

// Visual Constants
const STRING_SPACING = 36;
const STRING_BASE_THICKNESS = 1;
const STRING_THICKNESS_INCREMENT = 0.4;
const NUT_WIDTH = 12;
const NUT_OFFSET = NUT_WIDTH * 4; // 48px
const VIBRATION_SEGMENTS = 80;
const FAST_VIBRATION_THRESHOLD = 1.5;
const FAST_VIBRATION_BLUR = 0.5;

// Fretboard Layout
const FRET_BASE_WIDTH = 110;
const FRET_WIDTH_RATIO = 0.97;
const SEMITONE_RATIO = Math.pow(2, 1 / 12);
const NOTE_INDICATOR_SIZE = 24;

// Fret Markers
const SINGLE_FRET_MARKERS = [3, 5, 7, 9, 15, 17, 19, 21] as const;
const DOUBLE_FRET_MARKERS = [12, 24] as const;
const MARKER_SIZE = 12;

// ============================================================================
// 3. TYPES
// ============================================================================

export interface GuitarFretboardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  tuning?: string[] | number[];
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
// 4. PHYSICS ENGINE
// ============================================================================

const calculateStringPhysics = (
  stringIndex: number,
  fretPosition: number,
  elapsedTime: number
): { y: number; z: number } => {
  const lengthRatio = Math.pow(SEMITONE_RATIO, -fretPosition);
  const fundamentalFrequency =
    OPEN_STRING_FREQUENCIES[stringIndex] / lengthRatio;

  let verticalDisplacement = 0;
  let lateralDisplacement = 0;

  for (const harmonic of ODD_HARMONICS) {
    const amplitude = 1 / harmonic;
    const damping = Math.exp(
      -(BASE_DAMPING + HARMONIC_DAMPING * harmonic * harmonic) * elapsedTime
    );
    const angularFrequency = 2 * Math.PI * harmonic * fundamentalFrequency;

    verticalDisplacement +=
      amplitude * Math.cos(angularFrequency * elapsedTime) * damping;
    lateralDisplacement +=
      LATERAL_AMPLITUDE_SCALE *
      amplitude *
      Math.sin(angularFrequency * elapsedTime + LATERAL_PHASE_OFFSET) *
      damping;
  }

  const amplitudeScale = 6 / (1 + fretPosition * 0.1);
  return {
    y: verticalDisplacement * amplitudeScale,
    z: lateralDisplacement * amplitudeScale,
  };
};

// ============================================================================
// 5. CANVAS STRING LAYER
// ============================================================================

const CanvasStringsLayer = React.memo<{
  numStrings: number;
  vibratingStrings: Map<number, VibrationState>;
  fretCenters: number[];
  containerWidth: number;
}>(({ numStrings, vibratingStrings, fretCenters, containerWidth }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rafRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Handle High DPI
    const dpr =
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    // We set the display size via CSS, and the actual buffer size via width/height
    canvas.width = containerWidth * dpr;
    canvas.height = numStrings * STRING_SPACING * dpr;
    ctx.scale(dpr, dpr);

    const drawStrings = () => {
      // Clear with the scaled dimensions
      ctx.clearRect(0, 0, containerWidth, numStrings * STRING_SPACING);

      for (let stringIndex = 0; stringIndex < numStrings; stringIndex++) {
        const centerY = stringIndex * STRING_SPACING + STRING_SPACING / 2;
        const thickness =
          STRING_BASE_THICKNESS + stringIndex * STRING_THICKNESS_INCREMENT;
        const vibrationState = vibratingStrings.get(stringIndex);

        ctx.strokeStyle = "#a1a1aa"; // Zinc-400 for better visibility
        ctx.lineWidth = thickness;
        ctx.shadowBlur = 2;
        ctx.shadowColor = "rgba(0, 0, 0, 0.5)";

        if (vibrationState) {
          const elapsedTime = (Date.now() - vibrationState.startTime) / 1000;

          if (elapsedTime <= VIBRATION_DURATION_MS / 1000) {
            const physics = calculateStringPhysics(
              stringIndex,
              vibrationState.fretPosition,
              elapsedTime
            );

            const fretPosition = vibrationState.fretPosition;
            const activeLengthStart =
              fretPosition === 0
                ? NUT_OFFSET
                : NUT_OFFSET + fretCenters[fretPosition];

            ctx.beginPath();

            // Static portion (nut to fret)
            if (fretPosition > 0) {
              ctx.moveTo(NUT_OFFSET, centerY);
              ctx.lineTo(activeLengthStart, centerY);
            }

            // Vibrating portion (fret to bridge)
            // If the canvas is wider than the strings, we clamp it or let it run
            const bridgeX = containerWidth;

            for (let i = 0; i <= VIBRATION_SEGMENTS; i++) {
              const progress = i / VIBRATION_SEGMENTS;
              const x =
                activeLengthStart + (bridgeX - activeLengthStart) * progress;
              const envelope = Math.sin(progress * Math.PI);
              const yOffset = physics.y * envelope;

              if (i === 0 && fretPosition === 0) {
                ctx.moveTo(x, centerY + yOffset);
              } else {
                ctx.lineTo(x, centerY + yOffset);
              }
            }

            ctx.stroke();

            // Motion blur for fast vibrations
            ctx.filter =
              Math.abs(physics.y) > FAST_VIBRATION_THRESHOLD
                ? `blur(${FAST_VIBRATION_BLUR}px)`
                : "none";
          } else {
            // Resting state
            ctx.beginPath();
            ctx.moveTo(NUT_OFFSET, centerY);
            ctx.lineTo(containerWidth, centerY);
            ctx.stroke();
          }
        } else {
          // Resting state
          ctx.beginPath();
          ctx.moveTo(NUT_OFFSET, centerY);
          ctx.lineTo(containerWidth, centerY);
          ctx.stroke();
        }
      }

      ctx.filter = "none";
      ctx.shadowBlur = 0;
    };

    const animate = () => {
      drawStrings();
      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [numStrings, vibratingStrings, fretCenters, containerWidth]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-30"
      style={{ width: containerWidth, height: numStrings * STRING_SPACING }}
    />
  );
});
CanvasStringsLayer.displayName = "CanvasStringsLayer";

// ============================================================================
// 6. FRETBOARD BACKGROUND
// ============================================================================

const FretboardBackground = React.memo<{
  numFrets: number;
  numStrings: number;
  noteDataMatrix: NoteData[][];
  fretMarkers: FretMarker[];
  onNoteClick: (stringIndex: number, fretNumber: number) => void;
}>(({ numFrets, numStrings, noteDataMatrix, fretMarkers, onNoteClick }) => {
  const fretboardHeight = numStrings * STRING_SPACING;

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
        style={{ width: NUT_WIDTH * 4, height: fretboardHeight }}
      >
        {noteDataMatrix.map((stringNotes, stringIndex) => {
          const noteData = stringNotes[0];
          return (
            <div
              key={`nut-${stringIndex}`}
              className="flex items-center justify-center relative hover:bg-white/5 transition-colors cursor-pointer"
              style={{ height: STRING_SPACING }}
              onClick={() => onNoteClick(stringIndex, 0)}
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
      </aside>

      {/* Frets */}
      {Array.from({ length: numFrets }).map((_, fretIndex) => {
        const fretNumber = fretIndex + 1;
        const width = FRET_BASE_WIDTH * Math.pow(FRET_WIDTH_RATIO, fretIndex);
        const marker = fretMarkers.find((m) => m.fret === fretNumber);

        return (
          <article
            key={`fret-${fretIndex}`}
            className="relative flex flex-col shrink-0 border-r border-white/5"
            style={{ width: `${width}px`, height: fretboardHeight }}
          >
            {/* Fret Wire */}
            <div className="absolute right-0 top-0 bottom-0 w-1 bg-linear-to-r from-zinc-600 via-zinc-400 to-zinc-600 z-30 pointer-events-none shadow-sm" />

            {/* Fret Markers */}
            {marker && (
              <div className="absolute inset-0 pointer-events-none z-0">
                {marker.type === "single" && (
                  <div
                    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                    style={{ width: MARKER_SIZE, height: MARKER_SIZE }}
                  />
                )}
                {marker.type === "double" && (
                  <div className="absolute inset-0 flex flex-col justify-evenly items-center py-4 opacity-80">
                    <div
                      className="rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                      style={{ width: MARKER_SIZE, height: MARKER_SIZE }}
                    />
                    <div
                      className="rounded-full bg-[#2a2a2a] shadow-[inset_0_1px_2px_rgba(0,0,0,0.5)]"
                      style={{ width: MARKER_SIZE, height: MARKER_SIZE }}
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
                    style={{ height: STRING_SPACING }}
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
                          width: NOTE_INDICATOR_SIZE,
                          height: NOTE_INDICATOR_SIZE,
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
});
FretboardBackground.displayName = "FretboardBackground";

// ============================================================================
// 7. MAIN COMPONENT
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
    const containerRef = React.useRef<HTMLDivElement>(null);
    const [containerWidth, setContainerWidth] = React.useState(0);

    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);
    const numStrings = tuning.length;

    const [vibratingStrings, setVibratingStrings] = React.useState<
      Map<number, VibrationState>
    >(new Map());

    // Measure container width for canvas
    React.useEffect(() => {
      const container = containerRef.current;
      if (!container) return;

      const updateWidth = () => {
        setContainerWidth(container.scrollWidth);
      };

      // Initial measure
      updateWidth();

      const resizeObserver = new ResizeObserver(updateWidth);
      resizeObserver.observe(container);

      return () => resizeObserver.disconnect();
    }, [numFrets, tuning]);

    // Highlighted notes set
    const highlightedSet = React.useMemo(() => {
      if (highlightedNotes === "all") return "all";
      return new Set(highlightedNotes);
    }, [highlightedNotes]);

    // Note color mapping based on intervals from root
    const noteColorMap = React.useMemo(() => {
      const rootIndex = NOTES.indexOf(rootNote as any);
      const map: Record<string, string> = {};
      NOTES.forEach((note, noteIndex) => {
        const intervalDistance = (noteIndex - rootIndex + 12) % 12;
        const intervalName = INTERVAL_NAMES[intervalDistance];
        map[note] = INTERVAL_COLORS[intervalName];
      });
      return map;
    }, [rootNote]);

    // Generate fretboard matrix (notes at each position)
    const fretboardMatrix = React.useMemo(() => {
      return visualTuning.map((tuningValue) => {
        let baseIndex: number;
        if (typeof tuningValue === "number") {
          baseIndex = tuningValue;
        } else {
          baseIndex = NOTES.indexOf(tuningValue as any);
        }

        if (baseIndex === -1) {
          return Array(numFrets + 1).fill("?");
        }

        const openStringIndex = (baseIndex + tuningOffset) % 12;
        const normalizedIndex =
          openStringIndex < 0 ? openStringIndex + 12 : openStringIndex;

        return Array.from({ length: numFrets + 1 }).map((_, fretPosition) => {
          const noteIndex = (normalizedIndex + fretPosition) % 12;
          return NOTES[noteIndex];
        });
      });
    }, [numFrets, visualTuning, tuningOffset]);

    // Generate note data with visibility and color
    const noteDataMatrix = React.useMemo(() => {
      return fretboardMatrix.map((stringNotes) =>
        stringNotes.map((note): NoteData => {
          const isVisible =
            highlightedSet === "all" || highlightedSet.has(note);
          const rootIndex = NOTES.indexOf(rootNote as any);
          const noteIndex = NOTES.indexOf(note as any);
          const intervalDistance = (noteIndex - rootIndex + 12) % 12;
          const interval = INTERVAL_NAMES[intervalDistance];

          return {
            note,
            isVisible,
            color: isVisible ? noteColorMap[note] : undefined,
            interval: isVisible ? interval : "",
          };
        })
      );
    }, [fretboardMatrix, highlightedSet, noteColorMap, rootNote]);

    // Generate fret markers
    const fretMarkers = React.useMemo(() => {
      const markers: FretMarker[] = [];

      for (const fret of SINGLE_FRET_MARKERS) {
        if (fret <= numFrets) {
          markers.push({ fret, type: "single" });
        }
      }

      for (const fret of DOUBLE_FRET_MARKERS) {
        if (fret <= numFrets) {
          markers.push({ fret, type: "double" });
        }
      }

      return markers;
    }, [numFrets]);

    // Calculate fret boundaries using geometric progression
    const fretBoundaries = React.useMemo(() => {
      const boundaries = [0];
      let currentPosition = 0;

      for (let i = 0; i < numFrets; i++) {
        const width = FRET_BASE_WIDTH * Math.pow(FRET_WIDTH_RATIO, i);
        currentPosition += width;
        boundaries.push(currentPosition);
      }

      return boundaries;
    }, [numFrets]);

    // Calculate center points of each fret
    const fretCenters = React.useMemo(() => {
      return fretBoundaries.map((endPosition, index) => {
        if (index === 0) return 0;
        const startPosition = fretBoundaries[index - 1];
        return (startPosition + endPosition) / 2;
      });
    }, [fretBoundaries]);

    // Handle note click - trigger string vibration
    const handleNoteClick = React.useCallback(
      (stringIndex: number, fretNumber: number) => {
        setVibratingStrings((previous) => {
          const updated = new Map(previous);
          updated.set(stringIndex, {
            fretPosition: fretNumber,
            startTime: Date.now(),
          });
          return updated;
        });

        // Clean up after vibration duration
        setTimeout(() => {
          setVibratingStrings((previous) => {
            const current = previous.get(stringIndex);
            if (
              current &&
              Date.now() - current.startTime >= VIBRATION_DURATION_MS
            ) {
              const updated = new Map(previous);
              updated.delete(stringIndex);
              return updated;
            }
            return previous;
          });
        }, VIBRATION_DURATION_MS + CLEANUP_DELAY_MS);
      },
      []
    );

    const fretboardHeight = numStrings * STRING_SPACING;

    return (
      <MotionConfig transition={{ duration: 0.15 }}>
        <div
          ref={ref}
          className={cn(
            "w-full bg-[#181818] rounded-md border border-white/5 shadow-xl select-none font-sans relative",
            className
          )}
          // style={{ height: fretboardHeight }}
          {...props}
        >
          {/* ScrollArea implementation */}
          <ScrollArea
            aria-hidden
            className="w-full h-full whitespace-nowrap rounded-md"
          >
            <div ref={containerRef} className="relative inline-block">
              {/* HTML/CSS Fretboard Layer */}
              <FretboardBackground
                numFrets={numFrets}
                numStrings={numStrings}
                noteDataMatrix={noteDataMatrix}
                fretMarkers={fretMarkers}
                onNoteClick={handleNoteClick}
              />

              {/* Canvas Physics Layer */}
              <CanvasStringsLayer
                numStrings={numStrings}
                vibratingStrings={vibratingStrings}
                fretCenters={fretCenters}
                containerWidth={containerWidth}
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
