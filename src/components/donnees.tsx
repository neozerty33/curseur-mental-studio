import React from 'react';
import {C, RED, CG, FID, clamp, prog, eOut, mixHex} from './_base';
import {GoldTag, Lab} from './texte';

// la jauge dorée verticale (« DROP »)
export const DropGauge: React.FC<{x: number; y: number; s: number; v: number; t: number; label?: string; hot?: number}> = ({x, y, s, v, t, label = 'DROP', hot = 0}) => {
  if (s <= 0.01) return null;
  const H = 420, W = 76, fill = clamp(v) * (H - 16);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <Lab x={0} y={-H / 2 - 34} t={label} size={40} w={800} fill={C.goldHi} font="SG" ls={3} />
      <g filter={`url(#glowS${FID})`}><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={W / 2} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={6} /></g>
      {fill > 1 ? <rect x={-W / 2 + 9} y={H / 2 - 8 - fill} width={W - 18} height={fill} rx={(W - 18) / 2} fill={C.goldHi} filter={`url(#glowS${FID})`} opacity={0.88 + 0.12 * hot * Math.sin(t * 24)} /> : null}
      {[0.25, 0.5, 0.75].map((k) => <path key={k} d={`M${W / 2 + 10} ${H / 2 - k * H} h20`} stroke={C.gold} strokeWidth={4} opacity={0.7} />)}
    </g>
  );
};
// jauge de chances (aiguille 0..1, zone MAX à droite)
export const Gauge: React.FC<{x: number; y: number; s: number; v: number; t: number; label?: string}> = ({x, y, s, v, t, label = 'CHANCES'}) => {
  if (s <= 0.01) return null;
  const a = (k: number) => Math.PI * (1 - k);
  const arc = (k0: number, k1: number, r: number) => `M${Math.cos(a(k0)) * r} ${-Math.sin(a(k0)) * r} A${r} ${r} 0 0 1 ${Math.cos(a(k1)) * r} ${-Math.sin(a(k1)) * r}`;
  const nv = clamp(v) + (v > 0.95 ? 0.012 * Math.sin(t * 40) : 0);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <path d={arc(0, 1, 230)} fill="none" stroke="#2A2A2A" strokeWidth={46} />
        <path d={arc(0, 0.6, 230)} fill="none" stroke="#57E389" strokeWidth={46} opacity={0.75} />
        <path d={arc(0.6, 0.85, 230)} fill="none" stroke={CG} strokeWidth={46} opacity={0.85} />
        <path d={arc(0.85, 1, 230)} fill="none" stroke={RED} strokeWidth={46} />
      </g>
      {Array.from({length: 11}).map((_, i) => <path key={i} d={`M${Math.cos(a(i / 10)) * 180} ${-Math.sin(a(i / 10)) * 180} L${Math.cos(a(i / 10)) * 200} ${-Math.sin(a(i / 10)) * 200}`} stroke="#FFFFFF" strokeWidth={4} opacity={0.6} />)}
      <g transform={`rotate(${-180 * (1 - nv) + 90 - 90})`}>
        <path d={`M0 0 L${Math.cos(a(nv)) * 0} 0`} />
      </g>
      <g filter={`url(#glowS${FID})`}>
        <path d={`M0 0 L${Math.cos(a(nv)) * 205} ${-Math.sin(a(nv)) * 205}`} stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" />
        <circle r={22} fill="#0B0B0B" stroke="#FFFFFF" strokeWidth={6} />
      </g>
      <Lab x={-215} y={60} t="MIN" size={30} w={800} fill="#8A8A8A" />
      <Lab x={215} y={60} t="MAX" size={34} w={800} fill={RED} />
      <Lab x={0} y={100} t={label} size={34} w={800} fill="#DCDCDC" ls={4} />
    </g>
  );
};
// le graphique en barres : des barres grises (donnees = [étiquette, valeur]), puis une barre dorée qui monte (gold = sa hauteur)
// best = la barre de valeur « record » s'allume (0 → 1) avec l'étiquette « LE MEILLEUR »
export const SEASON = [['S1', 1], ['S2', 1.5], ['S3', 1], ['S4', 1.5], ['S5', 2], ['S6', 1]] as [string, number][];
export const UNIT = 150;
export const BarChart: React.FC<{x: number; y: number; s: number; t: number; gold: number; best: number; donnees?: [string, number][]; record?: number; labelOr?: string}> = ({x, y, s, t, gold, best, donnees = SEASON, record = 2, labelOr = '5 DÉC.'}) => {
  if (s <= 0.01) return null;
  const bw = 95, gap = 30, x0 = -440;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M${x0 - 30} 0 H${x0 + 7 * (bw + gap) + 20}`} stroke="#6A6A6A" strokeWidth={4} />
      {donnees.map(([lab, v], i) => {
        const hh = v * UNIT * eOut(prog(s, i * 0.08, 0.5));
        const bx = x0 + i * (bw + gap);
        const isBest = v === record;
        return (
          <g key={i}>
            <rect x={bx} y={-hh} width={bw} height={hh} rx={8} fill={isBest && best > 0.01 ? mixHex('#5A5A5A', '#DADADA', best) : '#4A4A4A'} stroke={isBest && best > 0.01 ? '#FFFFFF' : '#6A6A6A'} strokeWidth={isBest ? 3 + 4 * best : 3} />
            <Lab x={bx + bw / 2} y={-hh - 18} t={'×' + String(v).replace('.', ',')} size={30} w={800} fill={isBest && best > 0.01 ? '#FFFFFF' : '#9A9A9A'} />
            <Lab x={bx + bw / 2} y={40} t={lab} size={24} fill="#7A7A7A" />
          </g>
        );
      })}
      {gold > 0.01 ? (
        <g>
          <g filter={`url(#glowS${FID})`}><rect x={x0 + 6 * (bw + gap)} y={-gold * UNIT} width={bw + 20} height={gold * UNIT} rx={10} fill={C.goldHi} /></g>
          <path d={`M${x0 + 6 * (bw + gap) + (bw + 20) / 2} ${-gold * UNIT - 30} l-26 30 h52 Z`} fill={C.goldHi} filter={`url(#glowS${FID})`} />
          <Lab x={x0 + 6 * (bw + gap) + (bw + 20) / 2} y={40} t={labelOr} size={26} w={800} fill={C.goldHi} />
        </g>
      ) : null}
      {best > 0.01 ? <GoldTag x={x0 + Math.max(0, donnees.findIndex(([, v]) => v === record)) * (bw + gap) + bw / 2} y={-record * UNIT - 90} t="LE MEILLEUR" size={26} s={best} white /> : null}
    </g>
  );
};
// la machine à sous : une fenêtre où les valeurs défilent ; vals = [temps d'arrêt, texte, doré ?]
export const SlotMachine: React.FC<{x: number; y: number; s: number; t: number; vals: [number, string, boolean][]; t0: number; titre?: string}> = ({x, y, s, t, vals, t0, titre = 'BOOST DU 5 DÉC.'}) => {
  if (s <= 0.01) return null;
  const W = 640, H = 300;
  let cur = '?', gold = false, roll = 0, lever = 0;
  const pool = ['×3', '×5', '×10', '×2', '×7', 'GRATUIT', '×4'];
  let prevT = t0;
  for (const [ts, v, g] of vals) {
    if (t >= ts) { cur = v; gold = g; prevT = ts; }
    else { if (t > ts - 0.32 && t > prevT + 0.08) { roll = 1; lever = prog(t, ts - 0.32, 0.12) * (1 - prog(t, ts - 0.12, 0.12)); } break; }
  }
  const k = Math.floor(t * 30);
  const shown = roll ? pool[k % pool.length] : cur;
  const land = vals.reduce((a, [ts]) => (t >= ts ? ts : a), -9);
  const bounce = t >= land ? 1 + 0.18 * Math.exp(-(t - land) / 0.08) * Math.cos((t - land) * 40) : 1;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        <rect x={-W / 2 - 40} y={-H / 2 - 120} width={W + 80} height={H + 260} rx={40} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={8} />
        <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={20} fill="#050505" stroke={C.gold} strokeWidth={5} />
      </g>
      <Lab x={0} y={-H / 2 - 50} t={titre} size={40} w={800} fill={C.goldHi} font="SG" ls={3} />
      {Array.from({length: 14}).map((_, i) => {
        const a = (i / 14) * Math.PI * 2, on = (Math.floor(t * 8) + i) % 2;
        return <circle key={i} cx={Math.cos(a) * (W / 2 + 10)} cy={Math.sin(a) * (H / 2 + 70) + 20} r={9} fill={on ? C.goldHi : '#4A3A10'} />;
      })}
      <g transform={`translate(0 ${roll ? ((k % 3) - 1) * 14 : 0}) scale(${bounce})`} opacity={roll ? 0.55 : 1}>
        <text x={0} y={shown.length > 4 ? 36 : 62} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={shown.length > 4 ? 112 : 190} fill={gold || shown === 'GRATUIT' ? C.goldHi : '#FFFFFF'} filter={`url(#glowS${FID})`}>{shown}</text>
      </g>
      {roll ? <rect x={-W / 2} y={-H / 2} width={W} height={H} fill="url(#none)" opacity={0} /> : null}
      {/* le levier */}
      <g transform={`translate(${W / 2 + 70} -40) rotate(${70 * lever})`}>
        <path d="M0 0 V-170" stroke="#DADADA" strokeWidth={14} strokeLinecap="round" />
        <circle cx={0} cy={-180} r={30} fill={RED} filter={`url(#glowS${FID})`} />
      </g>
    </g>
  );
};
