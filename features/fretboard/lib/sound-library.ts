import * as Tone from "tone";
import {
  AUDIO_SAMPLES_BASE_URL,
  AUDIO_RELEASE_TIME,
  AUDIO_DEFAULT_VOLUME,
  DEFAULT_NOTE_DURATION,
  DEFAULT_CHORD_DURATION,
  DEFAULT_ARPEGGIO_INTERVAL,
} from "@/features/fretboard/constants";
import { GUITAR_SAMPLES } from "@/features/fretboard/constants/static-data";

export class GuitarSampler {
  private sampler: Tone.Sampler | null = null;
  private isLoaded = false;
  private isAudioStarted = false;

  constructor() {
    if (typeof window !== "undefined") {
      this.initSampler();
    }
  }

  private initSampler() {
    // Using guitar-acoustic samples from tonejs-instruments
    // These samples are hosted on GitHub Pages
    // Use a CDN with CORS headers to avoid GitHub Pages fetch failures.
    // (GitHub Pages occasionally returns NetworkError in local dev.)

    // Define which notes have samples - guitar-acoustic has these notes
    this.sampler = new Tone.Sampler({
      urls: GUITAR_SAMPLES,
      release: AUDIO_RELEASE_TIME,
      volume: AUDIO_DEFAULT_VOLUME,
      baseUrl: AUDIO_SAMPLES_BASE_URL,
      onload: () => {
        this.isLoaded = true;
        console.log("Guitar samples loaded successfully");
      },
      onerror: (error) => {
        console.error(
          "Error loading guitar samples (audio will be muted):",
          error
        );
      },
    }).toDestination();
  }

  async startAudio() {
    if (!this.isAudioStarted) {
      await Tone.start();
      this.isAudioStarted = true;
      console.log("Audio context started");
    }
  }

  async playNote(
    note: string,
    duration: string = DEFAULT_NOTE_DURATION,
    time?: number
  ) {
    // Start audio context if not already started
    if (!this.isAudioStarted) {
      await this.startAudio();
    }

    // Wait for samples to load
    await Tone.loaded();

    if (this.sampler && this.isLoaded) {
      this.sampler.triggerAttackRelease(note, duration, time);
    } else {
      console.warn("Sampler not ready yet");
    }
  }

  playNoteStart(note: string) {
    if (!this.isAudioStarted || !this.sampler || !this.isLoaded) {
      console.warn("Sampler not ready");
      return;
    }

    this.sampler.triggerAttack(note, Tone.now());
  }

  playNoteEnd(note: string) {
    if (!this.isAudioStarted || !this.sampler || !this.isLoaded) {
      return;
    }

    this.sampler.triggerRelease(note, Tone.now());
  }

  async playChord(notes: string[], duration: string = DEFAULT_CHORD_DURATION) {
    if (!this.isAudioStarted) {
      await this.startAudio();
    }

    await Tone.loaded();

    if (this.sampler && this.isLoaded) {
      const now = Tone.now();
      notes.forEach((note) => {
        this.sampler?.triggerAttackRelease(note, duration, now);
      });
    }
  }

  async playArpeggio(
    notes: string[],
    noteInterval: number = DEFAULT_ARPEGGIO_INTERVAL,
    duration: string = DEFAULT_NOTE_DURATION
  ) {
    if (!this.isAudioStarted) {
      await this.startAudio();
    }

    await Tone.loaded();

    if (this.sampler && this.isLoaded) {
      const now = Tone.now();
      notes.forEach((note, index) => {
        const time = now + index * noteInterval;
        this.sampler?.triggerAttackRelease(note, duration, time);
      });
    }
  }

  // Clean up
  dispose() {
    if (this.sampler) {
      this.sampler.dispose();
    }
  }

  get loaded(): boolean {
    return this.isLoaded;
  }

  get audioStarted(): boolean {
    return this.isAudioStarted;
  }
}

// Singleton instance
let guitarSamplerInstance: GuitarSampler | null = null;

export function getGuitarSampler(): GuitarSampler {
  if (!guitarSamplerInstance) {
    guitarSamplerInstance = new GuitarSampler();
  }
  return guitarSamplerInstance;
}
