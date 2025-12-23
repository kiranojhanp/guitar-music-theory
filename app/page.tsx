"use client";

import { ChromaticScale } from "@/features/fretboard/components/chromatic-scale";
import {
  DynamicIsland,
  DynamicIslandContent,
  DynamicIslandCollapsed,
  DynamicIslandExpanded,
  DynamicIslandTitle,
  DynamicIslandDescription,
} from "@/features/fretboard/components/ios-dynamic-island";

import { Music4 } from "lucide-react";
import { motion } from "framer-motion"; // Import motion for the icon wrapper

export default function Home() {
  return (
    <>
      {/* Top row */}
      <header className="relative z-50 h-32 flex items-center justify-center px-6">
        <DynamicIsland>
          <DynamicIslandContent>
            {/* ───────────── Collapsed (Pill) ───────────── */}
            <DynamicIslandCollapsed>
              {/* 1. We add a layoutId="icon" to the icon wrapper.
                 2. We add a layoutId="title" to the text.
                 This tells Framer Motion: "These are the same objects, move them." 
              */}
              <div className="flex items-center gap-2 px-2">
                <motion.div layoutId="icon">
                  <Music4 className="h-4 w-4 text-neutral-400" />
                </motion.div>
                <DynamicIslandTitle layoutId="title">
                  C Major
                </DynamicIslandTitle>
              </div>
            </DynamicIslandCollapsed>

            {/* ───────────── Expanded (Card) ───────────── */}
            <DynamicIslandExpanded className="p-4 w-fit whitespace-nowrap">
              <div className="flex w-full items-start gap-4">
                {/* Matching layoutId="icon" - The icon will grow and move here */}
                <motion.div
                  layoutId="icon"
                  className="bg-neutral-800 p-2 rounded-full"
                >
                  <Music4 className="h-5 w-5 text-white" />
                </motion.div>

                <div className="flex flex-col gap-0.5">
                  {/* Matching layoutId="title" - The text will slide here */}
                  <DynamicIslandTitle layoutId="title">
                    C Major
                  </DynamicIslandTitle>
                  <DynamicIslandDescription>
                    Happy scale
                  </DynamicIslandDescription>
                </div>
              </div>

              <div className="mt-4">
                <ChromaticScale />
              </div>
            </DynamicIslandExpanded>
          </DynamicIslandContent>
        </DynamicIsland>
      </header>

      {/* Main */}
      <main className="flex-1 flex flex-col">
        <div className="w-full flex flex-1 bg-secondary" />
      </main>

      {/* Bottom */}
      <footer className="h-36 flex-none flex items-center justify-center px-6" />
    </>
  );
}
