import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {count, fmtK, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps, Stamp} from '../common';
import {DollarRain} from './DollarRain';
import {at, col, onCol} from './util';

// shrink a big number/word so it stays inside its card (headline font is ~0.56 em per character)
const fit = (text: string, size: number, width: number) => Math.min(size, width / (Math.max(1, String(text).length) * 0.56));

type Card = {small?: boolean; label: string; value?: number; text?: string; decimals?: number; suffix?: string; color?: string; at?: string; sub?: string};

export const Stat: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const cards = props.cards as Card[];
  const n = cards.length;
  const w = n === 1 ? 900 : n === 2 ? 700 : 520;
  const gap = n === 3 ? 70 : 110;
  const left0 = (1920 - (n * w + (n - 1) * gap)) / 2;
  const tone = props.tone || 'navy';
  return (
    <Camera dur={dur} from={1.02} to={1.09} drift={n === 1 ? -16 : 16}>
      <PaperBackdrop tone={tone} />
      {props.dollars && <DollarRain opacity={0.35} />}
      <Kicker text={props.kicker} color={tone === 'red' ? C.navy : C.red} />
      <Layer depth={0.7} dur={dur}>
        {cards.map((c, i) => {
          const t = at(words, c.at, 8 + i * 30);
          if (f < t - 3) return null;
          const s = pop(f, t - 3);
          const v = c.value !== undefined ? count(f, c.value === 0 ? 0 : 0, c.value, t - 3, 20) : 0;
          const shown = c.text ?? (c.decimals ? v.toFixed(c.decimals) : (c.value! < 0 ? fmtK(v) : fmtK(v))) + (c.suffix || '');
          const bg = col(c.color);
          const fg = onCol(c.color);
          return (
            <PaperPiece key={i} seed={'st' + i + c.label} color={bg} style={{left: left0 + i * (w + gap), top: 330, width: w, height: 430, transform: `scale(${s}) rotate(${i % 2 ? 2.5 : -2.5}deg)`}} shadow={1.5} jag={0.8}>
              <div style={{padding: '36px 46px', fontFamily: F.head, color: fg, textAlign: 'center'}}>
                <div style={{fontSize: n === 3 ? 42 : 50, letterSpacing: 3}}>{c.label}</div>
                <div style={{fontSize: fit(shown, (n === 1 ? 230 : n === 2 ? 190 : 150) * (c.small ? 0.62 : 1), w - 100), lineHeight: 1.05, color: c.color === 'white' ? C.navy : fg}}>{shown}</div>
                {c.sub && <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 32, opacity: 0.85}}>{c.sub}</div>}
              </div>
            </PaperPiece>
          );
        })}
      </Layer>
      <Layer depth={1} dur={dur}>
        {props.stamp && (
          <Stamp text={props.stamp.text} at={at(words, props.stamp.at, dur - 40) + 2} style={{left: Math.min(n === 1 ? 1320 : 1180, 1860 - props.stamp.text.length * 0.56 * 86), top: n === 1 ? 250 : 760}} color={col(props.stamp.color || 'gold')} size={86} rot={-9} />
        )}
      </Layer>
    </Camera>
  );
};
