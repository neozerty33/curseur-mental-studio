// ═══════════════════════════════════════════════════════════════════════════
//  LE BONHOMME de « SCANDALE » : le pictogramme du kit (mêmes proportions, même liseré sombre, même lueur)
//  + un VISAGE pour les gros plans (yeux, sourcils, bouche, sueur, larmes) et des DOIGTS (main tendue).
//  Tout est vectoriel : on peut zoomer sans perte.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, CG, FID, clamp, lerp} from '../../components/_base';
import {armD, legD, legPts, PoseSet, RIM} from '../../components/personnages';

const RIM_COL = '#050505';
const BLEU = '#A8DBFF'; // sueur, larmes

// L'expression : chaque réglage va de 0 à 1 (on peut les mélanger)
//   (ajouts du 07/12 pour « réveille-toi » : ferme, miClos, etoiles, spirale, clin, coin, langue, dents, or, choc — tous à 0 par défaut)
export type Expr = {
  surprise?: number; colere?: number; tristesse?: number; joie?: number; cri?: number; machoire?: number; regardBas?: number; sueur?: number; larmes?: number; t?: number; face?: number;
  ferme?: number; miClos?: number; etoiles?: number; spirale?: number; clin?: number; coin?: number; langue?: number; dents?: number; or?: number; choc?: number;
  etoileCol?: string; traits?: number; rire?: number; // yeux-étoiles (blancs sur un visage doré), larmes de joie en traits, grand sourire ouvert (bouche en D)
};
const OR_VIF = '#D4AF37'; // l'or premium (jamais de jaune vif)
const etoile4 = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28} Z`;

// le visage, dessiné dans le repère de la tête (centre 4, −150 ; rayon 24), tourné vers la droite (face = 1 : de face)
export const Visage: React.FC<Expr> = ({surprise = 0, colere = 0, tristesse = 0, joie = 0, cri = 0, machoire = 0, regardBas = 0, sueur = 0, larmes = 0, t = 0, face = 0,
  ferme = 0, miClos = 0, etoiles = 0, spirale = 0, clin = 0, coin = 0, langue = 0, dents = 0, or = 0, choc = 0, etoileCol = OR_VIF, traits = 0, rire = 0}) => {
  const ink = '#050505';
  const yeux: [number, number][] = [[10, -154], [22, -153]];
  const grands = surprise > 0.5 || cri > 0.5;
  const dy = 3 * regardBas;
  // sourcils : relevés (surprise), froncés vers l'intérieur (colère), tombants à l'extérieur (tristesse)
  const yS = -162.5 - 3.5 * surprise + 1.5 * colere + 1.5 * miClos;
  const pente = 22 * colere - 18 * tristesse;
  // bouche
  const ouv = Math.max(surprise * 0.6, cri, machoire);
  const oeil = (x: number, y: number, i: number) => {
    if (etoiles > 0.5) return <path d={etoile4(x, y + dy, 6.5)} fill={etoileCol} stroke={ink} strokeWidth={1.2} />;
    if (spirale > 0.5) {
      const pts: string[] = [];
      for (let k = 0; k <= 26; k++) { const an = k * 0.62 + t * 9 * (i ? -1 : 1), r = 0.4 + k * 0.2; pts.push(`${x + Math.cos(an) * r} ${y + dy + Math.sin(an) * r}`); }
      return <path d={'M' + pts.join(' L')} fill="none" stroke={ink} strokeWidth={1.4} strokeLinecap="round" />;
    }
    if (ferme > 0.5 || (clin > 0.5 && i === 1)) return <path d={`M${x - 3.5} ${y + dy} Q${x} ${y + dy + (joie > 0.3 || coin > 0.3 ? -3 : 3)} ${x + 3.5} ${y + dy}`} fill="none" stroke={ink} strokeWidth={2.2} strokeLinecap="round" />;
    if (miClos > 0.3) return <g><ellipse cx={x} cy={y + 1.2 + dy} rx={2.9} ry={1.8} fill={ink} /><path d={`M${x - 4} ${y - 0.8 + dy} H${x + 4}`} stroke={ink} strokeWidth={2} strokeLinecap="round" /></g>;
    if (grands) return <g><circle cx={x} cy={y + dy} r={5.6} fill="#FFFFFF" stroke={ink} strokeWidth={1.8} /><circle cx={x + 1.2} cy={y + 0.6 + dy} r={2.6} fill={ink} />{or > 0.3 ? <circle cx={x + 2.2} cy={y - 1.2 + dy} r={1.3} fill={OR_VIF} /> : null}</g>;
    return <g><ellipse cx={x} cy={y + dy} rx={2.9} ry={lerp(4.2, 1.4, Math.max(colere * 0.6, joie * 0.7, tristesse * 0.35))} fill={or > 0.3 ? OR_VIF : ink} stroke={or > 0.3 ? ink : 'none'} strokeWidth={0.8} /></g>;
  };
  return (
    <g transform={face > 0 ? `translate(${-12 * face} 0)` : undefined}>
      {yeux.map(([x, y], i) => (
        <g key={i}>
          {oeil(x, y, i)}
          {etoiles > 0.5 || spirale > 0.5 ? null : <path d={`M${x - 5} ${yS + (i ? -1 : 0) - Math.sin((pente * Math.PI) / 180) * 5 * (i ? -1 : 1)} L${x + 5} ${yS + (i ? -1 : 0) + Math.sin((pente * Math.PI) / 180) * 5 * (i ? -1 : 1)}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />}
        </g>
      ))}
      {dents > 0.3 ? (
        <g><rect x={9} y={-142} width={14} height={7} rx={2} fill="#FFFFFF" stroke={ink} strokeWidth={1.8} />{[13.5, 18].map((xx) => <path key={xx} d={`M${xx} -142 V-135`} stroke={ink} strokeWidth={1.2} />)}<path d="M9 -138.5 H23" stroke={ink} strokeWidth={1.1} /></g>
      ) : rire > 0.3 ? (
        <path d="M8.5 -143.5 Q16 -128 23.5 -143.5 Z" fill={ink} stroke={ink} strokeWidth={1.2} strokeLinejoin="round" />
      ) : ouv > 0.15 ? (
        <ellipse cx={16} cy={-139 + 3 * machoire} rx={3.2 + 2.6 * Math.max(cri, machoire * 0.5)} ry={2.5 + 7 * ouv} fill={ink} />
      ) : coin > 0.3 ? (
        <path d="M11 -139.5 Q17 -138.5 22 -143" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      ) : joie > 0.3 ? (
        <path d="M10 -141 Q16 -135 22 -141" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      ) : tristesse > 0.3 ? (
        <path d="M10 -137 Q16 -142 22 -137" fill="none" stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      ) : (
        <path d={`M10 -139 H${21 - 3 * colere}`} stroke={ink} strokeWidth={2.4} strokeLinecap="round" />
      )}
      {langue > 0.3 ? <path d="M20 -139 q4 1 4 5 q-3 3 -5 -1 Z" fill="#FF6CB8" stroke={ink} strokeWidth={1.2} /> : null}
      {/* la sueur : une goutte qui glisse derrière la tête */}
      {sueur > 0.01 ? (
        <path d={`M${-17} ${-164 + 10 * ((t * 1.2) % 1)} q-5 8 0 11 q5 -3 0 -11 Z`} fill={BLEU} stroke="#FFFFFF" strokeWidth={0.8} opacity={sueur} />
      ) : null}
      {/* les larmes : des gouttes qui tombent des yeux */}
      {larmes > 0.01 ? [0, 1].map((k) => {
        const ph = (t * 0.9 + k * 0.5) % 1;
        return <path key={k} d={`M${22} ${-148 + 26 * ph} q-3 5 0 7 q3 -2 0 -7 Z`} fill={BLEU} opacity={larmes * (1 - ph)} />;
      }) : null}
      {/* les larmes de joie, en traits qui coulent des yeux */}
      {traits > 0.01 ? yeux.map(([x, y], i) => [0, 1].map((k) => {
        const ph = (t * 2.2 + k * 0.5 + i * 0.25) % 1;
        return <path key={`${i}${k}`} d={`M${x + (i ? 3 : -3)} ${y + 5 + 14 * ph} q${i ? 2 : -2} 4 0 7`} fill="none" stroke="#4FC3D0" strokeWidth={2} strokeLinecap="round" opacity={traits * (1 - ph)} />;
      })) : null}
      {/* les traits de choc autour de la tête */}
      {choc > 0.01 ? Array.from({length: 8}).map((_, k) => {
        const an = -Math.PI * 0.95 + (k / 7) * Math.PI * 0.9 + 0.05 * Math.sin(t * 40 + k);
        const r0 = 30 + 2 * Math.sin(t * 50 + k), r1 = r0 + 9 * choc;
        return <path key={'c' + k} d={`M${4 + Math.cos(an) * r0} ${-150 + Math.sin(an) * r0} L${4 + Math.cos(an) * r1} ${-150 + Math.sin(an) * r1}`} stroke={ink === '#050505' ? '#F2F2F2' : ink} strokeWidth={2.6} strokeLinecap="round" />;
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

// ── v3 « réveille-toi » (07/12/2026) : des DÉTAILS de sweat à capuche (encolure, cordons, poche kangourou, ourlet,
//    poignets, baskets) et des MOTIFS GRAVÉS LUMINEUX qui se dessinent sur lui quand il devient doré.
//    Les deux sont optionnels (désactivés par défaut) : « scandale » reste identique.
const pied = (l: [number, number]) => {
  const p = legPts(l[0], l[1]);
  return {...p, b: l[0] - l[1]};
};
const poignet = ([u, b]: [number, number], k = 20) => {
  const up = (u * Math.PI) / 180, fo = ((u + b) * Math.PI) / 180;
  const ex = Math.sin(up) * 28, ey = -112 + Math.cos(up) * 28;
  return {x: ex + Math.sin(fo) * k, y: ey + Math.cos(fo) * k, fo};
};
const Chaussure: React.FC<{l: [number, number]; col: string; ex: number}> = ({l, col, ex}) => {
  const f = pied(l), a = (f.b * Math.PI) / 180;
  // la basket : vers l'avant (perpendiculaire au bas de la jambe), un peu sous la cheville
  const cx = f.fx + Math.cos(a) * 6 + Math.sin(a) * 5, cy = f.fy - Math.sin(a) * 6 + Math.cos(a) * 5;
  return <ellipse cx={cx} cy={cy} rx={14 + ex / 2} ry={8 + ex / 2} transform={`rotate(${-f.b} ${cx} ${cy})`} fill={col} />;
};
const TRAIT_DETAIL = 'rgba(15,12,8,0.42)';
const Details: React.FC<{pose: PoseSet; nd: number}> = ({pose, nd}) => {
  const sem = (l: [number, number]) => {
    const f = pied(l), a = (f.b * Math.PI) / 180;
    const cx = f.fx + Math.cos(a) * 6 + Math.sin(a) * 5, cy = f.fy - Math.sin(a) * 6 + Math.cos(a) * 5;
    return <path d={`M${cx - 13} ${cy + 3} H${cx + 13} M${cx + 4} ${cy - 6} q6 1 9 6`} transform={`rotate(${-f.b} ${cx} ${cy})`} fill="none" stroke={TRAIT_DETAIL} strokeWidth={1.1} strokeLinecap="round" />;
  };
  const w = poignet(pose.ra);
  return (
    <g fill="none" stroke={TRAIT_DETAIL} strokeWidth={1.1} strokeLinecap="round" strokeLinejoin="round">
      {sem(pose.rl)}{sem(pose.ll)}
      <path d={`M${w.x - Math.cos(w.fo) * 7.5} ${w.y + Math.sin(w.fo) * 7.5} L${w.x + Math.cos(w.fo) * 7.5} ${w.y - Math.sin(w.fo) * 7.5}`} />
      {/* l'encolure de la capuche, les cordons et leurs embouts */}
      <g transform={`rotate(${nd * 0.3} 0 -126)`}>
        <path d="M-16 -121 Q3 -109 23 -121" />
        <path d="M-12 -118 Q3 -104 19 -118" opacity={0.6} />
        <path d="M-1 -112 l-1.5 15 M8 -112 l1.5 15" />
        <circle cx={-2.5} cy={-96} r={1.4} fill={TRAIT_DETAIL} stroke="none" />
        <circle cx={9.5} cy={-96} r={1.4} fill={TRAIT_DETAIL} stroke="none" />
      </g>
      {/* la poche kangourou, l'ourlet bord-côte, une couture d'épaule */}
      <path d="M-14 -72 L-10 -89 H16 L20 -72" />
      <path d="M-16.5 -63 Q2 -60 18.5 -63" />
      <path d="M-15 -60 Q2 -57 16 -60" opacity={0.6} />
      <path d="M-20 -104 Q-12 -110 -4 -108" opacity={0.7} />
    </g>
  );
};
const LUM = '#FFF4D6';
const Motifs: React.FC<{pose: PoseSet; nd: number; m: number; t: number}> = ({pose, nd, m, t}) => {
  const pulse = 0.78 + 0.22 * Math.sin(t * 5);
  const trace = {pathLength: 100, strokeDasharray: `${100 * m} 100`};
  const ligne = (d: string, k: string, larg = 0.7) => (
    <g key={k}>
      <path d={d} fill="none" stroke={LUM} strokeWidth={larg * 3.4} strokeLinecap="round" opacity={0.22} {...trace} />
      <path d={d} fill="none" stroke={LUM} strokeWidth={larg} strokeLinecap="round" opacity={0.95} {...trace} />
    </g>
  );
  const membres = [legD(pose.rl), armD(pose.ra), legD(pose.ll), armD(pose.la)];
  const joints = [legPts(pose.ll[0], pose.ll[1]), legPts(pose.rl[0], pose.rl[1])].map((p) => ({x: p.kx, y: p.ky}))
    .concat([pose.la, pose.ra].map(([u]) => ({x: Math.sin((u * Math.PI) / 180) * 28, y: -112 + Math.cos((u * Math.PI) / 180) * 28})));
  return (
    <g opacity={pulse}>
      {/* les membres : une ligne de points gravés le long de chaque membre, une étoile à chaque articulation */}
      {membres.map((d, k) => <path key={'m' + k} d={d} fill="none" stroke={LUM} strokeWidth={1.3} strokeLinecap="round" strokeDasharray="0.1 5.5" opacity={0.9 * m} />)}
      {joints.map((j, k) => <path key={'j' + k} d={etoile4(j.x, j.y, 3.4 * m)} fill={LUM} opacity={0.9} />)}
      {/* le torse : un filet gravé qui suit son contour, des chevrons, la rosace sur le cœur */}
      {ligne('M-16 -112 Q-17 -120 -8 -121 M10 -121 Q17 -120 17 -112 L17 -76 Q17 -60 0 -59 Q-16 -60 -16 -76 Z', 'c', 0.6)}
      {ligne('M-12 -86 L2 -77 L16 -86 M-12 -79 L2 -70 L16 -79', 'v', 0.55)}
      <circle cx={3} cy={-101} r={8.5 * m} fill="none" stroke={LUM} strokeWidth={0.5} opacity={0.9} />
      <path d={etoile4(3, -101, 6.5 * m)} fill={LUM} opacity={0.95} />
      {/* la tête : des arcs gravés (comme des cheveux burinés) */}
      <g transform={`rotate(${nd} 0 -126)`}>
        {ligne('M-16 -158 Q-8 -172 8 -173 M-19 -149 Q-15 -166 -2 -174', 'h', 0.55)}
      </g>
    </g>
  );
};

export const Bonhomme: React.FC<{x: number; y: number; s: number; pose: PoseSet; fill?: string; op?: number; flip?: boolean; lean?: number; nod?: number; gold?: number; bob?: number; id?: string; expr?: Expr; doigts?: number; glow?: boolean; rim?: string; aura?: number; details?: boolean; motifs?: number}> = ({x, y, s, pose, fill = C.fg, op = 1, flip = false, lean = 0, nod = 0, gold = 0, bob = 0, id = 'b', expr, doigts = 0, glow = true, rim = RIM_COL, aura = 0, details = false, motifs = 0}) => {
  if (op <= 0.01) return null;
  const nd = (pose.nod ?? 0) + nod;
  const back = (col: string, ex: number) => (
    <>
      <path d={legD(pose.rl)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.78} />
      {details ? <Chaussure l={pose.rl} col={col} ex={ex} /> : null}
      <path d={armD(pose.ra)} fill="none" stroke={col} strokeWidth={15 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.78} />
      <path d={legD(pose.ll)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" />
      {details ? <Chaussure l={pose.ll} col={col} ex={ex} /> : null}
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
        {aura > 0.01 ? <g opacity={0.55 * aura}>{back(OR_VIF, 26)}{front(OR_VIF, 26)}</g> : null}
        {back(rim, RIM)}
        {back(fill, 0)}
        {gold > 0.01 ? (
          <>
            <clipPath id={cid}><rect x={-100} y={-H} width={200} height={H + 40} /></clipPath>
            <g clipPath={`url(#${cid})`}>{back(CG, 0)}</g>
          </>
        ) : null}
        {details ? <Details pose={pose} nd={nd} /> : null}
        {motifs > 0.01 && gold > 0.01 ? <g clipPath={`url(#${cid})`}><Motifs pose={pose} nd={nd} m={clamp(motifs)} t={expr?.t ?? 0} /></g> : null}
        {expr ? <g transform={`rotate(${nd} 0 -126)`}><Visage {...expr} /></g> : null}
        {front(rim, RIM)}
        {front(fill, 0)}
        {gold > 0.01 ? <g clipPath={`url(#${cid})`}>{front(CG, 0)}</g> : null}
        {details ? (() => {
          const w = poignet(pose.la);
          return <path d={`M${w.x - Math.cos(w.fo) * 7.5} ${w.y + Math.sin(w.fo) * 7.5} L${w.x + Math.cos(w.fo) * 7.5} ${w.y - Math.sin(w.fo) * 7.5}`} stroke={TRAIT_DETAIL} strokeWidth={1.1} strokeLinecap="round" />;
        })() : null}
        {motifs > 0.01 && gold > 0.01 ? <g clipPath={`url(#${cid})`} opacity={0.9 * clamp(motifs)}><path d={armD(pose.la)} fill="none" stroke={LUM} strokeWidth={1.3} strokeLinecap="round" strokeDasharray="0.1 5.5" /></g> : null}
      </g>
    </g>
  );
};
