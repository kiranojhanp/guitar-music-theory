"use client";

import { GuitarFretboard } from "@/components/guitar-fretboard";
import { FretboardDynamicIsland } from "@/features/fretboard/components/dynamic-nav";

export default function Home() {
  return (
    <>
      {/* Top row */}
      <header className="relative z-50 h-32 flex items-center justify-center px-6 bg-secondary">
        <FretboardDynamicIsland />
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        <div className="w-full flex flex-1 bg-secondary"></div>
      </main>

      {/* Bottom */}
      <footer className=" flex-none flex items-center justify-center">
        {/* 
          // Indices: C=0 ... D=2, E=4 ...
          // Standard is E A D G B E -> [4, 9, 2, 7, 11, 4] (High to Low)
          // Drop D is E A D G B D -> [4, 9, 2, 7, 11, 2]
        */}
        <GuitarFretboard
          tuning={[4, 9, 2, 7, 11, 4]}
          highlightedNotes={["D", "A", "F#"]}
        />
      </footer>
    </>
  );
}
