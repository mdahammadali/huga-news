import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps, Stamp} from '../common';
import {Chip, NameFigure} from './art';

/** Allegation map. Phase A: company → chips → China. Phase B: the people, and the reported link. */
export const Network: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const c = props.cues;
  const tCo = cueFrame(words, c.company, 6);
  const tProbe = cueFrame(words, c.probe, tCo + 30);
  const tFlow = cueFrame(words, c.flow, tProbe + 20);
  const tAlice = cueFrame(words, c.alice, tFlow + 80);
  const tLink = cueFrame(words, c.link, tAlice + 30);
  const tRep = cueFrame(words, c.reports, tLink + 40);
  const tDen = cueFrame(words, c.denies, tRep + 40);
  // phase A shrinks into the top band when the people arrive
  const shrink = ease(f, tAlice - 10, tAlice + 8, 0, 1);
  const gA = `translate(${shrink * 330}px, ${shrink * -70}px) scale(${1 - shrink * 0.45})`;
  const draw = ease(f, tFlow - 4, tFlow + 22, 0, 1);
  const pathLen = 760;
  const link = ease(f, tLink, tLink + 16, 0, 1);
  return (
    <Camera dur={dur} to={1.05} drift={12}>
      <PaperBackdrop tone="navy" />
      <Kicker text={f < tAlice - 10 ? 'THE CHIP PROBE' : 'THE CONNECTION'} />
      <Layer depth={0.4} dur={dur}>
        <div style={{position: 'absolute', inset: 0, transform: gA, transformOrigin: '50% 30%'}}>
          {/* company */}
          <PaperPiece seed="mega" color={C.paper} style={{left: 170, top: 330, width: 470, height: 270, transform: `scale(${pop(f, tCo - 3)}) rotate(-2deg)`}} jag={0.9} shadow={1.3}>
            <div style={{padding: '30px 34px'}}>
              <div style={{fontFamily: F.type, fontSize: 24, color: C.red, letterSpacing: 4}}>SINGAPORE</div>
              <div style={{fontFamily: F.head, fontSize: 96, color: C.navy, lineHeight: 1.05}}>MEGASPEED</div>
              <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 28, color: C.ink}}>Nvidia chip buyer</div>
            </div>
          </PaperPiece>
          {/* China */}
          {f >= tFlow - 6 && (
            <PaperPiece seed="cn" color={C.red} style={{left: 1290, top: 330, width: 420, height: 270, transform: `scale(${pop(f, tFlow + 10)}) rotate(2deg)`}} jag={1.6} shadow={1.3}>
              <div style={{padding: '40px 34px', textAlign: 'center'}}>
                <div style={{fontFamily: F.head, fontSize: 120, color: C.white, lineHeight: 1}}>CHINA</div>
                <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 28, color: C.white, opacity: 0.9}}>top AI chips restricted by U.S. rules</div>
              </div>
            </PaperPiece>
          )}
          {/* route */}
          <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width="1920" height="1080">
            <path id="route" d="M640 470 C 830 330, 1100 330, 1290 470" fill="none" stroke={C.gold} strokeWidth="10" strokeDasharray="26 18"
              strokeDashoffset={-f * 2} style={{clipPath: `inset(0 ${(1 - draw) * 100}% 0 0)`}} />
          </svg>
          {f >= tFlow &&
            [0, 1, 2].map((k) => {
              const p = ((f - tFlow - k * 14) / 50) % 1;
              if (f - tFlow - k * 14 < 0) return null;
              const x = 640 + p * 650;
              const y = 470 - Math.sin(p * Math.PI) * 105;
              return (
                <div key={k} style={{position: 'absolute', left: x - 40, top: y - 40, opacity: Math.min(1, Math.sin(p * Math.PI) * 3)}}>
                  <Chip size={80} />
                </div>
              );
            })}
          {f >= tFlow + 6 && (
            <div style={{position: 'absolute', left: 870, top: 270, transform: `scale(${pop(f, tFlow + 6)}) rotate(-3deg)`, background: C.white, color: C.red, fontFamily: F.head, fontSize: 42, padding: '4px 18px', letterSpacing: 3, boxShadow: '0 5px 10px rgba(0,0,0,.35)'}}>
              ALLEGED
            </div>
          )}
          <Stamp text="UNDER U.S. INVESTIGATION" at={tProbe - 2} style={{left: 150, top: 620}} color={C.gold} size={52} rot={-4} />
        </div>
      </Layer>
      <Layer depth={0.85} dur={dur}>
        {f >= tAlice - 4 && (
          <div style={{position: 'absolute', left: 250, top: 470}}>
            <NameFigure name="ALICE HUANG" role="Senior executive, Megaspeed" color={C.paperDark} at={tAlice - 4} size={130} />
          </div>
        )}
        {f >= tLink - 4 && (
          <>
            <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width="1920" height="1080">
              <line x1="700" y1="600" x2={700 + 520 * link} y2="600" stroke={C.white} strokeWidth="6" strokeDasharray="14 10" />
            </svg>
            <div style={{position: 'absolute', left: 760, top: 545, opacity: link, fontFamily: F.head, fontSize: 36, color: C.white, letterSpacing: 2}}>PAST RELATIONSHIP</div>
            <div style={{position: 'absolute', left: 1240, top: 470}}>
              <NameFigure name="JENSEN HUANG" role="CEO, Nvidia" color={C.white} at={tLink - 2} size={130} photo="jensen_huang" />
            </div>
          </>
        )}
        {f >= tRep - 3 && (
          <PaperPiece seed="rep" color={C.gold} style={{left: 130, top: 730, transform: `scale(${pop(f, tRep - 3)}) rotate(-2deg)`}} jag={1.4}>
            <div style={{padding: '8px 20px 4px', fontFamily: F.head, fontSize: 34, color: C.ink, letterSpacing: 1}}>REPORTEDLY LINKED TO CHINESE INTELLIGENCE</div>
          </PaperPiece>
        )}
        <Stamp text="CHINA REJECTS CLAIM" at={tDen - 2} style={{left: 1180, top: 760}} color={C.red} size={50} rot={4} />
      </Layer>
    </Camera>
  );
};
