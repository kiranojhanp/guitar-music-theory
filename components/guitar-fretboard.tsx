"use client";

import * as React from "react";
import * as Tone from "tone";
import { Note, Interval } from "tonal";
import { cn } from "@/lib/utils";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import type { ScalePattern } from "@/features/fretboard/lib/utils";

// ============================================================================
// 1. CONSTANTS & CONFIG
// ============================================================================

const INTERVAL_COLORS: Record<string, string> = {
  "1P": "#FF8A8A",
  "2m": "#FFD4A3",
  "2M": "#FFF9C4",
  "3m": "#A8E6CF",
  "3M": "#FFB3BA",
  "4P": "#B5EAD7",
  "4A": "#A8D8EA",
  "5d": "#A8D8EA",
  "5P": "#A0E7E5",
  "5A": "#E0BBE4",
  "6m": "#E0BBE4",
  "6M": "#C7CEEA",
  "7m": "#D8BFD8",
  "7M": "#E2F0CB",
};

const CONSTANTS = {
  NUT_WIDTH_PX: 60,
  FRET_BASE_WIDTH_PX: 120,
  FRET_DECAY_FACTOR: 0.97,
  STRING_BASE_THICKNESS: 1,
  STRING_GAUGE_INCREMENT: 0.4,
  ANIMATION_DURATION_MS: 150,
  NOTE_SUSTAIN_SECONDS: 2.5,
  AUDIO_RELEASE: 1,
  AUDIO_VOLUME: -8,
} as const;

const AUDIO_BASE_URL =
  "https://cdn.jsdelivr.net/gh/nbrosowsky/tonejs-instruments@master/samples/guitar-acoustic/";

const SAMPLE_MAP = {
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

// ============================================================================
// 2. UTILS & TYPES
// ============================================================================

const getFretWidth = (i: number) =>
  i === 0
    ? CONSTANTS.NUT_WIDTH_PX
    : CONSTANTS.FRET_BASE_WIDTH_PX * Math.pow(CONSTANTS.FRET_DECAY_FACTOR, i);

export type NotationMode = "interval" | "note";

interface GuitarFretboardProps {
  tuning?: string[];
  highlightedNotes?: string[];
  rootNote?: string;
  tuningOffset?: number;
  numFrets?: number;
  notationMode?: NotationMode;
  activePattern?: ScalePattern | null;
}

interface StringLayerRef {
  pluck: (index: number) => void;
}
interface SingleStringRef {
  vibrate: () => void;
}

// ============================================================================
// 3. AUDIO HOOK
// ============================================================================

const useGuitarAudio = () => {
  const sampler = React.useRef<Tone.Sampler | null>(null);
  const isLoaded = React.useRef(false);

  React.useEffect(() => {
    sampler.current = new Tone.Sampler({
      urls: SAMPLE_MAP,
      release: CONSTANTS.AUDIO_RELEASE,
      baseUrl: AUDIO_BASE_URL,
      volume: CONSTANTS.AUDIO_VOLUME,
      onload: () => {
        isLoaded.current = true;
      },
    }).toDestination();

    return () => {
      sampler.current?.dispose();
    };
  }, []);

  return React.useCallback((note: string) => {
    if (Tone.getContext().state !== "running") {
      Tone.start().catch((e) => console.error("Audio Context Error", e));
    }
    if (sampler.current && isLoaded.current) {
      sampler.current.triggerAttackRelease(
        note,
        CONSTANTS.NOTE_SUSTAIN_SECONDS
      );
    }
  }, []);
};

// ============================================================================
// 4. SUB-COMPONENTS
// ============================================================================

const SingleString = React.forwardRef<SingleStringRef, { index: number }>(
  ({ index }, ref) => {
    const stringDivRef = React.useRef<HTMLDivElement>(null);

    React.useImperativeHandle(ref, () => ({
      vibrate: () => {
        const el = stringDivRef.current;
        if (!el) return;
        el.classList.remove("animate-string");
        void el.offsetWidth;
        el.classList.add("animate-string");
        setTimeout(() => {
          if (el) el.classList.remove("animate-string");
        }, CONSTANTS.ANIMATION_DURATION_MS);
      },
    }));

    return (
      <div className="flex-1 relative flex items-center w-full justify-center">
        <div
          ref={stringDivRef}
          className="w-full bg-linear-to-b from-zinc-400 to-zinc-600 shadow-[0_1px_2px_rgba(0,0,0,0.5)] will-change-transform"
          style={{
            height: `${
              CONSTANTS.STRING_BASE_THICKNESS +
              index * CONSTANTS.STRING_GAUGE_INCREMENT
            }px`,
          }}
        />
      </div>
    );
  }
);
SingleString.displayName = "SingleString";

const StringLayer = React.forwardRef<StringLayerRef, { strings: string[] }>(
  ({ strings }, ref) => {
    const stringRefs = React.useRef<(SingleStringRef | null)[]>([]);

    React.useImperativeHandle(ref, () => ({
      pluck: (index: number) => {
        stringRefs.current[index]?.vibrate();
      },
    }));

    return (
      <div className="absolute inset-0 flex flex-col z-0 pointer-events-none">
        {strings.map((_, i) => (
          <SingleString
            key={`str-${i}`}
            index={i}
            ref={(el) => {
              stringRefs.current[i] = el;
            }}
          />
        ))}
      </div>
    );
  }
);
StringLayer.displayName = "StringLayer";

/**
 * FRET LAYER
 */
const FretLayer = React.memo(
  ({
    numFrets,
    strings,
    tuningOffset,
    rootNote,
    highlightedNotes,
    notationMode,
    activePattern,
    onInteract,
  }: {
    numFrets: number;
    strings: string[];
    tuningOffset: number;
    rootNote: string;
    highlightedNotes: string[];
    notationMode: NotationMode;
    activePattern?: ScalePattern | null;
    onInteract: (stringIdx: number, note: string) => void;
  }) => {
    // 1. ENHARMONIC MAP
    const activeNoteMap = React.useMemo(() => {
      const map = new Map<number, string>();
      highlightedNotes.forEach((note) => {
        const chroma = Note.chroma(note);
        if (chroma !== undefined && !map.has(chroma)) {
          map.set(chroma, Note.pitchClass(note));
        }
      });
      return map;
    }, [highlightedNotes]);

    return (
      <>
        {Array.from({ length: numFrets + 1 }).map((_, fretNum) => {
          const width = getFretWidth(fretNum).toFixed();
          const isNut = fretNum === 0;
          const isOctave = fretNum === 12 || fretNum === 24;
          const isSingleInlay =
            !isNut && !isOctave && [3, 5, 7, 9].includes(fretNum % 12);

          return (
            <div
              key={fretNum}
              style={{ width: `${width}px` }}
              className={cn(
                "relative flex flex-col shrink-0 z-10 h-full border-r border-white/5",
                isNut &&
                  "sticky left-0 z-50 bg-[#222] shadow-[4px_0_20px_rgba(0,0,0,0.8)] border-r-4 border-r-zinc-800"
              )}
            >
              {!isNut && (
                <div className="absolute right-0 top-0 bottom-0 w-1 translate-x-1/2 bg-linear-to-r from-zinc-600 via-zinc-300 to-zinc-600 shadow-sm z-30 pointer-events-none" />
              )}

              {(isSingleInlay || isOctave) && (
                <div
                  className={cn(
                    "absolute inset-0 flex items-center justify-center pointer-events-none z-0 opacity-80",
                    isOctave && "flex-col py-6 justify-between"
                  )}
                >
                  <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-inner" />
                  {isOctave && (
                    <div className="w-3 h-3 rounded-full bg-[#2a2a2a] shadow-inner" />
                  )}
                </div>
              )}

              {strings.map((openString, stringIdx) => {
                // 1. Calculate the physical note
                const rawNote = Note.transpose(
                  openString,
                  Interval.fromSemitones(fretNum + tuningOffset)
                );
                const currentChroma = Note.chroma(rawNote);

                // 2. Base Scale Visibility
                const isInScale = activeNoteMap.has(currentChroma);

                // 3. Pattern Focusing Logic
                let isDimmed = false;

                if (isInScale && activePattern) {
                  // stringIdx starts at 0 (Visual Top / High E usually in your array reverse logic)
                  // If your tuning is [Low E...High E] and reversed, stringIdx 0 is High E (String 1)
                  // Standard Guitar String numbering: High E = 1, Low E = 6
                  const guitarStringNum = stringIdx + 1;

                  // Check if current note matches a specific dot in the pattern
                  const matchesPattern = activePattern.notes.some(
                    (pn) => pn.string === guitarStringNum && pn.fret === fretNum
                  );

                  if (!matchesPattern) {
                    isDimmed = true;
                  }
                }

                // 4. Labels and Colors
                const preferredName =
                  activeNoteMap.get(currentChroma) || Note.pitchClass(rawNote);
                const interval = Interval.distance(rootNote, rawNote);
                const simpleInterval = Interval.simplify(interval);

                const label =
                  notationMode === "interval" ? simpleInterval : preferredName;
                const color = INTERVAL_COLORS[simpleInterval] || "#fff";

                return (
                  <div
                    key={`${fretNum}-${stringIdx}`}
                    className="flex-1 relative flex items-center justify-center cursor-pointer group z-20"
                    onClick={() => onInteract(stringIdx, rawNote)}
                  >
                    {/* Ghost Label on Nut */}
                    {isNut && !isInScale && (
                      <span className="text-[10px] font-bold text-zinc-500/50 group-hover:text-zinc-400 transition-colors">
                        {Note.pitchClass(rawNote)}
                      </span>
                    )}

                    {isInScale && (
                      <button
                        type="button"
                        aria-label={`Play ${label}`}
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-zinc-900 shadow-lg border border-white/20 select-none relative z-30 transition-all duration-300",
                          "active:scale-90 hover:scale-110",
                          // DIMMING LOGIC
                          isDimmed
                            ? "opacity-15 grayscale scale-75 blur-[0.5px]"
                            : "opacity-100 scale-100"
                        )}
                        style={{ backgroundColor: color }}
                      >
                        {label}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </>
    );
  }
);
FretLayer.displayName = "FretLayer";

// ============================================================================
// 5. MAIN COMPONENT
// ============================================================================

export function GuitarFretboard({
  tuning = ["E2", "A2", "D3", "G3", "B3", "E4"],
  highlightedNotes = [],
  rootNote = "C",
  tuningOffset = 0,
  numFrets = 15,
  notationMode = "interval",
  activePattern = null,
}: GuitarFretboardProps) {
  const playNote = useGuitarAudio();
  const stringLayerRef = React.useRef<StringLayerRef>(null);

  const strings = React.useMemo(() => [...tuning].reverse(), [tuning]);

  const handleInteract = React.useCallback(
    (index: number, note: string) => {
      playNote(note);
      stringLayerRef.current?.pluck(index);
    },
    [playNote]
  );

  return (
    <div className="w-full bg-[#151515] rounded-l-xl border border-white/10 shadow-2xl overflow-hidden select-none relative group/board font-sans">
      <style>{`
        @keyframes vibrate {
          0%, 100% { transform: translateY(0); }
          25% { transform: translateY(-1px); }
          50% { transform: translateY(1px); }
          75% { transform: translateY(-0.5px); }
        }
        .animate-string { animation: vibrate ${CONSTANTS.ANIMATION_DURATION_MS}ms ease-in-out; }
      `}</style>

      <ScrollArea className="w-full whitespace-nowrap">
        <div className="relative flex h-60">
          <StringLayer ref={stringLayerRef} strings={strings} />

          <FretLayer
            numFrets={numFrets}
            strings={strings}
            tuningOffset={tuningOffset}
            rootNote={rootNote}
            highlightedNotes={highlightedNotes}
            notationMode={notationMode}
            activePattern={activePattern}
            onInteract={handleInteract}
          />
        </div>
        <ScrollBar orientation="horizontal" hidden className="bg-white/5 h-2" />
      </ScrollArea>
    </div>
  );
}
