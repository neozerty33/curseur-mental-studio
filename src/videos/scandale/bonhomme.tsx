// ═══════════════════════════════════════════════════════════════════════════
//  LE BONHOMME de « SCANDALE » : le pictogramme du kit (mêmes proportions, même liseré sombre, même lueur)
//  + un VISAGE pour les gros plans (yeux, sourcils, bouche, sueur, larmes) et des DOIGTS (main tendue).
//  Tout est vectoriel : on peut zoomer sans perte.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, CG, FID, clamp, lerp} from '../../components/_base';
import {armD, legD, PoseSet, RIM} from '../../components/personnages';

const RIM_COL = '#050505';
const BLEU = '#A8DBFF'; // sueur, larmes

// L'expression : chaque réglage va de 0 à 1 (on peut les mélanger)
export type Expr = {surprise?: number; colere?: number; tristesse?: number; joie?: number; cri?: number; machoire?: number; regardBas?: number; sueur?: number; larmes?: number; t?: number; face?: number};

// le visage, dessiné dans le repère de la tête (centre 4, −150 ; rayon 24), tourné vers la droite
export const Visage: React.FC<Expr> = ({surprise = 0, colere = 0, tristesse = 0, joie = 0, cri = 0, machoire = 0, regardBas = 0, sueur = 0, larmes = 0, t = 0, face = 0}) => {
  const ink = '#050505';
  const yeux: [number, number][] = [[10, -154], [22, -153]];
  const grands = surprise > 0.5 || cri > 0.5;
  const dy = 3 * regardBas;
  // sourcils : relevés (surprise), froncés vers l'intérieur (colère), tombants à l'extérieur (tristesse)
  const yS = -162.5 - 3.5 * surprise + 1.5 * colere;
  const pente = 22 * colere - 18 * tristesse;
  // bouche
  const ouv = Math.max(surprise * 0.6, cri, machoire);
  return (
    <g transform={face > 0 ? `translate(${-12 * face} 0)` : undefined}>
      {yeux.map(([x, y], i) => (
        <g key={i}>
          {grands ? (
            <g>
              <circle cx={x} cy={y + dy} r={5.6} fill="#FFFFFF" stroke={ink} strokeWidth={1.8} />
              <circle cx={x + 1.2} cy={y + 0.6 + dy} r={2.6} fill={ink} />
            </g>
          ) : (
            <ellipse cx={x} cy={y + dy} rx={2.9} ry={lerp(4.2, 1.4, Math.max(colere * 0.6, joie * 0.7, tristesse * 0.35))} fill={ink} />
          )}
          <path d={`M${x - 5} ${yS + (i ? -1 : 0) - Math.sin((pente * Math.PI) / 180) * 5 * (i ? -1 : 1)} L${x + 5} ${yS + (i ? -1 : 0) + Math.sin((pente * Math.PI) / 180) * 5 * (i ? -1 : 1)}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
        </g>
      ))}
      {ouv > 0.15 ? (
        <ellipse cx={16} cy={-139 + 3 * machoire} rx={3.2 + 2.6 * Math.max(cri, machoire * 0.5)} ry={2.5 + 7 * ouv} fill={ink} />
      ) : joie > 0.3 ? (
        <path d="M10 -141 Q16 -135 22 -141" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      ) : tristesse > 0.3 ? (
        <path d="M10 -137 Q16 -142 22 -137" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      ) : (
        <path d={`M10 -139 H${21 - 3 * colere}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      )}
      {/* la sueur : une goutte qui glisse derrière la tête */}
      {sueur > 0.01 ? (
        <path d={`M${-17} ${-164 + 10 * ((t * 1.2) % 1)} q-5 8 0 11 q5 -3 0 -11 Z`} fill={BLEU} stroke="#FFFFFF" strokeWidth={0.8} opacity={sueur} />
      ) : null}
      {/* les larmes : des gouttes qui tombent des yeux */}
      {larmes > 0.01 ? [0, 1].map((k) => {
        const ph = (t * 0.9 + k * 0.5) % 1;
        return <path key={k} d={`M${22} ${-148 + 26 * ph} q-3 5 0 7 q3 -2 0 -7 Z`} fill={BLEU} opacity={larmes * (1 - ph)} />;
      }) : null}
    </g>
  );
};

// la main ouverte au bout du bras de devant (doigts écartés)
const doigtsD = ([u, b]: [number, number], ouv: number) => {
  const up = (u * Math.PI) / 180, fo = ((u + b) * Math.PI) / 180;
  const ex = Math.sin(up) * 28, ey = -112 + Math.cos(up) * 28;
  const hx = ex + Math.sin(fo) * 26, hy = ey + Math.cos(fo) * 26;
  return [-0.55, -0.18, 0.18, 0.55].map((d) => {
    const a = fo + d * ouv;
    return `M${hx} ${hy} l${Math.sin(a) * 9} ${Math.cos(a) * 9}`;
  }).join(' ') + ` M${hx} ${hy} l${Math.sin(fo - 1.4 * ouv) * 7} ${Math.cos(fo - 1.4 * ouv) * 7}`;
};

export const Bonhomme: React.FC<{x: number; y: number; s: number; pose: PoseSet; fill?: string; op?: number; flip?: boolean; lean?: number; nod?: number; gold?: number; bob?: number; id?: string; expr?: Expr; doigts?: number; glow?: boolean}> = ({x, y, s, pose, fill = C.fg, op = 1, flip = false, lean = 0, nod = 0, gold = 0, bob = 0, id = 'b', expr, doigts = 0, glow = true}) => {
  if (op <= 0.01) return null;
  const nd = (pose.nod ?? 0) + nod;
  const back = (col: string, ex: number) => (
    <>
      <path d={legD(pose.rl)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.78} />
      <path d={armD(pose.ra)} fill="none" stroke={col} strokeWidth={15 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.78} />
      <path d={legD(pose.ll)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-21 - ex / 2} y={-124 - ex / 2} width={42 + ex} height={70 + ex} rx={21 + ex / 2} fill={col} />
      <g transform={`rotate(${nd} 0 -126)`}><circle cx={4} cy={-150} r={24 + ex / 2} fill={col} /></g>
    </>
  );
  const front = (col: string, ex: number) => (
    <>
      <path d={armD(pose.la)} fill="none" stroke={col} strokeWidth={15 + ex} strokeLinecap="round" strokeLinejoin="round" />
      {doigts > 0.01 ? <path d={doigtsD(pose.la, doigts)} fill="none" stroke={col} strokeWidth={5 + ex * 0.6} strokeLinecap="round" /> : null}
    </>
  );
  const cid = `bh${id}${FID}`;
  const H = 175 * clamp(gold);
  const col = gold > 0.5 ? CG : fill;
  return (
    <g opacity={op}>
      <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${(pose.lean ?? 0) + lean} 0 -20)`}>
        {glow ? <g filter={`url(#glow${FID})`}>{back(col, 0)}{front(col, 0)}</g> : null}
        {back(RIM_COL, RIM)}
        {back(fill, 0)}
        {gold > 0.01 ? (
          <>
            <clipPath id={cid}><rect x={-100} y={-H} width={200} height={H + 40} /></clipPath>
            <g clipPath={`url(#${cid})`}>{back(CG, 0)}</g>
          </>
        ) : null}
        {expr ? <g transform={`rotate(${nd} 0 -126)`}><Visage {...expr} /></g> : null}
        {front(RIM_COL, RIM)}
        {front(fill, 0)}
        {gold > 0.01 ? <g clipPath={`url(#${cid})`}>{front(CG, 0)}</g> : null}
      </g>
    </g>
  );
};
