// features/tutorial/components/tutorial-video.tsx
"use client";
import { useAtomValue } from "jotai";
import LiteYouTubeEmbed from "react-lite-youtube-embed";
import "react-lite-youtube-embed/dist/LiteYouTubeEmbed.css";
import { Scale, ChordType } from "tonal";
import {
  rootNoteAtom,
  scaleAtom,
  chordTypeAtom,
  viewModeAtom,
} from "@/store/atoms";
import { getTutorialVideoId } from "../lib/video-lookup";

export function TutorialVideo() {
  const rootNote = useAtomValue(rootNoteAtom);
  const scale = useAtomValue(scaleAtom);
  const chordType = useAtomValue(chordTypeAtom);
  const viewMode = useAtomValue(viewModeAtom);

  const videoId = getTutorialVideoId({
    type: viewMode,
    name: viewMode === "scale" ? scale : chordType,
  });

  const title =
    viewMode === "scale"
      ? `${rootNote} ${scale} Tutorial`
      : `${rootNote} ${chordType} Tutorial`;

  if (!videoId) {
    return (
      <div className="w-full aspect-video bg-secondary-foreground/10 rounded-lg flex flex-col items-center justify-center gap-4 border border-border">
        <div className="text-center px-6">
          <p className="text-muted-foreground text-lg mb-2">
            No tutorial available yet
          </p>
          <p className="text-sm text-muted-foreground/60">
            Currently showing: {rootNote}{" "}
            {viewMode === "scale" ? scale : chordType}
          </p>
        </div>
        <button
          onClick={() => {
            alert("Feature coming soon: Suggest a tutorial video!");
          }}
          className="px-4 py-2 text-sm bg-primary/10 hover:bg-primary/20 rounded-md transition-colors"
        >
          Suggest a tutorial
        </button>
      </div>
    );
  }

  return (
    <div className="w-full h-full rounded-lg overflow-hidden shadow-lg border border-border">
      <LiteYouTubeEmbed
        id={videoId}
        title={title}
        poster="maxresdefault"
        cookie={false}
        params="rel=0"
      />
    </div>
  );
}
