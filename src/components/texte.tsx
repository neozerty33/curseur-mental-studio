import React from 'react';
import {C, RED, FID, clamp, lerp} from './_base';

export const Bubble: React.FC<{x: number; y: number; w: number; h: number; tx: number; ty: number; s: number; children?: React.ReactNode; stroke?: string}> = ({x, y, w, h, tx, ty, s, children, stroke = C.fg}) => {
  if (s <= 0) return null;
  const bx = x - w / 2, by = y - h / 2;
  const tailX = clamp(tx, bx + 26, bx + w - 26);
  return (
    <g transform={`translate(${x} ${y + h / 2}) scale(${s}) translate(${-x} ${-(y + h / 2)})`}>
      <g filter={`url(#glowS${FID})`}>
        <path d={`M${tailX - 14} ${by + h - 1} L${tx} ${ty} L${tailX + 14} ${by + h - 1} Z`} fill={C.bg} stroke={stroke} strokeWidth={3} strokeLinejoin="round" />
        <rect x={bx} y={by} width={w} height={h} rx={22} fill={C.bg} stroke={stroke} strokeWidth={3} />
        <rect x={tailX - 13} y={by + h - 4} width={26} height={6} fill={C.bg} />
      </g>
      {children}
    </g>
  );
};
export const Lab: React.FC<{x: number; y: number; t: string; size?: number; fill?: string; op?: number; anchor?: 'start' | 'middle' | 'end'; w?: number; font?: string; ls?: number}> = ({x, y, t, size = 30, fill = C.fg, op = 1, anchor = 'middle', w = 700, font = 'JB', ls = 1}) =>
  op > 0.01 ? (
    <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={w} fontSize={size} fill={fill} opacity={op} letterSpacing={ls} style={{whiteSpace: 'pre'}}>
      {t}
    </text>
  ) : null;
export const GoldTag: React.FC<{x: number; y: number; t: string; size: number; white?: boolean; op?: number; glow?: number; s?: number}> = ({x, y, t, size, white = false, op = 1, glow = 0, s = 1}) => {
  if (op <= 0.01 || s <= 0.01) return null;
  const w = t.length * size * 0.6 + size * 0.8, h = size * 1.35;
  return (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <g filter={`url(#${glow > 0.3 ? 'glowWide' : 'glowS'}${FID})`}>
        <rect x={x - w / 2} y={y - h * 0.74} width={w} height={h} rx={size * 0.18} fill={white ? C.fg : C.gold} />
      </g>
      <Lab x={x} y={y + size * 0.06} t={t} size={size} fill={C.ink} w={800} />
    </g>
  );
};
// tampon (GRATUIT / PAYANT / RIEN…)
export const Stamp: React.FC<{x: number; y: number; txt: string; s: number; col?: string; rot?: number; size?: number; fillBg?: boolean}> = ({x, y, txt, s, col = C.goldHi, rot = -8, size = 46, fillBg = false}) => {
  if (s <= 0.01) return null;
  const w = txt.length * size * 0.66 + size * 0.9, h = size * 1.45;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={10} fill={fillBg ? col : '#0B0B0B'} stroke={col} strokeWidth={6} />
      </g>
      <Lab x={0} y={size * 0.36} t={txt} size={size} w={800} fill={fillBg ? '#0B0B0B' : col} ls={2} />
    </g>
  );
};
// gros chiffre néon (numéro de raison), en monde
export const BigNum: React.FC<{x: number; y: number; t: string; s: number; op?: number; col?: string}> = ({x, y, t, s, op = 1, col = C.goldHi}) =>
  op > 0.01 && s > 0.01 ? (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#glowStrong${FID})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={260} fill="none" stroke={col} strokeWidth={6}>{t}</text>
    </g>
  ) : null;
// horloge digitale (19:20…), barrée en rouge si besoin
export const Digital: React.FC<{x: number; y: number; s: number; txt: string; col?: string; strike?: number}> = ({x, y, s, txt, col = C.goldHi, strike = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-230} y={-95} width={460} height={190} rx={26} fill="#070707" stroke={col} strokeWidth={7} />
      </g>
      <text x={0} y={52} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={140} letterSpacing={4} fill={col} filter={`url(#glowS${FID})`}>{txt}</text>
      {strike > 0.01 ? <path d={`M-240 70 L${lerp(-240, 240, strike)} ${lerp(70, -70, strike)}`} stroke={RED} strokeWidth={16} strokeLinecap="round" filter={`url(#glowS${FID})`} /> : null}
    </g>
  ) : null;
export const TermBubble: React.FC<{x: number; y: number; t: string; s: number; tx: number; ty: number; size?: number; gold?: boolean; op?: number}> = ({x, y, t, s, tx, ty, size = 30, gold = false, op = 1}) => {
  if (s <= 0.01 || op <= 0.01) return null;
  const w = (t.length + 2) * (size * 0.6 + 1) + size * 1.3, h = size * 1.95;
  return (
    <g opacity={op}>
      <Bubble x={x} y={y} w={w} h={h} tx={tx} ty={ty} s={s} stroke={gold ? C.gold : C.fg}>
        <Lab x={x - w / 2 + size * 0.65} y={y + size * 0.36} t=">" size={size} fill={C.goldDim} anchor="start" w={800} />
        <Lab x={x - w / 2 + size * 1.85} y={y + size * 0.36} t={t} size={size} fill={gold ? C.goldHi : C.fg} anchor="start" w={800} />
      </Bubble>
    </g>
  );
};
