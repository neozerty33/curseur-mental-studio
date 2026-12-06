// ═══════════════════════════════════════════════════════════════════════════
//  LA LUMIÈRE
//  · Flash : un halo radial + des rayons + des particules, centré sur l'élément qui « explose ».
//  · Voile : l'écran entier passe un instant au doré, au rouge ou au blanc (en mode « screen » :
//    ça éclaire sans jamais cacher). À réserver à 3 ou 4 moments forts par vidéo.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {eInOut, eOut, prog, rnd} from './maths';
import {FID} from './fid';
import {C, OR_LUMIERE, OR_PLEIN, OR_SOMBRE, teinte} from '../theme';

// intensité d'un flash qui démarre à t0 : monte en 0,25 s, tient, redescend
export const flashA = (t: number, t0: number) => (t < t0 ? 0 : eOut(prog(t, t0, 0.25)) * (1 - eInOut(prog(t, t0 + 1.05, 0.6))));

export const Lumiere: React.FC<{t: number; force: number; x: number; y: number; rayon: number}> = ({t, force, x, y, rayon}) =>
  force > 0.005 ? (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, pointerEvents: 'none', mixBlendMode: 'screen'}}>
      <circle cx={x} cy={y} r={rayon} fill={`url(#flash${FID})`} opacity={0.6 * force} />
      <g opacity={0.35 * force} transform={`rotate(${t * 8} ${x} ${y})`}>
        {Array.from({length: 14}).map((_, i) => {
          const a = (i / 14) * Math.PI * 2;
          return <line key={i} x1={x + Math.cos(a) * 90} y1={y + Math.sin(a) * 90} x2={x + Math.cos(a) * rayon * 1.2} y2={y + Math.sin(a) * rayon * 1.2} stroke={OR_LUMIERE} strokeWidth={3} strokeLinecap="round" opacity={0.6} />;
        })}
      </g>
      {Array.from({length: 34}).map((_, i) => {
        const vie = (t * 0.9 + rnd(i)) % 1;
        return <circle key={i} cx={x + (rnd(i + 3) - 0.5) * rayon * 1.4} cy={y + 120 - vie * 700} r={2 + rnd(i + 7) * 3} fill={C.goldHi} opacity={force * (1 - vie) * 0.9} />;
      })}
    </svg>
  ) : null;

const FONDS = {
  or: `radial-gradient(circle at 50% 50%, ${teinte(C.goldHi, 0.95)} 0%, ${teinte(OR_PLEIN, 0.75)} 45%, ${teinte(OR_SOMBRE, 0.55)} 100%)`, // la couleur d'accent
  rouge: 'radial-gradient(circle at 50% 55%, rgba(255,120,90,0.9) 0%, rgba(230,50,40,0.5) 55%, rgba(120,10,0,0.3) 100%)',
  blanc: '#FFF8E6',
};
export type Voile = {t0: number; couleur: keyof typeof FONDS; force?: number};
// l'intensité d'un voile qui démarre à t0 et s'éteint en 0,3 s environ
export const voileA = (t: number, v: Voile) => (t > v.t0 - 0.04 ? (v.force ?? 0.4) * Math.exp(-(t - v.t0 + 0.04) / (v.couleur === 'blanc' ? 0.09 : 0.3)) : 0);
export const Voiles: React.FC<{t: number; voiles: Voile[]}> = ({t, voiles}) => (
  <>
    {voiles.map((v, i) => {
      const a = voileA(t, v);
      return a > 0.01 ? <div key={i} style={{position: 'absolute', inset: 0, background: FONDS[v.couleur], opacity: Math.min(1, a), mixBlendMode: v.couleur === 'blanc' ? 'normal' : 'screen'}} /> : null;
    })}
  </>
);
