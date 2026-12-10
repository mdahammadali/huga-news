import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {ease, pop} from '../lib/motion';
import {PaperBackdrop, PaperPiece} from '../lib/paper';
import {Camera, Layer} from '../brand/Brand';
import {Kicker, SceneProps} from '../scenes/common';
import {at} from './util';

type Item = {date: string; value: string; note?: string; at?: string; hot?: boolean};

/** Horizontal paper timeline; each stop pops in on its cue word. */
export const Timeline: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const items = props.items as Item[];
  const n = items.length;
  const x0 = 420, x1 = 1500, y = 540;
  const step = (x1 - x0) / (n - 1);
  const times = items.map((it, i) => at(words, it.at, 10 + i * 50));
  const lineTo = ease(f, times[0], times[n - 1] + 10, 0, 1);
  return (
    <Camera dur={dur} from={1.02} to={1.08}>
      <PaperBackdrop tone="paper" />
      <Kicker text={props.kicker} />
      <Layer depth={0.6} dur={dur}>
        <div style={{position: 'absolute', left: x0, top: y - 6, width: (x1 - x0) * lineTo, height: 12, background: C.navy, borderRadius: 6}} />
        {items.map((it, i) => {
          const t = times[i];
          if (f < t - 3) return null;
          const s = pop(f, t - 3);
          const cx = x0 + i * step;
          const bg = it.hot ? C.red : C.white;
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: cx - 22, top: y - 22, width: 44, height: 44, borderRadius: 22, background: it.hot ? C.red : C.navy, border: `6px solid ${C.white}`, transform: `scale(${s})`}} />
              <div style={{position: 'absolute', left: cx - 140, top: y - 150, width: 280, textAlign: 'center', fontFamily: F.head, fontSize: 56, color: C.navy, opacity: s}}>{it.date}</div>
              <PaperPiece seed={'tl' + i} color={bg} style={{left: cx - 210, top: y + 60, width: 420, transform: `scale(${s}) rotate(${i % 2 ? 2 : -2}deg)`}} shadow={1.3} jag={1}>
                <div style={{padding: '18px 20px 14px', textAlign: 'center', fontFamily: F.head, color: it.hot ? C.white : C.navy}}>
                  <div style={{fontSize: 70, lineHeight: 1.05}}>{it.value}</div>
                  {it.note && <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 28, opacity: 0.85}}>{it.note}</div>}
                </div>
              </PaperPiece>
            </React.Fragment>
          );
        })}
      </Layer>
    </Camera>
  );
};
