import React from 'react';
import {C, RED, FID, mixHex} from './_base';
import {Pad} from './objets';
import {Panel} from './social';
import {Lab} from './texte';

// la grande horloge dorée (mins = minutes depuis minuit, en continu : les aiguilles peuvent tourner à toute vitesse)
export const BigClock: React.FC<{x: number; y: number; r: number; mins: number; op?: number; glow?: number; secs?: number}> = ({x, y, r, mins, op = 1, glow = 0, secs}) => {
  if (op <= 0.01 || r <= 1) return null;
  const R = 420;   // dessinée à la taille de référence puis mise à l'échelle (les chiffres et graduations restent proportionnés)
  const am = ((mins % 60) / 60) * Math.PI * 2, ah = (((mins / 60) % 12) / 12) * Math.PI * 2;
  // les aiguilles sans filtre de lueur (une ligne parfaitement verticale a une boîte de largeur nulle : le filtre la ferait disparaître)
  const hand = (a: number, back: number, len: number, w: number, col: string) => {
    const d = `M${-Math.sin(a) * back} ${Math.cos(a) * back} L${Math.sin(a) * len} ${-Math.cos(a) * len}`;
    return (
      <g>
        <path d={d} stroke={col} strokeWidth={w * 2.4} strokeLinecap="round" opacity={0.22} />
        <path d={d} stroke={col} strokeWidth={w} strokeLinecap="round" />
      </g>
    );
  };
  return (
    <g transform={`translate(${x} ${y}) scale(${r / R})`} opacity={op}>
      {glow > 0.01 ? <circle r={R + 24} fill="none" stroke={C.goldHi} strokeWidth={18} opacity={0.55 * glow} filter={`url(#glowWide${FID})`} /> : null}
      <g filter={`url(#glowS${FID})`}>
        <circle r={R} fill="#0A0806" stroke={C.goldHi} strokeWidth={14} />
        <circle r={R - 26} fill="none" stroke={C.gold} strokeWidth={4} opacity={0.6} />
      </g>
      {Array.from({length: 60}).map((_, i) => {
        const a = (i / 60) * Math.PI * 2, big = i % 5 === 0;
        const r0 = R - (big ? 72 : 54), r1 = R - 36;
        return <path key={i} d={`M${Math.sin(a) * r0} ${-Math.cos(a) * r0} L${Math.sin(a) * r1} ${-Math.cos(a) * r1}`} stroke={big ? C.goldHi : C.gold} strokeWidth={big ? 9 : 3} strokeLinecap="round" opacity={big ? 1 : 0.6} />;
      })}
      {[12, 3, 6, 9].map((n, i) => {
        const a = (i / 4) * Math.PI * 2, rr = R - 122;
        return <text key={n} x={Math.sin(a) * rr} y={-Math.cos(a) * rr + 26} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={74} fill={C.goldHi} opacity={0.9}>{n}</text>;
      })}
      {hand(ah, 30, R * 0.52, 22, C.goldHi)}
      {hand(am, 40, R * 0.8, 12, '#FFFFFF')}
      {secs !== undefined ? hand((secs / 60) * Math.PI * 2, 60, R * 0.86, 6, RED) : null}
      <circle r={20} fill={C.goldHi} />
    </g>
  );
};
// le réveil avec les minutes (16:45)
export const AlarmClockM: React.FC<{x: number; y: number; s: number; t: number; h: number; m: number; ring: number; col?: string}> = ({x, y, s, t, h, m, ring, col = C.goldHi}) => {
  if (s <= 0.01) return null;
  const sh = ring > 0.01 ? Math.sin(t * 55) * 6 * ring : 0;
  const ah = (((h + m / 60) % 12) / 12) * Math.PI * 2, am = (m / 60) * Math.PI * 2;
  const bell = (side: number) => (
    <g key={side} transform={`translate(${side * 120 + (ring > 0.01 ? Math.sin(t * 70 + side) * 5 * ring : 0)} -152) rotate(${side * 38})`}>
      <path d="M-64 0 A64 64 0 0 1 64 0 Z" fill="#0B0B0B" stroke={col} strokeWidth={8} strokeLinejoin="round" />
      <circle cx={0} cy={-70} r={10} fill={col} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y}) rotate(${sh}) scale(${s})`}>
      <g filter={`url(#glowS${FID})`}>
        {bell(-1)}
        {bell(1)}
        <path d="M-118 160 L-150 215 M118 160 L150 215" stroke={col} strokeWidth={14} strokeLinecap="round" />
        <circle r={182} fill="#0B0B0B" stroke={col} strokeWidth={10} />
      </g>
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        return <path key={i} d={`M${Math.sin(a) * 130} ${-Math.cos(a) * 130} L${Math.sin(a) * 154} ${-Math.cos(a) * 154}`} stroke={col} strokeWidth={i % 3 ? 4 : 9} opacity={0.85} />;
      })}
      <path d={`M0 0 L${Math.sin(ah) * 84} ${-Math.cos(ah) * 84}`} stroke={col} strokeWidth={15} strokeLinecap="round" />
      <path d={`M0 0 L${Math.sin(am) * 120} ${-Math.cos(am) * 120}`} stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
      <circle r={13} fill={col} />
      {ring > 0.01 ? [-1, 1].map((side) => (
        <g key={side} opacity={ring} stroke={col} strokeWidth={7} strokeLinecap="round">
          {[0, 1, 2].map((k) => {
            const a = (-60 + k * 30) * (Math.PI / 180), r0 = 250 + 12 * Math.sin(t * 40 + k);
            return <path key={k} d={`M${side * Math.cos(a) * r0} ${Math.sin(a) * r0 - 60} L${side * Math.cos(a) * (r0 + 48)} ${Math.sin(a) * (r0 + 48) - 60}`} />;
          })}
        </g>
      )) : null}
    </g>
  );
};
// le compteur des jours qui défile (day = le jour affiché, de 1 à max)
export const DayCounter: React.FC<{x: number; y: number; s: number; day: number; titre?: string; max?: number}> = ({x, y, s, day, titre = 'NOVEMBRE', max = 30}) =>
  s > 0.01 ? (
    <Panel x={x} y={y} w={520} h={230} title={titre} s={s} col={C.goldHi}>
      <text x={0} y={70} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={110} fill={C.goldHi} filter={`url(#glowS${FID})`}>{`JOUR ${String(Math.max(1, Math.min(max, Math.floor(day)))).padStart(2, '0')}`}</text>
    </Panel>
  ) : null;
// une carte du planning du 5 décembre : l'heure en haut, une icône, un texte ; kind : pad | war | doors | event
export const PlanCard: React.FC<{x: number; y: number; s: number; t: number; time: string; label: string; kind: 'pad' | 'war' | 'doors' | 'event'; col?: string; act: number; open?: number}> = ({x, y, s, t, time, label, kind, col = C.goldHi, act, open = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={0.45 + 0.55 * act}>
      <g filter={`url(#glowS${FID})`}><rect x={-230} y={-280} width={460} height={560} rx={26} fill="#0B0B0B" stroke={col} strokeWidth={act > 0.5 ? 8 : 4} /></g>
      <rect x={-230} y={-280} width={460} height={110} rx={26} fill={col} opacity={0.16 + 0.2 * act} />
      <Lab x={0} y={-205} t={time} size={64} w={800} fill={col} font="SG" />
      {kind === 'pad' ? <Pad x={0} y={10} s={1.6} col={col} /> : null}
      {kind === 'war' ? (
        <g filter={`url(#glowS${FID})`} transform={`rotate(${6 * Math.sin(t * 20) * act})`}>
          {[-1, 1].map((d) => (
            <g key={d} transform={`rotate(${d * 45})`}>
              <path d="M0 -130 V90" stroke="#FFFFFF" strokeWidth={14} strokeLinecap="round" />
              <path d="M-40 60 H40" stroke={col} strokeWidth={12} strokeLinecap="round" />
              <path d="M0 70 V120" stroke={col} strokeWidth={16} strokeLinecap="round" />
            </g>
          ))}
        </g>
      ) : null}
      {kind === 'doors' ? (
        <g>
          {open > 0.01 ? <rect x={-100} y={-100} width={200} height={220} fill={C.goldHi} opacity={0.35 * open} filter={`url(#glowWide${FID})`} /> : null}
          <g filter={`url(#glowS${FID})`}>
            <path d={`M-100 120 V-100 H${-100 + 100 * (1 - 0.85 * open)} V120 Z`} fill="#1C1408" stroke={col} strokeWidth={6} />
            <path d={`M100 120 V-100 H${100 - 100 * (1 - 0.85 * open)} V120 Z`} fill="#1C1408" stroke={col} strokeWidth={6} />
          </g>
        </g>
      ) : null}
      {kind === 'event' ? (
        <g filter={`url(#glowS${FID})`}>
          {Array.from({length: 12}).map((_, i) => { const a = (i / 12) * Math.PI * 2 + t; return <path key={i} d={`M${Math.cos(a) * 70} ${Math.sin(a) * 70} L${Math.cos(a) * (110 + 20 * act)} ${Math.sin(a) * (110 + 20 * act)}`} stroke={col} strokeWidth={8} strokeLinecap="round" />; })}
          <circle r={56} fill={col} opacity={0.9} />
          <Lab x={0} y={14} t="EVENT" size={30} w={800} fill="#0B0B0B" />
        </g>
      ) : null}
      <Lab x={0} y={222} t={label} size={label.length > 12 ? 34 : 40} w={800} fill={act > 0.5 ? '#FFFFFF' : '#9A9A9A'} />
    </g>
  ) : null;
// un calendrier mensuel : mois = son nom, jours = nombre de jours, premier = colonne du 1er (0 = lundi), marque = le jour entouré
export const Calendar: React.FC<{x: number; y: number; op: number; hi: number; mois?: string; jours?: number; premier?: number; marque?: number}> = ({x, y, op, hi, mois = 'DÉCEMBRE', jours = 31, premier = 1, marque = 5}) =>
  op > 0.01 ? (
    <g transform={`translate(${x} ${y})`} opacity={op}>
      <Lab x={0} y={CAL.top + 40} t={mois} size={52} w={800} fill="#FFFFFF" font="SG" ls={6} />
      {['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d, i) => <Lab key={i} x={-CAL.w / 2 + (i + 0.5) * (CAL.w / 7)} y={CAL.top + 84} t={d} size={26} fill="#8A8A8A" />)}
      {Array.from({length: jours}).map((_, k) => {
        const d = k + 1, c = calCell(d, premier), is5 = d === marque;
        return (
          <g key={d}>
            <rect x={c.x - CAL.w / 14 + 4} y={c.y - CAL.ch / 2 + 4} width={CAL.w / 7 - 8} height={CAL.ch - 8} rx={8} fill={is5 ? 'rgba(255,90,90,0.12)' : 'none'} stroke={is5 ? mixHex('#5A5A5A', RED, hi) : '#3A3A3A'} strokeWidth={is5 ? 4 : 2} />
            <Lab x={c.x} y={c.y + 14} t={String(d)} size={40} w={700} fill={is5 ? mixHex('#DADADA', RED, hi) : '#CFCFCF'} font="SG" />
          </g>
        );
      })}
    </g>
  ) : null;
// la position (au centre de la case) du jour d dans le calendrier (premier = colonne du 1er, 0 = lundi)
export const CAL = {w: 770, top: -300, ch: 104};
export const calCell = (d: number, premier = 1) => {
  const i = d - 1 + premier, cw = CAL.w / 7;
  return {x: -CAL.w / 2 + (i % 7 + 0.5) * cw, y: CAL.top + 90 + (Math.floor(i / 7) + 0.5) * CAL.ch};
};
