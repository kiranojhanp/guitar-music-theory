import React, { useMemo } from "react";
import type { FC } from "react";
import { MiniFretboard } from "./mini-map";
import { useAtom, useSetAtom, useAtomValue } from "jotai"; // Added useAtomValue
import { selectAtom } from "jotai/utils";
import {
  activePatternAtom,
  activePatternPositionAtom,
  viewModeAtom, // Import the view mode atom
} from "@/store/atoms";
import { cn } from "@/lib/utils";
import type { ScalePattern } from "@/features/fretboard/lib/utils";

export const PatternCard: FC<{ pattern: ScalePattern }> = ({ pattern }) => {
  // 1. Get the current View Mode ("scale" | "chord")
  const viewMode = useAtomValue(viewModeAtom);

  // Memoize selector atom so we don't create a new atom every render
  const isActiveAtom = useMemo(
    () =>
      selectAtom(activePatternPositionAtom, (pos) => pos === pattern.position),
    [pattern.position]
  );

  const [isChecked] = useAtom(isActiveAtom);

  // Use setters without subscribing to the entire atom
  const setActivePattern = useSetAtom(activePatternAtom);
  const setActivePatternPosition = useSetAtom(activePatternPositionAtom);

  const inputId = `pattern-${pattern.position}`;

  return (
    <label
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
        onChange={() => {
          setActivePattern(pattern);
          setActivePatternPosition(pattern.position);
        }}
        onClick={(e) => {
          if (isChecked) {
            e.preventDefault();
            setActivePattern(null);
            setActivePatternPosition(null);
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

          // Focus States
          "peer-focus-visible:z-20",
          "peer-focus-visible:ring-2 peer-focus-visible:ring-inset peer-focus-visible:ring-secondary"
        )}
      >
        {/* Inner Content */}
        <div className="relative flex h-full w-full items-center justify-center rounded-lg bg-black/40 overflow-hidden">
          <div className="transform scale-125">
            {/* Pass the viewMode as the variant */}
            <MiniFretboard
              pattern={pattern}
              isActive={isChecked}
              variant={viewMode}
            />
          </div>
        </div>
      </div>
    </label>
  );
};
