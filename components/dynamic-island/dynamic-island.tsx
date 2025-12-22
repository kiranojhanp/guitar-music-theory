"use client";

import type { FC } from "react";
import { useAtom } from "jotai";
import { activePatternAtom, activePatternPositionAtom } from "@/store/atoms";
import { cn } from "@/lib/utils";

export const DynamicIsland: FC = () => {
  const [pattern] = useAtom(activePatternAtom);
  const [position] = useAtom(activePatternPositionAtom);

  return (
    <div className="w-full flex items-center justify-center">
      <div
        className={cn(
          "px-4 py-2 rounded-full bg-black/60 backdrop-blur-md border border-white/10",
          "shadow-md text-sm text-white/90"
        )}
        aria-live="polite"
      >
        {pattern ? (
          <div className="flex items-center gap-3">
            <div className="font-medium">{pattern.name}</div>
            <div className="text-xs text-white/60">{pattern.description}</div>
          </div>
        ) : (
          <div className="text-sm text-white/60">No pattern selected</div>
        )}
      </div>
    </div>
  );
};

export default DynamicIsland;
