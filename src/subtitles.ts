// The speech content could NOT be transcribed automatically, so every text is left empty.
// Paste the transcript for each phrase below. Entries with an empty text are not rendered.
// Timings come from the audio analysis (seconds).
export type Sub = {start: number; end: number; text: string};

export const SUBTITLES: Sub[] = [
  {start: 0.08, end: 0.72, text: ''}, // A
  {start: 0.9, end: 2.84, text: ''}, // B
  {start: 3.3, end: 11.0, text: ''}, // C (long: split it at the micro-pauses 4.25 / 5.17 / 7.96 / 9.33 if needed)
  {start: 11.28, end: 15.69, text: ''}, // D
  // The closing phrase (16.20-18.26) overlaps the title/CTA reveal, so it is intentionally not shown as a subtitle.
];
