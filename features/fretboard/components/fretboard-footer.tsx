import { GuitarFretboard } from "@/components/guitar-fretboard";

export const FretboardFooter = () => {
  return (
    <>
      {/* 
          // Indices: C=0 ... D=2, E=4 ...
          // Standard is E A D G B E -> [4, 9, 2, 7, 11, 4] (High to Low)
          // Drop D is E A D G B D -> [4, 9, 2, 7, 11, 2]
        */}
      <GuitarFretboard
        // tuning={[4, 9, 2, 7, 11, 4]}
        highlightedNotes={["D", "A", "F#"]}
        numFrets={24}
      />
    </>
  );
};
