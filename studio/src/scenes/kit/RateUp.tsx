import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps, Stamp} from '../common';
import {at} from './util';

const Building: React.FC = () => (
  <svg viewBox="0 0 700 420" width="560" height="336">
    <rect x="40" y="380" width="620" height="30" fill={C.paperDark} />
    <rect x="70" y="350" width="560" height="30" fill={C.paper} />
    <rect x="110" y="110" width="480" height="40" fill={C.paper} />
    <polygon points="90,110 350,20 610,110" fill={C.paper} />
    {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={135 + i * 66} y="155" width="34" height="195" fill={C.paper} />
    ))}
    <text x="350" y="140" textAnchor="middle" fontFamily="Anton" fontSize="26" fill={C.navy} letterSpacing="6">FEDERAL RESERVE</text>
  </svg>
);

export const RateUp: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const tQ = at(words, props.at, 50);
  const tTo = at(words, props.toAt, tQ + 20);
  const bIn = pop(f, 0, 30, 14);
  const arrow = ease(f, tQ - 4, tQ + 16, 0, 1);
  const flip = ease(f, tTo, tTo + 10, 0, 1);
  return (
    <Camera dur={dur} from={1} to={1.1}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.3} dur={dur}>
        <div style={{position: 'absolute', left: 150, top: 380, transform: `translateY(${(1 - bIn) * 700}px)`, filter: 'drop-shadow(10px 16px 10px rgba(0,0,0,.45))'}}>
          <Building />
        </div>
      </Layer>
      <Layer depth={0.8} dur={dur}>
        <PaperPiece seed="rate" color={C.white} style={{left: 820, top: 330, width: 880, height: 380, transform: `scale(${pop(f, 8)}) rotate(2deg)`}} shadow={1.5}>
          <div style={{padding: '34px 50px', fontFamily: F.head}}>
            <div style={{color: C.navy, fontSize: 48, letterSpacing: 3}}>FEDERAL FUNDS RATE</div>
            <div style={{position: 'relative', height: 200}}>
              <div style={{position: 'absolute', fontSize: 150, color: '#9AA6BD', opacity: 1 - flip, transform: `translateY(${-flip * 60}px)`}}>{props.from}</div>
              <div style={{position: 'absolute', fontSize: 150, color: C.red, opacity: flip, transform: `translateY(${(1 - flip) * 60}px)`}}>{props.to}</div>
            </div>
            <div style={{fontFamily: F.body, fontWeight: 800, color: C.ink, fontSize: 28}}>target range</div>
          </div>
        </PaperPiece>
        {f >= tQ - 4 && (
          <div style={{position: 'absolute', left: 1700, top: 160 - arrow * 60, opacity: arrow}}>
            <svg width="150" height="200" viewBox="0 0 170 230" style={{filter: 'drop-shadow(6px 10px 6px rgba(0,0,0,.4))'}}>
              <polygon points="85,0 170,100 115,100 115,230 55,230 55,100 0,100" fill={C.red} />
            </svg>
          </div>
        )}
        <Stamp text={props.badge} at={tQ + 4} style={{left: 1330, top: 200}} color={C.gold} size={90} rot={-7} />
        <Stamp text="RATE HIKE" at={tTo + 12} style={{left: 170, top: 250}} color={C.gold} size={80} rot={-6} />
      </Layer>
    </Camera>
  );
};
