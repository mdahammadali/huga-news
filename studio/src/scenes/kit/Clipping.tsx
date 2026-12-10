import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Highlight, Kicker, SceneProps, Stamp} from '../common';
import {at} from './util';

/** Newspaper / post clipping that slides in, headline highlighted, optional stamp and envelope. */
export const Clipping: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const inY = (1 - pop(f, 0, 30, 14)) * 700;
  const tS = at(words, props.stampAt, dur - 50);
  return (
    <Camera dur={dur} from={1.0} to={1.08} drift={-18}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.6} dur={dur}>
        <PaperPiece seed={'hl' + props.headline} style={{left: 300, top: 270, width: 1320, transform: `translateY(${inY}px) rotate(-1.5deg)`}} jag={1} shadow={1.4}>
          <div style={{padding: '34px 50px 40px', color: C.ink}}>
            <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.type, fontSize: 30, letterSpacing: 4, borderBottom: `3px solid ${C.ink}`, paddingBottom: 10}}>
              <span>{props.outlet}</span><span>{props.date}</span>
            </div>
            <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 64, lineHeight: 1.14, marginTop: 24}}>
              <Highlight at={12} dur={40}>{props.headline}</Highlight>
            </div>
            {props.byline && <div style={{fontFamily: F.type, fontSize: 30, marginTop: 22, opacity: 0.75}}>{props.byline}</div>}
          </div>
        </PaperPiece>
      </Layer>
      <Layer depth={1} dur={dur}>
        {props.email && f >= tS - 4 && (
          <div style={{position: 'absolute', left: 120, top: 620, transform: `scale(${pop(f, tS - 4)}) rotate(-10deg)`, filter: 'drop-shadow(8px 12px 8px rgba(0,0,0,.45))'}}>
            <svg width="260" height="180" viewBox="0 0 260 180">
              <rect x="0" y="0" width="260" height="180" fill={C.white} />
              <polyline points="0,0 130,100 260,0" fill="none" stroke={C.red} strokeWidth="10" />
            </svg>
          </div>
        )}
        {props.stamp && <Stamp text={props.stamp} at={tS + 4} style={{left: 1380, top: 700}} color={C.gold} size={90} rot={-8} />}
      </Layer>
    </Camera>
  );
};
