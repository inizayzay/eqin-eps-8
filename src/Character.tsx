import React from 'react';
import * as THREE from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

// ---- VISUAL LOCKS (diambil dari gambar referensi) ----
export const C = {
  skin: '#D49B6B',
  skinDark: '#B87F52',
  hair: '#0B0B0E',
  shirt: '#ABCEEE',
  shirtDark: '#7EA7D4',
  pants: '#2D4272',
  shoeW: '#EEF0F4',
  shoeB: '#4B72AB',
  eye: '#2A1A15',
  lip: '#8E2F27',
  teeth: '#FFFFFF',
};

const cache = new Map<string, THREE.BufferGeometry>();
export const rbox = (w: number, h: number, d: number, r = 0.05) => {
  const rr = Math.min(r, Math.min(w, h, d) / 2.05);
  const key = [w, h, d, rr].map((n) => n.toFixed(3)).join('_');
  let g = cache.get(key);
  if (!g) {
    g = rr < 0.003 ? new THREE.BoxGeometry(w, h, d) : new RoundedBoxGeometry(w, h, d, 3, rr);
    cache.set(key, g);
  }
  return g;
};

type BP = {
  p?: [number, number, number];
  s: [number, number, number];
  c: string;
  r?: number;
  rot?: [number, number, number];
  sc?: [number, number, number];
  e?: string;
  ei?: number;
};
export const B: React.FC<BP> = ({p = [0, 0, 0], s, c, r = 0.05, rot, sc, e, ei = 0}) => (
  <mesh position={p} rotation={rot} scale={sc} geometry={rbox(s[0], s[1], s[2], r)}>
    <meshStandardMaterial color={c} roughness={0.88} metalness={0} emissive={e ?? '#000000'} emissiveIntensity={ei} />
  </mesh>
);

export type Pose = {
  pos: [number, number, number];
  yaw: number;
  lean: number;
  headYaw: number;
  headPitch: number;
  headRoll: number;
  armL: [number, number]; // [rotX (negatif = ke depan), rotZ (positif = keluar/atas)]
  armR: [number, number];
  legL: number;
  legR: number;
  brow: number; // 0..1
  smile: number; // 0.6..1.4
  mouth: number; // 0..1 (buka)
  blink: number; // 0..1
  scale: number;
};

export const idlePose: Pose = {
  pos: [0, 0, 0],
  yaw: 0,
  lean: 0,
  headYaw: 0,
  headPitch: 0,
  headRoll: 0,
  armL: [0, 0.07],
  armR: [0, 0.07],
  legL: 0,
  legR: 0,
  brow: 0,
  smile: 1,
  mouth: 0,
  blink: 0,
  scale: 1,
};

const Arm: React.FC<{side: 1 | -1; rx: number; rz: number}> = ({side, rx, rz}) => (
  <group position={[side * 0.62, 1.66, 0]} rotation={[rx, 0, side * rz]}>
    {/* lengan pendek kemeja */}
    <B p={[0, -0.21, 0]} s={[0.36, 0.44, 0.46]} c={C.shirt} r={0.07} />
    {/* lengan kulit */}
    <B p={[0, -0.64, 0]} s={[0.27, 0.42, 0.27]} c={C.skin} r={0.05} />
    {/* tangan */}
    <B p={[0, -0.92, 0.01]} s={[0.29, 0.24, 0.29]} c={C.skin} r={0.06} />
    <B p={[0, -1.0, 0.13]} s={[0.2, 0.12, 0.12]} c={C.skin} r={0.04} />
  </group>
);

const Leg: React.FC<{side: 1 | -1; rx: number}> = ({side, rx}) => (
  <group position={[side * 0.24, 0.74, 0]} rotation={[rx, 0, 0]}>
    <B p={[0, -0.23, 0]} s={[0.44, 0.47, 0.44]} c={C.pants} r={0.05} />
    {/* sepatu: sol biru, badan putih, blok biru di atas */}
    <B p={[0, -0.705, 0.08]} s={[0.54, 0.07, 0.74]} c={C.shoeB} r={0.03} />
    <B p={[0, -0.585, 0.07]} s={[0.5, 0.2, 0.64]} c={C.shoeW} r={0.06} />
    <B p={[0, -0.47, 0.16]} s={[0.32, 0.08, 0.26]} c={C.shoeB} r={0.025} />
  </group>
);

export const Character: React.FC<{pose?: Partial<Pose>}> = ({pose}) => {
  const P: Pose = {...idlePose, ...pose};
  const eyeSY = Math.max(0.08, 1 - P.blink * 0.92);
  const browY = 0.7 + P.brow * 0.07;
  const mouthH = 0.085 + P.mouth * 0.16;
  const smileW = P.smile;
  return (
    <group position={P.pos} rotation={[P.lean, P.yaw, 0]} scale={P.scale}>
      <Leg side={1} rx={P.legL} />
      <Leg side={-1} rx={P.legR} />

      {/* badan / kemeja biru muda */}
      <B p={[0, 1.2, 0]} s={[0.94, 0.98, 0.58]} c={C.shirt} r={0.08} />
      <B p={[0, 1.66, 0.01]} s={[0.78, 0.1, 0.6]} c={C.shirtDark} r={0.04} />
      {/* kancing */}
      {[0, 1, 2, 3, 4].map((i) => (
        <B key={i} p={[0, 1.58 - i * 0.2, 0.295]} s={[0.07, 0.07, 0.03]} c={C.shirtDark} r={0.0} />
      ))}
      <B p={[0, 0.76, 0]} s={[0.96, 0.08, 0.6]} c={C.shirt} r={0.03} />

      <Arm side={1} rx={P.armL[0]} rz={P.armL[1]} />
      <Arm side={-1} rx={P.armR[0]} rz={P.armR[1]} />

      {/* leher */}
      <B p={[0, 1.76, 0]} s={[0.3, 0.14, 0.3]} c={C.skinDark} r={0.03} />

      {/* kepala */}
      <group position={[0, 1.78, 0]} rotation={[P.headPitch, P.headYaw, P.headRoll]}>
        <B p={[0, 0.5, 0]} s={[1.06, 0.96, 0.96]} c={C.skin} r={0.16} />
        {/* telinga */}
        <B p={[0.55, 0.45, -0.02]} s={[0.1, 0.22, 0.16]} c={C.skin} r={0.03} />
        <B p={[-0.55, 0.45, -0.02]} s={[0.1, 0.22, 0.16]} c={C.skin} r={0.03} />

        {/* rambut: topi atas, sisi, belakang, jambul */}
        <B p={[0, 0.94, -0.03]} s={[1.1, 0.26, 1.02]} c={C.hair} r={0.07} />
        <B p={[0.51, 0.66, -0.12]} s={[0.12, 0.5, 0.7]} c={C.hair} r={0.04} />
        <B p={[-0.51, 0.66, -0.12]} s={[0.12, 0.5, 0.7]} c={C.hair} r={0.04} />
        <B p={[0, 0.58, -0.4]} s={[1.12, 0.96, 0.34]} c={C.hair} r={0.07} />
        <B p={[0, 1.1, 0.0]} s={[0.56, 0.12, 0.5]} c={C.hair} r={0.04} />
        <B p={[-0.16, 1.2, 0.02]} s={[0.14, 0.14, 0.14]} c={C.hair} r={0.02} />
        <B p={[0.0, 1.24, 0.0]} s={[0.14, 0.2, 0.14]} c={C.hair} r={0.02} />
        <B p={[0.17, 1.19, 0.02]} s={[0.14, 0.12, 0.14]} c={C.hair} r={0.02} />
        {/* garis rambut depan bertingkat */}
        <B p={[-0.33, 0.83, 0.47]} s={[0.4, 0.07, 0.06]} c={C.hair} r={0.015} />
        <B p={[0.33, 0.83, 0.47]} s={[0.4, 0.07, 0.06]} c={C.hair} r={0.015} />

        {/* alis */}
        <B p={[-0.25, browY, 0.485]} s={[0.26, 0.055, 0.03]} c={C.hair} r={0.0} rot={[0, 0, 0.1 - P.brow * 0.05]} />
        <B p={[0.25, browY, 0.485]} s={[0.26, 0.055, 0.03]} c={C.hair} r={0.0} rot={[0, 0, -0.1 + P.brow * 0.05]} />
        {/* mata */}
        <B p={[-0.25, 0.52, 0.485]} s={[0.13, 0.18, 0.03]} c={C.eye} r={0.0} sc={[1, eyeSY, 1]} />
        <B p={[0.25, 0.52, 0.485]} s={[0.13, 0.18, 0.03]} c={C.eye} r={0.0} sc={[1, eyeSY, 1]} />
        <B p={[-0.22, 0.565, 0.5]} s={[0.04, 0.04, 0.02]} c="#FFFFFF" r={0.0} sc={[1, eyeSY, 1]} />
        <B p={[0.28, 0.565, 0.5]} s={[0.04, 0.04, 0.02]} c="#FFFFFF" r={0.0} sc={[1, eyeSY, 1]} />
        {/* hidung */}
        <B p={[0, 0.39, 0.49]} s={[0.1, 0.13, 0.07]} c={C.skinDark} r={0.02} />
        {/* mulut */}
        <B p={[0, 0.2, 0.485]} s={[0.44 * smileW, mouthH, 0.03]} c={C.lip} r={0.0} />
        <B p={[0, 0.2 + mouthH * 0.18, 0.5]} s={[0.37 * smileW, mouthH * 0.6, 0.03]} c={C.teeth} r={0.0} />
        {/* janggut tipis di dagu */}
        <B p={[0, 0.07, 0.485]} s={[0.2, 0.06, 0.03]} c={C.hair} r={0.0} />
        <B p={[0, 0.125, 0.485]} s={[0.07, 0.05, 0.03]} c={C.hair} r={0.0} />
      </group>
    </group>
  );
};
