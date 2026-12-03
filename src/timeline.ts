import {Easing} from 'remotion';
import type {Pose} from './Character';

export const FPS = 30;
export const AUDIO_SEC = 18.52; // durasi audio asli (terukur)
export const TOTAL_SEC = 24.0; // audio 18,52 dtk + ekor hening ~5,5 dtk untuk shot penutup
export const TOTAL_FRAMES = Math.round(TOTAL_SEC * FPS); // 2025

// Awal frasa & jeda internal pada audio (detik, real-time; hasil deteksi jeda)
export const PH_START = [0.03, 0.91, 3.31, 4.34, 5.26, 8.12, 9.58, 10.34, 11.29, 14.9, 16.21];

// Peta waktu real (detik video) -> waktu koreografi (skala lama).
// Titik jangkar dikunci ke jeda audio: 3,31 = ide meledak, 5,26 = jaringan mulai,
// 10,34 = pilar mulai naik, 11,29 = emphasis, 16,21 = panggung naik.
const WARP: [number, number][] = [
  [0, 0.5], [1.6, 2.2], [2.0, 4.9], [2.83, 7.6], [3.31, 9.08], [4.6, 12.5], [5.26, 19.62],
  [9.8, 33.5], [10.34, 34.16], [15.71, 51.0], [16.21, 51.38], [18.0, 57.5], [24.0, 67.5], [60, 160],
];
export const warp = (t: number) => {
  if (t <= WARP[0][0]) return WARP[0][1];
  for (let i = 1; i < WARP.length; i++) {
    if (t <= WARP[i][0]) {
      const [a, x] = WARP[i - 1];
      const [b, y] = WARP[i];
      return x + ((t - a) / (b - a)) * (y - x);
    }
  }
  return WARP[WARP.length - 1][1];
};
export const unwarp = (o: number) => {
  for (let i = 1; i < WARP.length; i++) {
    if (o <= WARP[i][1]) {
      const [a, x] = WARP[i - 1];
      const [b, y] = WARP[i];
      return a + ((o - x) / (y - x)) * (b - a);
    }
  }
  return WARP[WARP.length - 1][0];
};

export const ease = Easing.inOut(Easing.cubic);
export const eo = Easing.out(Easing.cubic);
export const ei = Easing.in(Easing.cubic);
const backOut = Easing.out(Easing.back(1.8));
export const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

export const kf = (t: number, pts: [number, number][], e: (x: number) => number = ease) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1];
      const [t1, v1] = pts[i];
      return v0 + (v1 - v0) * e((t - t0) / (t1 - t0));
    }
  }
  return pts[pts.length - 1][1];
};

export const pop = (t: number, t0: number, d = 0.5) => (t < t0 ? 0 : backOut(clamp01((t - t0) / d)));
export const popOut = (t: number, t1: number, d = 0.4) => 1 - ease(clamp01((t - t1) / d));
export const env = (t: number, starts: number[], dur = 0.5) => {
  let m = 0;
  for (const s of starts) {
    const x = (t - s) / dur;
    if (x >= 0 && x < 1) m = Math.max(m, Math.sin(Math.PI * x));
  }
  return m;
};
const hop = (t: number, t0: number, h = 0.3, d = 0.8) => (t >= t0 && t < t0 + d ? Math.sin((Math.PI * (t - t0)) / d) * h : 0);

export const dotPos = (t: number): [number, number, number] => [
  kf(t, [[1.0, 1.9], [5.0, 1.75], [9.0, 1.2]]),
  kf(t, [[1.0, 3.7], [5.0, 3.5], [9.0, 2.8]]) + Math.sin(t * 2.0) * 0.07,
  kf(t, [[1.0, 0.7], [9.0, 0.35]]),
];

export function getPose(t: number, ct: number): Pose {
  const bk = ct % 3.3;
  const blink = bk < 0.16 ? Math.sin((Math.PI * bk) / 0.16) : 0;
  const nod = env(ct, PH_START, 0.45);
  const sway = Math.sin(ct * 1.6);
  const swayMask = kf(t, [[9.5, 0], [11, 1], [49, 1], [51, 0.3], [67.5, 0.3]]);
  const cond = kf(t, [[19.5, 0], [20.5, 1], [33.5, 1], [34.5, 0]]);
  const wave = kf(t, [[54.4, 0], [54.7, 1], [55.9, 1], [56.6, 0.6], [67.5, 0.6]]);

  const yaw = kf(t, [[0, 0.15], [1.2, 0.15], [2.8, 0.4], [8.9, 0.32], [9.7, 0], [13, 0], [16, -0.2], [19, -0.1], [22, 0.15], [27, -0.15], [33, 0.05], [36, 0], [40, 0.2], [46, 0.1], [49, 0], [52, 0], [67.5, 0]]);
  const headYaw =
    kf(t, [[0, 0], [1.0, 0], [2.2, 0.5], [8.6, 0.42], [9.4, 0], [67.5, 0]]) + sway * 0.22 * swayMask;
  const headPitch =
    kf(t, [[0, 0.14], [1.0, 0.14], [2.2, -0.22], [3.6, -0.22], [4.18, -0.08], [4.7, -0.26], [8.6, -0.28], [9.4, -0.12], [13.8, -0.1], [14.4, -0.3], [15.4, -0.05], [67.5, -0.03]]) + nod * 0.16;
  const brow = kf(t, [[0, 0], [1.1, 0], [2.2, 0.9], [9, 0.9], [10, 0.6], [13.9, 1], [16, 0.5], [36.9, 0.5], [37.1, 1], [40, 0.5], [54.4, 1], [57, 0.6], [67.5, 0.6]]);
  const smile = kf(t, [[0, 0.85], [2, 0.85], [4.2, 1.05], [8.5, 1.15], [9.1, 1.4], [12, 1.2], [67.5, 1.25]]);
  const mouth = kf(t, [[0, 0], [1.4, 0], [2.2, 0.35], [3.6, 0.35], [4.2, 0.15], [8.5, 0.25], [9.1, 0.9], [10.2, 0.3], [13.9, 0.7], [15, 0.2], [36.9, 0.2], [37.1, 0.9], [38.5, 0.2], [54.4, 0.8], [55.8, 0.3], [67.5, 0.25]]);

  const lz = kf(t, [[0, 0.07], [4.9, 0.1], [7.6, 2.45], [9.0, 2.55], [9.7, 2.95], [10.8, 1.25], [13.8, 1.25], [14.2, 0.4], [15.4, 1.3], [19.4, 1.3], [20.4, 1.0], [33.6, 1.0], [34.6, 1.5], [36.9, 1.5], [37.4, 2.95], [38.2, 2.2], [41, 1.8], [48.8, 2.6], [49.6, 0.7], [51.2, 0.7], [51.9, 1.7], [54.3, 1.7], [54.7, 2.5], [56, 2.5], [57, 2.3], [67.5, 2.3]]) + cond * 0.5 * Math.sin(ct * 3.2) + wave * 0.3 * Math.sin(ct * 9);
  const lx = kf(t, [[0, 0], [5.0, -0.1], [7.6, -0.4], [9.7, -0.1], [19.4, -0.1], [20.4, -0.5], [33.6, -0.5], [34.6, -0.1], [48.9, -0.1], [49.6, -1.0], [51.2, -1.0], [51.9, -0.1], [67.5, -0.1]]);
  const rz = kf(t, [[0, 0.07], [9.0, 0.1], [9.7, 2.7], [10.8, 1.25], [13.8, 1.25], [14.2, 2.7], [15.5, 1.0], [34.4, 1.0], [35.2, 1.5], [36.9, 1.5], [37.4, 2.9], [38.2, 1.4], [40, 0.5], [48.8, 0.45], [49.6, 0.7], [51.2, 0.7], [51.9, 1.7], [54.3, 1.7], [54.7, 0.3], [56.2, 0.3], [56.9, 0.22], [67.5, 0.22]]) + cond * 0.5 * Math.sin(ct * 3.2 + Math.PI);
  const rx = kf(t, [[0, 0], [19.4, 0], [20.4, -0.5], [33.6, -0.5], [34.6, 0], [48.9, 0], [49.6, -1.0], [51.2, -1.0], [51.9, 0], [67.5, 0]]);

  const jump = hop(t, 9.08, 0.38, 0.9) + hop(t, 13.9, 0.2, 0.6) + hop(t, 37.05, 0.32, 0.8) + hop(t, 51.38, 0.25, 0.7) + hop(t, 54.46, 0.15, 0.6);
  const tiptoe = kf(t, [[5.0, 0], [8.9, 0.1], [9.08, 0.1], [9.4, 0]]);
  const leanF = kf(t, [[3.5, 0], [4.0, 0.07], [4.4, 0], [8.4, 0.02], [8.9, 0.1], [9.2, 0]]) + Math.sin(ct * 1.3) * 0.012;
  const bob = Math.sin(ct * 2.6) * 0.012;
  const air = jump > 0.02 ? 0.35 : 0;

  return {
    pos: [0, jump + tiptoe + bob, 0],
    yaw,
    lean: leanF,
    headYaw,
    headPitch,
    headRoll: Math.sin(ct * 0.9) * 0.03 + kf(t, [[3.6, 0], [3.9, 0.08], [4.18, 0]]),
    armL: [lx, lz],
    armR: [rx, rz],
    legL: Math.sin(ct * 1.4) * 0.025 - air * 0.5,
    legR: Math.sin(ct * 1.4 + 1) * 0.025 + air * 0.35,
    brow,
    smile,
    mouth,
    blink,
    scale: 1,
  };
}
