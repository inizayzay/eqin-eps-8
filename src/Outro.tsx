import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame} from 'remotion';
import {ThreeCanvas} from '@remotion/three';
import {Scene} from './Scene';
import {Overlay} from './Overlay';
import {FPS, warp} from './timeline';

export const Outro: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  return (
    <AbsoluteFill style={{background: '#0A0C18'}} durationInFrames={597}>
      <ThreeCanvas flat width={1080} height={1920} camera={{position: [0, 2.3, 16.5], fov: 36, near: 0.1, far: 140}}>
        <Scene t={warp(t)} ct={t} />
      </ThreeCanvas>
      <Overlay t={t} />
      <Audio src={staticFile('content.mp3')} />
    </AbsoluteFill>
  );
};
