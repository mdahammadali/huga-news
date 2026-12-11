import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {ease} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {at, col} from './util';

type Bar = {label: string; value: number; note: string; color?: string; at?: string};

export const Bars: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const bars = props.bars as Bar[];
  const max = props.max as number;
  const base = 700, H = 380;
  // 4+ bars must still fit the 1920 frame (4 x 300 + 3 x 260 ran off the left edge)
  const bw = bars.length > 3 ? 250 : 300, gap = bars.length > 3 ? 170 : 260;
  const left0 = (1920 - (bars.length * bw + (bars.length - 1) * gap)) / 2;
  const tops: number[] = [];
  return (
    <Camera dur={dur} from={1.02} to={1.08}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.7} dur={dur}>
        <div style={{position: 'absolute', left: left0 - 80, top: base, width: bars.length * bw + (bars.length - 1) * gap + 160, height: 8, background: C.white}} />
        {bars.map((b, i) => {
          const t = at(words, b.at, 10 + i * 40);
          const g = ease(f, t - 4, t + 20, 0, 1);
          const h = (b.value / max) * H * g;
          tops.push(base - (b.value / max) * H);
          const c = col(b.color);
          return (
            <div key={i} style={{position: 'absolute', left: left0 + i * (bw + gap), width: bw, top: base - h, height: h}}>
              <PaperPiece seed={'bb' + i + b.label} color={c} style={{inset: 0}} jag={1.2} />
              <div style={{position: 'absolute', left: -60, right: -60, top: -110, textAlign: 'center', fontFamily: F.head, fontSize: 96, color: c, opacity: g, textShadow: '0 4px 10px rgba(0,0,0,.45)'}}>{b.note}</div>
              <div style={{position: 'absolute', left: -Math.min(80, gap / 2 - 10), right: -Math.min(80, gap / 2 - 10), top: h + 22, textAlign: 'center', fontFamily: F.head, fontSize: 44, color: C.white, opacity: g}}>{b.label}</div>
            </div>
          );
        })}
        {props.arrow && bars.length === 2 && (() => {
          const t = at(words, bars[1].at, 60);
          const a = ease(f, t + 10, t + 30, 0, 1);
          return (
            <svg width="1920" height="1080" style={{position: 'absolute', left: 0, top: 0, opacity: a}}>
              <path d={`M ${left0 + bw / 2} ${tops[0] - 140} Q ${960} ${Math.min(tops[0], tops[1]) - 300} ${left0 + bw + gap + bw / 2 - 30} ${tops[1] - 150}`} stroke={C.gold} strokeWidth="12" fill="none" strokeDasharray="1400" strokeDashoffset={1400 * (1 - a)} strokeLinecap="round" />
            </svg>
          );
        })()}
      </Layer>
    </Camera>
  );
};
