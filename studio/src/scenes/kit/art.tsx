import React from 'react';
import {useCurrentFrame} from 'remotion';
import {C, F} from '../../theme';
import {pop} from '../../lib/motion';
import {PaperPiece} from '../../lib/paper';
import {Portrait} from '../../lib/media';

/** Papercut U.S. Capitol (wings, columns, drum, dome, statue). `tint` recolours the dome. */
export const Capitol: React.FC<{w?: number; tint?: string; stroke?: string}> = ({w = 760, tint = C.paper, stroke = C.navy}) => (
  <svg viewBox="0 0 760 470" width={w} height={(w * 470) / 760} style={{filter: 'drop-shadow(8px 14px 10px rgba(0,0,0,.4))', overflow: 'visible'}}>
    {/* wings */}
    <rect x="10" y="330" width="740" height="110" fill={C.paperDark} />
    <rect x="0" y="436" width="760" height="22" fill={C.paper} />
    {Array.from({length: 18}).map((_, i) => (
      <rect key={i} x={30 + i * 40 + (i >= 9 ? 20 : 0)} y="350" width="16" height="84" fill={C.paper} />
    ))}
    {/* centre portico */}
    <rect x="250" y="300" width="260" height="140" fill={C.paper} />
    <polygon points="240,300 380,250 520,300" fill={C.paper} />
    {Array.from({length: 7}).map((_, i) => (
      <rect key={i} x={266 + i * 36} y="310" width="14" height="126" fill={C.paperDark} />
    ))}
    {/* drum */}
    <rect x="280" y="190" width="200" height="62" fill={C.paper} />
    {Array.from({length: 9}).map((_, i) => (
      <rect key={i} x={290 + i * 21.5} y="198" width="9" height="48" fill={C.paperDark} />
    ))}
    <rect x="270" y="182" width="220" height="12" fill={C.paperDark} />
    {/* dome */}
    <path d="M285 184 C285 90 330 52 380 52 C430 52 475 90 475 184 Z" fill={tint} />
    <path d="M318 184 C320 110 345 70 380 62" stroke={stroke} strokeOpacity={0.18} strokeWidth="6" fill="none" />
    <path d="M442 184 C440 110 415 70 380 62" stroke={stroke} strokeOpacity={0.18} strokeWidth="6" fill="none" />
    <rect x="364" y="22" width="32" height="34" fill={C.paper} />
    <path d="M372 22 L380 0 L388 22 Z" fill={C.paperDark} />
  </svg>
);

/** A paper GPU chip with gold pins. */
export const Chip: React.FC<{size?: number; label?: string}> = ({size = 120, label = 'GPU'}) => (
  <svg viewBox="0 0 120 120" width={size} height={size} style={{filter: 'drop-shadow(4px 7px 5px rgba(0,0,0,.4))'}}>
    {Array.from({length: 5}).map((_, i) => (
      <g key={i} fill={C.gold}>
        <rect x={22 + i * 18} y="2" width="8" height="18" />
        <rect x={22 + i * 18} y="100" width="8" height="18" />
        <rect x="2" y={22 + i * 18} width="18" height="8" />
        <rect x="100" y={22 + i * 18} width="18" height="8" />
      </g>
    ))}
    <rect x="16" y="16" width="88" height="88" rx="6" fill="#1D2530" />
    <rect x="30" y="30" width="60" height="60" rx="3" fill="#2E3A4B" stroke="#76B900" strokeWidth="3" />
    <text x="60" y="68" textAnchor="middle" fontFamily="Anton" fontSize="20" fill="#CFE8A0" letterSpacing="2">{label}</text>
  </svg>
);

/** Paper person silhouette with a name card underneath. */
export const NameFigure: React.FC<{name: string; role?: string; color: string; at: number; size?: number; card?: string; photo?: string}> = ({name, role, color, at, size = 150, card = C.paper, photo}) => {
  const f = useCurrentFrame();
  const s = pop(f, at);
  return (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', transform: `scale(${s})`, transformOrigin: '50% 100%'}}>
      <Portrait k={photo || ''} size={size * 1.1} fallback={
        <svg width={size} height={size * 1.15} viewBox="0 0 100 115" style={{filter: 'drop-shadow(4px 8px 5px rgba(0,0,0,.4))'}}>
          <circle cx="50" cy="30" r="22" fill={color} />
          <path d="M6 115 C6 76 24 58 50 58 C76 58 94 76 94 115 Z" fill={color} />
        </svg>} />
      <PaperPiece seed={'nf' + name} color={card} style={{position: 'relative', marginTop: -8}} jag={1.2}>
        <div style={{padding: '8px 22px 6px', textAlign: 'center', whiteSpace: 'nowrap'}}>
          <div style={{fontFamily: F.head, fontSize: 40, color: C.navy, letterSpacing: 1}}>{name}</div>
          {role && <div style={{fontFamily: F.body, fontWeight: 700, fontSize: 22, color: C.ink}}>{role}</div>}
        </div>
      </PaperPiece>
    </div>
  );
};
