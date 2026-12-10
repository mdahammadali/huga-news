import React from 'react';
import {OffthreadVideo, staticFile, useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {count, cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop, PaperPiece} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Kicker, SceneProps, Stamp} from '../common';
import {Capitol} from './art';
import {Logo, Portrait} from '../../lib/media';

/** Opening: Capitol footage in a torn paper print, a nameplate on the name, an hours clock on the number. */
export const Hearing: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const c = props.cues || {};
  const tSen = cueFrame(words, c.senate, 30);
  const tName = cueFrame(words, c.name, tSen + 40);
  const tHrs = cueFrame(words, c.hours, tName + 30);
  const printIn = pop(f, 0, 30, 14);
  const plateIn = pop(f, tName - 3);
  const hrs = count(f, 0, props.hours, tHrs - 2, 20);
  const sweep = ease(f, tHrs - 2, tHrs + 40, 0, 360 * props.hours);
  return (
    <Camera dur={dur} to={1.08}>
      <PaperBackdrop tone="navy" />
      <Kicker text={props.kicker} />
      <Layer depth={0.35} dur={dur}>
        <PaperPiece seed="print" color={C.white} style={{left: 130, top: 250, width: 980, height: 600, transform: `translateY(${(1 - printIn) * 700}px) rotate(-2.5deg)`}} jag={0.8} shadow={1.4}>
          <div style={{position: 'absolute', inset: 22, overflow: 'hidden', background: C.navyDeep}}>
            {props.video ? (
              <OffthreadVideo src={staticFile(props.video)} muted style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'saturate(.85) contrast(1.05)'}} />
            ) : (
              <div style={{position: 'absolute', left: 90, top: 70}}><Capitol w={760} /></div>
            )}
            <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(6,18,42,0) 55%, rgba(6,18,42,.55))'}} />
          </div>
        </PaperPiece>
        <Stamp text="U.S. SENATE" at={tSen - 2} style={{left: 640, top: 700}} color={C.red} size={72} rot={-7} />
      </Layer>
      <Layer depth={0.9} dur={dur}>
        {f >= tName - 3 && (
          <div style={{position: 'absolute', left: 1110, top: 290, transform: `translateX(${(1 - plateIn) * 500}px) rotate(2deg)`}}>
            <PaperPiece seed="plate" color={C.paper} style={{position: 'relative', width: 700}} jag={0.8} shadow={1.4}>
              <div style={{padding: '28px 36px 22px', display: 'flex', gap: 26, alignItems: 'center'}}>
                <Portrait k="jensen_huang" size={170} />
                <div>
                <div style={{fontFamily: F.type, fontSize: 24, color: C.red, letterSpacing: 4}}>TESTIFYING</div>
                <div style={{fontFamily: F.head, fontSize: 74, lineHeight: 1, color: C.navy, marginTop: 6, whiteSpace: 'nowrap'}}>{props.name}</div>
                <div style={{height: 6, width: ease(f, tName + 6, tName + 22, 0, 100) + '%', background: C.red, margin: '12px 0'}} />
                <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
                  <div style={{fontFamily: F.body, fontWeight: 800, fontSize: 36, color: C.ink}}>{props.role}</div>
                  <Logo k="nvidia_logo" h={52} pad={8} />
                </div>
                </div>
              </div>
            </PaperPiece>
          </div>
        )}
        {f >= tHrs - 4 && (
          <div style={{position: 'absolute', left: 1260, top: 610, display: 'flex', alignItems: 'center', gap: 26, transform: `scale(${pop(f, tHrs - 4)})`}}>
            <svg width="150" height="150" viewBox="0 0 100 100" style={{filter: 'drop-shadow(4px 8px 6px rgba(0,0,0,.45))'}}>
              <circle cx="50" cy="50" r="46" fill={C.white} />
              <circle cx="50" cy="50" r="40" fill="none" stroke={C.navy} strokeWidth="3" strokeDasharray="2 8.47" />
              <line x1="50" y1="50" x2="50" y2="18" stroke={C.red} strokeWidth="6" strokeLinecap="round" transform={`rotate(${sweep} 50 50)`} />
              <circle cx="50" cy="50" r="6" fill={C.navy} />
            </svg>
            <div style={{fontFamily: F.head, color: C.white, lineHeight: 0.95}}>
              <div style={{fontSize: 130}}>{Math.round(hrs)}+</div>
              <div style={{fontSize: 44, letterSpacing: 3, color: C.gold}}>HOURS</div>
            </div>
          </div>
        )}
      </Layer>
    </Camera>
  );
};
