"use client";

import * as React from "react";
import { motion, MotionConfig } from "framer-motion";
import * as Tone from "tone";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

// ============================================================================
// 1. CONSTANTS & MUSIC THEORY DATA
// ============================================================================

export const CHROMATIC_SHARP = [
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

export const CHROMATIC_FLAT = [
  "C",
  "Db",
  "D",
  "Eb",
  "E",
  "F",
  "Gb",
  "G",
  "Ab",
  "A",
  "Bb",
  "B",
] as const;

export const INTERVAL_NAMES = [
  "R",
  "m2",
  "M2",
  "m3",
  "M3",
  "P4",
  "d5",
  "P5",
  "m6",
  "M6",
  "m7",
  "M7",
] as const;

export const INTERVAL_COLORS: Record<string, string> = {
  R: "#FF8A8A", // Root - Soft red
  m2: "#FFD4A3", // Minor second - Soft peach
  M2: "#FFF9C4", // Major second - Soft yellow
  m3: "#A8E6CF", // Minor third - Soft mint
  M3: "#FFB3BA", // Major third - Soft coral
  P4: "#B5EAD7", // Perfect fourth - Mint
  d5: "#A8D8EA", // Diminished fifth - Soft sky blue
  P5: "#A0E7E5", // Perfect fifth - Aqua
  m6: "#E0BBE4", // Minor sixth - Lavender
  M6: "#C7CEEA", // Major sixth - Periwinkle
  m7: "#D8BFD8", // Minor seventh - Thistle
  M7: "#E2F0CB", // Major seventh - Tea green
};

// Audio Constants
const AUDIO_RELEASE_TIME = 2.0;
const AUDIO_DEFAULT_VOLUME = -5;
const AUDIO_SAMPLES_BASE_URL =
  "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/guitar-acoustic/";

// Mapping for standard Tone.js acoustic guitar samples
const GUITAR_SAMPLES = {
  A2: "A2.mp3",
  A3: "A3.mp3",
  A4: "A4.mp3",
  "A#2": "As2.mp3",
  "A#3": "As3.mp3",
  "A#4": "As4.mp3",
  B2: "B2.mp3",
  B3: "B3.mp3",
  B4: "B4.mp3",
  C3: "C3.mp3",
  C4: "C4.mp3",
  C5: "C5.mp3",
  "C#3": "Cs3.mp3",
  "C#4": "Cs4.mp3",
  "C#5": "Cs5.mp3",
  D2: "D2.mp3",
  D3: "D3.mp3",
  D4: "D4.mp3",
  D5: "D5.mp3",
  "D#2": "Ds2.mp3",
  "D#3": "Ds3.mp3",
  "D#4": "Ds4.mp3",
  E2: "E2.mp3",
  E3: "E3.mp3",
  E4: "E4.mp3",
  F2: "F2.mp3",
  F3: "F3.mp3",
  F4: "F4.mp3",
  "F#2": "Fs2.mp3",
  "F#3": "Fs3.mp3",
  "F#4": "Fs4.mp3",
  G2: "G2.mp3",
  G3: "G3.mp3",
  G4: "G4.mp3",
  "G#2": "Gs2.mp3",
  "G#3": "Gs3.mp3",
  "G#4": "Gs4.mp3",
};

export type NotationPreference = "sharp" | "flat";

// ============================================================================
// 2. CORE UTILITIES
// ============================================================================

function getChromaticScale(pref: NotationPreference): readonly string[] {
  return pref === "sharp" ? CHROMATIC_SHARP : CHROMATIC_FLAT;
}

export function getNoteAtFret(
  stringRootNote: string,
  fret: number,
  notationPref: NotationPreference
): string {
  // 1. Cast arrays to readonly string[] to allow searching with generic strings
  const sharpScale: readonly string[] = CHROMATIC_SHARP;
  const flatScale: readonly string[] = CHROMATIC_FLAT;

  const chromatic = notationPref === "sharp" ? sharpScale : flatScale;

  // 2. Now indexOf works with generic strings
  let startIdx = sharpScale.indexOf(stringRootNote);
  if (startIdx === -1) {
    startIdx = flatScale.indexOf(stringRootNote);
  }

  // Fallback for safety
  if (startIdx === -1) return "?";

  // Calculate wrapped index
  // We add 1200 before modulo to handle negative offsets (e.g. down-tuning) safely
  const noteIdx = (startIdx + fret + 1200) % 12;

  return chromatic[noteIdx];
}

export function generateChromaticScale(
  rootNote: string,
  notationPref: NotationPreference
): string[] {
  // Widen types to allow generic string searching
  const sharpScale: readonly string[] = CHROMATIC_SHARP;
  const flatScale: readonly string[] = CHROMATIC_FLAT;

  const chromatic = notationPref === "sharp" ? sharpScale : flatScale;

  // normalize root note input
  let rootIdx = sharpScale.indexOf(rootNote);
  if (rootIdx === -1) rootIdx = flatScale.indexOf(rootNote);
  if (rootIdx === -1) rootIdx = 0; // Fallback to C

  return Array.from({ length: 12 }).map((_, i) => {
    return chromatic[(rootIdx + i) % 12];
  });
}

// Implementation
export function generateNoteToIntervalMap(
  arg1: string[],
  arg2?: string,
  arg3?: NotationPreference
): Record<string, string> {
  const noteToInterval: Record<string, string> = {};

  // 1. Define widened arrays ONCE at the top so TypeScript treats them as generic strings
  const sharpScale: readonly string[] = CHROMATIC_SHARP;
  const flatScale: readonly string[] = CHROMATIC_FLAT;

  if (typeof arg2 === "string" && typeof arg3 === "string") {
    // Signature: (scaleNotes, rootNote, notationPref)
    const scaleNotes = arg1;
    const rootNote = arg2;
    const notationPref = arg3;

    // Use the local widened variables, NOT the global constants
    const chromatic = notationPref === "sharp" ? sharpScale : flatScale;

    // Fix: Use widened arrays for indexOf
    let rootIdx = sharpScale.indexOf(rootNote);
    if (rootIdx === -1) rootIdx = flatScale.indexOf(rootNote);

    scaleNotes.forEach((note) => {
      let noteIdx = chromatic.indexOf(note);

      // Handle case where note isn't in preferred chromatic scale
      if (noteIdx === -1) {
        const altChromatic = notationPref === "sharp" ? flatScale : sharpScale;
        noteIdx = altChromatic.indexOf(note);
      }

      if (noteIdx !== -1) {
        const semitones = (noteIdx - rootIdx + 12) % 12;
        noteToInterval[note] = INTERVAL_NAMES[semitones] || "";
      }
    });
  } else {
    // Signature: (chromaticScaleFromRoot)
    const chromaticScale = arg1;
    chromaticScale.forEach((note, index) => {
      noteToInterval[note] = INTERVAL_NAMES[index] || "";
    });
  }

  return noteToInterval;
}

// ============================================================================
// 3. AUDIO ENGINE (Tone.js)
// ============================================================================

class GuitarSampler {
  private sampler: Tone.Sampler | null = null;
  private isLoaded = false;
  private isAudioStarted = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.initSampler();
    }
  }

  private initSampler() {
    this.sampler = new Tone.Sampler({
      urls: GUITAR_SAMPLES,
      release: AUDIO_RELEASE_TIME,
      volume: AUDIO_DEFAULT_VOLUME,
      baseUrl: AUDIO_SAMPLES_BASE_URL,
      onload: () => {
        this.isLoaded = true;
      },
      onerror: (error) => {
        console.error("Error loading guitar samples:", error);
      },
    }).toDestination();
  }

  async startAudio() {
    if (!this.isAudioStarted) {
      await Tone.start();
      this.isAudioStarted = true;
    }
  }

  async playNote(note: string, duration: string = "2n", time?: number) {
    if (typeof window === "undefined") return;

    if (!this.isAudioStarted) await this.startAudio();
    await Tone.loaded();

    if (this.sampler && this.isLoaded) {
      this.sampler.triggerAttackRelease(note, duration, time);
    }
  }
}

// Singleton instance
let guitarSamplerInstance: GuitarSampler | null = null;

export function getGuitarSampler(): GuitarSampler {
  if (!guitarSamplerInstance) {
    guitarSamplerInstance = new GuitarSampler();
  }
  return guitarSamplerInstance;
}

// ============================================================================
// 4. COMPONENT CONSTANTS
// ============================================================================

const STANDARD_TUNING_OCTAVES = ["E2", "A2", "D3", "G3", "B3", "E4"];

const PHYSICS = {
  OPEN_STRING_FREQUENCIES: [
    82.41, 110.0, 146.83, 196.0, 246.94, 329.63,
  ] as const,
  ODD_HARMONICS: [1, 3, 5, 7, 9, 11, 13] as const,
  BASE_DAMPING: 2.5,
  HARMONIC_DAMPING: 0.01,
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
  NUT_OFFSET: 48,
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
// 5. TYPES
// ============================================================================

export interface GuitarFretboardProps
  extends React.HTMLAttributes<HTMLDivElement> {
  tuning?: string[] | number[]; // e.g., ["E2", "A2"] or [4, 9, 2, 7, 11, 4]
  tuningOffset?: number;
  highlightedNotes?: string[] | "all";
  numFrets?: number;
  rootNote?: string;
  notationPref?: NotationPreference;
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
// 6. HELPER COMPONENTS (Physics & Visualization)
// ============================================================================

const calculateAudioPitch = (
  openStringVal: string | number,
  fret: number,
  visualStringIndex: number
): string => {
  let currentNote: string;
  let currentOctave: number;

  // Visual strings are reversed (Index 0 = High E, Index 5 = Low E)
  // We default to High-to-Low octaves: [E4, B3, G3, D3, A2, E2]
  const defaultOctaves = [4, 3, 3, 3, 2, 2];
  const fallbackOctave = defaultOctaves[visualStringIndex] || 3;

  // 1. Widen the types of our arrays so .indexOf(string) is allowed
  const sharpScale: readonly string[] = CHROMATIC_SHARP;
  const flatScale: readonly string[] = CHROMATIC_FLAT;

  if (typeof openStringVal === "number") {
    // Case 1: Number Input (Index)
    currentNote = sharpScale[openStringVal % 12];
    currentOctave = fallbackOctave;
  } else {
    // Case 2: String Input (e.g. "E2", "Ab", "G#3")
    const match = openStringVal.match(/^([A-G]#?|b?)([0-9])$/);
    if (match) {
      currentNote = match[1];
      currentOctave = parseInt(match[2], 10);
    } else {
      currentNote = openStringVal.replace(/[0-9]/g, "");
      currentOctave = fallbackOctave;
    }
  }

  // 2. Now we can search safely
  let noteIndex = sharpScale.indexOf(currentNote);
  if (noteIndex === -1) {
    noteIndex = flatScale.indexOf(currentNote);
  }

  // Fallback to C if something went wrong
  if (noteIndex === -1) noteIndex = 0;

  const totalIndex = noteIndex + fret;
  const octaveShift = Math.floor(totalIndex / 12);
  const newNoteIndex = totalIndex % 12;

  // Return the calculated pitch
  return `${sharpScale[newNoteIndex]}${currentOctave + octaveShift}`;
};

const calculateStringPhysics = (
  stringIndex: number,
  fretPosition: number,
  elapsedTime: number
) => {
  const lengthRatio = Math.pow(LAYOUT.SEMITONE_RATIO, -fretPosition);
  const fundamentalFrequency =
    PHYSICS.OPEN_STRING_FREQUENCIES[stringIndex] / lengthRatio;
  let verticalDisplacement = 0;

  for (const harmonic of PHYSICS.ODD_HARMONICS) {
    const amplitude = 1 / harmonic;
    const damping = Math.exp(
      -(PHYSICS.BASE_DAMPING + PHYSICS.HARMONIC_DAMPING * harmonic * harmonic) *
        elapsedTime
    );
    const angularFrequency = 2 * Math.PI * harmonic * fundamentalFrequency;
    verticalDisplacement +=
      amplitude * Math.cos(angularFrequency * elapsedTime) * damping;
  }

  const amplitudeScale = 6 / (1 + fretPosition * 0.1);
  return { y: verticalDisplacement * amplitudeScale };
};

const CanvasStringsLayer = React.memo<{
  numStrings: number;
  vibratingStrings: Map<number, VibrationState>;
  fretBoundaries: number[];
  totalWidth: number;
}>(({ numStrings, vibratingStrings, fretBoundaries, totalWidth }) => {
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const rafRef = React.useRef<number | null>(null);
  const vibrationsRef = React.useRef(vibratingStrings);

  React.useEffect(() => {
    vibrationsRef.current = vibratingStrings;
  }, [vibratingStrings]);

  React.useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr =
      typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1;
    if (
      canvas.width !== totalWidth * dpr ||
      canvas.height !== numStrings * LAYOUT.STRING_SPACING * dpr
    ) {
      canvas.width = totalWidth * dpr;
      canvas.height = numStrings * LAYOUT.STRING_SPACING * dpr;
      ctx.scale(dpr, dpr);
    }

    const renderFrame = () => {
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

        ctx.strokeStyle = "#a1a1aa";
        ctx.lineWidth = thickness;
        ctx.lineCap = "round";
        ctx.shadowBlur = 0;

        if (vibrationState) {
          const elapsedTime = (now - vibrationState.startTime) / 1000;
          if (elapsedTime <= PHYSICS.VIBRATION_DURATION_MS / 1000) {
            isAnimating = true;
            const physics = calculateStringPhysics(
              stringIndex,
              vibrationState.fretPosition,
              elapsedTime
            );
            const fretPos = vibrationState.fretPosition;
            let activeStart = LAYOUT.NUT_OFFSET;
            if (fretPos > 0)
              activeStart = LAYOUT.NUT_OFFSET + fretBoundaries[fretPos];

            if (fretPos > 0) {
              ctx.beginPath();
              ctx.moveTo(LAYOUT.NUT_OFFSET, centerY);
              ctx.lineTo(activeStart, centerY);
              ctx.stroke();
            }

            ctx.beginPath();
            ctx.shadowBlur = 2;
            ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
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
            drawRestingString(ctx, LAYOUT.NUT_OFFSET, totalWidth, centerY);
          }
        } else {
          drawRestingString(ctx, LAYOUT.NUT_OFFSET, totalWidth, centerY);
        }
      }

      if (isAnimating) rafRef.current = requestAnimationFrame(renderFrame);
      else rafRef.current = null;
    };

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

    if (vibrationsRef.current.size > 0 && !rafRef.current) renderFrame();
    else if (vibrationsRef.current.size === 0) renderFrame();

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [numStrings, fretBoundaries, totalWidth, vibratingStrings]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 pointer-events-none z-30"
      style={{ width: totalWidth, height: numStrings * LAYOUT.STRING_SPACING }}
    />
  );
});
CanvasStringsLayer.displayName = "CanvasStringsLayer";

const FretboardBackground = React.memo<{
  numFrets: number;
  numStrings: number;
  noteDataMatrix: NoteData[][];
  fretBoundaries: number[];
  fretMarkers: FretMarker[];
  onNoteClick: (stringIndex: number, fretNumber: number) => void;
}>(
  ({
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

        {fretBoundaries.map((boundaryEnd, i) => {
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
              <div className="absolute right-0 top-0 bottom-0 w-1 bg-linear-to-r from-zinc-600 via-zinc-400 to-zinc-600 z-30 pointer-events-none shadow-sm translate-x-[50%]" />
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
// 7. MAIN COMPONENT
// ============================================================================

const GuitarFretboard = React.forwardRef<HTMLDivElement, GuitarFretboardProps>(
  (
    {
      tuning = STANDARD_TUNING_OCTAVES,
      tuningOffset = 0,
      highlightedNotes = "all",
      numFrets = 22,
      rootNote = "C",
      notationPref = "sharp",
      className,
      ...props
    },
    ref
  ) => {
    // 1. Setup Data (Reverse for visual display: E4 top, E2 bottom)
    const visualTuning = React.useMemo(() => [...tuning].reverse(), [tuning]);
    const numStrings = tuning.length;

    // 2. State
    const [vibratingStrings, setVibratingStrings] = React.useState<
      Map<number, VibrationState>
    >(new Map());

    // 3. Geometry (Deterministic)
    const fretBoundaries = React.useMemo(() => {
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

    // 4. Note Matrix Logic
    const noteDataMatrix = React.useMemo(() => {
      const highlightedSet =
        highlightedNotes === "all" ? "all" : new Set(highlightedNotes);
      const chromaticScale = generateChromaticScale(rootNote, notationPref);
      const noteToInterval = generateNoteToIntervalMap(
        chromaticScale,
        rootNote,
        notationPref
      );

      return visualTuning.map((tuningVal) => {
        let stringRootNote: string;

        if (typeof tuningVal === "number") {
          stringRootNote = CHROMATIC_SHARP[tuningVal % 12];
        } else if (typeof tuningVal === "string") {
          stringRootNote = tuningVal.replace(/[0-9]/g, "");
        } else {
          stringRootNote = "E";
        }

        return Array.from({ length: numFrets + 1 }).map((_, fretPos) => {
          const note = getNoteAtFret(
            stringRootNote,
            fretPos + tuningOffset,
            notationPref
          );
          const isVisible =
            highlightedSet === "all" || highlightedSet.has(note);
          const interval = noteToInterval[note];

          return {
            note,
            isVisible,
            color: isVisible ? INTERVAL_COLORS[interval] : undefined,
            interval: isVisible ? interval : "",
          };
        });
      });
    }, [
      visualTuning,
      tuningOffset,
      numFrets,
      rootNote,
      highlightedNotes,
      notationPref,
    ]);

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

    // 5. Interaction Handler
    const handleNoteClick = React.useCallback(
      (stringIndex: number, fretNumber: number) => {
        const now = Date.now();

        setVibratingStrings((prev) => {
          const next = new Map(prev);
          next.set(stringIndex, { fretPosition: fretNumber, startTime: now });
          return next;
        });

        const openStringVal = visualTuning[stringIndex];
        const pitch = calculateAudioPitch(
          openStringVal,
          fretNumber,
          stringIndex
        );

        const sampler = getGuitarSampler();
        sampler.playNote(pitch);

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
      [visualTuning]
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
                fretBoundaries={fretBoundaries}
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
