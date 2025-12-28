"use client";

import { FretboardSettingsIsland } from "@/features/fretboard/components/dynamic-nav";
import { FretboardFooter } from "@/features/fretboard/components/fretboard-footer";
import { TutorialVideo } from "@/features/fretboard/components/tutorial-video";
import { Smartphone } from "lucide-react";

export default function Home() {
  return (
    <>
      {/* ------------------- MOBILE VIEW (Visible < md) ------------------- */}
      <div className="flex flex-col items-center justify-center h-screen w-full bg-secondary p-8 text-center md:hidden">
        <div className="bg-background/50 p-6 rounded-xl border border-white/10 shadow-lg max-w-sm">
          {/* Icon or Graphic */}
          <div className="flex justify-center mb-4 text-muted-foreground">
            <Smartphone size={48} />
          </div>

          <h2 className="text-xl font-bold mb-2 text-foreground">
            Desktop Only
          </h2>
          <p className="text-muted-foreground text-sm">
            We're still tuning up the mobile experience. Please visit us on a
            desktop or tablet for the best experience.
          </p>
        </div>
      </div>

      {/* ------------------- DESKTOP VIEW (Visible >= md) ------------------- */}
      <div className="hidden md:flex flex-col h-screen w-full overflow-hidden bg-secondary">
        {/* Main Video Section */}
        <main className="flex-1 min-h-0 flex items-center justify-center p-4 relative z-0">
          <div className="w-full max-w-5xl aspect-video shadow-2xl rounded-lg overflow-hidden bg-black">
            <TutorialVideo />
          </div>
        </main>

        {/* Footer */}
        <footer className="relative flex-none w-full bg-background border-t border-white/5 pb-safe z-40">
          <FretboardSettingsIsland
            disablePortal={true}
            wrapperClassName="absolute bottom-full left-4 top-auto right-auto mb-4 z-50"
          />

          {/* The Fretboard itself */}
          <div className="flex items-center justify-center w-full">
            <FretboardFooter />
          </div>
        </footer>
      </div>
    </>
  );
}
