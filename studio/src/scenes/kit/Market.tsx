import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {count, cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps} from '../common';
import {Logo} from '../../lib/media';

// illustrative shape only: rise to a peak, then a slide (labelled as an illustration on screen)
const PTS = [[0, 330], [90, 300], [180, 250], [270, 210], [360, 130], [430, 60], [500, 40], [570, 90], [640, 120], [710, 170], [780, 160], [850, 210], [920, 235]];

/** Stock reaction: day move on a ticket, then the drop from the year's peak bracketed on a paper chart. */
export const Market: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const tPct = cueFrame(words, props.pctCue, 30);
  const tLoss = cueFrame(words, props.lossCue, tPct + 60);
  const draw = ease(f, 4, 40, 0, 1);
  const n = Math.max(2, Math.ceil(PTS.length * draw));
  const d = PTS.slice(0, n).map((p, i) => `${i ? 'L' : 'M'}${p[0]} ${p[1]}`).join(' ');
  const pct = count(f, 0, props.pct, tPct + 2, 18);
  const br = ease(f, tLoss - 4, tLoss + 12, 0, 1);
  return (
    <Camera dur={dur} to={1.06} drift={12}>
      <PaperBackdrop tone="paper" />
      <Kicker text={props.kicker} color={C.navy} />
      <Layer depth={0.45} dur={dur}>
        <PaperPiece seed="chart" color={C.white} style={{left: 130, top: 250, width: 1100, height: 560, transform: `scale(${pop(f, 0, 30, 14)}) rotate(-1deg)`}} jag={0.6} shadow={1.2}>
          <div style={{position: 'absolute', left: 40, top: 20, display: 'flex', alignItems: 'center', gap: 18}}>
            <Logo k="nvidia_logo" h={60} pad={6} />
            <div style={{fontFamily: F.head, fontSize: 44, color: C.navy, letterSpacing: 2}}>NVDA · 2026</div>
          </div>
          <div style={{position: 'absolute', right: 40, top: 34, fontFamily: F.type, fontSize: 20, color: C.ink, opacity: 0.6}}>illustration</div>
          <svg style={{position: 'absolute', left: 70, top: 110}} width="960" height="400" viewBox="0 0 960 400">
            {[80, 160, 240, 320].map((y) => <line key={y} x1="0" x2="940" y1={y} y2={y} stroke="#E3E0D8" strokeWidth="2" />)}
            <path d={d} fill="none" stroke={C.navy} strokeWidth="12" strokeLinejoin="round" strokeLinecap="round" />
            {br > 0 && (
              <g opacity={br}>
                <line x1="500" x2="960" y1="40" y2="40" stroke={C.red} strokeWidth="4" strokeDasharray="12 8" />
                <line x1="940" x2="940" y1="40" y2={40 + 195 * br} stroke={C.red} strokeWidth="8" />
                <circle cx="500" cy="40" r="12" fill={C.gold} stroke={C.navy} strokeWidth="4" />
                <text x="500" y="22" textAnchor="middle" fontFamily="Anton" fontSize="28" fill={C.navy}>PEAK</text>
              </g>
            )}
          </svg>
        </PaperPiece>
      </Layer>
      <Layer depth={0.9} dur={dur}>
        {f >= tPct - 3 && (
          <PaperPiece seed="tick" color={C.red} style={{left: 1290, top: 250, width: 500, transform: `scale(${pop(f, tPct - 3)}) rotate(3deg)`}} jag={1.2} shadow={1.4}>
            <div style={{padding: '22px 34px', color: C.white}}>
              <div style={{fontFamily: F.head, fontSize: 40, letterSpacing: 2}}>THURSDAY</div>
              <div style={{fontFamily: F.head, fontSize: 140, lineHeight: 1, whiteSpace: 'nowrap'}}><span style={{fontSize: 90}}>▼</span> {Math.abs(pct).toFixed(1)}%</div>
            </div>
          </PaperPiece>
        )}
        {f >= tLoss - 4 && (
          <PaperPiece seed="loss" color={C.gold} style={{left: 1250, top: 590, width: 560, transform: `scale(${pop(f, tLoss - 4)}) rotate(-3deg)`}} jag={1.6} shadow={1.4}>
            <div style={{padding: '18px 30px', color: C.ink}}>
              <div style={{fontFamily: F.head, fontSize: 100, lineHeight: 1}}>$1 TRILLION+</div>
              <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 32}}>market value lost from this year's peak</div>
            </div>
          </PaperPiece>
        )}
      </Layer>
    </Camera>
  );
};
