import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, staticFile} from 'remotion';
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

type ThumbSpec = {
  style?: 'story' | 'faces'; bg?: string; left?: string; right?: string; leftFocus?: string; rightFocus?: string; badge?: string;
  lines: {text: string; color?: string; size?: number}[];
  quote?: {text: string; by: string; photo?: string};
};

/** Generic YouTube thumbnail (1280x720) driven by script.json "thumbnail": real photos from the story's media manifest. */
export const StoryThumb: React.FC<{id: string; spec: ThumbSpec}> = ({id, spec}) => {
  const m = useManifest(id);
  if (!m) return null;
  if (spec.style === 'faces') return <FacesThumb id={id} spec={spec} m={m} />;
  const url = (k?: string) => (k && m[k] ? staticFile(`${id}/media/${m[k].file}`) : null);
  const bg = url(spec.bg);
  const right = url(spec.right);
  const qp = url(spec.quote?.photo);
  const stroke = '0 0 2px #000, 4px 4px 0 #000, 0 6px 18px rgba(0,0,0,.8)';
  const col = (c?: string) => (c && (C as any)[c]) || c || C.white;
  return (
    <AbsoluteFill style={{background: C.navyDeep, fontFamily: F.head, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      {bg && (/\.(mp4|webm|mov)$/i.test(bg)
        // b-roll as background: take a still from 2 s in (Img cannot load a video file)
        ? <OffthreadVideo src={bg} muted startFrom={60} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(2px) brightness(.45) saturate(.8)'}} />
        : <Img src={bg} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'blur(2px) brightness(.45) saturate(.8)'}} />)}
      <AbsoluteFill style={{background: `linear-gradient(90deg, ${C.navyDeep}F2 0%, ${C.navyDeep}CC 45%, transparent 75%)`}} />
      {right && (
        <div style={{position: 'absolute', right: 0, top: 0, width: 560, height: 720,
          WebkitMaskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)', maskImage: 'linear-gradient(90deg, transparent 0%, #000 22%)'}}>
          <Img src={right} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: spec.rightFocus || '50% 18%'}} />
        </div>
      )}
      <div style={{position: 'absolute', left: 40, top: 36, background: C.red, color: C.white, fontSize: 40, padding: '6px 20px', letterSpacing: 2, boxShadow: '0 4px 12px rgba(0,0,0,.5)'}}>{spec.badge}</div>
      <div style={{position: 'absolute', left: 40, top: 128, width: 820, lineHeight: 0.98, textTransform: 'uppercase'}}>
        {spec.lines.map((l, i) => (
          <div key={i} style={{color: col(l.color), fontSize: l.size || 112, textShadow: stroke}}>{l.text}</div>
        ))}
      </div>
      {spec.quote && (
        <div style={{position: 'absolute', left: 40, bottom: 44, display: 'flex', alignItems: 'center', gap: 18}}>
          {qp && <div style={{width: 128, height: 128, borderRadius: '50%', overflow: 'hidden', border: `6px solid ${C.white}`, boxShadow: '0 6px 16px rgba(0,0,0,.6)'}}>
            <Img src={qp} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 20%'}} /></div>}
          <div>
            <div style={{background: C.white, color: C.red, fontSize: 52, padding: '2px 18px', boxShadow: '0 6px 16px rgba(0,0,0,.6)'}}>{spec.quote.text}</div>
            <div style={{color: C.white, fontFamily: F.body, fontWeight: 800, fontSize: 24, marginTop: 6, textShadow: '0 2px 6px #000'}}>{spec.quote.by}</div>
          </div>
        </div>
      )}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 14, background: `linear-gradient(90deg, ${C.red} 0 33%, ${C.white} 33% 66%, #1F4FB8 66%)`}} />
    </AbsoluteFill>
  );
};

/** High-CTR face thumbnail: two real leader photos at the edges, two or three huge words between and below them. */
const FacesThumb: React.FC<{id: string; spec: ThumbSpec; m: Record<string, {file: string}>}> = ({id, spec, m}) => {
  const url = (k?: string) => (k && m[k] ? staticFile(`${id}/media/${m[k].file}`) : null);
  const bg = url(spec.bg);
  const full: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(.62) saturate(1.25)'};
  const face = (k: string | undefined, side: 'left' | 'right', focus?: string) => {
    const u = url(k);
    if (!u) return null;
    const mask = `linear-gradient(${side === 'left' ? 270 : 90}deg, transparent 0%, #000 22%)`;
    return <Img src={u} style={{position: 'absolute', [side]: 0, top: 0, width: 590, height: 720, objectFit: 'cover', objectPosition: focus || '50% 15%', filter: 'contrast(1.08) saturate(1.12)', WebkitMaskImage: mask, maskImage: mask}} />;
  };
  // One line along the bottom, as big as it fits, so the words never cover a face.
  const fit = Math.min(210, 1180 / (spec.lines.map((l) => l.text).join(' ').length * 0.43));
  return (
    <AbsoluteFill style={{background: C.navyDeep, fontFamily: F.head, overflow: 'hidden'}}>
      <style>{fontCss}</style>
      {bg && (/\.(mp4|webm|mov)$/i.test(bg) ? <OffthreadVideo src={bg} muted startFrom={60} style={full} /> : <Img src={bg} style={full} />)}
      {face(spec.left, 'left', spec.leftFocus)}
      {face(spec.right, 'right', spec.rightFocus)}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0) 45%, rgba(0,0,0,.82) 100%)'}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 28, display: 'flex', justifyContent: 'center'}}>
        <div style={{background: C.white, color: C.navy, fontSize: 48, lineHeight: 1, padding: '9px 14px 4px'}}>HUGA</div>
        <div style={{background: C.red, color: C.white, fontSize: 48, lineHeight: 1, padding: '9px 14px 4px'}}>NEWS</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 18, textAlign: 'center', whiteSpace: 'nowrap', lineHeight: 1.02}}>
        {spec.lines.map((l, i) => (
          <div key={i} style={{display: 'inline-block', margin: '0 16px', color: (C as any)[l.color || 'white'] || l.color, fontSize: fit, WebkitTextStroke: '16px #000', paintOrder: 'stroke fill', filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.7))'}}>{l.text}</div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
