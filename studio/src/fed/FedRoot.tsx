import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W} from '../theme';
import {FedVideo} from './FedVideo';
import {Timings, buildTimeline} from '../timeline';
import story from '../../content/fed-hike-dec-2026/script.json';
import timings from '../generated/fed-hike-dec-2026.json';

export const FedRoot: React.FC = () => {
  const t = timings as Timings;
  const {total} = buildTimeline(t);
  return (
    <Composition id="FedHike" component={FedVideo as any} durationInFrames={total} fps={FPS} width={W} height={H}
      defaultProps={{story: story as any, timings: t}} />
  );
};
