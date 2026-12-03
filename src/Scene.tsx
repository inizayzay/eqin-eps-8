import React, {useMemo} from 'react';
import * as THREE from 'three';
import {useThree} from '@react-three/fiber';
import {Character, B, rbox} from './Character';
import {clamp01, dotPos, eo, ei, env, getPose, kf, lerp, pop, popOut, PH_START, unwarp} from './timeline';

const Y = '#FACC15';
const CY = '#22D3EE';
const PU = '#7C3AED';
const BL = '#ABCEEE';
const WH = '#F4F6FB';
const PAL = [Y, CY, PU, BL, WH];

const fract = (x: number) => x - Math.floor(x);
const rnd = (i: number, k = 1) => fract(Math.sin(i * 12.9898 + k * 78.233) * 43758.5453);

// ---------- tekstur glow ----------
const useGlow = () =>
  useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(255,255,255,1)');
    gr.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }, []);

const Glow: React.FC<{tex: THREE.Texture; p: [number, number, number]; s: number; color: string; o: number}> = ({tex, p, s, color, o}) =>
  o <= 0.002 || s <= 0.002 ? null : (
    <sprite position={p} scale={[s, s, 1]}>
      <spriteMaterial map={tex} color={color} transparent opacity={o} blending={THREE.AdditiveBlending} depthWrite={false} />
    </sprite>
  );

// ---------- kamera ----------
const CamRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const shakeK = t > 9.08 && t < 9.9 ? (9.9 - t) / 0.82 : t > 37.05 && t < 37.7 ? (37.7 - t) / 0.65 : 0;
  const cx = kf(t, [[0, 0], [5, 0.5], [9, 0.3], [12, -0.8], [19, 0], [26, 0.9], [33, -0.6], [40, 0.6], [46, 0], [51, 0], [57.5, 0]]);
  const cy = kf(t, [[0, 2.3], [9, 2.7], [20, 3.3], [34, 3.1], [46, 3.5], [51, 2.7], [57.5, 2.0]]);
  const cz = kf(t, [[0, 16.5], [4.2, 14], [9, 12.8], [11, 13.6], [19, 15.2], [33, 14.6], [51, 14.4], [57.5, 18.5]]);
  const ty = kf(t, [[0, 2.0], [9, 2.5], [20, 3.0], [34, 3.2], [46, 3.2], [51.4, 2.5], [57.5, 1.65]]);
  const tx = kf(t, [[0, 0], [9, 0.3], [12, 0], [57.5, 0]]);
  camera.position.set(cx + Math.sin(t * 90) * 0.07 * shakeK, cy + Math.cos(t * 83) * 0.06 * shakeK, cz);
  camera.lookAt(tx, ty, 0);
  return null;
};

// ---------- cahaya ----------
const Lights: React.FC<{t: number}> = ({t}) => {
  const d = dotPos(t);
  const dotS = pop(t, 1.0, 0.8) * popOut(t, 9.1, 0.25);
  return (
    <>
      <ambientLight color="#b8c4ff" intensity={kf(t, [[0, 0.45], [9, 1.0]])} />
      <hemisphereLight args={['#c3d4ff', '#2a2050', kf(t, [[0, 0.35], [9.1, 1.0]])]} />
      <directionalLight position={[3, 6, 8]} color="#ffe6c2" intensity={kf(t, [[0, 0.7], [3, 0.9], [9, 1.7], [51, 1.8]])} />
      <directionalLight position={[-5, 4, -6]} color="#4fd1ff" intensity={kf(t, [[0, 0.6], [9, 1.5]])} />
      <directionalLight position={[6, 3, -5]} color="#9b6bff" intensity={kf(t, [[0, 0.3], [9, 0.9]])} />
      <pointLight position={[-2.4, 2.8, -2.4]} color="#ffb15c" intensity={kf(t, [[0, 26], [8.8, 26], [10.4, 0]])} distance={12} decay={2} />
      <pointLight position={d} color="#ffd95a" intensity={dotS * 12} distance={9} decay={2} />
    </>
  );
};

// ---------- ruang kreatif (tenggelam saat ide meledak) ----------
const Room: React.FC<{t: number}> = ({t}) => {
  const sink = ei(clamp01((t - 9.1) / 1.6)) * 18;
  if (t > 11) return null;
  const books = Array.from({length: 14}, (_, i) => ({
    x: -0.5 + (i % 7) * 0.17,
    y: 0.95 - Math.floor(i / 7) * 1.2 + 0.2,
    h: 0.4 + rnd(i) * 0.25,
    c: ['#7C3AED', '#22D3EE', '#FACC15', '#ABCEEE', '#F472B6'][i % 5],
  }));
  return (
    <group position={[0, -sink, 0]}>
      <mesh position={[0, 5, -4.4]}>
        <planeGeometry args={[18, 14]} />
        <meshStandardMaterial color="#171a38" roughness={1} />
      </mesh>
      {/* jendela blok malam */}
      <group position={[-0.8, 4.7, -4.3]}>
        <B s={[2.6, 3.4, 0.12]} c="#262b57" r={0.03} />
        {[[-0.58, 0.8], [0.58, 0.8], [-0.58, -0.8], [0.58, -0.8]].map(([x, y], i) => (
          <B key={i} p={[x, y, 0.08]} s={[1.0, 1.4, 0.06]} c="#0d1530" r={0.02} e="#2a4a9a" ei={0.55} />
        ))}
        {[[-0.7, 1.2], [0.4, 0.5], [0.7, 1.3], [-0.3, -0.6], [0.6, -1.0], [-0.8, -1.2]].map(([x, y], i) => (
          <B key={i} p={[x, y, 0.13]} s={[0.07, 0.07, 0.03]} c="#fff6c0" r={0} e="#fff6c0" ei={1} />
        ))}
      </group>
      {/* rak buku */}
      <group position={[2.3, 2.0, -3.7]}>
        <B s={[1.5, 4.0, 0.6]} c="#2b2f63" r={0.04} />
        {[-1.2, 0, 1.2].map((y, k) => (
          <group key={k} position={[0, y, 0.05]}>
            <B p={[0, -0.45, 0.1]} s={[1.4, 0.06, 0.55]} c="#3b4180" r={0.01} />
            {books.slice(k * 5, k * 5 + 5).map((b, i) => (
              <B key={i} p={[-0.5 + i * 0.25, -0.1 + (b.h - 0.65) / 2, 0.1]} s={[0.17, b.h, 0.4]} c={b.c} r={0.02} />
            ))}
          </group>
        ))}
      </group>
      {/* meja + monitor */}
      <group position={[-2.2, 0, -2.6]}>
        <B p={[0, 1.0, 0]} s={[2.2, 0.12, 1.1]} c="#3a3f7a" r={0.04} />
        {[[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].map(([x, z], i) => (
          <B key={i} p={[x, 0.5, z]} s={[0.12, 1.0, 0.12]} c="#2b2f63" r={0.02} />
        ))}
        <B p={[0, 1.55, -0.2]} s={[1.1, 0.7, 0.08]} c="#1c2048" r={0.03} />
        <B p={[0, 1.55, -0.15]} s={[0.98, 0.58, 0.03]} c="#0c1f33" r={0.01} e={CY} ei={0.55} />
        <B p={[0, 1.18, -0.2]} s={[0.2, 0.25, 0.1]} c="#1c2048" r={0.02} />
      </group>
      {/* lampu lantai */}
      <group position={[-2.6, 0, -3.2]}>
        <B p={[0, 1.4, 0]} s={[0.08, 2.8, 0.08]} c="#3a3f7a" r={0.02} />
        <B p={[0, 0.03, 0]} s={[0.5, 0.06, 0.5]} c="#3a3f7a" r={0.02} />
        <B p={[0, 2.85, 0]} s={[0.55, 0.45, 0.55]} c="#ffcf8a" r={0.05} e="#ffb15c" ei={1.4} />
      </group>
      {/* karpet */}
      <B p={[0, 0.015, 0.2]} s={[4.4, 0.03, 3.2]} c="#1f2557" r={0.01} />
    </group>
  );
};

// ---------- bentuk abstrak (ide berkembang) ----------
const SHAPES = Array.from({length: 20}, (_, i) => {
  const left = i % 2 === 0 ? -1 : 1;
  const high = i >= 10;
  return {
    type: i % 6,
    color: PAL[i % 5],
    size: 0.26 + rnd(i, 3) * 0.3,
    ax: high ? (rnd(i, 4) - 0.5) * 3.4 : left * (1.95 + rnd(i, 5) * 0.7),
    ay: high ? 4.3 + rnd(i, 6) * 2.4 : 0.8 + (i % 10) * 0.56,
    az: -1.8 + rnd(i, 7) * 1.8,
    spin: (rnd(i, 8) - 0.5) * 1.6,
    ph: rnd(i, 9) * 6.28,
  };
});

const Shapes: React.FC<{t: number; ct: number}> = ({t, ct}) => {
  const d = dotPos(9.0);
  const sway = Math.sin(ct * 0.6) * 0.25;
  return (
    <>
      {SHAPES.map((s, i) => {
        const ts = 9.12 + i * 0.045;
        const sc = pop(t, ts, 0.7) * s.size * popOut(t, 55.2 + i * 0.04, 0.4);
        if (sc < 0.003) return null;
        const k = eo(clamp01((t - ts) / 1.2));
        const ax = s.ax * Math.cos(sway) + s.az * Math.sin(sway);
        const az = s.az * Math.cos(sway) - s.ax * Math.sin(sway);
        const x = lerp(d[0], ax, k);
        const y = lerp(d[1], s.ay + Math.sin(ct * 1.8 + s.ph) * 0.14, k);
        const z = lerp(d[2], az, k);
        const flash = 0.25 + env(ct, PH_START, 0.4) * 0.35;
        return (
          <mesh key={i} position={[x, y, z]} rotation={[ct * s.spin, ct * s.spin * 0.7, s.ph]} scale={sc}>
            {s.type === 0 && <primitive object={rbox(1, 1, 1, 0.12)} attach="geometry" />}
            {s.type === 1 && <sphereGeometry args={[0.62, 20, 16]} />}
            {s.type === 2 && <torusGeometry args={[0.55, 0.2, 12, 28]} />}
            {s.type === 3 && <coneGeometry args={[0.6, 1.1, 4]} />}
            {s.type === 4 && <octahedronGeometry args={[0.7]} />}
            {s.type === 5 && <primitive object={rbox(1.3, 0.5, 0.5, 0.1)} attach="geometry" />}
            <meshStandardMaterial color={s.color} roughness={0.55} emissive={s.color} emissiveIntensity={flash} />
          </mesh>
        );
      })}
    </>
  );
};

// ---------- jaringan koneksi ----------
const NODES: [number, number, number][] = [
  [-2.3, 5.6, -1.5], [2.2, 6.0, -1.8], [-2.6, 3.6, -1.0], [2.7, 4.0, -1.2],
  [-1.2, 7.0, -2.2], [1.3, 7.3, -2.5], [-2.9, 1.7, -1.6], [2.9, 2.0, -1.8],
  [-0.7, 5.0, -3.0], [0.9, 4.4, -3.2], [-2.1, 0.9, -2.5], [2.1, 0.8, -2.6],
];
const NODE_T = [19.62, 19.88, 21.83, 22.09, 23.34, 23.6, 25.16, 25.42, 28.28, 28.54, 30.46, 30.72];
const NET_OUT = 35.4;
const HUB = new THREE.Vector3(0, 2.0, -0.9);
const LINKS: [number, number][] = [[0, 2], [1, 3], [2, 6], [3, 7], [0, 4], [1, 5], [4, 5], [8, 9], [8, 0], [9, 1], [6, 10], [7, 11], [10, 11]];

const nodeScale = (t: number, i: number) => pop(t, NODE_T[i], 0.5) * popOut(t, NET_OUT + i * 0.06, 0.4);

const Edge: React.FC<{a: THREE.Vector3; b: THREE.Vector3; p: number; color: string; w?: number}> = ({a, b, p, color, w = 0.035}) => {
  if (p < 0.01) return null;
  const dir = b.clone().sub(a);
  const len = dir.length();
  dir.normalize();
  const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
  const mid = a.clone().add(dir.clone().multiplyScalar((len * p) / 2));
  return (
    <mesh position={mid} quaternion={q} scale={[w, len * p, w]}>
      <boxGeometry args={[1, 1, 1]} />
      <meshBasicMaterial color={color} />
    </mesh>
  );
};

const Network: React.FC<{t: number; ct: number}> = ({t, ct}) => {
  if (t < 19.5 || t > NET_OUT + 1.6) return null;
  const V = NODES.map((n) => new THREE.Vector3(...n));
  return (
    <>
      {V.map((v, i) => {
        const s = nodeScale(t, i);
        if (s < 0.01) return null;
        const col = PAL[i % 3];
        return (
          <group key={i} position={v} scale={s}>
            <mesh>
              <sphereGeometry args={[0.2, 20, 16]} />
              <meshStandardMaterial color={col} emissive={col} emissiveIntensity={0.9} roughness={0.4} />
            </mesh>
            <mesh rotation={[Math.PI / 2 + i, ct * 1.2, 0]}>
              <torusGeometry args={[0.36, 0.03, 8, 28]} />
              <meshBasicMaterial color={col} />
            </mesh>
          </group>
        );
      })}
      {V.map((v, i) => {
        const g = eo(clamp01((t - NODE_T[i] - 0.15) / 0.8)) * nodeScale(t, i);
        return <Edge key={'h' + i} a={HUB} b={v} p={g} color={i % 2 ? '#67E8F9' : '#FDE047'} />;
      })}
      {LINKS.map(([i, j], k) => {
        const g = eo(clamp01((t - Math.max(NODE_T[i], NODE_T[j]) - 0.5) / 0.7)) * Math.min(nodeScale(t, i), nodeScale(t, j));
        return <Edge key={'l' + k} a={V[i]} b={V[j]} p={g} color="#A78BFA" w={0.028} />;
      })}
      {/* denyut data mengalir dari karakter ke simpul */}
      {V.map((v, i) => {
        const g = clamp01((t - NODE_T[i] - 1.0) / 0.4) * nodeScale(t, i);
        if (g < 0.05) return null;
        const f = fract(ct * 0.9 + i * 0.17);
        const p = HUB.clone().lerp(v, f);
        return (
          <mesh key={'p' + i} position={p} scale={g}>
            <sphereGeometry args={[0.075, 10, 8]} />
            <meshBasicMaterial color={Y} />
          </mesh>
        );
      })}
    </>
  );
};

// ---------- simbol kolaborasi & peluang ----------
const Symbols: React.FC<{t: number; ct: number}> = ({t, ct}) => {
  if (t < 21.5 || t > NET_OUT + 1.2) return null;
  const sOut = (i: number) => popOut(t, NET_OUT + 0.2 + i * 0.12, 0.4);
  const bulb = pop(t, 21.95, 0.6) * sOut(0);
  const rings = pop(t, 23.5, 0.6) * sOut(1);
  const chat = pop(t, 28.4, 0.6) * sOut(2);
  const star = pop(t, 30.6, 0.6) * sOut(3);
  return (
    <>
      <group position={[-2.05, 4.55, -0.7]} scale={bulb} rotation={[0, Math.sin(ct * 1.6) * 0.5, 0]}>
        <mesh>
          <sphereGeometry args={[0.36, 24, 18]} />
          <meshStandardMaterial color={Y} emissive={Y} emissiveIntensity={0.8} roughness={0.4} />
        </mesh>
        <B p={[0, -0.36, 0]} s={[0.26, 0.14, 0.26]} c="#CBD2E6" r={0.03} />
        <B p={[0, -0.5, 0]} s={[0.17, 0.1, 0.17]} c="#8E98B8" r={0.02} />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <B key={i} p={[Math.cos(i * 1.047) * 0.6, 0.15 + Math.sin(i * 1.047) * 0.6, 0]} s={[0.1, 0.1, 0.1]} c={Y} r={0.02} e={Y} ei={1} />
        ))}
      </group>
      <group position={[2.1, 4.85, -0.7]} scale={rings}>
        {[[0, 0, Y], [1.05, 0, CY], [0, 1.05, '#A78BFA']].map(([rx, ry, c], i) => (
          <mesh key={i} rotation={[(rx as number) + ct * 1.0, (ry as number) + ct * 0.8, i]}>
            <torusGeometry args={[0.45, 0.075, 12, 32]} />
            <meshStandardMaterial color={c as string} emissive={c as string} emissiveIntensity={0.6} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <group position={[-2.15, 2.55, -0.5]} scale={chat} rotation={[0, 0.25, 0]}>
        <B s={[1.0, 0.66, 0.26]} c={BL} r={0.1} />
        <B p={[-0.25, -0.38, 0]} s={[0.2, 0.2, 0.2]} c={BL} r={0.04} rot={[0, 0, Math.PI / 4]} />
        {[-0.25, 0, 0.25].map((x, i) => (
          <B key={i} p={[x, 0.0 + Math.max(0, Math.sin(ct * 6 - i * 0.9)) * 0.07, 0.14]} s={[0.12, 0.12, 0.06]} c="#2a3a66" r={0.03} />
        ))}
      </group>
      <group position={[2.2, 2.7, -0.5]} scale={star} rotation={[0, ct * 1.5, 0]}>
        <mesh scale={[0.5, 1, 0.5]}>
          <octahedronGeometry args={[0.55]} />
          <meshStandardMaterial color={Y} emissive={Y} emissiveIntensity={0.8} roughness={0.4} flatShading />
        </mesh>
        <mesh scale={[1, 0.5, 0.5]}>
          <octahedronGeometry args={[0.55]} />
          <meshStandardMaterial color={Y} emissive={Y} emissiveIntensity={0.8} roughness={0.4} flatShading />
        </mesh>
        <mesh position={[0.6, 0.55, 0]} scale={0.35}>
          <octahedronGeometry args={[0.55]} />
          <meshStandardMaterial color={CY} emissive={CY} emissiveIntensity={0.8} flatShading />
        </mesh>
      </group>
    </>
  );
};

// ---------- pilar dampak (naik) lalu jadi lampu panggung ----------
const BAR_T = [34.16, 37.05, 38.03, 39.85, 42.09, 44.15, 46.96, 48.93];
const BAR_C = ['#7C3AED', '#6A5AF0', '#5879F2', '#4A98F0', '#38B6F2', '#22D3EE', '#6EE7B7', '#FACC15'];
const Pillars: React.FC<{t: number}> = ({t}) => {
  if (t < 34) return null;
  const down = kf(t, [[51.38, 1], [52.3, 0.16]]);
  return (
    <>
      {BAR_T.map((ts, i) => {
        const x = -2.7 + i * 0.77;
        const z = -2.6 + 0.045 * (i - 3.5) * (i - 3.5);
        const h = (1.0 + i * 0.78) * (0.15 + 0.85 * (t < 51.38 ? 1 : lerp(1, 0.16, kf(t, [[51.38 + i * 0.05, 0], [52.0 + i * 0.05, 1]]))));
        const g = clamp01((t - ts) / 1.1);
        const gs = g < 1 ? 1 - Math.pow(1 - g, 3) + Math.sin(g * Math.PI) * 0.12 : 1;
        const hh = Math.max(0.001, h * gs * (t < ts ? 0 : 1));
        void down;
        if (t < ts) return null;
        return (
          <group key={i} position={[x, 0, z]}>
            <mesh position={[0, hh / 2, 0]} scale={[0.64, hh, 0.64]} geometry={rbox(1, 1, 1, 0.07)}>
              <meshStandardMaterial color={BAR_C[i]} emissive={BAR_C[i]} emissiveIntensity={0.32} roughness={0.55} />
            </mesh>
            <B p={[0, hh + 0.07, 0]} s={[0.5, 0.14, 0.5]} c={i === 7 ? Y : WH} r={0.04} e={i === 7 ? Y : WH} ei={0.7} />
          </group>
        );
      })}
    </>
  );
};

// ---------- panggung ----------
const RingBlocks: React.FC<{r: number; n: number; t: number; dir: number; c1: string; c2: string; s: number}> = ({r, n, t, dir, c1, c2, s}) => (
  <group rotation={[0, 0, t * 0.4 * dir]}>
    {Array.from({length: n}, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      return <B key={i} p={[Math.cos(a) * r, Math.sin(a) * r, 0]} s={[0.17, 0.17, 0.17]} c={i % 2 ? c1 : c2} r={0.03} rot={[0, 0, a]} e={i % 2 ? c1 : c2} ei={0.9} />;
    })}
    <group scale={s} />
  </group>
);

const Stage: React.FC<{t: number; ct: number; glow: THREE.Texture}> = ({t, ct, glow}) => {
  if (t < 51.3) return null;
  const rise = pop(t, 51.38, 0.9);
  const y = lerp(-1.6, 0, rise);
  const halo = pop(t, 52.0, 0.8);
  const beam = kf(t, [[51.5, 0], [53.5, 1]]);
  const beams: [number, number, string, number][] = [[-3.3, -0.32, CY, 0.07], [0, 0, Y, 0.06], [3.3, 0.32, PU, 0.09]];
  return (
    <>
      <group position={[0, y, 0]}>
        <mesh position={[0, -0.15, 0]}>
          <cylinderGeometry args={[2.3, 2.38, 0.3, 48]} />
          <meshStandardMaterial color="#1b2049" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.004, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.3, 0.05, 8, 64]} />
          <meshStandardMaterial color={Y} emissive={Y} emissiveIntensity={1} />
        </mesh>
        <mesh position={[0, -0.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[2.42, 0.035, 8, 64]} />
          <meshStandardMaterial color={CY} emissive={CY} emissiveIntensity={1} />
        </mesh>
      </group>
      <mesh position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={rise}>
        <circleGeometry args={[5.2, 48]} />
        <meshBasicMaterial map={glow} color="#6D5BEF" transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>
      <group position={[0, 1.3, -1.3]} scale={halo}>
        <RingBlocks r={1.45} n={28} t={ct} dir={1} c1={Y} c2="#FDE68A" s={1} />
        <RingBlocks r={1.8} n={36} t={ct} dir={-1} c1={CY} c2="#A78BFA" s={1} />
      </group>
      {beams.map(([x, rz, c, o], i) => (
        <mesh key={i} position={[x, 5.2, -1.4]} rotation={[0, 0, rz]}>
          <coneGeometry args={[1.5, 11, 28, 1, true]} />
          <meshBasicMaterial color={c} transparent opacity={o * beam} side={THREE.DoubleSide} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
    </>
  );
};

// ---------- konfeti / ledakan ----------
const Burst: React.FC<{t: number; ct: number; t0: number; o: [number, number, number]; n: number; seed: number; speed?: number}> = ({ct, t0, o, n, seed, speed = 1}) => {
  const tau = ct - unwarp(t0);
  if (tau < 0 || tau > 2.8) return null;
  return (
    <>
      {Array.from({length: n}, (_, i) => {
        const a = rnd(i, seed) * Math.PI * 2;
        const e = (rnd(i, seed + 1) - 0.25) * 1.6;
        const sp = (2.2 + rnd(i, seed + 2) * 4) * speed;
        const vx = Math.cos(a) * Math.cos(e) * sp;
        const vy = Math.sin(e) * sp + 1.2;
        const vz = Math.sin(a) * Math.cos(e) * sp * 0.6;
        const x = o[0] + vx * tau * 0.8;
        const y = o[1] + vy * tau * 0.8 - 1.9 * tau * tau;
        const z = o[2] + vz * tau * 0.8;
        const sc = (0.07 + rnd(i, seed + 3) * 0.1) * Math.min(1, tau * 8) * (1 - clamp01((tau - 1.7) / 1.1));
        const c = PAL[i % 5];
        return (
          <mesh key={i} position={[x, y, z]} rotation={[tau * 4 + i, tau * 3, i]} scale={sc} geometry={rbox(1, 1, 1, 0.12)}>
            <meshStandardMaterial color={c} emissive={c} emissiveIntensity={0.8} />
          </mesh>
        );
      })}
    </>
  );
};

const Shock: React.FC<{ct: number; t0: number}> = ({ct, t0}) => {
  const tau = ct - unwarp(t0);
  if (tau < 0 || tau > 1.4) return null;
  const k = eo(tau / 1.4);
  return (
    <mesh position={[0, 0.03, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.6 + k * 9}>
      <torusGeometry args={[1, 0.02 + (1 - k) * 0.03, 8, 64]} />
      <meshBasicMaterial color={Y} transparent opacity={1 - k} />
    </mesh>
  );
};

// ---------- bokeh latar ----------
const Bokeh: React.FC<{t: number; ct: number; tex: THREE.Texture}> = ({t, ct, tex}) => {
  const ramp = kf(t, [[0, 0.3], [9, 1], [60, 1]]);
  return (
    <>
      {Array.from({length: 26}, (_, i) => {
        const x = (rnd(i, 11) - 0.5) * 12;
        const y = 0.5 + rnd(i, 12) * 9 + Math.sin(ct * 0.6 + i) * 0.25;
        const z = -4 - rnd(i, 13) * 6;
        const s = 0.6 + rnd(i, 14) * 1.8;
        return <Glow key={i} tex={tex} p={[x, y, z]} s={s} color={PAL[i % 5]} o={(0.05 + rnd(i, 15) * 0.1) * ramp} />;
      })}
    </>
  );
};

// ---------- adegan utama ----------
export const Scene: React.FC<{t: number; ct: number}> = ({t, ct}) => {
  const glow = useGlow();
  const pose = getPose(t, ct);
  const d = dotPos(t);
  const dotS = pop(t, 1.0, 0.8) * (1 + 0.55 * env(t, [4.18], 0.6)) * popOut(t, 9.08, 0.2);
  const k = clamp01((t - 9) / 2);
  const bg = new THREE.Color('#0A0C18').lerp(new THREE.Color('#12163A'), k);
  const flashK = clamp01((t - 9.08) / 0.8);
  const gridS = pop(t, 9.3, 0.9);
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(70, 70, '#22D3EE', '#2d3270');
    (g.material as THREE.Material).transparent = true;
    (g.material as THREE.Material).opacity = 0.28;
    return g;
  }, []);
  const ringPulse = 1 + env(ct, PH_START, 0.5) * 0.08;
  return (
    <>
      <color attach="background" args={[bg.getStyle()]} />
      <fog attach="fog" args={[bg.getStyle(), 16, 52]} />
      <CamRig t={t} />
      <Lights t={t} />
      <Bokeh t={t} ct={ct} tex={glow} />

      {/* lantai */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[60, 64]} />
        <meshStandardMaterial color="#10132a" roughness={1} />
      </mesh>
      <primitive object={grid} position={[0, 0.004, -2]} scale={[gridS, 1, gridS]} />
      {t > 9.3 && (
        <>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={pop(t, 9.4, 0.7) * ringPulse}>
            <torusGeometry args={[2.6, 0.03, 8, 64]} />
            <meshBasicMaterial color={CY} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={pop(t, 9.55, 0.7) * ringPulse}>
            <torusGeometry args={[3.4, 0.025, 8, 64]} />
            <meshBasicMaterial color={Y} />
          </mesh>
        </>
      )}
      {/* lingkaran cahaya di bawah karakter */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} scale={kf(t, [[0, 2.6], [9, 3.4]])}>
        <circleGeometry args={[1.3, 32]} />
        <meshBasicMaterial map={glow} color={t < 9 ? '#6d80c8' : '#7C6BFF'} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} />
      </mesh>

      <Room t={t} />

      {/* titik ide */}
      {dotS > 0.01 && (
        <>
          <mesh position={d} scale={dotS}>
            <sphereGeometry args={[0.15, 20, 16]} />
            <meshStandardMaterial color={Y} emissive={Y} emissiveIntensity={1.6} />
          </mesh>
          <Glow tex={glow} p={d} s={1.5 * dotS + Math.sin(ct * 5) * 0.12} color="#FFE066" o={0.9} />
        </>
      )}
      {t >= 9.08 && t < 10.2 && <Glow tex={glow} p={dotPos(9.0)} s={1 + flashK * 11} color="#FFF3B0" o={1 - flashK} />}

      <Character pose={pose} />

      <Shapes t={t} ct={ct} />
      <Network t={t} ct={ct} />
      <Symbols t={t} ct={ct} />
      <Pillars t={t} />
      <Stage t={t} ct={ct} glow={glow} />

      <Burst t={t} ct={ct} t0={9.08} o={dotPos(9.0)} n={46} seed={1} />
      <Burst t={t} ct={ct} t0={37.05} o={[0, 3.6, 0.4]} n={46} seed={5} speed={1.15} />
      <Burst t={t} ct={ct} t0={54.46} o={[0, 3.0, 0.4]} n={42} seed={9} speed={1.05} />
      <Shock ct={ct} t0={37.05} />
      <Shock ct={ct} t0={54.46} />
    </>
  );
};
