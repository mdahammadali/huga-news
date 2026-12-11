import React from 'react';
import {AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {useManifest} from './BroadcastVideo';
import type {MediaCue, MediaItem} from './brand/Broadcast';
import {loadFonts} from './lib/fonts';
import {Word, cueFrame, ease, pop} from './lib/motion';
import {C, F, FPS} from './theme';
import {Timings, buildTimeline} from './timeline';

type Beat = {scene: 'footage' | 'soundbite'; text: string; hook?: string; clip?: string; speaker?: string; quote?: string; focus?: string; media?: MediaCue[]};
export type ShortStory = {id: string; beats: Beat[]};

const isVideo = (f: string) => /\.(mp4|webm|mov)$/i.test(f);
const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

/** Up to three words at a time, the spoken one in gold; breaks at punctuation so lines read like speech. */
const Words: React.FC<{words: Word[]}> = ({words}) => {
  const f = useCurrentFrame();
  const groups: Word[][] = [];
  let g: Word[] = [];
  words.forEach((w) => {
    g.push(w);
    if (g.length === 3 || /[.,?!]$/.test(w.word)) { groups.push(g); g = []; }
  });
  if (g.length) groups.push(g);
  const t = f / FPS;
  const i = groups.reduce((a, x, k) => (t >= x[0].start - 0.05 ? k : a), -1);
  if (i < 0) return null;
  const cur = groups[i];
  const s = pop(f, Math.round(cur[0].start * FPS) - 2, 30, 16);
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 1190, textAlign: 'center', fontFamily: F.head, fontSize: 104, lineHeight: 1.12, textTransform: 'uppercase', transform: `scale(${0.9 + 0.1 * s})`}}>
      {cur.map((w, k) => (
        <span key={k} style={{color: t >= w.start - 0.03 && (k === cur.length - 1 || t < cur[k + 1].start - 0.03) ? C.gold : C.white, WebkitTextStroke: '10px #000', paintOrder: 'stroke fill', margin: '0 12px', display: 'inline-block'}}>{w.word}</span>
      ))}
    </div>
  );
};

const Shot: React.FC<{c: MediaCue; m: MediaItem; dir: string; flash: boolean}> = ({c, m, dir, flash}) => {
  const f = useCurrentFrame();
  const style: React.CSSProperties = {...fill, objectPosition: c.focus || '50% 30%', transform: `scale(${1.03 + Math.min(f, 240) * 0.0003})`};
  const src = staticFile(`${dir}/media/${m.file}`);
  return (
    <>
      {isVideo(m.file) ? <OffthreadVideo src={src} muted style={style} /> : <Img src={src} style={style} />}
      {flash && <AbsoluteFill style={{background: '#FFF', opacity: ease(f, 0, 5, 0.45, 0)}} />}
      <div style={{position: 'absolute', left: 40, top: 1580, background: 'rgba(0,0,0,.7)', color: C.white, fontFamily: F.body, fontWeight: 700, fontSize: 24, padding: '7px 14px', maxWidth: 820}}>
        {c.title}<span style={{opacity: 0.75, fontWeight: 500}}> · {[m.author, m.license].filter(Boolean).join(' · ').slice(0, 70)}</span>
      </div>
    </>
  );
};

const Narrated: React.FC<{b: Beat; words: Word[]; media: Record<string, MediaItem>; dir: string; dur: number; first: boolean}> = ({b, words, media, dir, dur, first}) => {
  const f = useCurrentFrame();
  const items = (b.media || []).filter((c) => media[c.key]);
  const starts = items.map((c, i) => (i === 0 ? 0 : cueFrame(words, c.cue, Math.round((dur * i) / items.length)) - 3));
  const cur = starts.reduce((a, t, i) => (f >= t ? i : a), 0);
  return (
    <AbsoluteFill>
      {items[cur] && <Sequence key={cur} from={starts[cur]} layout="none"><Shot c={items[cur]} m={media[items[cur].key]} dir={dir} flash={cur > 0 || !first} /></Sequence>}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.55) 0%, rgba(0,0,0,0) 24%, rgba(0,0,0,0) 52%, rgba(0,0,0,.6) 100%)'}} />
      {b.hook && (
        <div style={{position: 'absolute', left: 50, right: 50, top: 205, textAlign: 'center'}}>
          <span style={{display: 'inline-block', background: C.red, color: C.white, fontFamily: F.head, fontSize: 88, lineHeight: 1.08, padding: '14px 30px 8px', transform: `rotate(-1.5deg) scale(${pop(f, first ? -12 : 0)})`, boxShadow: '0 12px 24px rgba(0,0,0,.5)'}}>{b.hook}</span>
        </div>
      )}
      <Words words={words} />
    </AbsoluteFill>
  );
};

const Bite: React.FC<{b: Beat; m: MediaItem; dir: string}> = ({b, m, dir}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`${dir}/media/${m.file}`)} style={{...fill, objectPosition: b.focus || '50% 30%'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,.45) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 50%, rgba(0,0,0,.75) 100%)'}} />
      <AbsoluteFill style={{background: '#FFF', opacity: ease(f, 0, 6, 0.6, 0)}} />
      <div style={{position: 'absolute', left: 50, right: 50, top: 1130}}>
        <div style={{display: 'inline-block', background: C.red, color: C.white, fontFamily: F.head, fontSize: 48, padding: '6px 18px 3px'}}>{b.speaker}</div>
        <div style={{background: 'rgba(255,255,255,.96)', color: C.ink, fontFamily: F.head, fontSize: (b.quote || '').length > 110 ? 50 : 60, lineHeight: 1.16, padding: '18px 24px'}}>“{b.quote}”</div>
      </div>
      <div style={{position: 'absolute', left: 40, top: 1580, background: 'rgba(0,0,0,.7)', color: C.white, fontFamily: F.body, fontWeight: 600, fontSize: 24, padding: '7px 14px'}}>{[m.author, m.license].filter(Boolean).join(' · ')}</div>
    </AbsoluteFill>
  );
};

/** Vertical Short (1080x1920): full-bleed real footage, spoken-word captions, hook chip. Text stays inside the Shorts safe area. */
export const ShortVideo: React.FC<{story: ShortStory; timings: Timings}> = ({story, timings}) => {
  loadFonts();
  const media = useManifest(story.id);
  const {slots} = buildTimeline(timings);
  if (!media) return null;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      {slots.map((s, i) => {
        const b = story.beats[i];
        return (
          <Sequence key={i} from={s.from} durationInFrames={s.dur} name={`${i} ${b.scene}`}>
            {b.scene === 'soundbite' && b.clip && media[b.clip]
              ? <Bite b={b} m={media[b.clip]} dir={story.id} />
              : <Narrated b={b} words={s.words} media={media} dir={story.id} dur={s.dur} first={i === 0} />}
            {s.audio && <Sequence from={s.audioAt} layout="none"><Audio src={staticFile(s.audio)} /></Sequence>}
          </Sequence>
        );
      })}
      <div style={{position: 'absolute', left: 50, top: 120, display: 'flex', alignItems: 'stretch', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.5))'}}>
        <div style={{background: C.white, color: C.navy, fontFamily: F.head, fontSize: 52, lineHeight: 1, padding: '9px 14px 4px'}}>HUGA</div>
        <div style={{background: C.red, color: C.white, fontFamily: F.head, fontSize: 36, padding: '0 14px', display: 'flex', alignItems: 'center', letterSpacing: 2}}>NEWS</div>
      </div>
      {slots.slice(1).map((s, i) => (
        <Sequence key={'w' + i} from={s.from - 4} durationInFrames={20}><Audio src={staticFile('sfx/whoosh.wav')} volume={0.2} /></Sequence>
      ))}
      <Audio src={staticFile('sfx/bed.wav')} loop volume={(f: number) => (slots.some((s, i) => story.beats[i].scene === 'soundbite' && f >= s.from && f < s.from + s.dur) ? 0.03 : 0.09)} />
    </AbsoluteFill>
  );
};
