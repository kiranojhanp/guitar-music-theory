"use client";

import { FretboardDynamicIsland } from "@/features/fretboard/components/dynamic-nav";
import { FretboardFooter } from "@/features/fretboard/components/fretboard-footer";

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
        <FretboardFooter />
      </footer>
    </>
  );
}
