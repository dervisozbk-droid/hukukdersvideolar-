import React from 'react';
import {Composition} from 'remotion';
import {HaksizFiil, TOPLAM_SURE} from './HaksizFiil';

export const Root: React.FC = () => (
  <Composition id="HaksizFiil" component={HaksizFiil} durationInFrames={TOPLAM_SURE}
    fps={30} width={1920} height={1080} />
);
