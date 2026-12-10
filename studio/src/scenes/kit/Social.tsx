import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {cueFrame, ease, pop} from '../../lib/motion';
import {PaperBackdrop} from '../../lib/paper';
import {Camera, Layer} from '../../brand/Brand';
import {Highlight, Kicker, SceneProps} from '../common';
import {Portrait} from '../../lib/media';

/**
 * Social-media post recreation (Truth Social / X). Use ONLY the post's exact, sourced text and real date;
 * the card is labelled with the platform and "post recreated by HUGA News" so it never passes as a screenshot.
 * props: {kicker, platform, name, handle, date, text, photo, highlight?, cue?, verified?}
 */
export const Social: React.FC<SceneProps> = ({dur, words, props}) => {
  const f = useCurrentFrame();
  const t0 = cueFrame(words, props.cue, 4);
  const s = pop(f, t0, 30, 14);
  const text = props.text as string;
  const hl = props.highlight as string | undefined;
  const parts = hl && text.includes(hl) ? text.split(hl) : [text];
  const size = text.length > 180 ? 46 : text.length > 110 ? 54 : 62;
  return (
    <Camera dur={dur} from={1.0} to={1.07} drift={-12}>
      <PaperBackdrop tone={props.tone || 'navy'} />
      <Kicker text={props.kicker} />
      <Layer depth={0.7} dur={dur}>
        <div style={{position: 'absolute', left: 260, top: 260, width: 1400, transform: `scale(${s}) rotate(-1deg)`, transformOrigin: '50% 30%'}}>
          <div style={{background: '#FFFFFF', borderRadius: 22, padding: '38px 48px 30px', boxShadow: '0 22px 40px rgba(0,0,0,.45)', color: '#0F1419'}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
              <Portrait k={props.photo} size={110} ring="#E7E9EA" fallback={<div style={{width: 110, height: 110, borderRadius: 55, background: C.navy}} />} />
              <div style={{flex: 1}}>
                <div style={{fontFamily: F.body, fontWeight: 900, fontSize: 42, display: 'flex', alignItems: 'center', gap: 10}}>
                  {props.name}
                  {props.verified !== false && <span style={{display: 'inline-flex', width: 34, height: 34, borderRadius: 17, background: '#1D9BF0', color: '#fff', fontSize: 22, alignItems: 'center', justifyContent: 'center'}}>✓</span>}
                </div>
                <div style={{fontFamily: F.body, fontWeight: 600, fontSize: 30, color: '#536471'}}>{props.handle}</div>
              </div>
              <div style={{fontFamily: F.head, fontSize: 34, color: C.white, background: props.platformColor || '#5448EE', padding: '8px 18px 4px', borderRadius: 10, letterSpacing: 1.5}}>{props.platform}</div>
            </div>
            <div style={{fontFamily: F.body, fontWeight: 700, fontSize: size, lineHeight: 1.22, marginTop: 26}}>
              {parts.length === 2 ? (
                <>
                  {parts[0]}
                  <Highlight at={t0 + 18} dur={24}>{hl}</Highlight>
                  {parts[1]}
                </>
              ) : (
                text
              )}
            </div>
            <div style={{display: 'flex', justifyContent: 'space-between', marginTop: 26, borderTop: '2px solid #EFF3F4', paddingTop: 16, fontFamily: F.body, fontWeight: 600, fontSize: 26, color: '#536471'}}>
              <span>{props.date}</span>
              <span style={{opacity: ease(f, t0 + 10, t0 + 22, 0, 1)}}>Post recreated by HUGA News · text verbatim</span>
            </div>
          </div>
        </div>
      </Layer>
    </Camera>
  );
};
