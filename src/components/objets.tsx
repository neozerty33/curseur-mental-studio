import React from 'react';
import {C, RED, CG, CG2, CGR, CGR2, FID, OR_LUMIERE, clamp, prog, eOut, eBack, pop, rnd, mixHex} from './_base';
import {Lab} from './texte';

export const NeonChest: React.FC<{x: number; y: number; s: number; open?: number; grey?: number; lit?: number; rays?: number; op?: number; rot?: number; leak?: number; t?: number}> = ({x, y, s, open = 0, grey = 0, lit = 0, rays = 0, op = 1, rot = 0, leak = 0, t = 0}) => {
  if (op <= 0.01 || s <= 0.01) return null;
  const c = mixHex(CG, CGR, grey), c2 = mixHex(CG2, CGR2, grey);
  const o = clamp(open);
  const filt = lit > 0.5 ? `url(#glowStrong${FID})` : grey > 0.85 ? `url(#glowS${FID})` : `url(#glow${FID})`;
  const sw = 6, wood = '#0A0907', strapF = '#121212';
  const plateDy = 28 * o;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <ellipse cx={0} cy={6} rx={116} ry={15} fill="#000" opacity={0.7} />
      {lit > 0.01 ? <ellipse cx={0} cy={-90} rx={210} ry={180} fill={`url(#halo${FID})`} opacity={Math.min(1, lit)} /> : null}
      {rays > 0.01 && o > 0.25 ? (
        <g opacity={rays * clamp((o - 0.25) / 0.5)} filter={`url(#glowS${FID})`}>
          {Array.from({length: 13}).map((_, i) => {
            const a = -Math.PI / 2 + (i - 6) * 0.17, L = 230 + (i % 3) * 70 + 20 * Math.sin(t * 6 + i);
            return <line key={i} x1={Math.cos(a) * 70} y1={-96 + Math.sin(a) * 20} x2={Math.cos(a) * L} y2={-96 + Math.sin(a) * L} stroke={C.goldHi} strokeWidth={i % 2 ? 5 : 8} strokeLinecap="round" opacity={i % 2 ? 0.55 : 0.85} />;
          })}
        </g>
      ) : null}
      <g filter={filt}>
        {/* corps : planches, sangles, rivets, socle */}
        <rect x={-86} y={-78} width={172} height={78} rx={8} fill={wood} stroke={c} strokeWidth={sw} />
        <path d="M-86 -52 H86 M-86 -26 H86" stroke={c2} strokeWidth={3.5} />
        <path d="M-30 -78 V-52 M18 -52 V-26 M-10 -26 V0 M30 -78 V-52" stroke={c2} strokeWidth={2.5} opacity={0.55} />
        <rect x={-66} y={-78} width={18} height={78} rx={2} fill={strapF} stroke={c} strokeWidth={sw} />
        <rect x={48} y={-78} width={18} height={78} rx={2} fill={strapF} stroke={c} strokeWidth={sw} />
        {[-77, -40, 40, 77].map((xx) => <circle key={xx} cx={xx} cy={-10} r={3.5} fill={c} />)}
        <rect x={-92} y={-6} width={184} height={10} rx={4} fill={c2} />
        {/* couvercle fermé (s'aplatit vers la charnière quand il s'ouvre) */}
        {o < 0.98 ? (
          <g transform={`translate(0 -78) scale(1 ${1 - o}) translate(0 78)`}>
            <path d="M-86 -78 V-104 Q-84 -146 0 -148 Q84 -146 86 -104 V-78 Z" fill={wood} stroke={c} strokeWidth={sw} />
            <path d="M-86 -106 Q0 -116 86 -106" fill="none" stroke={c2} strokeWidth={3.5} />
            <path d="M-70 -128 Q0 -138 70 -128" fill="none" stroke={c2} strokeWidth={2.5} opacity={0.55} />
            <path d="M-66 -78 V-108 Q-66 -138 -48 -141 V-78 Z M48 -78 V-141 Q66 -138 66 -108 V-78 Z" fill={strapF} stroke={c} strokeWidth={sw} />
            <path d="M-54 -141 Q0 -151 54 -141" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.38 * (1 - grey)} />
          </g>
        ) : null}
        {/* couvercle ouvert (vu de l'intérieur, rabattu en arrière) */}
        {o > 0.02 ? (
          <g transform={`translate(0 -80) scale(1 ${o}) translate(0 80)`}>
            <path d="M-84 -80 L-72 -178 Q0 -192 72 -178 L84 -80 Z" fill={wood} stroke={c} strokeWidth={sw} />
            <path d="M-62 -82 L-54 -176 M62 -82 L54 -176" stroke={c} strokeWidth={18} />
            <path d="M-62 -82 L-54 -176 M62 -82 L54 -176" stroke={wood} strokeWidth={7} />
            <path d="M-80 -124 Q0 -134 80 -124" stroke={c2} strokeWidth={3} fill="none" />
          </g>
        ) : null}
        {o > 0.02 ? <ellipse cx={0} cy={-81} rx={80} ry={14 * o} fill={lit > 0.3 ? OR_LUMIERE : grey > 0.5 ? '#1C1C1C' : '#3A2A0A'} /> : null}
        <rect x={-96} y={-84} width={192} height={12} rx={5} fill={c} />
        {/* plaque de serrure */}
        <g transform={`translate(0 ${plateDy})`}>
          <path d="M-20 -94 H20 V-64 Q0 -52 -20 -64 Z" fill={wood} stroke={c} strokeWidth={sw} />
          <circle cx={0} cy={-82} r={5} fill={c} />
          {o < 0.5 ? <path d="M-2.5 -82 H2.5 L4 -70 H-4 Z" fill={c} /> : null}
        </g>
      </g>
      {leak > 0.01 ? (
        <g opacity={Math.min(1, leak)} filter={`url(#glowStrong${FID})`}>
          {[-62, -31, 0, 31, 62].map((xx, i) => (
            <path key={i} d={`M${xx - 4} -84 L${xx * 2.3 - 26} ${-260 - (i % 2) * 90 - 80 * leak} L${xx * 2.3 + 26} ${-260 - (i % 2) * 90 - 80 * leak} L${xx + 4} -84 Z`} fill="#FFE9B0" opacity={(0.3 + (i % 2) * 0.2) * leak} />
          ))}
          <path d="M-94 -80 H94" stroke={OR_LUMIERE} strokeWidth={7} />
          <path d="M-22 -64 Q0 -52 22 -64" stroke={OR_LUMIERE} strokeWidth={5} fill="none" />
        </g>
      ) : null}
    </g>
  );
};
// coffres empilés / qui s'ouvrent (petits)
export const MiniChest: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) =>
  t >= t0 ? <NeonChest x={x} y={y} s={s * pop(t, t0, 0.35)} open={eOut(prog(t, t0 + 0.15, 0.3))} lit={0.8} rays={0.4 * (1 - prog(t, t0 + 0.4, 0.5))} t={t} /> : null;
// le coffre-cadeau doré (ruban), open 0 → 1 : le couvercle s'envole
export const GiftBox: React.FC<{x: number; y: number; s: number; open: number; t: number; label?: string; lab?: number}> = ({x, y, s, open, t, label = 'GARANTI', lab = 1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-170} y={-260} width={340} height={260} rx={14} fill="#1C1408" stroke={C.goldHi} strokeWidth={8} />
        <rect x={-26} y={-260} width={52} height={260} fill={C.gold} opacity={0.85} />
      </g>
      <g transform={`translate(${-190 - 700 * open * open} ${-260 - 900 * open * open}) rotate(${-120 * open} 190 0)`} opacity={1 - prog(open, 0.5, 0.35)}>
        <g filter={`url(#glowS${FID})`}>
          <rect x={0} y={-70} width={380} height={70} rx={12} fill="#2A1E0A" stroke={C.goldHi} strokeWidth={8} />
          <rect x={164} y={-70} width={52} height={70} fill={C.gold} />
          <path d="M190 -70 Q130 -150 100 -100 Q120 -70 190 -70 Q250 -150 280 -100 Q260 -70 190 -70" fill="none" stroke={C.goldHi} strokeWidth={8} />
        </g>
      </g>
      {lab > 0.01 ? (
        <g transform={`translate(0 -110) scale(${lab})`}>
          <rect x={-130} y={-34} width={260} height={64} rx={10} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={5} />
          <Lab x={0} y={12} t={label} size={38} w={800} fill={C.goldHi} font="SG" ls={4} />
        </g>
      ) : null}
    </g>
  ) : null;
export const Pad: React.FC<{x: number; y: number; s: number; col?: string}> = ({x, y, s, col = C.goldHi}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-60 -20 Q-56 -40 -30 -40 H30 Q56 -40 60 -20 L70 20 Q70 42 50 38 L32 18 H-32 L-50 38 Q-70 42 -70 20 Z" fill="#0B0B0B" stroke={col} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-36 -12 V12 M-48 0 H-24" stroke={col} strokeWidth={6} strokeLinecap="round" />
    <circle cx={32} cy={-6} r={6} fill={col} />
    <circle cx={46} cy={8} r={6} fill={col} />
  </g>
);
// la manette qui explose (façon cartoon) : t0 = l'explosion
export const PadBoom: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) => {
  if (s <= 0.01) return null;
  const q = t - t0;
  if (q < 0) return <Pad x={x} y={y + (q > -0.4 ? Math.sin(t * 70) * 6 : 0)} s={s} col={C.goldHi} />;
  const parts = [
    'M-60 -20 Q-56 -40 -30 -40 H0 V18 H-32 L-50 38 Q-70 42 -70 20 Z', 'M0 -40 H30 Q56 -40 60 -20 L70 20 Q70 42 50 38 L32 18 H0 Z',
    'M-48 0 H-24', 'M-36 -12 V12',
  ];
  const star = Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2, r = i % 2 ? 90 : 170; return `${Math.cos(a) * r} ${Math.sin(a) * r}`; }).join(' L');
  const bs = q < 0.5 ? eBack(prog(q, 0, 0.18)) * (1 - prog(q, 0.35, 0.15)) : 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {bs > 0.01 ? (
        <g transform={`scale(${bs})`}>
          <path d={'M' + star + ' Z'} fill={C.goldHi} stroke={RED} strokeWidth={8} filter={`url(#glowS${FID})`} />
          <text x={0} y={22} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={64} fill={RED}>CRAC !</text>
        </g>
      ) : null}
      {parts.map((d, i) => {
        const dir = i % 2 ? 1 : -1, sp = 1 + i * 0.3;
        return <path key={i} d={d} transform={`translate(${dir * 420 * q * sp} ${-300 * q + 900 * q * q}) rotate(${dir * 320 * q})`} fill={i < 2 ? '#0B0B0B' : 'none'} stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" opacity={1 - prog(q, 0.9, 0.4)} />;
      })}
      {Array.from({length: 10}).map((_, i) => {
        const a = rnd(i * 4.1) * Math.PI * 2, d = 260 * q * (0.6 + rnd(i));
        return <circle key={'b' + i} cx={Math.cos(a) * d} cy={Math.sin(a) * d + 400 * q * q} r={7} fill={C.goldHi} opacity={1 - prog(q, 0.6, 0.5)} />;
      })}
    </g>
  );
};
// avion en papier (envoie ça)
export const PaperPlane: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} filter={`url(#glowS${FID})`}>
    <path d="M-60 0 L60 -30 L-16 44 Z M-16 44 L-6 10 L60 -30" fill="#0B0B0B" stroke={C.goldHi} strokeWidth={6} strokeLinejoin="round" />
  </g>
);
export const Trophy: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#glowS${FID})`}>
      <path d="M-80 -240 H80 Q80 -110 0 -90 Q-80 -110 -80 -240 Z" fill="#0B0B0B" stroke={C.goldHi} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-80 -220 Q-140 -220 -120 -160 Q-104 -130 -66 -130 M80 -220 Q140 -220 120 -160 Q104 -130 66 -130" fill="none" stroke={C.goldHi} strokeWidth={8} />
      <path d="M-14 -90 V-40 M14 -90 V-40 M-60 -40 H60 V0 H-60 Z" fill="#0B0B0B" stroke={C.goldHi} strokeWidth={8} strokeLinejoin="round" />
      <path d="M-20 -200 L0 -214 L20 -200 L12 -176 L-12 -176 Z" fill={C.goldHi} />
    </g>
  ) : null;
// flammes (« t'es chaud »)
export const Flames: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#glowS${FID})`}>
      {[-90, -30, 30, 90].map((dx, i) => {
        const h = 150 + 50 * Math.sin(t * 9 + i * 1.7);
        return <path key={i} d={`M${dx - 34} 0 Q${dx - 40} ${-h * 0.5} ${dx} ${-h} Q${dx + 40} ${-h * 0.5} ${dx + 34} 0 Z`} fill={i % 2 ? '#FF7A2E' : C.goldHi} opacity={0.85} />;
      })}
    </g>
  ) : null;
