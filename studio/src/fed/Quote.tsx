import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {pop} from '../lib/motion';
import {PaperBackdrop, PaperPiece} from '../lib/paper';
import {Camera, Layer} from '../brand/Brand';
import {Highlight, Kicker, Person, SceneProps} from '../scenes/common';
import {DollarRain} from './DollarRain';
import {at} from './util';

/** Text quote card with a generic paper silhouette (no real faces). */
export const Quote: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const tX = at(words, props.extraAt, dur - 70);
  const red = props.tone === 'red';
  return (
    <Camera dur={dur} from={1.02} to={1.1} drift={-14}>
      <PaperBackdrop tone={props.tone || 'paper'} />
      {props.dollars && <DollarRain opacity={0.3} />}
      <Kicker text={props.kicker} color={red ? C.navy : C.red} />
      <Layer depth={0.4} dur={dur}>
        <div style={{position: 'absolute', left: 170, top: 340, transform: `scale(${pop(f, 2)})`}}>
          <PaperPiece seed={'pod' + props.speaker} color={red ? C.white : C.navy} style={{position: 'relative', width: 340, height: 420}} jag={0.8}>
            <div style={{position: 'absolute', left: 60, top: 20}}>
              <Person color={red ? C.navy : '#2B4A80'} size={220} />
            </div>
          </PaperPiece>
          <div style={{marginTop: 18, background: C.red, color: C.white, fontFamily: F.head, fontSize: 42, padding: '6px 18px', textAlign: 'center', letterSpacing: 2}}>{props.speaker}</div>
          <div style={{background: C.navyDeep, color: C.white, fontFamily: F.body, fontWeight: 700, fontSize: 20, padding: '6px 12px', textAlign: 'center', width: 340, boxSizing: 'border-box'}}>{props.role}</div>
        </div>
      </Layer>
      <Layer depth={0.8} dur={dur}>
        <PaperPiece seed={'q' + props.speaker} color={C.white} style={{left: 640, top: 300, width: 1120, transform: `scale(${pop(f, 8)}) rotate(-1.5deg)`}} shadow={1.4} jag={0.6}>
          <div style={{padding: '40px 56px', color: C.ink}}>
            <div style={{fontFamily: F.head, fontSize: 140, lineHeight: 0.6, color: C.red, height: 70}}>“</div>
            <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 60, lineHeight: 1.15}}>
              <Highlight at={14} dur={36}>{props.quote}</Highlight>
            </div>
          </div>
        </PaperPiece>
        {props.extra && f >= tX - 2 && (
          <PaperPiece seed={'x' + props.speaker} color={C.gold} style={{left: 760, top: 720, transform: `scale(${pop(f, tX - 2)}) rotate(2deg)`}} jag={1.6}>
            <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 40, color: C.ink, padding: '14px 30px'}}>{props.extra}</div>
          </PaperPiece>
        )}
      </Layer>
    </Camera>
  );
};
