"use client";

import { FretboardSettingsIsland } from "@/features/fretboard/components/dynamic-nav";
import { FretboardFooter } from "@/features/fretboard/components/fretboard-footer";

export default function Home() {
  return (
    <>
      {/* Top row */}
      <FretboardSettingsIsland />

      {/* Main - scrollable content with padding for fixed fretboard */}
      <main className="flex-1 flex flex-col overflow-y-auto pb-96 bg-secondary"></main>

      {/* Bottom - fixed fretboard */}
      <footer className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-center rounded-l-lg">
        <FretboardFooter />
      </footer>
    </>
  );
}
