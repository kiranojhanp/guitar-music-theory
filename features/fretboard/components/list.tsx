import type { FC } from "react";
import { PatternCard } from "./pattern-card";
import { useAtom } from "jotai";
import { fretboardDataAtom } from "@/store/atoms";

export const MiniMapList: FC = () => {
  const [data] = useAtom(fretboardDataAtom);
  const patterns = data.patterns;

  return (
    <div
      role="radiogroup"
      aria-label="Scale Patterns"
      // Increased padding to p-2 to ensure shadows don't get cut off slightly
      className="inline-flex gap-2 overflow-x-auto p-2 md:gap-3 snap-x"
    >
      {patterns.map((pattern) => (
        <PatternCard key={pattern.position} pattern={pattern} />
      ))}
    </div>
  );
};
