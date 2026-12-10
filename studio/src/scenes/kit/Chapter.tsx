import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {SceneProps} from '../common';

/** Chapter card: big torn number + title. */
export const Chapter: React.FC<SceneProps> = ({dur, props}) => {
  const f = useCurrentFrame();
  const s = pop(f, 0, 30, 10);
  const t = ease(f, 8, 24, 0, 1);
  return (
    <Camera dur={dur} from={1.08} to={1.0} drift={0}>
      <PaperBackdrop tone="red" />
      <Layer depth={0.5} dur={dur}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 210, display: 'flex', justifyContent: 'center'}}>
          <PaperPiece seed={'ch' + props.num} color={C.white} style={{position: 'relative', width: 300, height: 300, transform: `scale(${s}) rotate(-4deg)`}} shadow={1.6} jag={1.2}>
            <div style={{fontFamily: F.head, fontSize: 250, color: C.red, textAlign: 'center', lineHeight: 1.2}}>{props.num}</div>
          </PaperPiece>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, top: 580, textAlign: 'center', opacity: t, transform: `translateY(${(1 - t) * 40}px)`}}>
          <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: C.gold}}>PART {props.num}</div>
          <div style={{fontFamily: F.head, fontSize: 104, color: C.white, letterSpacing: 2, textShadow: '0 6px 14px rgba(0,0,0,.4)'}}>{props.title}</div>
        </div>
      </Layer>
    </Camera>
  );
};
