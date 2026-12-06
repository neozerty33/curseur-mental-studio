import React from 'react';
import {C, CG, FID, OR_LUMIERE, prog, lerp, eOut, rnd} from './_base';

export const Ring: React.FC<{t: number; t0: number; x: number; y: number; r0?: number; r1?: number; d?: number; color?: string; w?: number}> = ({t, t0, x, y, r0 = 30, r1 = 220, d = 0.9, color = C.gold, w = 4}) => {
  const p = prog(t, t0, d);
  if (p <= 0 || p >= 1) return null;
  return <circle cx={x} cy={y} r={lerp(r0, r1, eOut(p))} fill="none" stroke={color} strokeWidth={w * (1 - p) + 0.6} opacity={1 - p} />;
};
export const Burst: React.FC<{t: number; t0: number; x: number; y: number; r?: number; n?: number; color?: string}> = ({t, t0, x, y, r = 70, n = 8, color = C.gold}) => {
  const p = prog(t, t0, 0.55);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g opacity={1 - p}>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2 + 0.3;
        const d0 = r * 0.55 + e * r * 0.8;
        const d1 = d0 + 26 * (1 - p) + 6;
        return <path key={i} d={`M${x + Math.cos(a) * d0} ${y + Math.sin(a) * d0} L${x + Math.cos(a) * d1} ${y + Math.sin(a) * d1}`} stroke={color} strokeWidth={6 * (1 - p) + 2} strokeLinecap="round" />;
      })}
    </g>
  );
};
// confettis dorés (et quelques blancs) qui jaillissent de (x, y) à t0, retombent et tournent
export const Confetti: React.FC<{t: number; t0: number; x: number; y: number; n?: number; spread?: number; seed?: number}> = ({t, t0, x, y, n = 36, spread = 1, seed = 1}) => {
  const p = t - t0;
  if (p < 0 || p > 2.4) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const r = (k: number) => rnd(seed * 97 + i * 7.3 + k * 1.7);
        const a = -Math.PI / 2 + (r(1) - 0.5) * 2.4;
        const v = (700 + 900 * r(2)) * spread;
        const px = x + Math.cos(a) * v * p * 0.9 + Math.sin(p * 6 + i) * 30;
        const py = y + Math.sin(a) * v * p + 900 * p * p;
        const w = 12 + 12 * r(3), hh = 6 + 8 * r(4);
        const col = i % 5 === 0 ? '#FFFFFF' : i % 3 === 0 ? OR_LUMIERE : C.goldHi;
        return <rect key={i} x={px - w / 2} y={py - hh / 2} width={w} height={hh} rx={2} fill={col} opacity={Math.min(1, 2.4 - p) * 0.95} transform={`rotate(${(r(5) - 0.5) * 720 * p + i * 30} ${px} ${py}) scale(1 ${0.3 + 0.7 * Math.abs(Math.cos(p * 9 + i))})`} />;
      })}
    </g>
  );
};
// une pluie de pièces dorées qui tombent en tournant
export const CoinRain: React.FC<{t: number; t0: number; x: number; y0: number; y1: number; w: number; n?: number; seed?: number; dur?: number}> = ({t, t0, x, y0, y1, w, n = 34, seed = 1, dur = 2.2}) => {
  const p = t - t0;
  if (p < 0 || p > dur + 1.4) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const r = (k: number) => rnd(seed * 31 + i * 5.3 + k * 1.9);
        const q = p - r(1) * dur * 0.75;
        if (q < 0) return null;
        const yy = y0 + (1300 + 900 * r(2)) * q + 700 * q * q;
        if (yy > y1 + 40) return null;
        const xx = x + (r(3) - 0.5) * w + 40 * Math.sin(q * 3 + i);
        const sz = 22 + 18 * r(4);
        const sx = Math.abs(Math.cos(q * (6 + 6 * r(5)) + i));
        return (
          <g key={i} transform={`translate(${xx} ${yy}) rotate(${(r(6) - 0.5) * 50}) scale(${0.25 + 0.75 * sx} 1)`} opacity={Math.min(1, (y1 + 40 - yy) / 200)}>
            <circle r={sz} fill={CG} stroke="#7A5A10" strokeWidth={3} />
            <circle r={sz * 0.6} fill="none" stroke={OR_LUMIERE} strokeWidth={3} opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};
export const SpeedLines: React.FC<{t: number; x: number; y: number; on: number; n?: number}> = ({t, x, y, on, n = 9}) =>
  on > 0.01 ? (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const ph = (t * 2.2 + i * 0.37) % 1;
        return <path key={i} d={`M${x - 120 - ph * 700} ${y - i * 50} h${-200 - 70 * (i % 3)}`} stroke={i % 2 ? C.goldHi : '#FFFFFF'} strokeWidth={5} strokeLinecap="round" opacity={on * (1 - ph) * 0.8} />;
      })}
    </g>
  ) : null;
// une lune (les nuits)
export const Moon: React.FC<{x: number; y: number; r: number; op?: number}> = ({x, y, r, op = 1}) =>
  op > 0.01 ? <g transform={`translate(${x} ${y})`} filter={`url(#glowS${FID})`} opacity={op}><path d={`M0 ${-r} A${r} ${r} 0 0 0 0 ${r} A${r * 0.5} ${r} 0 0 1 0 ${-r} Z`} fill="#E9E4D0" /></g> : null;
export const Heart: React.FC<{x: number; y: number; s: number; col?: string; op?: number}> = ({x, y, s, col = CG, op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op} filter={`url(#glowS${FID})`}>
      <path d="M0 26 L-30 -4 Q-42 -24 -22 -34 Q-8 -38 0 -22 Q8 -38 22 -34 Q42 -24 30 -4 Z" fill={col} />
    </g>
  ) : null;
