import type { FC } from "react";
import { MiniFretboard } from "./mini-map";
import { ScalePattern } from "@/lib/fretboard/utils";
import { cn } from "@/lib/utils";

interface MiniMapListProps {
  patterns: ScalePattern[];
  activePattern: ScalePattern | null;
  onPatternSelect: (pattern: ScalePattern | null) => void;
}

export const MiniMapList: FC<MiniMapListProps> = ({
  patterns,
  activePattern,
  onPatternSelect,
}) => {
  return (
    <div
      role="radiogroup"
      aria-label="Scale Patterns"
      // Increased padding to p-2 to ensure shadows don't get cut off slightly
      className="inline-flex gap-2 overflow-x-auto p-2 md:gap-3 snap-x"
    >
      {patterns.map((pattern) => {
        const isChecked = activePattern?.position === pattern.position;
        const inputId = `pattern-${pattern.position}`;

        return (
          <label
            key={pattern.position}
            htmlFor={inputId}
            className="group relative cursor-pointer snap-center"
          >
            <input
              type="radio"
              id={inputId}
              name="scale_pattern_selection"
              value={pattern.position}
              checked={isChecked}
              className="peer sr-only"
              onChange={() => onPatternSelect(pattern)}
              onClick={(e) => {
                if (isChecked) {
                  e.preventDefault();
                  onPatternSelect(null);
                }
              }}
            />

            {/* VISUAL CARD */}
            <div
              className={cn(
                // Layout & Shape
                "w-20 md:w-24 aspect-square rounded-xl p-1.5 border",
                "bg-black/80 backdrop-blur-2xl shadow-xl",
                "transition-all duration-200 ease-out",

                // Default Border
                "border-white/10",

                // HOVER State
                "group-hover:scale-105 group-hover:border-white/20 group-hover:z-10",

                // CHECKED State
                "peer-checked:border-white/30 peer-checked:ring-1 peer-checked:ring-white/10",

                // 1. z-20: Brings the focused card to the very top stack so neighbors don't cover the ring
                // 2. ring-inset: Draws ring INSIDE the border so the scroll container can't clip it
                "peer-focus-visible:z-20",
                "peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-secondary"
              )}
            >
              {/* Inner Content */}
              <div className="relative flex h-full w-full items-center justify-center rounded-lg bg-black/40 overflow-hidden">
                <div className="transform scale-125">
                  <MiniFretboard pattern={pattern} isActive={isChecked} />
                </div>
              </div>
            </div>
          </label>
        );
      })}
    </div>
  );
};
