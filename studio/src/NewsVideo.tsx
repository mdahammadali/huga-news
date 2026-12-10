import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useVideoConfig} from 'remotion';
import {loadFonts} from './lib/fonts';
import {Grain} from './lib/paper';
import {Bug, Captions, SourceTag, Ticker, Wipe} from './brand/Brand';
import {LEAD, Slot, Timings, buildTimeline} from './timeline';
import {SceneProps} from './scenes/common';
import {Hook} from './scenes/Hook';
import {Evidence} from './scenes/Evidence';
import {Rate} from './scenes/Rate';
import {Workforce} from './scenes/Workforce';
import {Compare} from './scenes/Compare';
import {Claims} from './scenes/Claims';
import {Fed} from './scenes/Fed';
import {Outro} from './scenes/Outro';
import {Hearing} from './scenes/kit/Hearing';
import {Timeline} from './scenes/kit/Timeline';
import {Network} from './scenes/kit/Network';
import {Quote} from './scenes/kit/Quote';
import {Senators} from './scenes/kit/Senators';
import {Market} from './scenes/kit/Market';
import {Checklist} from './scenes/kit/Checklist';
import {Next} from './scenes/kit/Next';
import {RateUp} from './scenes/kit/RateUp';
import {Stat} from './scenes/kit/Stat';
import {Bars} from './scenes/kit/Bars';
import {Clipping} from './scenes/kit/Clipping';
import {Chapter} from './scenes/kit/Chapter';
import {ListScene} from './scenes/kit/ListScene';
import {Social} from './scenes/kit/Social';
import {BroadcastVideo} from './BroadcastVideo';

export type Story = {
  id: string;
  title: string;
  ticker: string;
  sources: {id: string; label: string; url: string}[];
  credits?: string[];
  layout?: 'paper' | 'broadcast';
  beats: {scene: string; source: string | null; text: string; props: any; captions?: boolean}[];
};

const SCENES: Record<string, React.FC<SceneProps & any>> = {
  hook: Hook, evidence: Evidence, rate: Rate, workforce: Workforce,
  compare: Compare, claims: Claims, fed: Fed, outro: Outro,
  hearing: Hearing, timeline: Timeline, network: Network, quote: Quote,
  senators: Senators, market: Market, checklist: Checklist, next: Next,
  rateup: RateUp, stat: Stat, bars: Bars, clipping: Clipping, chapter: Chapter, list: ListScene, social: Social,
};

const WIPE = 14;

export const NewsVideo: React.FC<{story: Story; timings: Timings}> = ({story, timings}) => {
  loadFonts();
  const {fps} = useVideoConfig();
  // Broadcast is the house style (see RULES.md); only stories that set layout: "paper" use the old full-screen papercut look.
  if ((story.layout ?? 'broadcast') === 'broadcast') return <BroadcastVideo story={story} timings={timings} scenes={SCENES} />;
  const {slots} = buildTimeline(timings);
  const outroFrom = slots[slots.length - 1].from;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {slots.map((s: Slot, i) => {
        const beat = story.beats[i];
        const Scene = SCENES[beat.scene];
        const src = story.sources.find((x) => x.id === beat.source);
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.dur} name={`${i} ${beat.scene}`}>
            <Scene dur={s.dur} words={s.words} props={beat.props} fps={fps} sources={story.sources} credits={story.credits} />
            {s.audio && (
              <Sequence from={s.audioAt}>
                <Audio src={staticFile(s.audio)} />
              </Sequence>
            )}
            {beat.scene !== 'outro' && beat.captions !== false && <Captions words={s.words} fps={fps} />}
            {beat.scene !== 'outro' && <SourceTag label={src ? src.label.split(' (')[0].split(',')[0] : null} />}
          </Sequence>
        );
      })}
      {timings.audio && (
        <Sequence from={LEAD}>
          <Audio src={staticFile(timings.audio)} />
        </Sequence>
      )}
      <Sequence durationInFrames={outroFrom} name="brand">
        <Bug />
        <Ticker text={story.ticker} />
      </Sequence>
      {slots.slice(1).map((s, i) => (
        <Sequence key={'w' + i} from={s.from - Math.floor(WIPE / 2)} durationInFrames={WIPE + 6} name="wipe">
          <Wipe dur={WIPE} />
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.35} />
        </Sequence>
      ))}
      <Audio src={staticFile('sfx/bed.wav')} volume={0.12} loop />
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <Grain />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
