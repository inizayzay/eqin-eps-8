import {Easing, interpolate} from 'remotion';

export const FPS = 30;
export const W = 1080;
export const H = 1920;

// Measured from public/audio.mp3 (ffprobe: 18.52 s). The audio is NOT modified.
export const AUDIO_SECONDS = 18.52;
// Silent hold after the audio ends so the CTA stays readable. Set to 0 to match the audio exactly.
export const TAIL_SECONDS = 3;
export const TOTAL_FRAMES = Math.ceil((AUDIO_SECONDS + TAIL_SECONDS) * FPS);

// Beats measured from the audio energy envelope (seconds).
export const T = {
  aStart: 0.08, aEnd: 0.72, // A  opening phrase
  bStart: 0.9, bEnd: 2.84, //  B  second phrase
  cStart: 3.3, cEnd: 11.0, //  C  main block (7.7 s)
  dStart: 11.28, dEnd: 15.72, // D  loudest moment is at dStart
  eStart: 16.2, eEnd: 18.26, // E  closing phrase
} as const;

// Moments where speech resumes after a micro-pause (used as small accent hits).
export const ONSETS = [3.62, 4.33, 4.71, 5.25, 8.12, 8.98, 9.56, 10.34, 13.59, 14.9];

export const kf = (
  t: number,
  pts: [number, number][],
  easing: (n: number) => number = Easing.inOut(Easing.cubic),
): number =>
  interpolate(
    t,
    pts.map((p) => p[0]),
    pts.map((p) => p[1]),
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing},
  );

export const outBack = Easing.out(Easing.back(1.7));

/** Exponentially decaying hit that starts at t0. */
export const bump = (t: number, t0: number, rate = 9): number =>
  t < t0 ? 0 : Math.exp(-(t - t0) * rate);

/** One half-sine jump starting at t0. */
export const hop = (t: number, t0: number, height = 0.2, dur = 0.45): number =>
  t < t0 || t > t0 + dur ? 0 : height * Math.sin((Math.PI * (t - t0)) / dur);

export const onsetBump = (t: number, rate = 10): number =>
  ONSETS.reduce((s, o) => s + bump(t, o, rate), 0);

// Deterministic random so every render frame is identical.
export const mulberry32 = (seed: number) => {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};
