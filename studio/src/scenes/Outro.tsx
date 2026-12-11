import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../theme';
import {pop, wordFrame} from '../lib/motion';
import {PaperBackdrop, PaperPiece} from '../lib/paper';
import {Camera} from '../brand/Brand';
import {SceneProps} from './common';

export const Outro: React.FC<SceneProps & {sources: {label: string}[]; credits?: string[]}> = ({dur, words, sources, credits}) => {
  const f = useCurrentFrame();
  const tSub = wordFrame(words, /subscribe/, 40);
  const press = f > tSub + 10 && f < tSub + 16 ? 0.92 : 1;
  const subbed = f >= tSub + 13;
  return (
    <Camera dur={dur} from={1.05} to={1}>
      <PaperBackdrop tone="red" />
      <div style={{position: 'absolute', left: 0, right: 0, top: 260, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, 0)})`}}>
        <div style={{display: 'flex', filter: 'drop-shadow(0 12px 16px rgba(0,0,0,.45))'}}>
          <div style={{background: C.white, color: C.navy, fontFamily: F.head, fontSize: 190, lineHeight: 1, padding: '18px 40px 6px'}}>HUGA</div>
          <div style={{display: 'flex', flexDirection: 'column'}}>
            <div style={{flex: 1, background: C.red, color: C.white, fontFamily: F.head, fontSize: 92, padding: '6px 30px', border: `4px solid ${C.white}`}}>NEWS</div>
            <div style={{flex: 1, background: C.navy, color: C.white, fontFamily: F.head, fontSize: 92, padding: '6px 30px'}}>USA</div>
          </div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 600, textAlign: 'center', fontFamily: F.body, fontWeight: 800, fontSize: 34, color: C.white, letterSpacing: 8}}>TRUSTED · INFORMED · UNITED</div>
      {f >= tSub - 4 && (
        <div style={{position: 'absolute', left: 0, right: 0, top: 680, display: 'flex', justifyContent: 'center', transform: `scale(${pop(f, tSub - 4) * press})`}}>
          <PaperPiece seed="sub" color={subbed ? '#555' : C.white} style={{position: 'relative'}} jag={1.5}>
            <div style={{fontFamily: F.head, fontSize: 70, color: subbed ? C.white : C.red, padding: '12px 60px 6px', letterSpacing: 3}}>{subbed ? 'SUBSCRIBED ✓' : 'SUBSCRIBE'}</div>
          </PaperPiece>
        </div>
      )}
      <div style={{position: 'absolute', left: 60, right: 60, bottom: 30, fontFamily: F.body, fontSize: 20, color: 'rgba(255,255,255,.85)', textAlign: 'center'}}>
        Sources: {sources.map((s) => s.label).join(' · ')}
        {credits && credits.length > 0 && <div style={{fontSize: 16, marginTop: 4, opacity: 0.8}}>{credits.join(' · ')}</div>}
      </div>
    </Camera>
  );
};
