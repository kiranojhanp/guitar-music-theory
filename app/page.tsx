"use client";

import { DynamicIsland } from "@/components/dynamic-island/dynamic-island";
import { FooterMiniMap } from "@/components/footer/footer-mini-map";
import { Fretboard } from "@/features/fretboard/components/fretboard";

export default function Home() {
  return (
    <>
      {/* Top row (fixed height) */}
      <header className="h-32 flex-none flex items-center justify-center px-6">
        <DynamicIsland />
      </header>

      {/* Main content: flex-1 makes it take up all available space*/}
      <main className="flex-1 flex flex-col">
        <div className="w-full flex flex-1 bg-secondary">
          <Fretboard />
        </div>
      </main>

      {/* Bottom row (fixed height) */}
      <footer className="h-36 flex-none flex items-center justify-center px-6">
        <FooterMiniMap />
      </footer>
    </>
  );
}
