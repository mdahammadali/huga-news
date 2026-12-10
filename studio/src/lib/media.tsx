import React, {createContext, useContext} from 'react';
import {Img} from 'remotion';

/** Licensed story media (public/<id>/media/manifest.json), looked up by key. Null when missing. */
export const MediaCtx = createContext<(key: string) => string | null>(() => null);
export const useMediaUrl = (key?: string) => {
  const get = useContext(MediaCtx);
  return key ? get(key) : null;
};

/** Round portrait cut-out with a white rim; renders `fallback` when the photo isn't available. */
export const Portrait: React.FC<{k: string; size: number; fallback?: React.ReactNode; ring?: string; focus?: string}> = ({k, size, fallback = null, ring = '#FFFFFF', focus = '50% 22%'}) => {
  const url = useMediaUrl(k);
  if (!url) return <>{fallback}</>;
  return (
    <div style={{width: size, height: size, borderRadius: '50%', overflow: 'hidden', border: `${Math.max(4, size / 28)}px solid ${ring}`, boxShadow: '0 8px 16px rgba(0,0,0,.4)', flexShrink: 0, background: '#222'}}>
      <Img src={url} style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: focus}} />
    </div>
  );
};

/** Logo on a white rounded tile (keeps dark logos readable on any background). */
export const Logo: React.FC<{k: string; h: number; pad?: number}> = ({k, h, pad = 10}) => {
  const url = useMediaUrl(k);
  if (!url) return null;
  return (
    <div style={{background: '#FFFFFF', borderRadius: 8, padding: pad, height: h, display: 'inline-flex', alignItems: 'center', boxShadow: '0 4px 10px rgba(0,0,0,.3)'}}>
      <Img src={url} style={{height: h - pad * 2, width: 'auto'}} />
    </div>
  );
};
