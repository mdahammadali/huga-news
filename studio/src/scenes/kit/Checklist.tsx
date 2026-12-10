import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {Logo} from '../../lib/media';

/** Promise list: each line is pinned and ticked as it is spoken. */
export const Checklist: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const items = props.items as {cue: string; text: string}[];
  const ts = items.map((it, i) => cueFrame(words, it.cue, 30 + i * 50));
  return (
    <Camera dur={dur} to={1.06} drift={10}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.6} dur={dur}>
        <PaperPiece seed="pad" color={C.paper} style={{left: 300, top: 260, width: 1320, height: 560, transform: `scale(${pop(f, 0, 30, 14)}) rotate(-1deg)`}} jag={0.6} shadow={1.4}>
          <div style={{position: 'absolute', left: 110, top: 0, bottom: 0, width: 4, background: 'rgba(215,38,46,.45)'}} />
          <div style={{position: 'absolute', right: 40, top: 24}}><Logo k="nvidia_logo" h={64} pad={6} /></div>
          <div style={{position: 'absolute', left: 150, top: 34, fontFamily: F.type, fontSize: 34, color: C.red, letterSpacing: 3, opacity: ease(f, 6, 16, 0, 1)}}>{props.title || 'PROMISED TO SENATORS:'}</div>
          {items.map((it, i) => {
            const t = ts[i];
            if (f < t - 3) return null;
            const tick = ease(f, t + 4, t + 14, 0, 1);
            return (
              <div key={i} style={{position: 'absolute', left: 150, top: 110 + i * 145, display: 'flex', alignItems: 'center', gap: 34, opacity: ease(f, t - 3, t + 4, 0, 1), transform: `translateX(${ease(f, t - 3, t + 8, 60, 0)}px)`}}>
                <svg width="84" height="84" viewBox="0 0 84 84">
                  <rect x="4" y="4" width="76" height="76" rx="6" fill={C.white} stroke={C.navy} strokeWidth="6" />
                  <path d="M18 44 L36 62 L68 20" fill="none" stroke={C.green} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="90" strokeDashoffset={90 * (1 - tick)} />
                </svg>
                <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 52, color: C.navy, maxWidth: 1000, lineHeight: 1.1}}>{it.text}</div>
              </div>
            );
          })}
        </PaperPiece>
      </Layer>
    </Camera>
  );
};
