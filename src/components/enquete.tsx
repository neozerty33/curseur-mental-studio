import React from 'react';
import {C, RED, FID, clamp, rnd} from './_base';
import {NeonChest} from './objets';
import {Lab} from './texte';

// la loupe (cercle + manche) ; children = ce qu'on ne voit QUE dans la loupe
export const Loupe: React.FC<{x: number; y: number; r: number; s: number; children?: React.ReactNode}> = ({x, y, r, s, children}) => {
  if (s <= 0.01) return null;
  const R = r * s, cid = `loupe${FID}`;
  return (
    <g>
      <clipPath id={cid}><circle cx={x} cy={y} r={R} /></clipPath>
      <circle cx={x} cy={y} r={R} fill="#0B0906" opacity={0.75} />
      <g clipPath={`url(#${cid})`}>{children}</g>
      <g filter={`url(#glowS${FID})`}>
        <circle cx={x} cy={y} r={R} fill="none" stroke={C.goldHi} strokeWidth={12 * s} />
        <path d={`M${x + R * 0.72} ${y + R * 0.72} L${x + R * 1.35} ${y + R * 1.35}`} stroke={C.goldHi} strokeWidth={30 * s} strokeLinecap="round" />
      </g>
    </g>
  );
};
// la grosse croix rouge
export const RedX: React.FC<{x: number; y: number; s: number; glow?: number}> = ({x, y, s, glow = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {glow > 0.01 ? <path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke={RED} strokeWidth={60} strokeLinecap="round" opacity={0.4 * glow} filter={`url(#glowWide${FID})`} /> : null}
      <g filter={`url(#glowS${FID})`}>
        <path d="M-94 -94 L94 94 M94 -94 L-94 94" stroke="#5A0E08" strokeWidth={42} strokeLinecap="round" />
        <path d="M-90 -90 L90 90 M90 -90 L-90 90" stroke="#E33A2C" strokeWidth={30} strokeLinecap="round" />
        <path d="M-84 -84 L84 84 M84 -84 L-84 84" stroke="#FF8F7E" strokeWidth={8} strokeLinecap="round" opacity={0.65} />
      </g>
    </g>
  ) : null;
// l'écran du trailer (bandes de cinéma), avec son image animée : l'île dans la tempête, les rayons, des étincelles ; frozen = l'image se fige (pause)
export const TrailerScreen: React.FC<{x: number; y: number; w: number; h: number; s: number; t: number; frozen: number; p: number; titre?: string}> = ({x, y, w, h, s, t, frozen, p, titre = "▶ TRAILER · L'EVENT"}) => {
  if (s <= 0.01) return null;
  const T = frozen > 0.5 ? 8.5 : t;   // l'image figée garde le même instant
  const cid = `trl${FID}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <clipPath id={cid}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} /></clipPath>
      <g clipPath={`url(#${cid})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#08070A" />
        {/* le ciel de tempête, les rayons */}
        {Array.from({length: 9}).map((_, i) => {
          const a = -90 + (i - 4) * 14 + 6 * Math.sin(T * 0.8 + i);
          return <path key={i} d={`M0 ${h * 0.05} L${Math.cos((a * Math.PI) / 180) * 900} ${h * 0.05 + Math.sin((a * Math.PI) / 180) * 900}`} stroke={C.goldHi} strokeWidth={10 + 6 * (i % 3)} opacity={0.1 + 0.06 * Math.sin(T * 3 + i)} />;
        })}
        <circle cx={0} cy={h * 0.02} r={150 + 10 * Math.sin(T * 2)} fill="none" stroke="#9B5CFF" strokeWidth={16} opacity={0.5} filter={`url(#glowS${FID})`} />
        <circle cx={0} cy={h * 0.02} r={95} fill="none" stroke="#9B5CFF" strokeWidth={8} opacity={0.35} />
        {/* l'île */}
        <path d={`M${-w / 2} ${h * 0.34} Q${-w * 0.25} ${h * 0.12} ${-w * 0.05} ${h * 0.22} Q${w * 0.15} ${h * 0.05} ${w * 0.32} ${h * 0.2} Q${w * 0.42} ${h * 0.26} ${w / 2} ${h * 0.3} V${h / 2} H${-w / 2} Z`} fill="#141018" stroke={C.gold} strokeWidth={4} />
        {/* le coffre géant au loin qui brille */}
        <g transform={`translate(${-w * 0.02} ${h * 0.14}) scale(0.55)`}><NeonChest x={0} y={0} s={0.9} open={0.3} lit={1} rays={0.6} t={T} /></g>
        {Array.from({length: 18}).map((_, i) => {
          const q = (T * 0.35 + rnd(i * 2.3)) % 1;
          return <circle key={i} cx={(rnd(i * 5.1) - 0.5) * w * 0.9} cy={h * 0.3 - q * h * 0.8} r={2.5 + 2 * rnd(i)} fill={C.goldHi} opacity={(1 - q) * 0.8} />;
        })}
        {/* les bandes de cinéma */}
        <rect x={-w / 2} y={-h / 2} width={w} height={h * 0.12} fill="#000" />
        <rect x={-w / 2} y={h / 2 - h * 0.12} width={w} height={h * 0.12} fill="#000" />
        {/* la barre de lecture */}
        <rect x={-w / 2 + 40} y={h / 2 - h * 0.07} width={w - 80} height={6} rx={3} fill="#3A3A3A" />
        <rect x={-w / 2 + 40} y={h / 2 - h * 0.07} width={(w - 80) * clamp(p)} height={6} rx={3} fill={RED} />
        {frozen > 0.01 ? (
          <g opacity={frozen}>
            <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="#000" opacity={0.35} />
            <rect x={-46} y={-60} width={30} height={120} rx={6} fill="#FFFFFF" opacity={0.85} />
            <rect x={16} y={-60} width={30} height={120} rx={6} fill="#FFFFFF" opacity={0.85} />
          </g>
        ) : null}
      </g>
      <g filter={`url(#glowS${FID})`}><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill="none" stroke="#DADADA" strokeWidth={6} /></g>
      <Lab x={-w / 2 + 14} y={-h / 2 - 22} t={titre} size={26} w={800} fill="#BDBDBD" anchor="start" />
    </g>
  );
};
