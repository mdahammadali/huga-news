import React, {useEffect, useState} from 'react';
import {AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {Wipe} from './brand/Brand';
import {BroadcastBug, Footage, Frame, LowerBar, MediaItem, PANEL, PanelScene, Soundbite, SourceWindow, StudioBg} from './brand/Broadcast';
import {ease} from './lib/motion';
import {MediaCtx} from './lib/media';
import {Slot, Timings, buildTimeline} from './timeline';
import type {Story} from './NewsVideo';

const WIPE = 14;

/** Loads public/<id>/media/manifest.json (written by the media fetch step); empty if missing. */
export const useManifest = (id: string) => {
  const [m, setM] = useState<Record<string, MediaItem> | null>(null);
  const [h] = useState(() => delayRender('media manifest'));
  useEffect(() => {
    fetch(staticFile(`${id}/media/manifest.json`))
      .then((r) => (r.ok ? r.json() : []))
      .catch(() => [])
      .then((list: MediaItem[]) => {
        const map: Record<string, MediaItem> = {};
        (Array.isArray(list) ? list : []).forEach((x) => (map[x.key] = x));
        setM(map);
        continueRender(h);
      });
  }, [id, h]);
  return m;
};

const Headline: React.FC<{text: string}> = ({text}) => {
  const f = useCurrentFrame();
  const o = ease(f, 0, 10, 0, 1);
  const size = text.length > 95 ? 30 : text.length > 70 ? 36 : text.length > 50 ? 44 : 54;
  return <div style={{opacity: o, transform: `translateY(${(1 - o) * 14}px)`, fontSize: size, whiteSpace: size < 40 ? 'normal' : 'nowrap', lineHeight: 1.05}}>{text}</div>;
};

export const BroadcastVideo: React.FC<{story: Story; timings: Timings; scenes: Record<string, React.FC<any>>}> = ({story, timings, scenes}) => {
  const {fps} = useVideoConfig();
  const media = useManifest(story.id);
  const {slots} = buildTimeline(timings);
  const outro = slots[slots.length - 1];
  if (!media) return null;
  // one credit line per author + licence (clips cut from the same hearing collapse into one line)
  const groups = new Map<string, Set<string>>();
  Object.values(media).forEach((m) => {
    if (/Senate Committee on Banking|Senate Banking/i.test(m.author || '')) return;
    const k = [m.author || 'Wikimedia Commons', m.license].filter(Boolean).join(', ');
    if (!groups.has(k)) groups.set(k, new Set());
    groups.get(k)!.add((m.title || m.key).replace(/\.(jpe?g|png|svg|webm|mp4)$/i, '').slice(0, 40));
  });
  const hasHearing = Object.values(media).some((m) => /Senate Committee on Banking|Senate Banking/i.test(m.author || ''));
  const credits = [
    ...(story.credits || []),
    ...(hasHearing ? ['Hearing video: U.S. Senate Banking Committee, Dec 3 2026, via Wikimedia Commons (public domain)'] : []),
    ...[...groups].map(([k, t]) => `${[...t].join(', ')}: ${k}`),
  ];
  const getUrl = (k: string) => (media[k] ? staticFile(`${story.id}/media/${media[k].file}`) : null);
  return (
    <MediaCtx.Provider value={getUrl}>
    <AbsoluteFill style={{background: '#05132E'}}>
      <Sequence durationInFrames={outro.from} name="studio">
        <StudioBg />
        <BroadcastBug />
        <Frame x={PANEL.x} y={PANEL.y} w={PANEL.w} h={PANEL.h}>
          {slots.slice(0, -1).map((s: Slot, i) => {
            const beat = story.beats[i];
            if (beat.scene === 'soundbite' || beat.scene === 'footage') return null;
            const Scene = scenes[beat.scene];
            return (
              <Sequence key={i} from={s.from} durationInFrames={s.dur} name={`${i} ${beat.scene}`}>
                <PanelScene>
                  <Scene dur={s.dur} words={s.words} props={beat.props} fps={fps} sources={story.sources} />
                </PanelScene>
              </Sequence>
            );
          })}
          {slots.slice(1, -1).map((s, i) => (
            <Sequence key={'w' + i} from={s.from - Math.floor(WIPE / 2)} durationInFrames={WIPE + 6} name="wipe">
              <PanelScene><Wipe dur={WIPE} /></PanelScene>
            </Sequence>
          ))}
        </Frame>
        {slots.slice(0, -1).map((s, i) => {
          const beat = story.beats[i] as any;
          return (
            <Sequence key={'m' + i} from={s.from} durationInFrames={s.dur} name={`media ${i}`}>
              <SourceWindow cues={beat.media || []} media={media} words={s.words} dir={story.id} dur={s.dur} />
            </Sequence>
          );
        })}
        {slots.slice(0, -1).map((s, i) => {
          const beat = story.beats[i] as any;
          return (
            <Sequence key={'h' + i} from={s.from} durationInFrames={s.dur} name={`bar ${i}`}>
              <LowerBar headline={<Headline text={beat.headline || (beat.scene === 'soundbite' ? `“${beat.quote}”` : story.title)} /> as any} ticker={story.ticker} />
            </Sequence>
          );
        })}
      </Sequence>
      {slots.slice(0, -1).map((s, i) => {
        const beat = story.beats[i] as any;
        if (beat.scene !== 'footage') return null;
        return (
          <Sequence key={'ft' + i} from={s.from} durationInFrames={s.dur} name={`footage ${i}`}>
            <Footage cues={beat.media || []} media={media} words={s.words} dir={story.id} dur={s.dur} headline={beat.headline || story.title} />
          </Sequence>
        );
      })}
      {slots.slice(0, -1).map((s, i) => {
          const beat = story.beats[i] as any;
          if (beat.scene !== 'soundbite' || !media[beat.clip]) return null;
          return (
            <Sequence key={'sb' + i} from={s.from} durationInFrames={s.dur} name={`soundbite ${i}`}>
              <Soundbite src={staticFile(`${story.id}/media/${media[beat.clip].file}`)} speaker={beat.speaker} quote={beat.quote} tag={beat.tag} credit={[media[beat.clip].author, media[beat.clip].license].filter(Boolean).join(' · ')} />
            </Sequence>
          );
        })}
      <Sequence from={outro.from} durationInFrames={outro.dur} name="outro">
        {React.createElement(scenes.outro, {dur: outro.dur, words: outro.words, props: {}, fps, sources: story.sources, credits})}
      </Sequence>
      {slots.map((s, i) =>
        s.audio ? (
          <Sequence key={'a' + i} from={s.from + s.audioAt} name={`voice ${i}`}>
            <Audio src={staticFile(s.audio)} />
          </Sequence>
        ) : null,
      )}
      {slots.slice(1).map((s, i) => (
        <Sequence key={'sw' + i} from={s.from - 4} durationInFrames={20}>
          <Audio src={staticFile('sfx/whoosh.wav')} volume={0.25} />
        </Sequence>
      ))}
      <Audio src={staticFile('sfx/bed.wav')} volume={(fr: number) => (slots.some((x, i) => (story.beats[i] as any).scene === 'soundbite' && fr >= x.from && fr < x.from + x.dur) ? 0.03 : 0.1)} loop />
    </AbsoluteFill>
    </MediaCtx.Provider>
  );
};
