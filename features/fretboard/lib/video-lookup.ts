import fretboardData from "@/data/fretboard-data.json";

// Type definition for the JSON structure
type TutorialData = {
  scales: Record<string, string>;
  chords: Record<string, string>;
};

// Use the tutorials from the centralized fretboard data
const db = fretboardData.tutorials as TutorialData;

interface LookupParams {
  type: "scale" | "chord";
  name: string; // Accepts "Major", "major", "C Major", etc.
}

export function getTutorialVideoId({
  type,
  name,
}: LookupParams): string | null {
  if (!name) return null;

  // Normalize input to lowercase to match JSON keys
  const normalizedKey = name.toLowerCase().trim();

  // Select the correct list
  const collection = type === "scale" ? db.scales : db.chords;

  // Return the ID or null if not found
  return collection[normalizedKey] || null;
}
