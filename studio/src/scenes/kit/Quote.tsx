import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {FPS} from '../../theme';
import {cueFrame, ease, phraseIndex, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {Portrait} from '../../lib/media';

/** Pull-quote: the quoted words appear on the paper exactly as the narrator speaks them. */
export const Quote: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const qWords = (props.quote as string).split(/\s+/);
  const qi = phraseIndex(words, props.quote);
  const qStart = qi >= 0 ? Math.round(words[qi].start * FPS) : Math.round(dur * 0.35);
  const wordAt = (k: number) => (qi >= 0 && words[qi + k] ? Math.round(words[qi + k].start * FPS) : qStart + k * 9);
  const notes = (props.notes || []) as {cue: string; text: string}[];
  const cardIn = pop(f, qStart - 14, 30, 14);
  const introOut = ease(f, qStart - 14, qStart - 2, 1, 0);
  return (
    <Camera dur={dur} to={1.06} drift={10}>
      <PaperBackdrop tone="paper" />
      <Kicker text={props.kicker} color={C.navy} />
      {/* before the quote: speaker card and any notes */}
      {introOut > 0 && (
        <Layer depth={0.6} dur={dur}>
          <div style={{opacity: introOut, transform: `scale(${0.9 + introOut * 0.1})`, position: 'absolute', inset: 0}}>
            <PaperPiece seed={'spk' + props.kicker} color={C.navy} style={{left: 460, top: 290, width: 1000, transform: `scale(${pop(f, 2)}) rotate(-1.5deg)`}} jag={0.8} shadow={1.3}>
              <div style={{padding: '30px 40px', display: 'flex', alignItems: 'center', gap: 30}}>
                <Portrait k={props.photo || 'jensen_huang'} size={190} />
                <div>
                  <div style={{fontFamily: F.head, fontSize: 96, color: C.white, lineHeight: 1}}>{props.speaker}</div>
                  <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 32, color: C.gold, marginTop: 10}}>{props.role}</div>
                </div>
              </div>
            </PaperPiece>
            {notes.map((n, i) => {
              const t = cueFrame(words, n.cue, 30);
              if (f < t - 3) return null;
              return (
                <PaperPiece key={i} seed={'note' + i} color={C.white} style={{left: 420, top: 560 + i * 110, width: 1080, transform: `scale(${pop(f, t - 3)}) rotate(1deg)`}} jag={0.7}>
                  <div style={{padding: '18px 30px', fontFamily: F.body, fontWeight: 800, fontSize: 38, color: C.ink, display: 'flex', gap: 18, alignItems: 'center'}}>
                    <span style={{color: C.green, fontSize: 46}}>✓</span>
                    {n.text}
                  </div>
                </PaperPiece>
              );
            })}
          </div>
        </Layer>
      )}
      {f >= qStart - 14 && (
        <Layer depth={0.8} dur={dur}>
          <PaperPiece seed={'q' + props.kicker} color={C.white} style={{left: 210, top: 250, width: 1500, height: 520, transform: `scale(${cardIn}) rotate(-1deg)`}} jag={0.6} shadow={1.5}>
            <div style={{position: 'absolute', left: 40, top: -30, fontFamily: F.head, fontSize: 260, color: C.red, lineHeight: 1}}>“</div>
            <div style={{padding: '90px 110px 0 150px', fontFamily: F.body, fontWeight: 900, fontSize: Math.min(qWords.length > 10 ? 64 : 76, 76 * Math.sqrt(78 / Math.max(78, (props.quote as string).length))), lineHeight: 1.2, color: C.navy}}>
              {qWords.map((w, k) => {
                const t = wordAt(k);
                const o = ease(f, t - 3, t + 3, 0.12, 1);
                const y = ease(f, t - 3, t + 5, 14, 0);
                return (
                  <span key={k} style={{display: 'inline-block', opacity: o, transform: `translateY(${y}px)`, marginRight: 18}}>{w}</span>
                );
              })}
            </div>
            <div style={{position: 'absolute', left: 150, bottom: 40, display: 'flex', alignItems: 'center', gap: 18, opacity: ease(f, qStart, qStart + 12, 0, 1)}}>
              <Portrait k={props.photo || 'jensen_huang'} size={84} ring={C.red} />
              <div style={{fontFamily: F.head, fontSize: 40, color: C.navy, letterSpacing: 2}}>{props.speaker}</div>
              <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 28, color: C.ink}}>· {props.role}</div>
            </div>
          </PaperPiece>
        </Layer>
      )}
    </Camera>
  );
};
