import React from 'react';
import {
  BEARD,
  BROW,
  BUTTON,
  EYE,
  HAIR,
  LIP,
  PANTS,
  SHIRT,
  SHIRT_DARK,
  SHOE_WHITE,
  SKIN,
  SKIN_ARM,
  SKIN_DARK,
  SOLE_BLUE,
} from './theme';
import {VBox} from './VBox';

export type Pose = {
  bodyRotY: number;
  headRotX: number;
  headRotY: number;
  headRotZ: number;
  lArm: [number, number]; // [rotX, rotZ]; "l" = viewer's left
  rArm: [number, number];
  smile: number; // 0 = gentle closed smile, 1 = the big open smile from the reference
  eyeOpen: number; // 1 open, ~0 blink
  eyeScale: number; // >1 = wide curious eyes
  lookX: number;
  lookY: number;
  bob: number;
};

// Short-sleeve shirt + bare forearm + blocky hand.
const Arm: React.FC<{side: 1 | -1; rot: [number, number]}> = ({side, rot}) => (
  <group position={[0.39 * side, 1.08, 0]} rotation={[rot[0], 0, rot[1]]}>
    <VBox size={[0.2, 0.3, 0.27]} color={SHIRT} position={[0, -0.15, 0]} radius={0.035} />
    <VBox size={[0.14, 0.36, 0.16]} color={SKIN_ARM} position={[0, -0.44, 0]} radius={0.03} />
    <VBox size={[0.145, 0.15, 0.17]} color={SKIN_ARM} position={[0, -0.66, 0.01]} radius={0.03} />
  </group>
);

const Eye: React.FC<{x: number; p: Pose}> = ({x, p}) => (
  <group position={[x, 0.3, 0.303]} scale={[1, Math.max(p.eyeOpen, 0.06) * p.eyeScale, 1]}>
    <group position={[p.lookX, p.lookY, 0]} scale={p.eyeScale}>
      <mesh>
        <circleGeometry args={[0.034, 20]} />
        <meshBasicMaterial color={EYE} />
      </mesh>
      <mesh position={[0.011, 0.012, 0.001]}>
        <circleGeometry args={[0.009, 10]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  </group>
);

const Head: React.FC<{p: Pose}> = ({p}) => {
  const mouthScale: [number, number, number] = [0.75 + 0.25 * p.smile, 0.35 + 0.65 * p.smile, 1];
  return (
    <group position={[0, 1.17, 0]} rotation={[p.headRotX, p.headRotY, p.headRotZ]}>
      <VBox size={[0.2, 0.06, 0.2]} color={SKIN_DARK} />
      {/* head + ears */}
      <group position={[0, 0.33, 0]}>
        <VBox size={[0.66, 0.62, 0.6]} color={SKIN} radius={0.05} />
      </group>
      {[-1, 1].map((s) => (
        <VBox key={s} size={[0.06, 0.14, 0.1]} color={SKIN_DARK} position={[0.37 * s, 0.28, -0.02]} radius={0.015} />
      ))}

      {/* hair: thin top layers, short crest at the front-top, side + big back mass */}
      <VBox size={[0.7, 0.06, 0.64]} color={HAIR} position={[0, 0.64, 0]} radius={0.02} roughness={0.9} />
      <VBox size={[0.62, 0.05, 0.56]} color={HAIR} position={[0, 0.69, -0.02]} radius={0.02} roughness={0.9} />
      <VBox size={[0.1, 0.08, 0.1]} color={HAIR} position={[0, 0.75, 0.14]} radius={0.02} roughness={0.9} />
      <VBox size={[0.07, 0.07, 0.07]} color={HAIR} position={[-0.09, 0.76, 0.12]} rotation={[0, 0, 0.2]} radius={0.015} roughness={0.9} />
      <VBox size={[0.07, 0.07, 0.07]} color={HAIR} position={[0.09, 0.76, 0.12]} rotation={[0, 0, -0.2]} radius={0.015} roughness={0.9} />
      <VBox size={[0.06, 0.07, 0.06]} color={HAIR} position={[0.01, 0.82, 0.13]} radius={0.015} roughness={0.9} />
      {[-1, 1].map((s) => (
        <VBox key={s} size={[0.06, 0.3, 0.46]} color={HAIR} position={[0.355 * s, 0.49, -0.1]} radius={0.02} roughness={0.9} />
      ))}
      <VBox size={[0.72, 0.56, 0.16]} color={HAIR} position={[0, 0.38, -0.31]} radius={0.03} roughness={0.9} />
      <VBox size={[0.76, 0.2, 0.1]} color={HAIR} position={[0, 0.52, -0.35]} radius={0.03} roughness={0.9} />

      {/* face */}
      <Eye x={-0.12} p={p} />
      <Eye x={0.12} p={p} />
      {[-1, 1].map((s) => (
        <VBox
          key={s}
          size={[0.1, 0.022, 0.02]}
          color={BROW}
          position={[0.12 * s, 0.41 + (p.eyeScale - 1) * 0.14, 0.305]}
          rotation={[0, 0, -0.08 * s]}
          radius={0.008}
        />
      ))}
      <VBox size={[0.07, 0.06, 0.05]} color={SKIN_DARK} position={[0, 0.245, 0.31]} radius={0.015} />
      <group position={[0, 0.17, 0.303]} scale={mouthScale}>
        <VBox size={[0.2, 0.06, 0.012]} color={LIP} radius={0.004} />
        <group visible={p.smile > 0.3}>
          <VBox size={[0.17, 0.03, 0.016]} color="#FFFFFF" position={[0, 0.004, 0.003]} radius={0.004} />
        </group>
      </group>
      <VBox size={[0.06, 0.04, 0.015]} color={BEARD} position={[0, 0.115, 0.304]} radius={0.006} />
      <VBox size={[0.13, 0.06, 0.02]} color={BEARD} position={[0, 0.055, 0.303]} radius={0.008} />
      <VBox size={[0.13, 0.02, 0.1]} color={BEARD} position={[0, 0.025, 0.26]} radius={0.006} />
    </group>
  );
};

export const Character: React.FC<{pose: Pose}> = ({pose: p}) => (
  <group>
    {/* soft blob shadow */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.02]} scale={Math.max(1 - p.bob * 0.8, 0.5)}>
      <circleGeometry args={[0.6, 28]} />
      <meshBasicMaterial color="#000000" transparent opacity={0.32} />
    </mesh>
    <group position={[0, p.bob, 0]} rotation={[0, p.bodyRotY, 0]}>
      {/* sneakers (white, blue sole, stepped blue lace blocks) + navy trousers */}
      {[-1, 1].map((s) => (
        <group key={s} position={[0.135 * s, 0, 0]}>
          <VBox size={[0.26, 0.04, 0.38]} color={SOLE_BLUE} position={[0, 0.02, 0.06]} radius={0.012} />
          <VBox size={[0.24, 0.13, 0.36]} color={SHOE_WHITE} position={[0, 0.105, 0.06]} radius={0.03} />
          <VBox size={[0.12, 0.035, 0.1]} color={SOLE_BLUE} position={[0, 0.19, 0.17]} radius={0.01} />
          <VBox size={[0.09, 0.035, 0.08]} color={SOLE_BLUE} position={[0, 0.225, 0.14]} radius={0.01} />
          <VBox size={[0.2, 0.36, 0.24]} color={PANTS} position={[0, 0.35, 0]} radius={0.03} />
        </group>
      ))}
      {/* light-blue short-sleeve button shirt */}
      <VBox size={[0.58, 0.65, 0.38]} color={SHIRT} position={[0, 0.845, 0]} radius={0.04} />
      <VBox size={[0.3, 0.06, 0.04]} color="#B7D6EE" position={[0, 1.16, 0.18]} radius={0.015} />
      <VBox size={[0.36, 0.06, 0.06]} color="#B7D6EE" position={[0, 1.16, -0.17]} radius={0.015} />
      <VBox size={[0.03, 0.62, 0.008]} color={SHIRT_DARK} position={[0, 0.84, 0.192]} radius={0.003} />
      {[1.05, 0.93, 0.81, 0.69, 0.57].map((y) => (
        <VBox key={y} size={[0.032, 0.032, 0.012]} color={BUTTON} position={[0, y, 0.194]} radius={0.005} />
      ))}
      <Arm side={-1} rot={p.lArm} />
      <Arm side={1} rot={p.rArm} />
      <Head p={p} />
    </group>
  </group>
);
