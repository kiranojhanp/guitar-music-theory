# Fretboard Explorer

An interactive guitar fretboard visualization tool for learning scales, chords, and music theory patterns.

## Overview

Fretboard Explorer helps guitarists visualize and practice scales and chords across the entire fretboard. The app features dynamic pattern generation, customizable tunings, and persistent practice settings to support efficient learning.

## Features

- **Interactive Fretboard** - Visual representation of guitar neck with note highlighting
- **Pattern Practice** - CAGED system patterns for scales and arpeggio shapes for chords
- **Customizable Settings** - Multiple tunings, fret counts, and notation modes
- **Auto-Scroll** - Automatically scrolls to selected pattern for easy viewing
- **State Persistence** - Your settings and selections are saved across sessions
- **YouTube Integration** - Embedded tutorials for each scale/chord type

## Supported Music Theory

### Scales
- Major, Minor (Natural, Harmonic, Melodic)
- Pentatonic (Major, Minor)
- Blues Scale
- Modes (Dorian, Phrygian, Lydian, Mixolydian, Aeolian, Locrian)
- Diminished, Whole Tone
- Bebop, Chromatic
- And more...

### Chords
- Major, Minor
- Dominant 7th, Major 7th, Minor 7th
- Diminished, Augmented
- Extended chords (9th, 11th, 13th)
- Suspended chords (sus2, sus4)
- Add chords (add9, 6/9)
- And more...

### Tunings
- Standard (EADGBE)
- Drop D (DADGBE)
- Drop C (CGCFAD)
- Open D (DADF#AD)
- Open G (DGDGBD)
- DADGAD

### Display Options
- **Notation:** Note names (C, D, E) or Intervals (1, 2, 3)
- **Accidentals:** Sharp (♯) or Flat (♭) spelling
- **Fret Range:** 12, 15, 18, 21, or 24 frets

## Getting Started

### Development

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Open http://localhost:3000
```

### Build

```bash
# Create production build
npm run build

# Static files exported to ./out directory
```

## Deployment

Automated deployment to GitHub Pages via GitHub Actions:

1. **Setup:** Enable GitHub Pages in repository settings (Source: GitHub Actions)
2. **Deploy:** Push a version tag to trigger deployment
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
3. **Access:** Your app will be live at `https://username.github.io/`

Deployments typically complete in 2-3 minutes. Manual deployments are also available from the Actions tab.

## Tech Stack

- **Framework:** Next.js 16 with static export
- **State Management:** Jotai with localStorage persistence
- **Music Theory:** Tonal.js
- **UI:** Radix UI + Tailwind CSS
- **Animation:** Motion (Framer Motion)

## Project Structure

```
features/fretboard/
├── components/     # UI components (pattern cards, dynamic nav)
├── lib/            # Music theory logic and utilities
└── constants/      # Static data and configuration

components/         # Reusable UI primitives
store/              # Jotai atoms and state management
```

## License

MIT
