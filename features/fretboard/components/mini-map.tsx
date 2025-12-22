import type { FC } from "react";
import { type ScalePattern } from "@/features/fretboard/lib/utils";
import { STRINGS_NUMBER } from "@/features/fretboard/constants";
import { cn } from "@/lib/utils";

interface MiniFretboardProps {
  pattern: ScalePattern;
  isActive: boolean;
}

export const MiniFretboard: FC<MiniFretboardProps> = ({
  pattern,
  isActive,
}) => {
  // CSS-based minimap - simplified pattern shape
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

            return (
              <div
                key={stringIdx}
                className="w-1.5 h-1.5 rounded-sm bg-white/5"
              >
                {!!note && (
                  <div
                    className={cn(
                      // Base styles
                      "w-full h-full rounded-full transition-colors",

                      // Default state (Inactive)
                      "bg-white/20",

                      // Active State: Regular notes
                      isActive && "bg-white/40",

                      // Active State: Root notes (Overrides previous classes)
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
