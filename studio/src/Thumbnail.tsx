import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, F, fontCss} from './theme';
import {useManifest} from './BroadcastVideo';

/** YouTube thumbnail (1280x720) for the Jensen Huang Senate story. Licensed media only (manifest). */
export const JensenThumb: React.FC = () => {
  const id = 'jensen-senate-dec-2026';
  const m = useManifest(id);
  if (!m) return null;
  const url = (k: string) => (m[k] ? staticFile(`${id}/media/${m[k].file}`) : null);
  const bg = url('senate_hearing') || url('us_capitol');
  const jensen = url('jensen_huang');
  const warren = url('elizabeth_warren');
  const logo = url('nvidia_logo');
  const stroke = '0 0 2px #000, 4px 4px 0 #000, 0 6px 18px rgba(0,0,0,.8)';
  return (
    <AbsoluteFill style={{background: C.navyDeep, fontFamily: F.head, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      {bg && <Img src={bg} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(2px) brightness(.45) saturate(.8)'}} />}
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${C.navyDeep}F2 0%, ${C.navyDeep}CC 45%, transparent 75%)`}} />
      {jensen && (
        <div style={{position: 'absolute', right: 0, top: 0, width: 560, height: 720,
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)'}}>
          <Img src={jensen} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 18%'}} />
        </div>
      )}
      {/* top badges */}
      <div style={{position: 'absolute', left: 40, top: 36, display: 'flex', gap: 16, alignItems: 'center'}}>
        <div style={{background: C.red, color: C.white, fontSize: 40, padding: '6px 20px', letterSpacing: 2, boxShadow: '0 4px 12px rgba(0,0,0,.5)'}}>SENATE HEARING</div>
        {logo && <div style={{background: C.white, height: 62, padding: 8, display: 'flex', alignItems: 'center', borderRadius: 6}}><Img src={logo} style={{height: 46}} /></div>}
      </div>
      {/* two-line headline */}
      <div style={{position: 'absolute', left: 40, top: 128, width: 800, lineHeight: 0.98, textTransform: 'uppercase'}}>
        <div style={{color: C.white, fontSize: 118, textShadow: stroke}}>NVIDIA CEO</div>
        <div style={{color: C.white, fontSize: 118, textShadow: stroke}}>GRILLED</div>
        <div style={{color: C.gold, fontSize: 104, textShadow: stroke}}>CHIPS TO CHINA?</div>
      </div>
      {/* real, attributed quote */}
      <div style={{position: 'absolute', left: 40, bottom: 44, display: 'flex', alignItems: 'center', gap: 18}}>
        {warren && <div style={{width: 128, height: 128, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${C.white}`, boxShadow: '0 6px 16px rgba(0,0,0,.6)'}}>
          <Img src={warren} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%'}} /></div>}
        <div>
          <div style={{background: C.white, color: C.red, fontSize: 64, padding: '2px 18px', boxShadow: '0 6px 16px rgba(0,0,0,.6)'}}>“YOU LIED…”</div>
          <div style={{color: C.white, fontFamily: F.body, fontWeight: 800, fontSize: 24, marginTop: 6, textShadow: '0 2px 6px #000'}}>SEN. ELIZABETH WARREN</div>
        </div>
      </div>
      {/* flag strip */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: `linear-gradient(90deg, ${C.red} 0 33%, ${C.white} 33% 66%, #1F4FB8 66%)`}} />
    </AbsoluteFill>
  );
};
