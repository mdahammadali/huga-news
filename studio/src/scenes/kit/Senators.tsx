import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F, FPS} from '../../theme';
import {count, cueFrame, ease, phraseIndex, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {Portrait} from '../../lib/media';

type Panel = {photo?: string; cue: string; name: string; tag: string; color: 'red' | 'navy'; quote?: string; money?: number; moneyCue?: string; moneyLabel?: string; noteCue?: string; note?: string};

const Body: React.FC<{p: Panel; words: SceneProps['words']; at: number}> = ({p, words, at}) => {
  const f = useCurrentFrame();
  if (p.quote) {
    const qi = phraseIndex(words, p.quote);
    const qw = p.quote.split(/\s+/);
    return (
      <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 62, lineHeight: 1.18, color: C.navy, marginTop: 26}}>
        <span style={{color: C.red, fontFamily: F.head, fontSize: 80, lineHeight: 0.5, marginRight: 8}}>“</span>
        {qw.map((w, k) => {
          const t = qi >= 0 && words[qi + k] ? Math.round(words[qi + k].start * FPS) : at + 20 + k * 8;
          return <span key={k} style={{opacity: ease(f, t - 3, t + 3, 0.12, 1), marginRight: 14, display: 'inline-block'}}>{w}</span>;
        })}
      </div>
    );
  }
  const tM = cueFrame(words, p.moneyCue, at + 30);
  const tN = cueFrame(words, p.noteCue, tM + 60);
  const m = count(f, 0, p.money || 0, tM - 2, 18);
  return (
    <div style={{marginTop: 18}}>
      {f >= tM - 3 && (
        <div style={{transform: `scale(${pop(f, tM - 3)})`, transformOrigin: '0 50%'}}>
          <div style={{fontFamily: F.head, fontSize: 190, color: C.red, lineHeight: 1}}>${Math.round(m)}M</div>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 36, color: C.ink}}>{p.moneyLabel}</div>
        </div>
      )}
      {f >= tN - 3 && (
        <div style={{marginTop: 16, fontFamily: F.type, fontSize: 32, color: C.navy, opacity: ease(f, tN - 3, tN + 8, 0, 1)}}>{p.note}</div>
      )}
    </div>
  );
};

/** Two lawmakers, one after the other; the earlier panel steps back when the next speaks. */
export const Senators: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const panels = props.panels as Panel[];
  const ts = panels.map((p, i) => (i === 0 ? 8 : cueFrame(words, p.cue, 10 + i * 120)));
  return (
    <Camera dur={dur} to={1.05} drift={10}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.7} dur={dur}>
        {panels.map((p, i) => {
          const t = ts[i];
          const early = i > 0 && f < t - 4; // later panels wait, faded, so both sides are on screen from the start
          if (early && f < 14) return null;
          const next = ts[i + 1];
          const back = next ? ease(f, next - 6, next + 6, 0, 1) : 0;
          const s = (early ? pop(f, 14) * 0.94 : i > 0 ? 0.94 + 0.06 * pop(f, t - 4) : pop(f, t - 4)) * (1 - back * 0.1);
          const fade = early ? 0.4 : i > 0 ? 0.4 + 0.6 * ease(f, t - 4, t + 4, 0, 1) : 1;
          const col = p.color === 'red' ? C.red : '#2A55A8';
          return (
            <div key={i} style={{position: 'absolute', left: 110 + i * 870, top: 300, width: 830, transform: `scale(${s}) rotate(${i ? 1.5 : -1.5}deg)`, opacity: fade * (1 - back * 0.55), transformOrigin: '50% 0'}}>
              <PaperPiece seed={'sen' + i} color={C.paper} style={{position: 'relative', minHeight: 560}} jag={0.7} shadow={1.4}>
                <div style={{height: 16, background: col}} />
                <div style={{padding: '24px 40px 30px'}}>
                  <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
                    <Portrait k={p.photo || ''} size={120} ring={col} fallback={<svg width="90" height="100" viewBox="0 0 100 112"><circle cx="50" cy="30" r="22" fill={col} /><path d="M6 112 C6 74 24 58 50 58 C76 58 94 74 94 112 Z" fill={col} /></svg>} />
                    <div>
                      <div style={{fontFamily: F.head, fontSize: 66, color: C.navy, lineHeight: 1}}>{p.name}</div>
                      <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 28, color: col, marginTop: 6}}>{p.tag}</div>
                    </div>
                  </div>
                  {!early && <Body p={p} words={words} at={t} />}
                </div>
              </PaperPiece>
            </div>
          );
        })}
      </Layer>
    </Camera>
  );
};
