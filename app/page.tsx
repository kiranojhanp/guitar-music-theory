"use client";

import { FretboardSettingsIsland } from "@/features/fretboard/components/dynamic-nav";
import { FretboardFooter } from "@/features/fretboard/components/fretboard-footer";
import { TutorialVideo } from "@/features/fretboard/components/tutorial-video";

export default function Home() {
  return (
    <div className="flex flex-col h-screen w-full overflow-hidden bg-secondary">
      {/* Main Video Section */}
      <main className="flex-1 min-h-0 flex items-center justify-center p-4 relative z-0">
        <div className="w-full max-w-5xl aspect-video shadow-2xl rounded-lg overflow-hidden bg-black">
          <TutorialVideo />
        </div>
      </main>

      {/* Footer - Now the parent of the Island */}
      {/* relative: allows the absolute island to anchor to this box */}
      {/* z-40: ensures the footer (and the island popping out of it) sits above the video background */}
      <footer className="relative flex-none w-full bg-background border-t border-white/5 pb-safe z-40">
        {/* THE DYNAMIC ISLAND */}
        {/* Moves with the Fretboard, not the video. */}
        <FretboardSettingsIsland
          disablePortal={true}
          // absolute: positions it relative to the Footer
          // bottom-full: pins the bottom of the island to the TOP of the footer
          // mb-4: adds a little breathing room (16px) above the fretboard
          // right-6: aligns it to the right
          wrapperClassName="absolute bottom-[95%] left-1 top-auto right-auto mb-4 z-50"
        />

        {/* The Fretboard itself */}
        <div className="flex items-center justify-center w-full">
          <FretboardFooter />
        </div>
      </footer>
    </div>
  );
}
