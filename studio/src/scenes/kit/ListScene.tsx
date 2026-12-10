import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {at} from './util';

/** Paper strips that drop in one by one (agenda or recap). */
export const ListScene: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const items = props.items as {text: string; at?: string}[];
  const n = items.length;
  const rowH = n > 3 ? 120 : 140;
  const top0 = 300 + (4 - n) * 40;
  return (
    <Camera dur={dur} from={1.02} to={1.07}>
      <PaperBackdrop tone={props.question ? 'red' : 'navy'} />
      <Kicker text={props.kicker} color={props.question ? C.navy : C.red} />
      <Layer depth={0.7} dur={dur}>
        {items.map((it, i) => {
          const t = at(words, it.at, 10 + i * 30);
          if (f < t - 3) return null;
          const s = pop(f, t - 3);
          return (
            <PaperPiece key={i} seed={'li' + i + it.text} color={i % 2 ? C.white : C.paper} style={{left: 460, top: top0 + i * rowH, width: 1000, transform: `translateX(${(1 - s) * -900}px) rotate(${i % 2 ? 1 : -1}deg)`}} jag={1.4}>
              <div style={{display: 'flex', alignItems: 'center', padding: '14px 30px 8px'}}>
                <div style={{fontFamily: F.head, fontSize: 64, color: C.white, background: C.red, width: 84, height: 84, display: 'flex', alignItems: 'center', justifyContent: 'center', marginRight: 30, borderRadius: 6}}>
                  {props.question ? '?' : i + 1}
                </div>
                <div style={{fontFamily: F.head, fontSize: 62, color: C.navy, letterSpacing: 1}}>{it.text}</div>
              </div>
            </PaperPiece>
          );
        })}
      </Layer>
    </Camera>
  );
};
