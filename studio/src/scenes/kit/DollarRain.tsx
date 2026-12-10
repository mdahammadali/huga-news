import React from 'react';
import {random, useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';

/** Paper dollar bills drifting down in the background. */
export const DollarRain: React.FC<{count?: number; opacity?: number}> = ({count = 14, opacity = 0.5}) => {
  const f = useCurrentFrame();
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden', opacity}}>
      {Array.from({length: count}).map((_, i) => {
        const r = random('bill' + i);
        const speed = 2 + r * 2.5;
        const y = ((f * speed + r * 1400) % 1400) - 200;
        const x = random('bx' + i) * 1920;
        const rot = Math.sin((f + i * 20) / 18) * 25 + r * 60;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 150, height: 66, background: '#8DB48A', border: '4px solid #5E8C5B', transform: `rotate(${rot}deg)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.head, fontSize: 40, color: '#2F5A2D', boxShadow: '4px 6px 6px rgba(0,0,0,.3)'}}>
            $
          </div>
        );
      })}
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(circle, transparent 30%, ${C.navyDeep}55 100%)`}} />
    </div>
  );
};
