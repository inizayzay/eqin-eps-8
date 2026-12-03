import React from 'react';
import {Composition} from 'remotion';
import {Outro} from './Outro';
import {TOTAL_FRAMES, FPS} from './timeline';

export const Root: React.FC = () => (
  <Composition id="Outro" component={Outro} durationInFrames={TOTAL_FRAMES} fps={FPS} width={1080} height={1920} />
);
