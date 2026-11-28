import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Overlay} from './Overlay';
import {Scene} from './Scene';
import {BG} from './theme';
import {H, W} from './timing';

export const Outro: React.FC = () => (
  <AbsoluteFill style={{backgroundColor: BG}}>
    {/* The supplied audio, untouched. */}
    <Audio src={staticFile('audio.mp3')} />
    <ThreeCanvas width={W} height={H} camera={{fov: 40, position: [0, 1.2, 6.5], near: 0.1, far: 80}}>
      <Scene />
    </ThreeCanvas>
    <Overlay />
  </AbsoluteFill>
);
