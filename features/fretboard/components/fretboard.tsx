"use client";

import type { FC } from "react";
import { useAtom } from "jotai";
import { fretboardDataAtom, activePatternAtom } from "@/store/atoms";

export const Fretboard: FC = () => {
  const [data] = useAtom(fretboardDataAtom);
  const [activePattern] = useAtom(activePatternAtom);

  // Basic placeholder rendering that can be replaced with the full visual
  // fretboard UI later. This keeps the layout in place and shows shared
  // state working (patterns, selection).
  return (
    <div className="w-full h-full p-6 flex flex-col gap-4">
      <div className="text-sm text-white/70">
        Fretboard ({data.scaleNotes.join(",")})
      </div>

      <div className="flex-1 bg-black/40 rounded-lg p-4 flex items-center justify-center">
        {activePattern ? (
          <div className="text-center">
            <div className="text-lg font-semibold">
              Pattern #{activePattern.position}
            </div>
            <div className="text-sm text-white/60">{activePattern.name}</div>
          </div>
        ) : (
          <div className="text-white/50">
            Select a pattern from the footer to preview it here.
          </div>
        )}
      </div>
    </div>
  );
};

export default Fretboard;
