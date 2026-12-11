import React from 'react';
import {Composition, Still} from 'remotion';
import {JensenThumb, StoryThumb} from './Thumbnail';
import {FPS, H, W} from './theme';
import {NewsVideo, Story} from './NewsVideo';
import {Timings, buildTimeline} from './timeline';
import {ShortVideo} from './ShortVideo';

// Every content/<id>/script.json with a "comp" name and generated timings registers itself: no edit here per story.
// "media_from" (or "layout": "short") makes it a vertical Short. Older stories keep the names they had.
const OLD: Record<string, string> = {'jobs-nov-2026': 'NewsPreview', 'jensen-senate-dec-2026': 'JensenSenate', 'fed-hike-dec-2026-long': 'FedHike', 'ai-hack-dec-2026': 'AiHack'};
const scripts = (require as any).context('../content', true, /^\.\/[^/]+\/script\.json$/);
const voices = (require as any).context('./generated', false, /\.json$/);
const all: [string, any, Timings][] = (scripts.keys() as string[]).flatMap((k): [string, any, Timings][] => {
  const story = scripts(k);
  const id = k.split('/')[1];
  const comp = story.comp ?? OLD[id];
  const t = `./${id}.json`;
  return comp && voices.keys().includes(t) ? [[comp, story, voices(t) as Timings]] : [];
});
const isShort = (s: any) => Boolean(s.media_from) || s.layout === 'short';
const STORIES = all.filter(([, s]) => !isShort(s));
const SHORTS = all.filter(([, s]) => isShort(s));

export const Root: React.FC = () => (
  <>
    {STORIES.map(([id, story, timings]) => {
      const t = timings as Timings;
      return (
        <Composition key={id} id={id} component={NewsVideo as any} durationInFrames={buildTimeline(t).total}
          fps={FPS} width={W} height={H} defaultProps={{story: story as Story, timings: t}} />
      );
    })}
    {SHORTS.map(([id, story, timings]) => (
      <Composition key={id} id={id} component={ShortVideo as any} durationInFrames={buildTimeline(timings as Timings).total}
        fps={FPS} width={1080} height={1920} defaultProps={{story, timings} as any} />
    ))}
    <Still id="JensenThumb" component={JensenThumb} width={1280} height={720} />
    {STORIES.filter(([, story]) => (story as any).thumbnail).map(([id, story]) => (
      <Still key={id + 'Thumb'} id={id + 'Thumb'} component={StoryThumb as any} width={1280} height={720}
        defaultProps={{id: (story as any).id, spec: (story as any).thumbnail}} />
    ))}
  </>
);
