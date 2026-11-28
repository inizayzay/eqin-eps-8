import React from 'react';
import {Composition} from 'remotion';
import {Outro} from './Outro';
import {FPS, H, TOTAL_FRAMES, W} from './timing';

export const Root: React.FC = () => (
  <Composition
    id="Outro"
    component={Outro}
    durationInFrames={TOTAL_FRAMES}
    fps={FPS}
    width={W}
    height={H}
  />
);
