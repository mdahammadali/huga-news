import React from 'react';
import {Composition, Still} from 'remotion';
import {JensenThumb, StoryThumb} from './Thumbnail';
import {FPS, H, W} from './theme';
import {NewsVideo, Story} from './NewsVideo';
import {Timings, buildTimeline} from './timeline';
import jobs from '../content/jobs-nov-2026/script.json';
import jobsT from './generated/jobs-nov-2026.json';
import jensen from '../content/jensen-senate-dec-2026/script.json';
import jensenT from './generated/jensen-senate-dec-2026.json';
import fed from '../content/fed-hike-dec-2026-long/script.json';
import fedT from './generated/fed-hike-dec-2026-long.json';
import aihack from '../content/ai-hack-dec-2026/script.json';
import aihackT from './generated/ai-hack-dec-2026.json';

// One entry per story: [composition id, script, timings from scripts/tts.py]
const STORIES: [string, unknown, unknown][] = [
  ['NewsPreview', jobs, jobsT],
  ['JensenSenate', jensen, jensenT],
  ['FedHike', fed, fedT],
  ['AiHack', aihack, aihackT],
];

export const Root: React.FC = () => (
  <>
    {STORIES.map(([id, story, timings]) => {
      const t = timings as Timings;
      return (
        <Composition key={id} id={id} component={NewsVideo as any} durationInFrames={buildTimeline(t).total}
          fps={FPS} width={W} height={H} defaultProps={{story: story as Story, timings: t}} />
      );
    })}
    <Still id="JensenThumb" component={JensenThumb} width={1280} height={720} />
    {STORIES.filter(([, story]) => (story as any).thumbnail).map(([id, story]) => (
      <Still key={id + 'Thumb'} id={id + 'Thumb'} component={StoryThumb as any} width={1280} height={720}
        defaultProps={{id: (story as any).id, spec: (story as any).thumbnail}} />
    ))}
  </>
);
