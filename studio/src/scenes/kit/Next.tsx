import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {Capitol} from './art';
import {Portrait} from '../../lib/media';

type Card = {cue: string; date: string; title: string; sub: string};

/** What's next: dated calendar cards, the Capitol turning blue in January, then a closing quote. */
export const Next: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const cards = props.cards as Card[];
  const ts = cards.map((c, i) => cueFrame(words, c.cue, 30 + i * 80));
  const q = props.quote as {cue: string; text: string; by: string} | undefined;
  const tQ = q ? cueFrame(words, q.cue, dur - 60) : 1e9;
  const out = ease(f, tQ - 10, tQ + 2, 1, 0); // cards step back for the quote
  const blue = ease(f, ts[1] ?? 1e9, (ts[1] ?? 1e9) + 14, 0, 1);
  const dome = blue > 0.5 ? '#2A55A8' : C.paper;
  return (
    <Camera dur={dur} to={1.06} drift={12}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      {/* the Capitol and its label belong to one story only: opt in with props.capitol (and props.capitolLabel) */}
      {props.capitol && <Layer depth={0.3} dur={dur}>
        <div style={{position: 'absolute', left: 1080, top: 380, opacity: 0.35 + 0.65 * out, transform: `scale(${pop(f, 0, 30, 14)})`}}>
          <Capitol w={720} tint={dome} />
          {blue > 0 && (
            <div style={{position: 'absolute', left: 0, right: 0, top: -70, textAlign: 'center', opacity: blue * out, fontFamily: F.head, fontSize: 42, color: C.white, letterSpacing: 3}}>{props.capitolLabel}</div>
          )}
        </div>
      </Layer>}
      <Layer depth={0.75} dur={dur}>
        <div style={{opacity: out, position: 'absolute', inset: 0}}>
          {cards.map((c, i) => {
            const t = ts[i];
            if (f < t - 3) return null;
            return (
              <PaperPiece key={i} seed={'cal' + i} color={C.paper} style={{left: (props.capitol ? 140 : 340) + i * 60, top: (cards.length > 2 ? 310 : 260) + i * (cards.length > 2 ? 205 : 270), width: props.capitol ? 820 : 1080, transform: `scale(${pop(f, t - 3)}) rotate(${i ? 1.5 : -2}deg)`}} jag={0.7} shadow={1.3}>
                <div style={{display: 'flex'}}>
                  <div style={{background: i ? '#2A55A8' : C.red, color: C.white, fontFamily: F.head, fontSize: 52, padding: '26px 26px', width: props.capitol ? 250 : 320, textAlign: 'center', lineHeight: 1}}>{c.date}</div>
                  <div style={{padding: '22px 30px'}}>
                    <div style={{fontFamily: F.head, fontSize: 58, color: C.navy, lineHeight: 1}}>{c.title}</div>
                    <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 28, color: C.ink, marginTop: 8}}>{c.sub}</div>
                  </div>
                </div>
              </PaperPiece>
            );
          })}
        </div>
        {q && f >= tQ - 6 && (
          <PaperPiece seed="sq" color={C.white} style={{left: 330, top: 330, width: 1260, transform: `scale(${pop(f, tQ - 6)}) rotate(-1.5deg)`}} jag={0.7} shadow={1.6}>
            <div style={{padding: '40px 50px', display: 'flex', alignItems: 'center', gap: 36}}>
              <Portrait k={(q as any).photo || ''} size={220} ring={C.navy} />
              <div>
                <div style={{fontFamily: F.head, fontSize: 110, color: C.navy, lineHeight: 1}}>“{q.text}”</div>
                <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 32, color: C.red, marginTop: 18}}>— {q.by}</div>
              </div>
            </div>
          </PaperPiece>
        )}
      </Layer>
    </Camera>
  );
};
