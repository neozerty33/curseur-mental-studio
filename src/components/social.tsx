import React from 'react';
import {C, FID} from './_base';
import {Lab} from './texte';

export const Panel: React.FC<{x: number; y: number; w: number; h: number; title?: string; s?: number; op?: number; col?: string; children?: React.ReactNode}> = ({x, y, w, h, title, s = 1, op = 1, col = C.gold, children}) =>
  s > 0.01 && op > 0.01 ? (
    <g opacity={op} transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#070707" stroke={col} strokeWidth={4} />
        {title ? <path d={`M${-w / 2} ${-h / 2 + 44} H${w / 2}`} stroke={col} strokeWidth={2} opacity={0.5} /> : null}
      </g>
      {title ? (
        <g>
          {[0, 1, 2].map((i) => <circle key={i} cx={-w / 2 + 26 + i * 22} cy={-h / 2 + 22} r={6} fill={i === 0 ? col : '#4A4A4A'} />)}
          <Lab x={0} y={-h / 2 + 30} t={title} size={20} w={700} fill="#A8A8A8" />
        </g>
      ) : null}
      {children}
    </g>
  ) : null;
// la boîte de commentaire : on tape « JE REVIENS », puis il est publié
export const CommentBox: React.FC<{x: number; y: number; s: number; t: number; txt: string; n: number; sent: number}> = ({x, y, s, t, txt, n, sent}) => {
  if (s <= 0.01) return null;
  const shown = txt.slice(0, n);
  const caret = n < txt.length || sent < 0.5 ? (Math.floor(t * 2.4) % 2 === 0 ? '_' : ' ') : '';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-380} y={-56} width={680} height={112} rx={56} fill="#0B0B0B" stroke={n > 0 ? C.goldHi : '#6A6A6A'} strokeWidth={5} />
      </g>
      <Lab x={-330} y={14} t={n > 0 ? shown + caret : 'Ajoute un commentaire…' + caret} size={n > 0 ? 44 : 34} w={800} fill={n > 0 ? '#FFFFFF' : '#7A7A7A'} anchor="start" font={n > 0 ? 'SG' : 'JB'} />
      <g transform={`translate(370 0) scale(${1 + 0.25 * Math.exp(-Math.pow((sent - 0.3) / 0.25, 2))})`} filter={`url(#glowS${FID})`}>
        <circle r={52} fill={n >= txt.length ? C.goldHi : '#2A2A2A'} />
        <path d="M-20 -18 L24 0 L-20 18 L-12 0 Z" fill={n >= txt.length ? '#0B0B0B' : '#6A6A6A'} />
      </g>
    </g>
  );
};
// une bulle de commentaire (avatar + texte)
export const CmtBubble: React.FC<{x: number; y: number; s: number; txt: string; col: string}> = ({x, y, s, txt, col}) => {
  if (s <= 0.01) return null;
  const w = txt.length * 19 + 110;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}><rect x={-w / 2} y={-38} width={w} height={76} rx={38} fill="#0B0B0B" stroke={col} strokeWidth={4} /></g>
      <circle cx={-w / 2 + 40} cy={0} r={22} fill={col} />
      <Lab x={-w / 2 + 76} y={11} t={txt} size={30} w={800} fill="#FFFFFF" anchor="start" />
    </g>
  );
};
// le bouton « ABONNE-TOI » (avec la cloche), l'icône de partage
export const SubBtn: React.FC<{x: number; y: number; s: number; t: number; ring: number; done: number}> = ({x, y, s, t, ring, done}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}><rect x={-250} y={-60} width={400} height={120} rx={60} fill={done > 0.5 ? '#2A2A2A' : '#FE2C55'} stroke="#FFFFFF" strokeWidth={4} /></g>
      <Lab x={-50} y={14} t={done > 0.5 ? 'ABONNÉ ✓' : 'ABONNE-TOI'} size={40} w={800} fill="#FFFFFF" font="SG" />
      <g transform={`translate(230 0) rotate(${ring > 0.01 ? 18 * Math.sin(t * 30) * ring : 0})`} filter={`url(#glowS${FID})`}>
        <circle r={58} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={5} />
        <path d="M-26 18 Q-26 -30 0 -32 Q26 -30 26 18 Z M-34 18 H34" fill="none" stroke={C.goldHi} strokeWidth={7} strokeLinejoin="round" />
        <circle cx={0} cy={30} r={7} fill={C.goldHi} />
      </g>
    </g>
  ) : null;
export const ShareIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#glowS${FID})`}>
      <circle r={70} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={5} />
      <path d="M-30 30 Q-26 -14 18 -14 V-40 L52 0 L18 40 V14 Q-12 12 -30 30 Z" fill={C.goldHi} />
    </g>
  ) : null;
// une carte de tirage : dos (« ? ») puis face (flip −1 → 1)
export const TarotCard: React.FC<{x: number; y: number; s: number; flip: number; lines: string[]; hi?: number; t: number}> = ({x, y, s, flip, lines, hi = 0, t}) => {
  if (s <= 0.01) return null;
  const W = 290, H = 430;
  const front = flip > 0;
  return (
    <g transform={`translate(${x} ${y - 14 * hi}) scale(${s * Math.max(0.03, Math.abs(flip))} ${s})`}>
      {hi > 0.01 ? <rect x={-W / 2 - 10} y={-H / 2 - 10} width={W + 20} height={H + 20} rx={26} fill="none" stroke={C.goldHi} strokeWidth={14} opacity={0.5 * hi} filter={`url(#glowWide${FID})`} /> : null}
      <g filter={`url(#glowS${FID})`}><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={22} fill={front ? '#0B0906' : '#120C05'} stroke={C.goldHi} strokeWidth={7} /></g>
      <rect x={-W / 2 + 16} y={-H / 2 + 16} width={W - 32} height={H - 32} rx={14} fill="none" stroke={C.gold} strokeWidth={2} opacity={0.5} />
      {front ? (
        <g>
          {lines.map((l, i) => <Lab key={i} x={0} y={-((lines.length - 1) * 30) + i * 60 + 14} t={l} size={l.length > 8 ? 36 : 44} w={800} fill={i === lines.length - 1 && l === '?' ? C.goldHi : '#FFFFFF'} font="SG" />)}
        </g>
      ) : (
        <g>
          <path d="M0 -150 L30 -60 L0 -80 L-30 -60 Z M0 150 L30 60 L0 80 L-30 60 Z" fill={C.gold} opacity={0.5} />
          <text x={0} y={52} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={150} fill={C.goldHi} opacity={0.6 + 0.3 * Math.sin(t * 4)}>?</text>
        </g>
      )}
    </g>
  );
};
