import type { FC } from "react";
import { type ScalePattern } from "@/features/fretboard/lib/utils";
import { STRINGS_NUMBER } from "@/features/fretboard/constants";
import { cn } from "@/lib/utils";

interface MiniFretboardProps {
  pattern: ScalePattern;
  isActive: boolean;
  variant?: "scale" | "chord"; // New Prop
}

export const MiniFretboard: FC<MiniFretboardProps> = ({
  pattern,
  isActive,
  variant = "scale",
}) => {
  const FRET_SPAN = pattern.maxFret - pattern.minFret + 1;

  // Normalize notes to start from fret 0
  const normalizedNotes = pattern.notes.map((n) => ({
    string: n.string,
    fret: n.fret - pattern.minFret,
    isRoot: n.isRoot,
  }));

  return (
    <div className="flex gap-0.5">
      {[...Array(FRET_SPAN)].map((_, fretIdx) => (
        <div key={fretIdx} className="flex flex-col gap-0.5">
          {[...Array(STRINGS_NUMBER)].map((_, stringIdx) => {
            const stringNum = stringIdx + 1;
            const note = normalizedNotes.find(
              (n) => n.string === stringNum && n.fret === fretIdx
            );

            // Logic: Is this an empty slot?
            const isEmpty = !note;

            // If it's a CHORD and it's EMPTY, we hide it completely (invisible)
            // If it's a SCALE, we show the faint grid (bg-white/5)
            const showBackground = variant === "scale" || !isEmpty;

            return (
              <div
                key={stringIdx}
                className={cn(
                  "w-1.5 h-1.5 rounded-sm transition-opacity",
                  // Hide empty slots in chord mode, but keep layout spacing
                  !showBackground && "opacity-0",
                  // Show faint background only for empty slots in Scale mode
                  isEmpty && variant === "scale" && "bg-white/5"
                )}
              >
                {!!note && (
                  <div
                    className={cn(
                      "w-full h-full rounded-full transition-colors",

                      // Inactive state color
                      "bg-white/20",

                      // Active State
                      isActive && "bg-white/40",

                      // Root Note Highlight
                      // (We keep this as it's useful, but you can remove the last condition to flatten it)
                      isActive && note.isRoot && "bg-baby-pink"
                    )}
                  />
                )}
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
};
