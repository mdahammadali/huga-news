import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps, Stamp} from '../common';

type Ev = {cue: string; date: string; label: string};

/** Paper-strip timeline: each date drops in when it is spoken; the latest one is lifted and lit. */
export const Timeline: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const evs = props.events as Ev[];
  const times = evs.map((e, i) => cueFrame(words, e.cue, 20 + i * 50));
  const last = times[times.length - 1];
  const active = times.reduce((a, t, i) => (f >= t - 2 ? i : a), -1);
  const lineW = ease(f, 0, 24, 0, 100);
  const gap = 1640 / evs.length;
  const tStamp = props.stamp ? cueFrame(words, props.stamp.cue, -1) : -1;

  const shown = (i: number) => f >= times[i] - 3;
  return (
    <Camera dur={dur} to={1.05} drift={14}>
      <PaperBackdrop tone="paper" />
      <Kicker text={props.kicker} color={C.navy} />
      <Layer depth={0.5} dur={dur}>
        <div style={{position: 'absolute', left: 140, top: 560, width: `${(1640 * lineW) / 100}px`, height: 14, background: C.navy, borderRadius: 7, boxShadow: '0 5px 8px rgba(0,0,0,.25)'}} />
        {evs.map((e, i) => {
          if (!shown(i)) return null;
          const t = times[i];
          const s = pop(f, t - 3);
          const on = i === active;
          const x = 140 + gap * i + gap / 2 - 160;
          const lift = on ? ease(f, t - 3, t + 6, 0, -26) : ease(f, times[i + 1] ?? last, (times[i + 1] ?? last) + 8, -26, 0);
          const red = i === 1;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: 290 + lift, width: 340, transform: `translateY(${(1 - s) * -400}px)`, opacity: on || f < (times[i + 1] ?? 1e9) ? 1 : 0.7}}>
              <PaperPiece seed={'ev' + i} color={on ? (red ? C.red : C.navy) : C.white} style={{position: 'relative', height: 200}} jag={1} shadow={on ? 1.5 : 0.8}>
                <div style={{padding: '22px 20px', textAlign: 'center'}}>
                  <div style={{fontFamily: F.head, whiteSpace: 'nowrap', fontSize: Math.min(64, 560 / e.date.length), color: on ? C.white : C.navy, lineHeight: 1}}>{e.date}</div>
                  <div style={{fontFamily: F.body, fontWeight: 800, fontSize: e.label.length > 18 ? 27 : 32, lineHeight: 1.15, color: on ? C.white : C.ink, marginTop: 14}}>{e.label}</div>
                </div>
              </PaperPiece>
              <div style={{position: 'absolute', left: 148, top: 232 - lift, width: 24, height: 24, borderRadius: 12, background: on ? C.red : C.navy, border: `5px solid ${C.white}`, boxShadow: '0 3px 6px rgba(0,0,0,.3)'}} />
            </div>
          );
        })}
      </Layer>
      <Layer depth={0.9} dur={dur}>
        {tStamp > 0 && <Stamp text={props.stamp.text} at={tStamp - 2} style={{left: 1040, top: 660}} color={C.red} size={70} rot={-5} />}
      </Layer>
    </Camera>
  );
};
