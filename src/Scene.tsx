import React from 'react';
import {useCurrentFrame} from 'remotion';
import {useThree} from '@react-three/fiber';
import * as THREE from 'three';
import {Character} from './Character';
import {Holograms} from './Hologram';
import {getCamera, getOrb, getPose} from './choreography';
import {BG, CYAN, PURPLE, WHITE, YELLOW} from './theme';
import {FPS, T, bump, kf, mulberry32} from './timing';
import {VBox} from './VBox';

type V3 = [number, number, number];

const PALETTE = [YELLOW, CYAN, PURPLE, '#3B82F6', WHITE];

// ---- static world data (deterministic) ----
// Sparse, far-away voxel "ideas" for depth only (no lines/links around the character).
const rng = mulberry32(2026);
const BLOCKS = Array.from({length: 30}, () => {
  const side = rng() < 0.5 ? -1 : 1;
  return {
    pos: [side * (0.5 + rng() * 1.9), 0.3 + rng() * 4.7, -3.5 - rng() * 3] as V3,
    size: 0.2 + rng() * 0.3,
    color: PALETTE[Math.floor(rng() * PALETTE.length)],
    appear: T.cStart + rng() * 5.7,
    phase: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 0.8,
  };
});

const CameraRig: React.FC<{t: number}> = ({t}) => {
  const {camera} = useThree();
  const c = getCamera(t);
  camera.position.set(...c.position);
  camera.lookAt(...c.lookAt);
  return null;
};

export const Scene: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const pose = getPose(t);
  const orb = getOrb(t);

  const afterD = kf(t, [[T.dStart, 1], [12.0, 0.7], [15.69, 0.5]]);
  const burst = bump(t, T.dStart, 6);
  const pulse = bump(t, T.cStart, 5);

  return (
    <>
      <color attach="background" args={[BG]} />
      <fog attach="fog" args={[BG, 11, 28]} />
      <CameraRig t={t} />

      <ambientLight intensity={0.55 + 0.5 * burst} color="#b8c4ff" />
      <directionalLight position={[3, 5, 5]} intensity={1.7} color="#fff1d6" />
      <directionalLight position={[-5, 3, -3]} intensity={1.1} color={CYAN} />
      <pointLight position={orb.pos} color="#FFD54A" intensity={2 + orb.scale * 18 + 30 * burst + 8 * pulse} decay={2} />
      <spotLight
        position={[0, 6, 3]}
        angle={0.55}
        penumbra={0.7}
        color="#FFF3D1"
        intensity={kf(t, [[11.28, 0], [12.2, 60]])}
        decay={2}
      />

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.012, 0]}>
        <circleGeometry args={[30, 48]} />
        <meshStandardMaterial color="#0d1328" roughness={0.95} />
      </mesh>
      {/* holo projector pad under the character (appears with the first hologram, gone when the stage rises) */}
      {(() => {
        const g = kf(t, [[4.0, 0], [4.6, 1], [11.28, 1], [12.0, 0]], (n) => n);
        return (
          <group position={[0, 0.006, 0]} visible={g > 0.01}>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={0.6 + 0.4 * g}>
              <circleGeometry args={[1.1, 48]} />
              <meshBasicMaterial color={CYAN} transparent opacity={0.1 * g} depthWrite={false} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]} scale={0.6 + 0.4 * g}>
              <ringGeometry args={[1.06, 1.1, 64]} />
              <meshBasicMaterial color={CYAN} transparent opacity={0.7 * g} depthWrite={false} />
            </mesh>
          </group>
        );
      })()}

      {/* idea orb (core + fake glow halos) */}
      <group position={orb.pos} visible={orb.scale > 0.002}>
        <mesh scale={orb.scale}>
          <sphereGeometry args={[1, 24, 24]} />
          <meshBasicMaterial color="#FFE066" />
        </mesh>
        <mesh scale={orb.scale * 1.8}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshBasicMaterial color={YELLOW} transparent opacity={0.18} depthWrite={false} />
        </mesh>
        <mesh scale={orb.scale * 3.2}>
          <sphereGeometry args={[1, 20, 20]} />
          <meshBasicMaterial color={YELLOW} transparent opacity={0.07} depthWrite={false} />
        </mesh>
      </group>

      {/* touch pulse ring at the moment the character touches the idea (end of pause before C) */}
      {[0, 0.12].map((delay, i) => {
        const p = kf(t - T.cStart - delay, [[0, 0], [0.9, 1]]);
        return (
          <mesh key={i} position={[0.45, 1.05, 0.9]} scale={0.1 + p * 2.2} visible={p > 0 && p < 1}>
            <torusGeometry args={[1, 0.02, 8, 48]} />
            <meshBasicMaterial color={YELLOW} transparent opacity={(1 - p) * 0.8} depthWrite={false} />
          </mesh>
        );
      })}

      {/* world blocks: ideas becoming a living 3D world (C) */}
      {BLOCKS.map((b, i) => {
        const s = kf(t - b.appear, [[0, 0], [0.5, 1]], (n) => n) * afterD;
        if (s <= 0.001) return null;
        const bobY = 0.1 * Math.sin(t * 1.2 + b.phase);
        return (
          <group key={i} position={[b.pos[0], b.pos[1] + bobY, b.pos[2]]} rotation={[t * b.spin * 0.3, t * b.spin, 0]} scale={s}>
            <VBox size={[b.size, b.size, b.size]} color={b.color} emissive={b.color} emissiveIntensity={0.25} />
          </group>
        );
      })}

      {/* AI use-case holograms: Keuangan, Desain, Coding, Dan Lainnya */}
      <Holograms t={t} />

      {/* stage + beams + backdrop rings (D: the event space) */}
      {(() => {
        const s = kf(t - T.dStart, [[0, 0], [0.7, 1]], (n) => 1 - Math.pow(1 - n, 3));
        return (
          <group scale={[s, 1, s]} visible={s > 0.01}>
            <mesh position={[0, -0.07, 0]}>
              <cylinderGeometry args={[1.5, 1.55, 0.14, 48]} />
              <meshStandardMaterial color="#141a33" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.003, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[1.5, 0.025, 8, 64]} />
              <meshBasicMaterial color={YELLOW} />
            </mesh>
          </group>
        );
      })()}
      {[-2.4, -1.6, -0.8, 0, 0.8, 1.6, 2.4].map((x, i) => {
        const g = kf(t - T.dStart - i * 0.06, [[0, 0], [0.8, 1]]);
        const swing = Math.sin(t * 0.8 + i) * 0.15 * g;
        return (
          <mesh key={i} position={[x, 4.2, -3]} rotation={[0, 0, swing + x * 0.04]} scale={[g, g, g]} visible={g > 0.01}>
            <coneGeometry args={[0.9, 7, 24, 1, true]} />
            <meshBasicMaterial
              color={[CYAN, PURPLE, YELLOW][i % 3]}
              transparent
              opacity={0.1 * g}
              side={THREE.DoubleSide}
              depthWrite={false}
            />
          </mesh>
        );
      })}
      {[2.2, 3.0, 3.8].map((rad, i) => {
        const g = kf(t - T.dStart - 0.3 - i * 0.15, [[0, 0], [0.9, 1]]);
        return (
          <mesh key={i} position={[0, 1.6, -5]} rotation={[0, 0, t * 0.1 * (i % 2 ? -1 : 1)]} scale={g} visible={g > 0.01}>
            <torusGeometry args={[rad, 0.04, 8, 64]} />
            <meshBasicMaterial color={[YELLOW, CYAN, PURPLE][i]} transparent opacity={0.55} />
          </mesh>
        );
      })}

      {/* D burst shockwaves */}
      {[0, 0.14].map((delay, i) => {
        const p = kf(t - T.dStart - delay, [[0, 0], [1.0, 1]]);
        return (
          <mesh key={i} position={[0, 0.08, 0]} rotation={[Math.PI / 2, 0, 0]} scale={0.3 + p * 7} visible={p > 0 && p < 1}>
            <torusGeometry args={[1, 0.03, 8, 64]} />
            <meshBasicMaterial color={i ? CYAN : YELLOW} transparent opacity={(1 - p) * 0.85} depthWrite={false} />
          </mesh>
        );
      })}

      <Character pose={pose} />
    </>
  );
};
