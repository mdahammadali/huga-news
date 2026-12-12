import React from 'react';
import {Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {Word, cueFrame, ease} from '../lib/motion';

/** Commentary/broadcast frame: big story panel left, source picture right, breaking bar + ticker below. */
export const PANEL = {x: 40, y: 40, w: 1280, h: 720}; // exactly 2/3 of 1920x1080, holds a scaled scene
export const SIDE = {x: 1360, y: 120, w: 520, h: 480};
const TITLE_Y = SIDE.y + SIDE.h + 16;
const BAR_Y = 800;
const ACCENT = '#3FA9FF';

export type MediaItem = {key: string; file: string; title?: string; author?: string; license?: string; source_url?: string};
export type MediaCue = {key: string; alt?: string[]; cue?: string; title: string; focus?: string; fit?: 'cover' | 'contain'; bg?: string};

/** Animated dark-blue studio backdrop: gradient, perspective grid, drifting HUD boxes, light sweep. */
export const StudioBg: React.FC = () => {
  const f = useCurrentFrame();
  const sweep = ((f * 6) % 2600) - 400;
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'radial-gradient(ellipse at 50% 35%, #12407A 0%, #0A2550 45%, #05132E 100%)'}}>
      <svg width="1920" height="1080" style={{position: 'absolute', inset: 0}}>
        <defs>
          <linearGradient id="fadeUp" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={ACCENT} stopOpacity="0" />
            <stop offset="1" stopColor={ACCENT} stopOpacity="0.35" />
          </linearGradient>
        </defs>
        {Array.from({length: 26}).map((_, i) => (
          <line key={'v' + i} x1={960 + (i - 13) * 40} y1={760} x2={960 + (i - 13) * 260} y2={1080} stroke="url(#fadeUp)" strokeWidth="1.5" />
        ))}
        {[[1350, 690, 120, 60], [1700, 700, 150, 60], [1888, 300, 20, 120]].map(([x, y, w, h], i) => (
          <rect key={i} x={x} y={y + Math.sin((f + i * 30) / 50) * 5} width={w} height={h} fill="none" stroke={ACCENT} strokeOpacity={0.18 + 0.1 * Math.sin((f + i * 17) / 20)} strokeWidth="2" />
        ))}
        {Array.from({length: 30}).map((_, i) => (
          <circle key={'d' + i} cx={1330 + ((i * 97) % 580)} cy={20 + ((i * 137) % 760)} r={1.6} fill={ACCENT} opacity={0.2 + 0.2 * Math.sin((f + i * 13) / 15)} />
        ))}
      </svg>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: sweep, width: 260, background: 'linear-gradient(90deg, rgba(63,169,255,0), rgba(63,169,255,.07), rgba(63,169,255,0))', transform: 'skewX(-20deg)'}} />
    </div>
  );
};

/** Framed panel with a thin glowing border. */
export const Frame: React.FC<{x: number; y: number; w: number; h: number; children: React.ReactNode; inAt?: number}> = ({x, y, w, h, children, inAt = 0}) => {
  const f = useCurrentFrame();
  const o = ease(f, inAt, inAt + 12, 0, 1);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: o}}>
      <div style={{position: 'absolute', inset: -7, border: `2px solid rgba(63,169,255,.55)`, boxShadow: '0 0 30px rgba(63,169,255,.25)'}} />
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: '#000', border: '3px solid rgba(255,255,255,.85)'}}>{children}</div>
    </div>
  );
};

/** Plays one scene (designed at 1920x1080) scaled into the main panel. */
export const PanelScene: React.FC<{children: React.ReactNode}> = ({children}) => (
  <div style={{position: 'absolute', left: 0, top: 0, width: 1920, height: 1080, transform: `scale(${PANEL.w / 1920})`, transformOrigin: '0 0'}}>{children}</div>
);

const isVideo = (f: string) => /\.(mp4|webm|mov)$/i.test(f);

/** A wipe-reveal: the new picture slides in behind a moving accent edge (no zoom). */
const reveal = (f: number, t0: number) => {
  const p = ease(f, t0, t0 + 12, 0, 100);
  return {clip: `inset(0 ${100 - p}% 0 0)`, edge: p};
};

/** Right-hand source window: licensed photo/footage, source tag, and a title strip. */
export const SourceWindow: React.FC<{cues: MediaCue[]; media: Record<string, MediaItem>; words: Word[]; dir: string; dur: number}> = ({cues, media, words, dir, dur}) => {
  const f = useCurrentFrame();
  const items = cues
    .map((c) => ({...c, key: [c.key, ...(c.alt || [])].find((k) => media[k]) || ''}))
    .filter((c) => c.key);
  if (!items.length) return null;
  const starts = items.map((c, i) => (i === 0 ? 0 : cueFrame(words, c.cue, Math.round((dur * i) / items.length)) - 6));
  const cur = starts.reduce((a, t, i) => (f >= t ? i : a), 0);
  const c = items[cur];
  const m = media[c.key];
  const credit = [m.author, m.license].filter(Boolean).join(' · ');
  const titleIn = ease(f, starts[cur] + 4, starts[cur] + 14, 0, 1);
  return (
    <>
      <Frame x={SIDE.x} y={SIDE.y} w={SIDE.w} h={SIDE.h} inAt={-12}>
        {items.map((it, i) => {
          if (i < cur - 1 || i > cur) return null;
          const r = i === cur && i > 0 ? reveal(f, starts[i]) : {clip: 'none', edge: 100};
          const mi = media[it.key];
          const src = staticFile(`${dir}/media/${mi.file}`);
          const style: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: it.fit || 'cover', objectPosition: it.focus || '50% 30%', background: it.bg || '#000', padding: it.fit === 'contain' ? 40 : 0, boxSizing: 'border-box'};
          return (
            <div key={i} style={{position: 'absolute', inset: 0, clipPath: r.clip}}>
              {isVideo(mi.file) ? <OffthreadVideo src={src} muted style={style} /> : <Img src={src} style={style} />}
              {r.edge < 100 && <div style={{position: 'absolute', top: 0, bottom: 0, left: `${r.edge}%`, width: 8, marginLeft: -8, background: ACCENT, boxShadow: `0 0 20px ${ACCENT}`}} />}
            </div>
          );
        })}
        <div style={{position: 'absolute', right: 8, top: 8, background: 'rgba(0,0,0,.72)', color: C.white, fontFamily: F.body, fontWeight: 600, fontSize: 15, padding: '4px 8px', maxWidth: SIDE.w - 16, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>
          Source: {credit || 'Wikimedia Commons'}
        </div>
      </Frame>
      <div style={{position: 'absolute', left: SIDE.x - 7, top: TITLE_Y, width: SIDE.w + 14, height: 72, border: '2px solid rgba(63,169,255,.55)', background: 'rgba(5,19,46,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden'}}>
        <div style={{fontFamily: F.head, fontSize: c.title.length > 26 ? 32 : 40, color: C.white, letterSpacing: 1.2, opacity: titleIn, transform: `translateY(${(1 - titleIn) * 10}px)`, whiteSpace: 'nowrap'}}>{c.title}</div>
      </div>
    </>
  );
};

/** Breaking bar (per-beat headline) + two-row ticker. */
export const LowerBar: React.FC<{headline: React.ReactNode; ticker: string}> = ({headline, ticker}) => {
  const f = useCurrentFrame();
  const items = ticker.split('•').map((s) => s.trim()).filter(Boolean);
  const row = (k: number) => (items.filter((_, i) => i % 2 === k || items.length < 2).join('   •••   ') + '   •••   ').repeat(4);
  const shift = (k: number) => -((f * (k ? 2.4 : 3)) % 2400);
  return (
    <div style={{position: 'absolute', left: PANEL.x, right: 40, top: BAR_Y}}>
      <div style={{display: 'flex', height: 96, boxShadow: '0 8px 20px rgba(0,0,0,.45)'}}>
        <div style={{background: C.red, color: C.white, fontFamily: F.head, fontSize: 40, lineHeight: 1, width: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center'}}>BREAKING<br />NEWS</div>
        <div style={{flex: 1, background: C.white, display: 'flex', alignItems: 'center', padding: '0 28px', overflow: 'hidden', fontFamily: F.head, color: '#0A0F1C', letterSpacing: 0.5}}>{headline}</div>
      </div>
      <div style={{height: 100, background: '#05070D', overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 4}}>
        {[0, 1].map((k) => (
          <div key={k} style={{whiteSpace: 'nowrap', transform: `translateX(${shift(k)}px)`, color: C.white, fontFamily: F.head, fontSize: 34, letterSpacing: 1, lineHeight: 1.25}}>{row(k)}</div>
        ))}
      </div>
    </div>
  );
};

/** HUGA NEWS logo for the broadcast frame (top-right, above the source window). */
export const BroadcastBug: React.FC = () => (
  <div style={{position: 'absolute', left: SIDE.x - 7, top: 40, display: 'flex', alignItems: 'stretch', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))'}}>
    <div style={{background: C.white, color: C.navy, fontFamily: F.head, fontSize: 44, lineHeight: 1, padding: '8px 12px 4px'}}>HUGA</div>
    <div style={{display: 'flex', flexDirection: 'column'}}>
      <div style={{background: C.red, color: C.white, fontFamily: F.head, fontSize: 22, padding: '2px 10px', lineHeight: 1.1}}>NEWS</div>
      <div style={{background: C.navy, color: C.white, fontFamily: F.head, fontSize: 22, padding: '2px 10px', lineHeight: 1.1, borderTop: `2px solid ${C.white}`}}>USA</div>
    </div>
    <div style={{marginLeft: 14, alignSelf: 'center', fontFamily: F.head, fontSize: 28, color: ACCENT, letterSpacing: 3}}>NEWS ANALYSIS</div>
  </div>
);

/** Real hearing moment with its own sound, full screen: flash-cut in, speaker strap and quote lower third. */
export const Soundbite: React.FC<{src: string; speaker: string; quote: string; tag?: string; credit?: string}> = ({src, speaker, quote, tag, credit}) => {
  const f = useCurrentFrame();
  const flash = ease(f, 0, 7, 0.85, 0);
  const strap = ease(f, 6, 16, 0, 1);
  const q = ease(f, 12, 22, 0, 1);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000'}}>
      <OffthreadVideo src={src} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 35%'}} />
      <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0) 55%, rgba(0,0,0,.55) 100%)'}} />
      <div style={{position: 'absolute', left: 60, top: 50, display: 'flex', alignItems: 'stretch', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))'}}>
        <div style={{background: C.white, color: C.navy, fontFamily: F.head, fontSize: 40, lineHeight: 1, padding: '7px 11px 3px'}}>HUGA</div>
        <div style={{background: C.red, color: C.white, fontFamily: F.head, fontSize: 26, padding: '0 12px', display: 'flex', alignItems: 'center', letterSpacing: 2}}>{tag || 'SENATE HEARING · DEC 3'}</div>
      </div>
      <div style={{position: 'absolute', right: 40, top: 54, background: 'rgba(0,0,0,.65)', color: C.white, fontFamily: F.body, fontWeight: 600, fontSize: 18, padding: '5px 10px'}}>Source: {credit || 'Public domain'}</div>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 70}}>
        <div style={{display: 'inline-block', background: C.red, color: C.white, fontFamily: F.head, fontSize: 38, padding: '6px 18px 4px', letterSpacing: 1.5, transform: `translateX(${(1 - strap) * -60}px)`, opacity: strap}}>{speaker}</div>
        <div style={{background: 'rgba(255,255,255,.96)', color: '#0A0F1C', fontFamily: F.head, fontSize: quote.length > 70 ? 44 : 54, lineHeight: 1.12, padding: '14px 24px', maxWidth: 1500, opacity: q, transform: `translateY(${(1 - q) * 16}px)`}}>“{quote}”</div>
      </div>
      <div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: flash}} />
    </div>
  );
};

/** Full-screen real footage under the narration (cold opens, key events). Cuts between clips on cue words;
 *  each clip carries its own place/date strap and source, so file footage is never passed off as today's. */
export const Footage: React.FC<{cues: MediaCue[]; media: Record<string, MediaItem>; words: Word[]; dir: string; dur: number; headline: string}> = ({cues, media, words, dir, dur, headline}) => {
  const f = useCurrentFrame();
  const items = cues.filter((c) => media[c.key]);
  const starts = items.map((c, i) => (i === 0 ? 0 : cueFrame(words, c.cue, Math.round((dur * i) / items.length)) - 4));
  const cur = starts.reduce((a, t, i) => (f >= t ? i : a), 0);
  const strap = ease(f, 8, 20, 0, 1);
  return (
    <div style={{position: 'absolute', inset: 0, background: '#000', overflow: 'hidden'}}>
      {items.map((c, i) => {
        if (i !== cur) return null;
        const m = media[c.key];
        const src = staticFile(`${dir}/media/${m.file}`);
        const local = f - starts[i];
        const style: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.focus || '50% 20%', transform: `scale(${1.02 + Math.min(local, 300) * 0.00018})`};
        return (
          <Sequence key={i} from={starts[i]} layout="none">
            {isVideo(m.file) ? <OffthreadVideo src={src} muted style={style} /> : (
              // A photo is shown whole over its own blur: filling the screen cut portraits off at the mouth.
              <>
                <Img src={src} style={{...style, filter: 'blur(34px) brightness(.55)', transform: 'scale(1.15)'}} />
                <Img src={src} style={{...style, objectFit: 'contain', objectPosition: '50% 50%'}} />
              </>
            )}
            <div style={{position: 'absolute', inset: 0, background: '#FFF', opacity: ease(local, 0, 5, i ? 0.5 : 0, 0)}} />
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,.25) 0%, rgba(0,0,0,0) 25%, rgba(0,0,0,0) 60%, rgba(0,0,0,.6) 100%)'}} />
            <div style={{position: 'absolute', right: 40, top: 54, background: 'rgba(0,0,0,.65)', color: C.white, fontFamily: F.body, fontWeight: 600, fontSize: 18, padding: '5px 10px'}}>Source: {[m.author, m.license].filter(Boolean).join(' · ')}</div>
            <div style={{position: 'absolute', left: 60, bottom: 196, background: C.red, color: C.white, fontFamily: F.head, fontSize: 34, letterSpacing: 1.5, padding: '5px 16px 3px'}}>{c.title}</div>
          </Sequence>
        );
      })}
      <div style={{position: 'absolute', left: 60, top: 50, display: 'flex', alignItems: 'stretch', filter: 'drop-shadow(0 6px 10px rgba(0,0,0,.4))'}}>
        <div style={{background: C.white, color: C.navy, fontFamily: F.head, fontSize: 40, lineHeight: 1, padding: '7px 11px 3px'}}>HUGA</div>
        <div style={{background: C.red, color: C.white, fontFamily: F.head, fontSize: 26, padding: '0 12px', display: 'flex', alignItems: 'center', letterSpacing: 2}}>NEWS</div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 70, opacity: strap, transform: `translateY(${(1 - strap) * 20}px)`}}>
        <div style={{display: 'inline-block', background: 'rgba(255,255,255,.96)', color: '#0A0F1C', fontFamily: F.head, fontSize: headline.length > 48 ? 54 : 70, lineHeight: 1.1, padding: '14px 26px 10px'}}>{headline}</div>
      </div>
    </div>
  );
};
