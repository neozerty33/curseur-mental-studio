// ═══════════════════════════════════════════════════════════════════════════
//  « RÉVEILLE-TOI » — les objets, style « montre de luxe / billet gravé » (Fabian, 07/12/2026).
//  Chaque objet : une forme forte (contour net), des détails intérieurs (gravures, graduations, chiffres, motifs),
//  des micro-textures fines (guilloché, hachures, moletage, grain, reflets), au moins une micro-animation continue,
//  et une idée originale. Les grandes surfaces restent sombres (noir, ardoise) ou en or profond : l'image reste
//  sombre à plus de 60 % et sans zone de jaune vif ; l'or clair et le champagne sont pour les traits et les reflets.
//  Les textes de la scène sont en Anton (grasse et serrée, comme le logo « THE POLICE »), avec une ombre douce.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {FID} from '../../engine/fid';
import {clamp, eInOut, eOut, lerp, prog, rnd} from '../../engine/maths';
import {Engrenage, Graduations, Grain, Guilloche, Hachures, LUXE, Moletage, NS, Reflet, Rouleaux, TexteGrave, TraitsDeSon, urlAcier, urlLueur, urlOmbreTexte, urlOr, urlOrH, urlOrR, urlRouge} from '../../components/luxe';

export const COUL = {
  noir: '#0B0B0B', encre: '#050505', blanc: '#F2F2F2', gris: '#8A8A8A', grisF: '#4A4A4A', teal: '#4FC3D0',
  or: '#D4AF37', orC: '#F3E2B3', orF: '#A67C2E', rouge: '#E23B3B', rose: '#FF6CB8', ardoise: '#141414', creme: '#EDE8DC',
};
// le contour net (épaisseur fixe à l'écran, quel que soit le zoom)
export const T = {vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const etoile4 = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.26} ${y - r * 0.26} L${x + r} ${y} L${x + r * 0.26} ${y + r * 0.26} L${x} ${y + r} L${x - r * 0.26} ${y + r * 0.26} L${x - r} ${y} L${x - r * 0.26} ${y - r * 0.26} Z`;
const ANTON = 'Anton';
let nClip = 0;
const cle = (base: string) => `${base}${nClip++ % 1000000}${FID}`;

// ═══ LE RÉVEIL ═══ boîtier d'acier gravé, cadran guilloché, graduations fines, chiffres, aiguilles ciselées (Breguet),
//     cloches gravées qui vibrent avec des traits de son. Idée : une fenêtre « squelette » montre ses engrenages, qui
//     s'emballent quand il sonne ; les chiffres font une vague autour du cadran à chaque sonnerie.
export const Reveil: React.FC<{x: number; y: number; s: number; t: number; sonne?: number; heure?: number; affiche?: string; aiguilles?: number}> = ({x, y, s, t, sonne = 0, heure = 6, affiche}) => {
  if (s <= 0.01) return null;
  const R = 150;
  const saut = sonne * Math.abs(Math.sin(t * 34)) * 22;
  const tilt = sonne * Math.sin(t * 58) * 6;
  const marteau = sonne * Math.sin(t * 2 * Math.PI * 12) * 18;
  const vib = (d: number) => sonne * Math.sin(t * 2 * Math.PI * 24 + d) * 3.5;
  const hA = ((heure % 12) / 12) * 360, mA = (((heure * 60) % 60) / 60) * 360, sA = (t * 36) % 360;
  const fen = cle('rvf');
  const aiguille = (L: number, larg: number, rond: number, col: string) => (
    <g>
      <path d={`M${-larg / 2} 10 L${-larg / 2} ${-L * 0.72} L0 ${-L} L${larg / 2} ${-L * 0.72} L${larg / 2} 10 Z`} fill={col} stroke="#1A1A1A" strokeWidth={0.8} {...NS} />
      <circle cy={-L * 0.78} r={rond} fill="#0D0D0E" stroke={col} strokeWidth={larg * 0.6} />
    </g>
  );
  return (
    <g transform={`translate(${x} ${y - saut}) rotate(${tilt}) scale(${s})`}>
      {sonne > 0.05 ? (
        <g>
          <TraitsDeSon x={-R * 0.98} y={-R * 0.86} t={t} sens={-1} r0={70} op={sonne} />
          <TraitsDeSon x={R * 0.98} y={-R * 0.86} t={t + 0.15} sens={1} r0={70} op={sonne} />
          {/* les petites vibrations au trait sous les pieds */}
          {[-1, 1].map((d) => [0, 1, 2].map((k) => {
            const p = (t * 5 + k / 3 + (d > 0 ? 0.5 : 0)) % 1;
            return <path key={`${d}${k}`} d={`M${d * (122 + 14 * k)} ${R + 26 + 6 * p} l${d * 16} ${-8}`} stroke={LUXE.creme} strokeWidth={1.4} opacity={sonne * (1 - p)} {...NS} />;
          }))}
        </g>
      ) : null}
      {/* pieds et anse */}
      {[-1, 1].map((d) => <g key={'p' + d}><path d={`M${d * 88} ${R * 0.62} L${d * 120} ${R + 22}`} stroke="#8E9297" strokeWidth={16} strokeLinecap="round" /><path d={`M${d * 86} ${R * 0.62} L${d * 117} ${R + 20}`} stroke="#E8EAEC" strokeWidth={3} strokeLinecap="round" opacity={0.6} /></g>)}
      <path d={`M-46 ${-R - 4} C-46 ${-R - 64} 46 ${-R - 64} 46 ${-R - 4}`} fill="none" stroke="#9EA3A9" strokeWidth={11} strokeLinecap="round" />
      <path d={`M-40 ${-R - 8} C-40 ${-R - 56} 40 ${-R - 56} 40 ${-R - 8}`} fill="none" stroke="#E8EAEC" strokeWidth={2} opacity={0.5} />
      {/* les cloches gravées */}
      {[-1, 1].map((d) => (
        <g key={'c' + d} transform={`rotate(${d * 32 + vib(d)} ${d * 84} ${-R * 0.74})`}>
          <path d={`M${d * 84 - 64} ${-R * 0.74} A64 64 0 0 1 ${d * 84 + 64} ${-R * 0.74} Z`} fill={urlAcier()} stroke="#4A4E53" strokeWidth={1.5} {...NS} />
          {[0.8, 0.58, 0.36].map((f) => <path key={f} d={`M${d * 84 - 64 * f} ${-R * 0.74 - 3} A${64 * f} ${64 * f} 0 0 1 ${d * 84 + 64 * f} ${-R * 0.74 - 3}`} fill="none" stroke="rgba(50,54,60,0.55)" strokeWidth={0.9} {...NS} />)}
          <path d={`M${d * 84 - 40} ${-R * 0.74 - 40} A48 48 0 0 1 ${d * 84 - 8} ${-R * 0.74 - 58}`} fill="none" stroke="#FFFFFF" strokeWidth={2.5} opacity={0.55} />
          <rect x={d * 84 - 68} y={-R * 0.74 - 4} width={136} height={9} rx={4.5} fill="#7E8389" />
          <circle cx={d * 84} cy={-R * 0.74 - 66} r={8} fill="#C9CCD0" stroke="#55595E" strokeWidth={1} {...NS} />
        </g>
      ))}
      {/* le marteau qui frappe entre les cloches */}
      <g transform={`rotate(${marteau} 0 ${-R * 0.92})`}>
        <path d={`M0 ${-R * 0.92} L0 ${-R * 1.3}`} stroke="#C9CCD0" strokeWidth={6} strokeLinecap="round" />
        <circle cx={0} cy={-R * 1.33} r={12} fill={urlAcier()} stroke="#4A4E53" strokeWidth={1.2} {...NS} />
      </g>
      {/* le boîtier : lunette d'acier moletée */}
      <circle r={R} fill={urlAcier()} stroke="#3E4247" strokeWidth={2} {...NS} />
      {Array.from({length: 96}).map((_, k) => {
        const a = (k / 96) * Math.PI * 2;
        return <path key={'m' + k} d={`M${Math.cos(a) * (R - 3)} ${Math.sin(a) * (R - 3)} L${Math.cos(a) * (R - 11)} ${Math.sin(a) * (R - 11)}`} stroke="#5C6066" strokeWidth={0.8} opacity={0.55} {...NS} />;
      })}
      <circle r={R - 14} fill="#0D0D0E" stroke="#2A2D31" strokeWidth={2} {...NS} />
      {/* le cadran : guilloché, couronne des minutes, chiffres */}
      <Guilloche x={0} y={0} r={R - 42} lobes={18} traits={12} col={LUXE.orC} op={0.17} rot={t * 3} />
      <circle r={R - 21} fill="none" stroke="rgba(237,232,220,0.45)" strokeWidth={1} {...NS} />
      <Graduations x={0} y={0} r={R - 23} n={60} long={12} court={5} chaque={5} col={LUXE.creme} op={0.9} />
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const onde = sonne * Math.max(0, Math.sin(t * 16 - i * 0.9)) * 9;
        const rr = R - 54 + onde;
        return <text key={'n' + i} x={Math.cos(a) * rr} y={Math.sin(a) * rr + (i % 3 ? 8 : 11)} textAnchor="middle" fontFamily={ANTON} fontSize={i % 3 ? 22 : 31} fill={LUXE.creme} filter={urlOmbreTexte()}>{i === 0 ? 12 : i}</text>;
      })}
      <text x={0} y={22} textAnchor="middle" fontFamily={ANTON} fontSize={10} letterSpacing="0.3em" fill={LUXE.orC} opacity={0.75}>CURSEUR MENTAL</text>
      {/* la fenêtre squelette : ses engrenages tournent, et s'emballent quand il sonne */}
      <defs><clipPath id={fen}><circle cx={0} cy={R * 0.5} r={28} /></clipPath></defs>
      <circle cx={0} cy={R * 0.5} r={31} fill="#050505" stroke={LUXE.or} strokeWidth={1.6} {...NS} />
      <g clipPath={`url(#${fen})`}>
        <Engrenage x={-11} y={R * 0.5 - 5} r={18} dents={12} rot={t * (50 + 520 * sonne)} rayons={4} />
        <Engrenage x={15} y={R * 0.5 + 12} r={13} dents={9} rot={-t * (72 + 740 * sonne)} rayons={3} teinte="acier" />
        <Engrenage x={14} y={R * 0.5 - 19} r={9} dents={8} rot={-t * (100 + 1040 * sonne)} rayons={3} />
      </g>
      {affiche ? (
        <g>
          <rect x={-48} y={-58} width={96} height={36} rx={6} fill="#050505" stroke={LUXE.or} strokeWidth={1.3} {...NS} />
          <text x={0} y={-30} textAnchor="middle" fontFamily={ANTON} fontSize={27} letterSpacing="0.06em" fill={LUXE.orC}>{affiche}</text>
        </g>
      ) : null}
      {/* les aiguilles ciselées (heures, minutes) et la trotteuse dorée */}
      <g transform={`rotate(${hA})`}>{aiguille(62, 7, 6, '#E8EAEC')}</g>
      <g transform={`rotate(${mA})`}>{aiguille(100, 5, 4.5, '#E8EAEC')}</g>
      <g transform={`rotate(${sA})`}>
        <path d="M0 24 L0 -116" stroke={LUXE.or} strokeWidth={1.8} {...NS} />
        <circle cy={20} r={5} fill={LUXE.or} />
      </g>
      <circle r={8} fill={urlOrR()} stroke="#5A4418" strokeWidth={1} {...NS} />
      <circle r={2.6} fill="#0D0D0E" />
      {/* le verre : un reflet courbe */}
      <path d={`M${-R * 0.66} ${-R * 0.34} A${R * 0.78} ${R * 0.78} 0 0 1 ${R * 0.16} ${-R * 0.74}`} fill="none" stroke="#FFFFFF" strokeWidth={7} opacity={0.09} />
    </g>
  );
};

// ═══ LA TABLE ═══ plateau à chant gravé, pieds tournés
export const Table: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={24} rx={6} fill="#151313" stroke={LUXE.creme} strokeWidth={2} {...NS} />
    <path d={`M${x - w / 2 + 10} ${y + 8} H${x + w / 2 - 10}`} stroke="rgba(237,232,220,0.3)" strokeWidth={1} {...NS} />
    {[-1, 1].map((d) => (
      <g key={d}>
        <path d={`M${x + d * (w / 2 - 34)} ${y + 24} V${y + 160}`} stroke={LUXE.creme} strokeWidth={2.2} {...NS} />
        {[50, 70, 120].map((yy) => <ellipse key={yy} cx={x + d * (w / 2 - 34)} cy={y + yy} rx={9} ry={4} fill="#151313" stroke={LUXE.creme} strokeWidth={1.2} {...NS} />)}
      </g>
    ))}
  </g>
);

// ═══ LE LIT ═══ tête de lit à panneau gravé, couverture matelassée (surpiqûres en losanges), oreiller cousu
export const Lit: React.FC<{x: number; y: number; s: number; couverture?: number; t?: number}> = ({x, y, s, couverture = 1, t = 0}) => {
  const cid = cle('lit');
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-262} y={-186} width={30} height={186} rx={8} fill="#141212" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <rect x={-256} y={-170} width={18} height={70} rx={4} fill="none" stroke="rgba(237,232,220,0.35)" strokeWidth={1} {...NS} />
      <circle cx={-247} cy={-120} r={5} fill="none" stroke={LUXE.orC} strokeWidth={1} opacity={0.6} {...NS} />
      <rect x={232} y={-112} width={28} height={112} rx={8} fill="#141212" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <rect x={-240} y={-72} width={480} height={48} rx={12} fill="#181616" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <path d="M-230 -50 H230" stroke="rgba(237,232,220,0.25)" strokeWidth={1} {...NS} />
      <rect x={-228} y={-116} width={112} height={46} rx={20} fill="#E9E3D6" stroke="#2A2620" strokeWidth={1.5} {...NS} />
      <path d="M-220 -93 Q-172 -86 -124 -93" fill="none" stroke="rgba(60,50,40,0.45)" strokeWidth={1} strokeDasharray="4 4" {...NS} />
      {couverture > 0.01 ? (
        <g opacity={couverture}>
          <defs><clipPath id={cid}><path d={`M-122 -70 L-112 -118 Q40 ${-152 + 20 * (1 - couverture) + 3 * Math.sin(t * 1.6)} 226 -110 L230 -70 Z`} /></clipPath></defs>
          <path d={`M-122 -70 L-112 -118 Q40 ${-152 + 20 * (1 - couverture) + 3 * Math.sin(t * 1.6)} 226 -110 L230 -70 Z`} fill="#2C6E76" stroke="#0E2E32" strokeWidth={1.5} {...NS} />
          <g clipPath={`url(#${cid})`} opacity={0.5}>
            {Array.from({length: 16}).map((_, k) => <path key={'a' + k} d={`M${-160 + 34 * k} -40 l60 -100`} stroke="#9FD6DC" strokeWidth={0.9} strokeDasharray="5 4" {...NS} />)}
            {Array.from({length: 16}).map((_, k) => <path key={'b' + k} d={`M${-160 + 34 * k} -140 l60 100`} stroke="#9FD6DC" strokeWidth={0.9} strokeDasharray="5 4" {...NS} />)}
          </g>
          <path d="M-118 -78 Q40 -96 226 -80" fill="none" stroke="#9FD6DC" strokeWidth={1.2} opacity={0.6} {...NS} />
        </g>
      ) : null}
    </g>
  );
};

// ═══ UN GRAND CHIFFRE ═══ en Anton, ombre douce (plus de contour épais), dégradé or possible, rempli d'un guilloché gravé
export const GrosChiffre: React.FC<{x: number; y: number; txt: string; taille: number; s: number; col?: string; contour?: string; or?: boolean; guilloche?: boolean; t?: number}> = ({x, y, txt, taille, s, col = COUL.creme, or = false, guilloche = false, t = 0}) => {
  if (s <= 0.01) return null;
  const cid = cle('gc');
  const ty = taille * 0.36;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id={cid}><text x={0} y={ty} textAnchor="middle" fontFamily={ANTON} fontSize={taille}>{txt}</text></clipPath></defs>
      <g filter={urlOmbreTexte()}>
        {or ? <text x={0} y={ty - 2} textAnchor="middle" fontFamily={ANTON} fontSize={taille} fill="#FFF7E2" opacity={0.9}>{txt}</text> : null}
        <text x={0} y={ty} textAnchor="middle" fontFamily={ANTON} fontSize={taille} fill={or ? urlOr() : col}>{txt}</text>
      </g>
      {guilloche ? <g clipPath={`url(#${cid})`}><Guilloche x={0} y={0} r={taille * 0.55} lobes={22} traits={16} col={or ? '#6B4F1D' : '#8A8A8A'} op={0.5} rot={t * 6} amp={0.06} /></g> : null}
      <Reflet x={-taille * 0.5} y={-taille * 0.4} w={taille} h={taille * 0.8} t={t} periode={2.2} op={0.12} />
    </g>
  );
};

// ═══ LE « 24 » GÉANT, FAIT D'ENGRENAGES ═══ (l'idée de Fabian) : chaque chiffre est une forme découpée remplie
//     d'engrenages qui s'engrènent et tournent (sens alternés) ; filet champagne autour des chiffres.
export const Engrenages24: React.FC<{x: number; y: number; taille: number; s: number; t: number; txt?: string; vitesse?: number}> = ({x, y, taille, s, t, txt = '24', vitesse = 1}) => {
  if (s <= 0.01) return null;
  const cid = cle('e24');
  const ty = taille * 0.36;
  const R = taille * 0.085, dx = R * 1.9, dy = R * 1.66;
  const W = taille * 1.05, H = taille * 0.8;
  const roues: React.ReactNode[] = [];
  const pignons: React.ReactNode[] = [];
  let k = 0;
  for (let j = 0; j * dy < H + dy; j++) {
    for (let i = 0; i * dx < W + dx; i++) {
      const cx = -W / 2 + i * dx + (j % 2 ? dx / 2 : 0), cy = -H / 2 + j * dy;
      const r = R * (0.86 + 0.24 * rnd(k * 1.3 + 7));
      const sens = (i + j) % 2 ? 1 : -1;
      const q = rnd(k * 2.7 + 3);
      roues.push(<Engrenage key={k} x={cx} y={cy} r={r} dents={Math.round(r / (taille * 0.011))} rot={sens * vitesse * t * (200 / (r / R)) + 13 * k} rayons={5} teinte={q < 0.2 ? 'acier' : q < 0.38 ? 'sombre' : 'or'} />);
      // un petit pignon dans le creux, qui tourne vite en sens inverse
      pignons.push(<Engrenage key={'p' + k} x={cx + dx / 2} y={cy + dy * 0.55} r={R * 0.42} dents={9} rot={-sens * vitesse * t * 520 + 7 * k} rayons={3} teinte={q < 0.5 ? 'acier' : 'or'} />);
      k++;
    }
  }
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id={cid}><text x={0} y={ty} textAnchor="middle" fontFamily={ANTON} fontSize={taille}>{txt}</text></clipPath></defs>
      <text x={0} y={ty} textAnchor="middle" fontFamily={ANTON} fontSize={taille} fill="#16110A" filter={urlOmbreTexte()}>{txt}</text>
      <g clipPath={`url(#${cid})`}>{pignons}{roues}</g>
      <text x={0} y={ty} textAnchor="middle" fontFamily={ANTON} fontSize={taille} fill="none" stroke={LUXE.orC} strokeWidth={2.6} {...NS}>{txt}</text>
      <text x={0} y={ty - 3} textAnchor="middle" fontFamily={ANTON} fontSize={taille} fill="none" stroke="#FFF7E2" strokeWidth={0.8} opacity={0.6} {...NS}>{txt}</text>
    </g>
  );
};

// ═══ L'ÉCRAN QUI SE BRISE ═══ (en coordonnées d'écran) : au point d'impact, le verre est écrasé (étoile blanche, petits
//     anneaux, éclats serrés) ; de grandes fissures en étoile partent jusqu'aux bords (épaisses près de l'impact, fines
//     au bout), se ramifient, et des anneaux de fêlures les relient ; quelques éclats tombent en tournoyant.
export const Brisure: React.FC<{cx: number; cy: number; t: number; t0: number; fin: number}> = ({cx, cy, t, t0, fin}) => {
  const a = t - t0;
  if (a < 0 || t > fin) return null;
  const p = eOut(clamp(a / 0.08));
  const N = 14;
  const angles = Array.from({length: N}).map((_, k) => (k / N) * Math.PI * 2 + (rnd(k + 1) - 0.5) * 0.34);
  const fissure = (k: number) => {
    const L = 600 + 1000 * rnd(k + 31);
    const pts: [number, number][] = [[cx, cy]];
    let an = angles[k], r = 0;
    for (let i = 0; i < 9; i++) {
      r += L / 9; an += (rnd(k * 17 + i) - 0.5) * 0.2;
      pts.push([cx + Math.cos(an) * r, cy + Math.sin(an) * r]);
    }
    return pts;
  };
  const fiss = angles.map((_, k) => fissure(k));
  const vers = (pts: [number, number][]) => 'M' + pts.map(([u, v]) => `${u.toFixed(1)} ${v.toFixed(1)}`).join(' L');
  const anneau = (rr: number, ri: number) => angles.map((an, k) => {
    const an2 = angles[(k + 1) % N] + (k === N - 1 ? Math.PI * 2 : 0);
    const r1 = rr * (0.85 + 0.3 * rnd(ri * 50 + k)), r2 = rr * (0.85 + 0.3 * rnd(ri * 50 + k + 1)), m = (an + an2) / 2, rm = rr * (0.95 + 0.2 * rnd(ri + k * 3));
    return `M${cx + Math.cos(an) * r1} ${cy + Math.sin(an) * r1} L${cx + Math.cos(m) * rm} ${cy + Math.sin(m) * rm} L${cx + Math.cos(an2) * r2} ${cy + Math.sin(an2) * r2}`;
  }).join(' ');
  const BLANC = '#F7F5EF';
  const eclats = [1, 5, 9, 12].map((k, i) => {
    const an = angles[k], an2 = angles[(k + 1) % N] + (k === N - 1 ? Math.PI * 2 : 0);
    const r0 = 95, r1 = 150 + 30 * rnd(k);
    const poly = [[r0, an], [r1, an], [r1, an2], [r0, an2]].map(([r, aa]) => [cx + Math.cos(aa) * r, cy + Math.sin(aa) * r]);
    const tc = 0.1 + 0.06 * i, b = Math.max(0, a - tc);
    const gx = poly.reduce((s2, q) => s2 + q[0], 0) / 4, gy = poly.reduce((s2, q) => s2 + q[1], 0) / 4;
    return {poly, b, gx, gy, i};
  });
  const poly = (e: {poly: number[][]}) => 'M' + e.poly.map((q) => q.join(' ')).join(' L') + 'Z';
  return (
    <g>
      {/* le flash blanc de l'impact */}
      {a < 0.08 ? <circle cx={cx} cy={cy} r={120 + 1100 * a} fill="#FFFFFF" opacity={0.32 * (1 - a / 0.08)} /> : null}
      {/* les trous laissés par les éclats tombés (l'écran est mort à cet endroit) */}
      {eclats.map((e) => (e.b > 0 ? <path key={'h' + e.i} d={poly(e)} fill="#000000" opacity={0.9} /> : null))}
      {/* l'ombre des fissures, puis les fissures : épaisses près de l'impact, fines au bout */}
      {fiss.map((pts, k) => <path key={'o' + k} d={vers(pts)} fill="none" stroke="#000000" strokeWidth={4} opacity={0.55} pathLength={100} strokeDasharray={`${100 * p} 100`} transform="translate(2 2)" />)}
      {fiss.map((pts, k) => <path key={'f' + k} d={vers(pts)} fill="none" stroke={BLANC} strokeWidth={k % 3 ? 1.6 : 2.2} pathLength={100} strokeDasharray={`${100 * p} 100`} />)}
      {fiss.map((pts, k) => <path key={'g' + k} d={vers(pts.slice(0, 4))} fill="none" stroke={BLANC} strokeWidth={4.2} opacity={p} />)}
      {/* les ramifications */}
      {p > 0.5 ? fiss.map((pts, k) => [2, 4, 6, 7].map((i) => {
        if (rnd(k * 9 + i) < 0.35) return null;
        const [u, v] = pts[i], br = angles[k] + (rnd(k + i * 5) > 0.5 ? 1 : -1) * (0.45 + 0.4 * rnd(k * 3 + i)), L = 80 + 220 * rnd(k * 7 + i);
        return <path key={`b${k}_${i}`} d={`M${u} ${v} L${u + Math.cos(br) * L * 0.5} ${v + Math.sin(br) * L * 0.5 + 6} L${u + Math.cos(br) * L} ${v + Math.sin(br) * L}`} fill="none" stroke={BLANC} strokeWidth={1.2} opacity={0.85} />;
      })) : null}
      {/* les anneaux de fêlures */}
      {[150, 300, 520].map((rr, i) => <path key={'a' + i} d={anneau(rr, i)} fill="none" stroke={BLANC} strokeWidth={i ? 1.2 : 1.8} opacity={p > 0.3 ? 0.85 - 0.15 * i : 0} />)}
      {/* le cœur de l'impact : le verre écrasé (petits anneaux serrés, éclats courts, étoile blanche) */}
      {[18, 34, 56, 80].map((rr, i) => <path key={'c' + i} d={anneau(rr, i + 7)} fill="none" stroke={BLANC} strokeWidth={1.4} opacity={0.9 * p} />)}
      {Array.from({length: 26}).map((_, k) => {
        const an = (k / 26) * Math.PI * 2 + rnd(k + 70), L = (30 + 70 * rnd(k + 90)) * p;
        return <path key={'e' + k} d={`M${cx + Math.cos(an) * 8} ${cy + Math.sin(an) * 8} L${cx + Math.cos(an) * L} ${cy + Math.sin(an) * L}`} stroke={BLANC} strokeWidth={1.3} opacity={0.9} />;
      })}
      <circle cx={cx} cy={cy} r={16} fill="#FFFFFF" opacity={0.85} />
      <path d={etoile4(cx, cy, 46 * p)} fill="#FFFFFF" opacity={0.75} />
      {/* les éclats : d'abord en place (un reflet clair), puis ils tombent en tournoyant */}
      {eclats.map((e) => {
        if (e.b <= 0) return <path key={'s' + e.i} d={poly(e)} fill="rgba(255,255,255,0.08)" stroke={BLANC} strokeWidth={1.4} />;
        const dy = 2000 * e.b * e.b, rot = (e.i % 2 ? 1 : -1) * 300 * e.b;
        return <path key={'s' + e.i} transform={`translate(0 ${dy}) rotate(${rot} ${e.gx} ${e.gy})`} d={poly(e)} fill="rgba(240,240,240,0.14)" stroke={BLANC} strokeWidth={1.8} opacity={Math.max(0, 1 - e.b * 1.4)} />;
      })}
    </g>
  );
};

// ═══ L'ÉPHÉMÉRIDE ═══ pages au grain de papier, numéros gravés, marges fines, en-tête bordeaux, mini-calendrier
//     du mois, reliure à spirale. Les pages s'arrachent et s'envolent en tournoyant, puis se dissolvent en poussière d'or.
export type PageEph = {n: string; h: string; n2?: string; col?: string; jour?: string; annee?: string; or?: boolean};
export const EPH = {W: 800, H: 620, DX: 120, DY: -100};
const pageEph = (pg: PageEph, detail: boolean, graine: number) => {
  const {W, H} = EPH;
  return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={12} fill="#161514" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      {detail ? <Grain x={-W / 2 + 6} y={-H / 2 + 132} w={W - 12} h={H - 140} n={260} col="#EDE8DC" op={0.1} graine={graine} /> : null}
      <rect x={-W / 2} y={-H / 2} width={W} height={130} rx={12} fill={urlRouge()} stroke="rgba(255,240,220,0.4)" strokeWidth={1} {...NS} />
      <path d={`M${-W / 2 + 18} ${-H / 2 + 18} H${W / 2 - 18} M${-W / 2 + 18} ${-H / 2 + 112} H${W / 2 - 18}`} stroke="rgba(255,240,220,0.4)" strokeWidth={0.9} {...NS} />
      <text x={0} y={-H / 2 + 88} textAnchor="middle" fontFamily={ANTON} fontSize={62} letterSpacing="0.14em" fill={LUXE.creme} filter={urlOmbreTexte()}>{pg.h}</text>
      <rect x={-W / 2 + 22} y={-H / 2 + 146} width={W - 44} height={H - 168} rx={6} fill="none" stroke="rgba(237,232,220,0.24)" strokeWidth={1} {...NS} />
      {detail ? (
        <g>
          <text x={-W / 2 + 40} y={-H / 2 + 184} fontFamily={ANTON} fontSize={24} letterSpacing="0.22em" fill="rgba(237,232,220,0.6)">{pg.jour ?? ''}</text>
          <text x={W / 2 - 40} y={-H / 2 + 184} textAnchor="end" fontFamily={ANTON} fontSize={24} letterSpacing="0.22em" fill="rgba(237,232,220,0.6)">{pg.annee ?? '2026'}</text>
          {/* le mini-calendrier du mois, gravé dans le coin */}
          {Array.from({length: 35}).map((_, i) => {
            const n = i - 1;
            if (n < 1 || n > 31) return null;
            const cx2 = W / 2 - 170 + (i % 7) * 22, cy2 = H / 2 - 118 + Math.floor(i / 7) * 20;
            const ici = `${n}` === pg.n;
            return <text key={'m' + i} x={cx2} y={cy2} textAnchor="middle" fontFamily={ANTON} fontSize={12} fill={ici ? LUXE.or : 'rgba(237,232,220,0.42)'}>{n}</text>;
          })}
        </g>
      ) : null}
      <TexteGrave x={0} y={pg.n2 ? 60 : 152} txt={pg.n} taille={pg.n.length > 3 ? 236 : 380} col={pg.col ?? LUXE.creme} or={pg.or} />
      {pg.n2 ? <TexteGrave x={0} y={238} txt={pg.n2} taille={150} or /> : null}
    </g>
  );
};
const JOURS_FR = ['LUNDI', 'MARDI', 'MERCREDI', 'JEUDI', 'VENDREDI', 'SAMEDI', 'DIMANCHE'];
export const jourDecembre = (n: number) => JOURS_FR[(((n - 7) % 7) + 7) % 7]; // le 7 décembre 2026 est un lundi
export const Ephemeride: React.FC<{x: number; y: number; s: number; t: number; pages: PageEph[]; t0: number; dt: number}> = ({x, y, s, t, pages, t0, dt}) => {
  if (s <= 0.01) return null;
  const {W, H, DX, DY} = EPH;
  const cur = t < t0 ? 0 : Math.min(pages.length - 1, Math.floor((t - t0) / dt) + 1);
  const volantes: React.ReactNode[] = [];
  for (let j = Math.max(0, cur - 3); j < cur; j++) {
    const a = t - (t0 + j * dt);
    if (a < 0 || a > 0.6) continue;
    const sens = j % 2 ? 1 : -1;
    const dx = -950 * a - 600 * a * a + sens * 120 * a, dy = -760 * a + 1000 * a * a;
    const spin = Math.cos(a * 15 + j); // la page tournoie (on la voit de face, puis de tranche, puis de dos)
    volantes.push(
      <g key={j} opacity={1 - a / 0.6} transform={`translate(${x + dx} ${y - H / 2 + dy}) rotate(${-180 * a - (j % 3) * 8}) scale(${(1 - 0.9 * a) * Math.max(0.06, Math.abs(spin))} ${1 - 0.9 * a})`}>
        {pageEph(pages[j], false, j)}
      </g>,
    );
    // la poussière d'or : la page se dissout
    if (a > 0.3) {
      for (let k = 0; k < 6; k++) {
        const b = a - 0.3;
        volantes.push(<circle key={`d${j}_${k}`} cx={x + dx + (rnd(j * 7 + k) - 0.5) * 300} cy={y - H / 2 + dy - 120 * b - 80 * rnd(k + j)} r={4} fill={LUXE.orC} opacity={0.8 * (1 - b / 0.3)} />);
      }
    }
  }
  const u = [0.25, 0.5, 0.75];
  const coin = 18 + 10 * Math.sin(t * 7); // le coin de la page du dessus frémit
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      <path d={`M${x - W / 2} ${y - H} L${x + W / 2} ${y - H} L${x + W / 2 + DX} ${y - H + DY} L${x - W / 2 + DX} ${y - H + DY} Z`} fill="#121110" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <path d={`M${x + W / 2} ${y - H} L${x + W / 2 + DX} ${y - H + DY} L${x + W / 2 + DX} ${y + DY} L${x + W / 2} ${y} Z`} fill="#121110" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      {u.map((k) => <path key={k} d={`M${x - W / 2 + DX * k} ${y - H + DY * k} H${x + W / 2 + DX * k} M${x + W / 2 + DX * k} ${y - H + DY * k} V${y + DY * k}`} stroke="rgba(237,232,220,0.28)" strokeWidth={1} {...NS} />)}
      {Array.from({length: 14}).map((_, k) => <path key={'pg' + k} d={`M${x + W / 2 + DX * (0.06 + 0.065 * k)} ${y - H + DY * (0.06 + 0.065 * k)} V${y + DY * (0.06 + 0.065 * k)}`} stroke="rgba(237,232,220,0.12)" strokeWidth={0.7} {...NS} />)}
      <g transform={`translate(${x} ${y - H / 2})`}>
        {pageEph(pages[cur], true, cur)}
        <path d={`M${W / 2 - coin} ${H / 2} L${W / 2} ${H / 2 - coin} L${W / 2 - coin * 0.9} ${H / 2 - coin * 0.9} Z`} fill="#2A2826" stroke={LUXE.creme} strokeWidth={1} {...NS} />
      </g>
      {/* la reliure à spirale */}
      {Array.from({length: 13}).map((_, k) => {
        const cx2 = x - W / 2 + 60 + k * ((W - 120) / 12);
        return (
          <g key={'sp' + k}>
            <circle cx={cx2} cy={y - H + 16} r={6} fill="#050505" />
            <path d={`M${cx2 - 7} ${y - H + 16} C${cx2 - 9} ${y - H - 26} ${cx2 + 25} ${y - H - 32} ${cx2 + 20} ${y - H - 6}`} fill="none" stroke="#C9CCD0" strokeWidth={4} strokeLinecap="round" />
            <path d={`M${cx2 - 5} ${y - H + 8} C${cx2 - 6} ${y - H - 20} ${cx2 + 18} ${y - H - 26} ${cx2 + 17} ${y - H - 10}`} fill="none" stroke="#FFFFFF" strokeWidth={1.2} opacity={0.35 + 0.35 * Math.max(0, Math.sin(t * 3 - k * 0.5))} />
          </g>
        );
      })}
      {volantes}
    </g>
  );
};

// ═══ LES PLATEFORMES ═══ plaques de métal gravées (rivets, filet intérieur, hachures) ; allumées : or profond + reflet
export const Dalle: React.FC<{x0: number; x1: number; y: number; h?: number; col?: string; contour?: string; allumee?: boolean; t?: number}> = ({x0, x1, y, h = 40, col = '#141414', contour = LUXE.creme, allumee = false, t = 0}) => {
  const w = x1 - x0;
  const d = `M${x0} ${y} h${w} v${h} h${-w} Z`;
  return (
    <g>
      <rect x={x0} y={y} width={w} height={h} rx={Math.min(10, h / 3)} fill={allumee ? '#8C6626' : col} stroke={allumee ? LUXE.orC : contour} strokeWidth={2} {...NS} />
      {w < 4000 ? <Hachures d={d} pas={10} angle={-60} col={allumee ? LUXE.orC : LUXE.creme} op={allumee ? 0.25 : 0.1} /> : null}
      <path d={`M${x0 + 8} ${y + 6} H${x1 - 8}`} stroke={allumee ? '#FFF4D6' : 'rgba(237,232,220,0.35)'} strokeWidth={1} {...NS} />
      {w < 4000 ? [x0 + 14, x1 - 14].map((rx) => <circle key={rx} cx={rx} cy={y + h / 2} r={Math.min(5, h / 6)} fill={allumee ? LUXE.orC : '#2A2A2A'} stroke={allumee ? '#5A4418' : LUXE.creme} strokeWidth={1} {...NS} />) : null}
      {allumee && w < 4000 ? <Reflet x={x0} y={y} w={w} h={h} t={t} periode={1.8} op={0.35} /> : null}
    </g>
  );
};

// ═══ LA CROIX ROUGE ═══ deux poutres d'acier rouge rivetées, rayures de danger gravées
export const CroixRouge: React.FC<{x: number; y: number; s: number; rot?: number; t?: number}> = ({x, y, s, rot = -8, t = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[45, -45].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <rect x={-330} y={-52} width={660} height={104} rx={18} fill={urlRouge()} stroke="#3A0C0C" strokeWidth={2} {...NS} />
          <Hachures d="M-320 -42 h640 v84 h-640 Z" pas={22} angle={45} col="#2A0808" op={0.35} largeur={2} />
          <path d="M-318 -40 H318" stroke="#FFB3A8" strokeWidth={1.4} opacity={0.6} {...NS} />
          {[-290, -150, 150, 290].map((rx) => [-30, 30].map((ry) => <circle key={`${rx}${ry}`} cx={rx} cy={ry} r={7} fill="#E8A098" stroke="#3A0C0C" strokeWidth={1} {...NS} />))}
        </g>
      ))}
      <circle r={40} fill="#5A1414" stroke="#FFB3A8" strokeWidth={1.4} {...NS} />
      <Reflet x={-300} y={-300} w={600} h={600} t={t} periode={1.4} op={0.1} />
    </g>
  ) : null;

// ═══ LA PANCARTE ═══ plaques de métal vissées, doubles filets gravés ; « MONTER » s'illumine d'un balayage
export const Pancarte: React.FC<{x: number; y: number; s: number; t: number; choix?: number}> = ({x, y, s, t, choix = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-12} y={-340} width={24} height={340} rx={6} fill="#1A1816" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      {[-300, -120].map((yy) => <path key={yy} d={`M-12 ${yy} h24`} stroke="rgba(237,232,220,0.4)" strokeWidth={1} {...NS} />)}
      {[{d: -1, y: -290, txt: 'LÂCHER', allume: false}, {d: 1, y: -190, txt: 'MONTER', allume: choix > 0.5}].map((p) => {
        const P = `M${p.d * 20} -40 H${p.d * 232} L${p.d * 274} 0 L${p.d * 232} 40 H${p.d * 20} Z`;
        return (
          <g key={p.txt} transform={`translate(0 ${p.y}) scale(${p.allume ? 1 + 0.06 * Math.sin(t * 9) : 1})`}>
            <path d={P} fill={p.allume ? '#8C6626' : '#141414'} stroke={p.allume ? LUXE.orC : p.d < 0 ? '#6E6E6E' : LUXE.creme} strokeWidth={2} {...NS} />
            <path d={`M${p.d * 30} -30 H${p.d * 228} L${p.d * 262} 0 L${p.d * 228} 30 H${p.d * 30} Z`} fill="none" stroke={p.allume ? '#FFF4D6' : 'rgba(237,232,220,0.3)'} strokeWidth={1} {...NS} />
            {[p.d * 44, p.d * 214].map((sx) => <g key={sx}><circle cx={sx} cy={0} r={6} fill="#2A2A2A" stroke={LUXE.creme} strokeWidth={1} {...NS} /><path d={`M${sx - 4} 0 h8`} stroke={LUXE.creme} strokeWidth={1} {...NS} /></g>)}
            <text x={p.d * 130} y={14} textAnchor="middle" fontFamily={ANTON} fontSize={40} letterSpacing="0.08em" fill={p.allume ? '#FFF4D6' : p.d < 0 ? '#8A8A8A' : LUXE.creme} filter={urlOmbreTexte()}>{p.txt}</text>
            {p.allume ? <Reflet x={p.d > 0 ? 20 : -270} y={-40} w={250} h={80} t={t} periode={0.9} op={0.4} /> : null}
          </g>
        );
      })}
    </g>
  ) : null;

// ═══ LE CERCLE DE LUMIÈRE ═══ un anneau lumineux, et autour une lunette gravée (graduations) qui tourne
export const CercleLumiere: React.FC<{x: number; y: number; r: number; p: number; t: number}> = ({x, y, r, p, t}) =>
  p > 0.01 ? (
    <g>
      <ellipse cx={x} cy={y} rx={r * 1.3} ry={r * 0.36} fill={urlLueur()} opacity={0.5 * p} />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.27} fill="none" stroke="#FFF4D6" strokeWidth={3} {...NS} pathLength={100} strokeDasharray={`${100 * p} 100`} />
      <g transform={`translate(${x} ${y}) scale(1 0.27)`} opacity={0.75 * p}>
        <Graduations x={0} y={0} r={r * 1.12} n={72} long={26} court={10} chaque={6} col={LUXE.orC} op={0.8} rot={t * 14} />
      </g>
      {Array.from({length: 16}).map((_, k) => {
        const an = (k / 16) * Math.PI * 2 + t * 0.6;
        const x0 = x + Math.cos(an) * r * 1.02, y0 = y + Math.sin(an) * r * 0.28;
        return <path key={k} d={`M${x0} ${y0} L${x0} ${y0 - 80 - 50 * ((k * 7) % 3)}`} stroke="#FFF4D6" strokeWidth={1.3} {...NS} opacity={0.4 * p * (0.6 + 0.4 * Math.sin(t * 6 + k))} />;
      })}
    </g>
  ) : null;

// ═══ LES POINTS D'INTERROGATION ═══ en orbite, avec leur traîne pointillée
export const Questions: React.FC<{x: number; y: number; t: number; op: number}> = ({x, y, t, op}) =>
  op > 0.01 ? (
    <g opacity={op}>
      <ellipse cx={x} cy={y} rx={95} ry={30} fill="none" stroke={LUXE.creme} strokeWidth={1} strokeDasharray="2 7" opacity={0.5} {...NS} />
      {[0, 1, 2].map((k) => {
        const an = t * 3 + (k * Math.PI * 2) / 3;
        return <text key={k} x={x + Math.cos(an) * 95} y={y + Math.sin(an) * 30} textAnchor="middle" fontFamily={ANTON} fontSize={64 + 14 * Math.sin(an)} fill={LUXE.creme} filter={urlOmbreTexte()}>?</text>;
      })}
    </g>
  ) : null;

// ═══ L'ÉNORME BLOC ═══ pierre gravée (hachures, éclats, « IMPOSSIBLE » à peine lisible) ; il lâche de la poussière
export const Bloc: React.FC<{x: number; y: number; w: number; h: number; t: number; pousse?: number}> = ({x, y, w, h, t, pousse = 0}) => {
  const d = `M${-w / 2} ${-h} h${w} v${h} h${-w} Z`;
  return (
    <g transform={`translate(${x + Math.sin(t * 60) * 1.5 * pousse} ${y})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill="#262524" stroke={LUXE.creme} strokeWidth={2.2} {...NS} />
      <Hachures d={d} pas={14} angle={-38} col={LUXE.creme} op={0.12} />
      <path d={`M${-w * 0.3} ${-h * 0.8} l${w * 0.12} ${h * 0.18} l-${w * 0.06} ${h * 0.14} M${w * 0.2} ${-h * 0.3} l${w * 0.1} ${-h * 0.12} M${-w * 0.42} ${-h * 0.2} l${w * 0.08} ${-h * 0.05}`} stroke="#0A0A0A" strokeWidth={2} fill="none" {...NS} />
      <path d={`M${-w / 2} ${-h + 40} l26 -40 M${w / 2 - 30} ${-h} l30 34`} stroke={LUXE.creme} strokeWidth={1.4} {...NS} />
      <text x={0} y={-h * 0.48} textAnchor="middle" fontFamily={ANTON} fontSize={w * 0.16} letterSpacing="0.1em" fill="#0E0E0E" opacity={0.75} transform={`rotate(-90 0 ${-h * 0.5})`}>IMPOSSIBLE</text>
      {pousse > 0.01 ? Array.from({length: 8}).map((_, k) => {
        const ph = (t * 1.6 + k / 8) % 1;
        return <circle key={k} cx={-w / 2 + 10 + rnd(k) * 40} cy={-h * 0.3 + ph * h * 0.3} r={2 + rnd(k + 3) * 2} fill={LUXE.creme} opacity={pousse * 0.6 * (1 - ph)} />;
      }) : null}
    </g>
  );
};

// ═══ LA MAIN « T'ES À ÇA » ═══ doigts effilés, plis des phalanges, ongles, manchette ; un mince rayon doré entre les doigts
export const capsule = (x1: number, y1: number, x2: number, y2: number, r: number) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M${x1 + nx} ${y1 + ny} L${x2 + nx} ${y2 + ny} A${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny} L${x1 - nx} ${y1 - ny} A${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};
export const doigt = (x1: number, y1: number, x2: number, y2: number, r1: number, r2: number) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  return `M${x1 + nx * r1} ${y1 + ny * r1} L${x2 + nx * r2} ${y2 + ny * r2} A${r2} ${r2} 0 0 0 ${x2 - nx * r2} ${y2 - ny * r2} L${x1 - nx * r1} ${y1 - ny * r1} A${r1} ${r1} 0 0 0 ${x1 + nx * r1} ${y1 + ny * r1} Z`;
};
export const MainPince: React.FC<{x: number; y: number; s: number; t: number; ecart: number; rayon: number}> = ({x, y, s, t, ecart, rayon}) => {
  if (s <= 0.01) return null;
  const e = ecart / 2;
  const peau = {fill: '#F2EEE6', stroke: '#1A1714', strokeWidth: 2, ...NS};
  const pli = (d: string) => <path d={d} fill="none" stroke="#8A8278" strokeWidth={1.2} {...NS} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {rayon > 0.01 ? (
        <g opacity={rayon}>
          <ellipse cx={-20} cy={0} rx={90} ry={40} fill={urlLueur()} opacity={0.8} />
          <path d="M-60 0 H1400" stroke="#FFF4D6" strokeWidth={2.2} {...NS} />
          <rect x={-46} y={-e - 4} width={40} height={2 * e + 8} rx={6} fill="#F3E2B3" />
          {Array.from({length: 7}).map((_, k) => <path key={k} d={etoile4(40 + 90 * k + 20 * Math.sin(t * 4 + k), 10 * Math.sin(t * 7 + k * 2), 8 + 5 * ((k * 5) % 3))} fill="#FFF4D6" opacity={0.5 + 0.5 * Math.sin(t * 9 + k)} />)}
        </g>
      ) : null}
      {/* la manchette et l'avant-bras */}
      <path d={capsule(-1500, 70, -560, 20, 100)} {...peau} />
      <path d={capsule(-1500, 72, -760, 32, 112)} fill="#1E1C1A" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <path d="M-772 -78 L-756 142" stroke={LUXE.orC} strokeWidth={1.5} opacity={0.7} {...NS} />
      <circle cx={-800} cy={30} r={9} fill={urlOrR()} stroke="#5A4418" strokeWidth={1} {...NS} />
      {/* le pouce (en bas) */}
      <path d={doigt(-430, 120, -30, e + 26, 46, 26)} {...peau} />
      <path d={`M-62 ${e + 12} q14 -8 26 0 q-4 12 -14 13 Z`} fill="#FBF8F2" stroke="#8A8278" strokeWidth={1} {...NS} />
      {pli(`M-250 ${e + 70} q8 -14 4 -28`)}
      {/* le poing */}
      <rect x={-640} y={-170} width={380} height={330} rx={120} {...peau} />
      {pli('M-560 -120 q40 -14 80 -4')}{pli('M-600 60 q30 30 70 30')}
      {/* les doigts repliés (majeur, annulaire, auriculaire), avec leurs plis */}
      {[[-40, 54], [24, 50], [82, 44]].map(([yy, r], k) => <g key={k}><path d={capsule(-370, yy, -280 - 12 * k, yy + 6, r * 0.62)} {...peau} />{pli(`M${-312 - 12 * k} ${yy - r * 0.45} q6 ${r * 0.45} 0 ${r * 0.9}`)}</g>)}
      {/* l'index (en haut), tendu vers le pouce */}
      <path d={doigt(-370, -120, -30, -e - 24, 40, 24)} {...peau} />
      <path d={`M-64 ${-e - 14} q14 9 26 0 q-4 -12 -14 -12 Z`} fill="#FBF8F2" stroke="#8A8278" strokeWidth={1} {...NS} />
      {pli(`M-200 ${-e - 70} q6 14 2 30`)}{pli(`M-120 ${-e - 52} q5 10 2 22`)}
    </g>
  );
};

// ═══ LE MUR ═══ briques détaillées (joints, coins écornés, petites marques) ; la fissure se ramifie en éclairs d'or
//     lumineux, de petits morceaux de brique tombent ; puis le mur s'ouvre en deux.
const eclairs = (h: number) => {
  // un arbre de fissures (déterministe) qui part du centre du mur
  const segs: {x1: number; y1: number; x2: number; y2: number; o: number}[] = [];
  const pousse = (x: number, y: number, an: number, L: number, prof: number, o: number, graine: number) => {
    let cx = x, cy = y, a2 = an;
    const n = 6;
    for (let i = 0; i < n; i++) {
      a2 += (rnd(graine + i * 3.3) - 0.5) * 0.9;
      const nx = cx + Math.cos(a2) * (L / n), ny = cy + Math.sin(a2) * (L / n);
      segs.push({x1: cx, y1: cy, x2: nx, y2: ny, o: o + i / n / (prof + 1)});
      if (prof < 2 && rnd(graine + i * 7.1) > 0.55) pousse(nx, ny, a2 + (rnd(graine + i) > 0.5 ? 0.8 : -0.8), L * 0.45, prof + 1, o + i / n / (prof + 1), graine * 1.7 + i);
      cx = nx; cy = ny;
    }
  };
  pousse(0, -h * 0.52, -Math.PI / 2, h * 0.5, 0, 0, 3);
  pousse(0, -h * 0.48, Math.PI / 2, h * 0.48, 0, 0, 9);
  pousse(0, -h * 0.5, -Math.PI / 2 + 0.9, h * 0.32, 1, 0.1, 17);
  pousse(0, -h * 0.5, Math.PI / 2 + 2.3, h * 0.3, 1, 0.15, 23);
  return segs;
};
export const Mur: React.FC<{x: number; y: number; w: number; h: number; ouvre: number; fissure: number; lumiere: number; t?: number}> = ({x, y, w, h, ouvre, fissure, lumiere, t = 0}) => {
  const segs = eclairs(h);
  const ligne = (cote: number) => {
    const briques: React.ReactNode[] = [];
    const bh = h / 9;
    for (let r = 0; r < 9; r++) {
      const bw = w / 6, dec = r % 2 ? bw / 2 : 0;
      for (let c = -1; c < 4; c++) {
        const bx0 = (cote < 0 ? -w / 2 : 0) + c * bw + dec, bx1 = bx0 + bw;
        const lo = cote < 0 ? -w / 2 : 0, hi = cote < 0 ? 0 : w / 2;
        const a = Math.max(lo, bx0) + 3, b = Math.min(hi, bx1) - 3;
        if (b - a < 8) continue;
        const k = r * 10 + c + (cote > 0 ? 50 : 0);
        const by = -h + r * bh + 3;
        briques.push(
          <g key={k}>
            <rect x={a} y={by} width={b - a} height={bh - 6} rx={3} fill={['#2E2C2A', '#343230', '#292826'][k % 3]} stroke="rgba(237,232,220,0.4)" strokeWidth={1} {...NS} />
            <path d={`M${a + 8 + rnd(k) * 40} ${by + 10 + rnd(k + 1) * 20} l14 3 M${b - 40 + rnd(k + 2) * 20} ${by + bh - 24} l10 -4`} stroke="rgba(237,232,220,0.22)" strokeWidth={1} {...NS} />
            {rnd(k + 5) > 0.7 ? <path d={`M${b} ${by} l-14 0 l14 12 Z`} fill="#121110" /> : null}
          </g>,
        );
      }
    }
    return briques;
  };
  const moitie = (cote: number) => (
    <g transform={`translate(${cote * ouvre * w * 0.55} 0)`}>
      <rect x={cote < 0 ? -w / 2 : 0} y={-h} width={w / 2} height={h} fill="#121110" stroke={LUXE.creme} strokeWidth={2.4} {...NS} />
      {ligne(cote)}
    </g>
  );
  const vis = segs.filter((s2) => s2.o <= fissure * 1.05);
  return (
    <g transform={`translate(${x} ${y})`}>
      {moitie(-1)}
      {moitie(1)}
      {fissure > 0.01 && ouvre < 0.05 ? (
        <g>
          {vis.map((s2, i) => <path key={'g' + i} d={`M${s2.x1} ${s2.y1} L${s2.x2} ${s2.y2}`} stroke="#E8B84A" strokeWidth={9} opacity={0.22 * lumiere} {...NS} />)}
          {vis.map((s2, i) => <path key={'n' + i} d={`M${s2.x1} ${s2.y1} L${s2.x2} ${s2.y2}`} stroke="#050505" strokeWidth={5} {...NS} />)}
          {vis.map((s2, i) => <path key={'o' + i} d={`M${s2.x1} ${s2.y1} L${s2.x2} ${s2.y2}`} stroke={lumiere > 0.2 ? '#F3E2B3' : '#8C6626'} strokeWidth={1.8} opacity={0.4 + 0.6 * lumiere} {...NS} />)}
          {/* de petits morceaux de brique qui tombent des fissures */}
          {vis.filter((_, i) => i % 5 === 2).map((s2, i) => {
            const b = (t * 1.3 + i * 0.37) % 1;
            return <path key={'m' + i} d={`M${s2.x2} ${s2.y2 + 260 * b * b} l9 4 l-3 9 l-8 -3 Z`} fill="#3A3836" stroke={LUXE.creme} strokeWidth={0.8} opacity={1 - b} transform={`rotate(${200 * b} ${s2.x2} ${s2.y2 + 260 * b * b})`} {...NS} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ═══ LA CIBLE ═══ énorme, 7 anneaux finement gravés qui tournent en sens opposés, couronne de boussole graduée avec
//     ses chiffres minuscules, centre qui pulse en or. Idée : une flèche se plante en plein centre avec une onde de choc.
export const Objectif: React.FC<{x: number; y: number; s: number; t: number; tFleche?: number}> = ({x, y, s, t, tFleche}) => {
  if (s <= 0.01) return null;
  const R = 520;
  const anneaux = [1, 0.86, 0.72, 0.58, 0.44, 0.3, 0.17];
  const af = tFleche !== undefined ? t - tFleche : -1;
  const pulse = 1 + 0.07 * Math.sin(t * 5);
  return (
    <g transform={`translate(${x} ${y + Math.sin(t * 1.4) * 10}) scale(${s})`}>
      {/* la couronne de boussole */}
      <circle r={R * 1.17} fill="#0E0E0E" stroke={LUXE.orC} strokeWidth={2} {...NS} />
      <Graduations x={0} y={0} r={R * 1.15} n={72} long={34} court={14} chaque={6} col={LUXE.orC} op={0.85} rot={t * 2} chiffres={(i) => `${i * 5}`} tailleChiffres={26} />
      {['N', 'E', 'S', 'O'].map((c, i) => <text key={c} x={Math.cos((i * Math.PI) / 2 - Math.PI / 2) * R * 1.3} y={Math.sin((i * Math.PI) / 2 - Math.PI / 2) * R * 1.3 + 18} textAnchor="middle" fontFamily={ANTON} fontSize={52} fill={LUXE.orC} filter={urlOmbreTexte()}>{c}</text>)}
      {anneaux.map((f, k) => {
        const r = R * f, sens = k % 2 ? 1 : -1;
        const sombre = k % 2 === 0;
        return (
          <g key={k} transform={`rotate(${sens * t * (6 + 5 * k)})`}>
            <circle r={r} fill={sombre ? '#121212' : '#7E5E22'} stroke={sombre ? LUXE.orC : '#F3E2B3'} strokeWidth={1.6} {...NS} />
            {[0.33, 0.66].map((u) => <circle key={u} r={r - (R * 0.14) * u} fill="none" stroke={sombre ? 'rgba(243,226,179,0.35)' : 'rgba(30,20,5,0.5)'} strokeWidth={0.9} {...NS} />)}
            {Array.from({length: 24 + 6 * k}).map((_, i) => {
              const a = (i / (24 + 6 * k)) * Math.PI * 2;
              return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r} L${Math.cos(a) * (r - R * 0.045)} ${Math.sin(a) * (r - R * 0.045)}`} stroke={sombre ? LUXE.orC : '#2A1C06'} strokeWidth={i % 6 ? 0.8 : 1.6} opacity={0.75} {...NS} />;
            })}
            {k < 6 ? <text x={0} y={-r + R * 0.095} textAnchor="middle" fontFamily={ANTON} fontSize={R * 0.06} fill={sombre ? LUXE.orC : '#1E1406'}>{10 * (k + 1)}</text> : null}
          </g>
        );
      })}
      {/* le centre qui pulse */}
      <circle r={R * 0.2 * pulse} fill={urlLueur()} opacity={0.9} />
      <circle r={R * 0.085 * pulse} fill={urlOrR()} stroke="#FFF4D6" strokeWidth={1.4} {...NS} />
      <Guilloche x={0} y={0} r={R * 0.07} lobes={10} traits={8} col="#5A4418" op={0.6} rot={-t * 20} />
      {/* la flèche qui se plante, et l'onde de choc */}
      {af > -0.14 ? (() => {
        const vol = clamp((af + 0.14) / 0.14);
        const dist = (1 - vol) * 1400;
        const vibr = af > 0 ? 7 * Math.exp(-af * 5) * Math.sin(af * 46) : 0;
        return (
          <g>
            {af > 0 ? [0, 1, 2].map((k) => {
              const p = prog(af, 0.06 * k, 0.7);
              return p > 0 && p < 1 ? <circle key={k} r={R * (0.1 + 1.2 * eOut(p))} fill="none" stroke="#FFF4D6" strokeWidth={k ? 1.2 : 2} opacity={0.7 * (1 - p)} {...NS} /> : null;
            }) : null}
            <g transform={`rotate(${-38 + vibr}) translate(${dist} 0)`}>
              <path d={`M${R * 0.02} 0 L${R * 1.08} 0`} stroke="#3A3D42" strokeWidth={22} strokeLinecap="round" />
              <path d={`M${R * 0.02} 0 L${R * 1.08} 0`} stroke="#C9CCD0" strokeWidth={15} strokeLinecap="round" />
              <path d={`M${R * 0.04} -4 L${R * 1.06} -4`} stroke="#FFFFFF" strokeWidth={3} opacity={0.7} />
              {Array.from({length: 6}).map((_, k) => <path key={'g' + k} d={`M${R * (0.12 + 0.03 * k)} -7 v14`} stroke="#55595E" strokeWidth={1.2} {...NS} />)}
              {/* l'empennage : deux plumes (or et rouge sombre), avec leurs barbes gravées */}
              {[-1, 1].map((d) => (
                <g key={d}>
                  <path d={`M${R * 0.84} ${d * 6} L${R * 0.9} ${d * R * 0.13} L${R * 1.1} ${d * R * 0.13} L${R * 1.06} ${d * 6} Z`} fill={d < 0 ? urlOr() : '#8E2A2A'} stroke="#1A1A1A" strokeWidth={1.2} {...NS} />
                  {Array.from({length: 7}).map((_, k) => <path key={k} d={`M${R * (0.88 + 0.03 * k)} ${d * 8} l${R * 0.025} ${d * R * 0.1}`} stroke={d < 0 ? '#6B4F1D' : '#4A1010'} strokeWidth={1} {...NS} />)}
                </g>
              ))}
            </g>
          </g>
        );
      })() : null}
    </g>
  );
};

// ═══ LE COMPTEUR D'EFFORTS ═══ cadran de montre : lunette graduée, étiquette gravée, chiffres à rouleaux, aiguille qui tourne
export const Compteur: React.FC<{x: number; y: number; s: number; txt?: string; valeur?: number; or?: boolean; label?: string; t?: number; chiffres?: number; prefixe?: string; suffixe?: string; taille?: number}> = ({x, y, s, txt, valeur, or = false, label, t = 0, chiffres = 2, prefixe = '', suffixe = '', taille = 70}) => {
  if (s <= 0.01) return null;
  const v = valeur ?? Number(txt ?? 0);
  const R = 150;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={R} fill={or ? '#7E5E22' : '#2A2C30'} stroke={or ? '#FFF4D6' : LUXE.creme} strokeWidth={2} {...NS} />
      <circle r={R - 14} fill="#0D0D0E" stroke={or ? LUXE.orC : '#55595E'} strokeWidth={1.5} {...NS} />
      <Guilloche x={0} y={0} r={R - 30} lobes={14} traits={10} col={LUXE.orC} op={0.14} rot={-t * 4} />
      <Graduations x={0} y={0} r={R - 18} n={60} long={13} court={5} chaque={5} col={or ? LUXE.orC : LUXE.creme} op={0.9} />
      {label ? <text x={0} y={-R * 0.42} textAnchor="middle" fontFamily={ANTON} fontSize={24} letterSpacing="0.3em" fill={or ? LUXE.orC : 'rgba(237,232,220,0.7)'}>{label}</text> : null}
      <Rouleaux x={0} y={14} valeur={v} chiffres={chiffres} taille={taille} t={t} col={or ? LUXE.orC : LUXE.creme} prefixe={prefixe} suffixe={suffixe} />
      <g transform={`rotate(${t * 90})`}><path d={`M0 0 L0 ${-R + 26}`} stroke={LUXE.or} strokeWidth={1.6} {...NS} /><circle r={5} fill={LUXE.or} /></g>
    </g>
  );
};

// ═══ LES CADRES (portails) ═══ cadres ouvragés : double filet, coins sculptés, cordon perlé ; les dorés scintillent
export const Portail: React.FC<{x: number; y: number; w: number; h: number; col: string; s?: number; t?: number}> = ({x, y, w, h, col, s = 1, t = 0}) => {
  if (s <= 0.01) return null;
  const dore = col !== COUL.blanc;
  const c = dore ? LUXE.orC : LUXE.creme;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill="none" stroke={c} strokeWidth={3} {...NS} />
      <rect x={-w / 2 + 12} y={-h + 12} width={w - 24} height={h - 24} rx={10} fill="none" stroke={c} strokeWidth={1.2} opacity={0.7} {...NS} />
      <rect x={-w / 2 + 20} y={-h + 20} width={w - 40} height={h - 40} rx={8} fill="none" stroke={c} strokeWidth={1.2} strokeDasharray="1 6" opacity={0.8} {...NS} />
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([dx, dy], k) => <path key={k} d={`M${dx * (w / 2 - 6)} ${-h / 2 + dy * (h / 2 - 6)} l${-dx * 18} 0 l${dx * 9} ${-dy * 9} Z`} fill={c} />)}
      {dore ? <Reflet x={-w / 2} y={-h} w={w} h={h} t={t + x * 0.001} periode={1.6} op={0.25} /> : null}
    </g>
  );
};

// ═══ LA TIMELINE ═══ un rail lumineux (deux rails d'acier, traverses gravées), la lumière qui avance et ses impulsions,
//     des encoches pour chaque jour, et des stations : des médaillons gravés (guilloché, lunette graduée, JOUR + chiffre).
export const Timeline: React.FC<{x0: number; x1: number; y: number; etapes: {x: number; nom: string; jour: number; t: number}[]; px: number; t: number; s?: number; mats?: number}> = ({x0, x1, y, etapes, px, t, s = 1, mats = 1}) => {
  if (s <= 0.01) return null;
  const pxc = clamp(px, x0, x1);
  const encoches: React.ReactNode[] = [];
  for (let k = 0; k < etapes.length - 1; k++) {
    const A = etapes[k], B = etapes[k + 1];
    for (let d = A.jour + 1; d < B.jour; d++) {
      const gx = lerp(A.x, B.x, (d - A.jour) / (B.jour - A.jour));
      encoches.push(<circle key={`g${d}`} cx={gx} cy={y} r={7} fill={gx <= pxc ? LUXE.orC : '#1A1A1A'} stroke={gx <= pxc ? '#5A4418' : LUXE.creme} strokeWidth={1} {...NS} />);
    }
  }
  return (
    <g opacity={s}>
      {/* les traverses gravées */}
      {Array.from({length: Math.floor((x1 - x0) / 60) + 1}).map((_, k) => <rect key={'tr' + k} x={x0 + k * 60 - 5} y={y - 28} width={10} height={56} rx={2} fill="#151413" stroke="rgba(237,232,220,0.35)" strokeWidth={1} {...NS} />)}
      {/* les deux rails d'acier */}
      {[-15, 15].map((dy) => <g key={dy}><path d={`M${x0} ${y + dy} H${x1}`} stroke="#8E9297" strokeWidth={6} /><path d={`M${x0} ${y + dy - 2} H${x1}`} stroke="#E8EAEC" strokeWidth={1.5} opacity={0.6} /></g>)}
      {/* la lumière qui avance sur le rail, et ses impulsions */}
      {pxc > x0 ? (
        <g>
          <path d={`M${x0} ${y} H${pxc}`} stroke="#E8B84A" strokeWidth={26} opacity={0.18} />
          <path d={`M${x0} ${y} H${pxc}`} stroke="#F3E2B3" strokeWidth={6} />
          {Array.from({length: 6}).map((_, k) => {
            const p = ((t * 0.9 + k / 6) % 1), xx = x0 + p * (pxc - x0);
            return <path key={'i' + k} d={`M${xx - 40} ${y} H${xx + 40}`} stroke="#FFFFFF" strokeWidth={5} opacity={0.8 * Math.sin(Math.PI * p)} strokeLinecap="round" />;
          })}
          <circle cx={pxc} cy={y} r={30} fill={urlLueur()} />
        </g>
      ) : null}
      {encoches}
      {/* les stations : médaillons gravés */}
      {etapes.map((e, k) => {
        const atteint = pxc >= e.x - 2;
        const bond = 1 + 0.3 * Math.sin(Math.PI * clamp((t - e.t) / 0.3)) * (t >= e.t ? 1 : 0);
        const num = e.nom.replace('JOUR ', '');
        return (
          <g key={k}>
            <circle cx={e.x} cy={y} r={44 * bond} fill={atteint ? '#8C6626' : '#141414'} stroke={atteint ? '#FFF4D6' : LUXE.creme} strokeWidth={2} {...NS} />
            <circle cx={e.x} cy={y} r={30 * bond} fill="none" stroke={atteint ? LUXE.orC : 'rgba(237,232,220,0.4)'} strokeWidth={1} {...NS} />
            <g opacity={mats}>
              <path d={`M${e.x - 6} ${y - 46} V${y - 300} M${e.x + 6} ${y - 46} V${y - 300}`} stroke={atteint ? LUXE.orC : LUXE.creme} strokeWidth={2} {...NS} />
              <g transform={`translate(${e.x} ${y - 420}) scale(${bond})`}>
                {atteint ? <circle r={170} fill={urlLueur()} opacity={0.7} /> : null}
                <circle r={118} fill={atteint ? '#7E5E22' : '#141414'} stroke={atteint ? '#FFF4D6' : LUXE.creme} strokeWidth={2.4} {...NS} />
                <circle r={104} fill="#0D0D0E" stroke={atteint ? LUXE.orC : '#55595E'} strokeWidth={1.4} {...NS} />
                <Guilloche x={0} y={0} r={90} lobes={14} traits={10} col={LUXE.orC} op={atteint ? 0.3 : 0.14} rot={t * 5 * (k % 2 ? 1 : -1)} />
                <Graduations x={0} y={0} r={114} n={48} long={10} court={4} chaque={4} col={atteint ? LUXE.orC : LUXE.creme} op={0.8} rot={-t * 8} />
                <text x={0} y={-38} textAnchor="middle" fontFamily={ANTON} fontSize={30} letterSpacing="0.3em" fill={atteint ? LUXE.orC : 'rgba(237,232,220,0.75)'}>JOUR</text>
                <TexteGrave x={0} y={60} txt={num} taille={110} or={atteint} col={LUXE.creme} />
              </g>
            </g>
          </g>
        );
      })}
    </g>
  );
};

// ═══ LES TRAITS DE VITESSE ═══
export const Vitesse: React.FC<{x: number; y: number; t: number; op?: number; sens?: number}> = ({x, y, t, op = 1, sens = 1}) =>
  op > 0.01 ? (
    <g opacity={op}>
      {[0, 1, 2, 3].map((k) => {
        const L = 160 + 90 * ((k * 7) % 3), dx = (t * 1400 + k * 170) % 260;
        return <path key={k} d={`M${x - sens * (90 + dx)} ${y - 50 - 55 * k} h${-sens * L}`} stroke={LUXE.creme} strokeWidth={2} {...NS} opacity={0.7} />;
      })}
    </g>
  ) : null;

// ═══ LE CRAYON ═══ facettes hexagonales, virole striée, gomme
export const Crayon: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -6 H46 V6 H0 Z" fill="#C9A45C" stroke="#1A1714" strokeWidth={1} {...NS} />
    <path d="M0 -2 H46 M0 2 H46" stroke="#8C6E36" strokeWidth={0.6} {...NS} />
    <path d="M46 -6 L60 0 L46 6 Z" fill="#E9DCC2" stroke="#1A1714" strokeWidth={1} {...NS} />
    <path d="M56 -1.5 L60 0 L56 1.5 Z" fill="#2A2A2A" />
    <rect x={-10} y={-6.5} width={10} height={13} fill="#BFC3C8" stroke="#1A1714" strokeWidth={1} {...NS} />
    <path d="M-7 -6 V6 M-3 -6 V6" stroke="#6E7378" strokeWidth={0.6} {...NS} />
    <path d="M-10 -6 H-17 V6 H-10 Z" fill="#E07A8C" stroke="#1A1714" strokeWidth={1} {...NS} />
  </g>
);

// ═══ LES SYMBOLES LUMINEUX AU-DESSUS DES PORTES ═══ médaillon gravé, icône au trait champagne, lueur qui respire
export const IconePorte: React.FC<{x: number; y: number; s: number; k: number; t: number}> = ({x, y, s, k, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill={urlLueur()} opacity={0.45 + 0.25 * Math.sin(t * 2.4 + k)} />
    <circle r={92} fill="#0D0D0E" stroke={LUXE.orC} strokeWidth={2} {...NS} />
    <Graduations x={0} y={0} r={88} n={36} long={8} court={4} chaque={3} col={LUXE.orC} op={0.6} rot={t * 10 * (k % 2 ? 1 : -1)} />
    <g stroke="#FFF4D6" strokeWidth={3} fill="none" {...NS}>
      {k === 0 ? <g><path d="M-44 0 H44" /><rect x={-56} y={-26} width={12} height={52} rx={3} /><rect x={44} y={-26} width={12} height={52} rx={3} /><rect x={-68} y={-16} width={10} height={32} rx={3} /><rect x={58} y={-16} width={10} height={32} rx={3} /></g>
        : k === 1 ? <g><rect x={-52} y={-36} width={104} height={64} rx={8} /><path d="M-12 -18 L20 -4 L-12 10 Z" fill="#FFF4D6" /><path d="M-20 42 H20 M0 28 V42" /></g>
        : <g><path d="M0 34 L-56 24 V-38 L0 -28 Z M0 34 L56 24 V-38 L0 -28 Z" /><path d="M-44 -18 l34 6 M-44 -4 l34 6 M44 -18 l-34 6 M44 -4 l-34 6" strokeWidth={1.5} /></g>}
    </g>
  </g>
);

// ═══ LA PORTE ═══ encadrement gravé (moulures, rosaces), vantail à panneaux, poignée ciselée en or ;
//     idée : la lumière filtre par l'entrebâillement (un filet de lumière et un trapèze lumineux au sol).
export const Porte: React.FC<{x: number; y: number; w: number; h: number; ouverte?: number; t?: number; lumiere?: number}> = ({x, y, w, h, ouverte = 1, t = 0, lumiere = 1}) => {
  const lg = x - w / 2 + w * 0.55 * ouverte;
  return (
    <g>
      {/* l'encadrement mouluré */}
      <rect x={x - w / 2 - 30} y={y - h - 34} width={w + 60} height={h + 34} rx={10} fill="#141210" stroke={LUXE.creme} strokeWidth={2.2} {...NS} />
      <rect x={x - w / 2 - 18} y={y - h - 22} width={w + 36} height={h + 22} rx={8} fill="none" stroke="rgba(237,232,220,0.4)" strokeWidth={1} {...NS} />
      <path d={`M${x - 30} ${y - h - 34} L${x} ${y - h - 54} L${x + 30} ${y - h - 34}`} fill="#141210" stroke={LUXE.orC} strokeWidth={1.5} {...NS} />
      {[-1, 1].map((d) => <Guilloche key={d} x={x + d * (w / 2 + 12)} y={y - h - 16} r={11} lobes={8} traits={5} col={LUXE.orC} op={0.8} rot={t * 20 * d} />)}
      {/* l'intérieur, et la lumière qui en sort */}
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#050505" />
      {lumiere > 0.01 ? (
        <g opacity={lumiere * (0.85 + 0.15 * Math.sin(t * 3))}>
          <rect x={x - w / 2 + 4} y={y - h + 4} width={Math.max(0, lg - (x - w / 2) - 4)} height={h - 8} fill={urlLueur()} opacity={0.5} />
          <path d={`M${lg} ${y - h + 30} V${y - 20}`} stroke="#FFF4D6" strokeWidth={3} {...NS} />
          <path d={`M${x - w / 2 + 6} ${y} L${lg} ${y} L${lg + 160} ${y + 120} L${x - w / 2 - 60} ${y + 120} Z`} fill="#F3E2B3" opacity={0.1} />
        </g>
      ) : null}
      {/* le vantail : panneaux en relief, veines du bois, poignée ciselée */}
      <path d={`M${x - w / 2} ${y - h} L${lg} ${y - h + 30} V${y - 20} L${x - w / 2} ${y} Z`} fill="#1C1815" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      {[0.12, 0.46].map((v) => <path key={v} d={`M${x - w / 2 + 8} ${y - h + h * v + 8} L${lg - 10} ${y - h + h * v + 28} V${y - h + h * (v + 0.3) + 12} L${x - w / 2 + 8} ${y - h + h * (v + 0.3)} Z`} fill="none" stroke="rgba(237,232,220,0.4)" strokeWidth={1.2} {...NS} />)}
      <path d={`M${lg - 26} ${y - h * 0.48} h-26`} stroke={urlOrH()} strokeWidth={8} strokeLinecap="round" />
      <circle cx={lg - 24} cy={y - h * 0.48} r={9} fill={urlOrR()} stroke="#5A4418" strokeWidth={1} {...NS} />
    </g>
  );
};

// ═══ L'HALTÈRE ═══ disques gravés (filets concentriques, poids « 20 KG »), poignée moletée, colliers d'acier ;
//     la barre plie légèrement quand il la soulève ; les disques tournent sur la barre.
export const Haltere: React.FC<{x: number; y: number; s: number; rot?: number; effort?: number; t?: number}> = ({x, y, s, rot = 0, effort = 0, t = 0}) => {
  const sag = 14 * effort;
  const yb = (u: number) => sag * (u * u) / (150 * 150);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M-160 ${yb(160)} Q0 ${-sag * 0.7} 160 ${yb(160)}`} fill="none" stroke="#9EA3A9" strokeWidth={14} strokeLinecap="round" />
      <path d={`M-160 ${yb(160) - 4} Q0 ${-sag * 0.7 - 4} 160 ${yb(160) - 4}`} fill="none" stroke="#E8EAEC" strokeWidth={2} opacity={0.6} />
      <rect x={-58} y={-8 - sag * 0.35} width={116} height={16} rx={4} fill="#7E8389" />
      <Moletage x={-56} y={-7 - sag * 0.35} w={112} h={14} pas={6} col="#2A2D31" op={0.8} />
      {[-1, 1].map((d) => (
        <g key={d}>
          <rect x={d * 70 - 6} y={yb(70) - 16} width={12} height={32} rx={3} fill={urlAcier()} stroke="#4A4E53" strokeWidth={1} {...NS} />
          {[{u: 92, ry: 66, rx: 22}, {u: 114, ry: 54, rx: 19}, {u: 134, ry: 42, rx: 16}].map((dq, i) => {
            const yy = yb(dq.u);
            return (
              <g key={i}>
                <ellipse cx={d * dq.u} cy={yy} rx={dq.rx} ry={dq.ry} fill="#141414" stroke={LUXE.orC} strokeWidth={1.6} {...NS} />
                <ellipse cx={d * dq.u} cy={yy} rx={dq.rx * 0.72} ry={dq.ry * 0.74} fill="none" stroke="rgba(243,226,179,0.45)" strokeWidth={0.9} {...NS} />
                <ellipse cx={d * dq.u} cy={yy} rx={dq.rx * 0.3} ry={dq.ry * 0.24} fill="#8E9297" stroke="#2A2D31" strokeWidth={1} {...NS} />
                {i === 0 ? <text x={d * dq.u} y={yy + 36 * Math.sin(t * 2 + d) + 6} textAnchor="middle" fontFamily={ANTON} fontSize={15} fill={LUXE.orC} opacity={0.55 + 0.45 * Math.cos(t * 2 + d)} transform={`rotate(-90 ${d * dq.u} ${yy + 36 * Math.sin(t * 2 + d)})`}>20 KG</text> : null}
              </g>
            );
          })}
        </g>
      ))}
    </g>
  );
};

// ═══ L'ÉCRAN DE MONTAGE ═══ interface détaillée : aperçu, pistes avec clips, forme d'onde, tête de lecture qui avance
export const EcranMontage: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  const tete = -150 + ((t * 120) % 300);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-180} y={-250} width={360} height={232} rx={14} fill="#0D0D0E" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <rect x={-166} y={-236} width={160} height={92} rx={6} fill="#1A1C20" stroke="rgba(237,232,220,0.4)" strokeWidth={1} {...NS} />
      <path d="M-104 -210 L-70 -190 L-104 -170 Z" fill={LUXE.creme} />
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M10 ${-226 + 16 * k} H${150 - 20 * (k % 2)}`} stroke="rgba(237,232,220,0.35)" strokeWidth={1.2} {...NS} />)}
      {[0, 1, 2].map((r) => (
        <g key={r}>
          <rect x={-166} y={-130 + 30 * r} width={332} height={22} rx={4} fill="#16181B" />
          {[0, 1, 2].map((c) => <rect key={c} x={-160 + 110 * c + 14 * r} y={-127 + 30 * r} width={86 - 10 * c} height={16} rx={3} fill={[COUL.teal, '#8A8A8A', '#C9A45C'][(r + c) % 3]} opacity={0.75} />)}
        </g>
      ))}
      {Array.from({length: 40}).map((_, k) => <path key={'w' + k} d={`M${-160 + 8 * k} -40 v${-4 - 10 * Math.abs(Math.sin(k * 1.3 + t * 3))}`} stroke="#4FC3D0" strokeWidth={2} {...NS} />)}
      <path d={`M${tete} -138 V-30`} stroke="#E23B3B" strokeWidth={2} {...NS} />
      <path d={`M${tete - 6} -140 h12 l-6 8 Z`} fill="#E23B3B" />
      <path d="M-20 -18 V22 M-80 22 H40" stroke={LUXE.creme} strokeWidth={2} {...NS} />
    </g>
  );
};

// ═══ LE LIVRE GÉANT ═══ couverture gravée, tranche aux pages fines, lignes de texte, schéma, signet ;
//     les pages se tournent vite avec un petit souffle.
export const LivreGeant: React.FC<{x: number; y: number; s: number; t: number; ouvert: number; feuillette?: number}> = ({x, y, s, t, feuillette = 1}) => {
  const page = (cote: number) => {
    const P = cote < 0 ? 'M0 0 L-250 -26 L-250 -296 L0 -270 Z' : 'M0 0 L250 -26 L250 -296 L0 -270 Z';
    return (
      <g>
        <path d={P} fill="#D8D0BE" stroke="#1A1714" strokeWidth={2} {...NS} />
        {Array.from({length: 11}).map((_, k) => <path key={k} d={`M${cote * 24} ${-238 + 18 * k} L${cote * (220 - (k % 4 === 3 ? 70 : 0))} ${-262 + 18 * k}`} stroke="rgba(40,34,28,0.45)" strokeWidth={1.3} {...NS} />)}
        <text x={cote * 136} y={-244} textAnchor="middle" fontFamily={ANTON} fontSize={14} letterSpacing="0.2em" fill="rgba(40,34,28,0.7)" transform={`rotate(${cote * -6} ${cote * 136} -244)`}>{cote < 0 ? 'RÉVISIONS' : 'CHAPITRE 7'}</text>
        <text x={cote * 226} y={-34} textAnchor="middle" fontFamily={ANTON} fontSize={12} fill="rgba(40,34,28,0.6)">{cote < 0 ? 144 : 145}</text>
        {cote > 0 ? <g><circle cx={150} cy={-90} r={34} fill="none" stroke="rgba(40,34,28,0.55)" strokeWidth={1.3} {...NS} /><path d="M116 -90 H184 M150 -124 V-56" stroke="rgba(40,34,28,0.45)" strokeWidth={1} {...NS} /></g> : null}
      </g>
    );
  };
  const tour = (t * 3.4) % 1; // une page se tourne toutes les ~0,3 s
  const fx = Math.cos(Math.PI * tour);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {/* la couverture de cuir, sa dorure gravée, la tranche */}
      <path d="M0 14 L-272 -16 L-272 -306 L0 -282 L272 -306 L272 -16 Z" fill="#2A1A12" stroke={LUXE.orC} strokeWidth={2} {...NS} />
      <path d="M0 6 L-262 -22 L-262 -298 M0 6 L262 -22 L262 -298" fill="none" stroke="rgba(243,226,179,0.45)" strokeWidth={1} {...NS} />
      {Array.from({length: 6}).map((_, k) => <path key={k} d={`M${-250} ${-24 + 3 * k} L0 ${2 + 3 * k} L250 ${-24 + 3 * k}`} fill="none" stroke="rgba(216,208,190,0.6)" strokeWidth={0.8} {...NS} />)}
      {page(-1)}{page(1)}
      <path d="M0 0 V-270" stroke="rgba(40,34,28,0.6)" strokeWidth={2} {...NS} />
      {/* le signet */}
      <path d={`M-14 -268 V-20 l7 -12 l7 12 V-268`} fill="#7A1E1E" opacity={0.9} />
      {/* la page qui tourne, et le petit souffle */}
      {feuillette > 0.01 ? (
        <g opacity={feuillette}>
          <g transform={`scale(${fx} 1)`}><path d="M0 0 L250 -26 L250 -296 L0 -270 Z" fill="#E4DDCD" stroke="#1A1714" strokeWidth={1.5} {...NS} /></g>
          {[0, 1, 2].map((k) => <path key={k} d={`M${fx * 250 + 10} ${-240 + 60 * k} q30 -10 50 6`} fill="none" stroke={LUXE.creme} strokeWidth={1.6} opacity={Math.sin(Math.PI * tour)} {...NS} />)}
        </g>
      ) : null}
    </g>
  );
};

// ═══ LE TÉLÉPHONE ═══ une vraie interface : barre d'état, îlot, contenu, icônes (cœur, commentaire, partage),
//     barre de progression ; les notifications « poppent » et s'empilent.
export type Notif = {t: number; txt: string; ico?: 'vue' | 'coeur' | 'abo' | 'msg'};
export const Smartphone: React.FC<{x: number; y: number; s: number; t: number; rot?: number; mode?: 'vues' | 'notifs' | 'fil' | 'eteint'; vues?: number; likes?: number; notifs?: Notif[]; lum?: number}> = ({x, y, s, t, rot = 0, mode = 'vues', vues = 0, likes = 0, notifs = [], lum = 0}) => {
  if (s <= 0.01) return null;
  const W = 300, H = 600;
  const cid = cle('tel');
  const visibles = notifs.filter((n) => t >= n.t).slice(-4);
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {lum > 0.01 ? <ellipse cx={-W * 0.9} cy={-40} rx={W * 1.1} ry={H * 0.55} fill="#4FC3D0" opacity={0.08 * lum} /> : null}
      <rect x={-W / 2 - 8} y={-H / 2 - 8} width={W + 16} height={H + 16} rx={52} fill="#2A2C30" stroke="#BFC3C8" strokeWidth={2} {...NS} />
      <rect x={-W / 2 - 3} y={-H / 2 - 3} width={W + 6} height={H + 6} rx={48} fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={0.35} {...NS} />
      <defs><clipPath id={cid}><rect x={-W / 2} y={-H / 2} width={W} height={H} rx={44} /></clipPath></defs>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={44} fill="#08090B" />
      <g clipPath={`url(#${cid})`}>
        {mode === 'eteint' ? null : (
          <g>
            {/* le contenu */}
            {mode === 'fil' ? Array.from({length: 5}).map((_, k) => {
              const yy = -H / 2 + 80 + (((k * 190 - t * 420) % 950) + 950) % 950 - 120;
              return <g key={k}><rect x={-W / 2 + 16} y={yy} width={W - 32} height={170} rx={14} fill="#1C2026" /><rect x={-W / 2 + 28} y={yy + 120} width={150} height={10} rx={5} fill="#3A4048" /><circle cx={W / 2 - 40} cy={yy + 30} r={12} fill="#4FC3D0" opacity={0.6} /></g>;
            }) : (
              <g>
                <rect x={-W / 2} y={-H / 2 + 60} width={W} height={H - 140} fill="#121418" />
                <path d={`M-30 -40 L30 0 L-30 40 Z`} fill={LUXE.creme} opacity={0.18} />
                {Array.from({length: 7}).map((_, k) => <path key={k} d={`M${-W / 2} ${-H / 2 + 120 + 52 * k} H${W / 2}`} stroke="#1A1D22" strokeWidth={1} {...NS} />)}
              </g>
            )}
            {/* la colonne d'icônes */}
            {mode !== 'fil' ? (
              <g>
                {[{y: 20, c: '#E07A8C', txt: likes >= 1000 ? `${Math.round(likes / 1000)}K` : `${Math.round(likes)}`}, {y: 100, c: LUXE.creme, txt: '312'}, {y: 170, c: LUXE.creme, txt: '88'}].map((ic, k) => (
                  <g key={k}>
                    {k === 0 ? <path d={`M${W / 2 - 42} ${ic.y + 10} q-22 -14 -14 -30 q8 -12 14 -2 q6 -10 14 2 q8 16 -14 30 Z`} fill={ic.c} stroke="#1A1A1A" strokeWidth={1} {...NS} />
                      : k === 1 ? <path d={`M${W / 2 - 58} ${ic.y - 20} h32 v22 h-18 l-8 8 v-8 h-6 Z`} fill="none" stroke={ic.c} strokeWidth={2} {...NS} />
                      : <path d={`M${W / 2 - 56} ${ic.y} l28 -18 v10 q-20 0 -28 22 Z`} fill="none" stroke={ic.c} strokeWidth={2} {...NS} />}
                    <text x={W / 2 - 42} y={ic.y + 32} textAnchor="middle" fontFamily={ANTON} fontSize={16} fill={LUXE.creme}>{ic.txt}</text>
                  </g>
                ))}
              </g>
            ) : null}
            {/* le compteur de vues (rouleaux) */}
            {mode === 'vues' ? (
              <g>
                <path d={`M${-W / 2 + 26} ${H / 2 - 150} q20 -18 40 0 q-20 18 -40 0 Z`} fill="none" stroke={vues >= 1e6 ? LUXE.orC : LUXE.creme} strokeWidth={2.2} {...NS} />
                <circle cx={-W / 2 + 46} cy={H / 2 - 150} r={5} fill={vues >= 1e6 ? LUXE.orC : LUXE.creme} />
                <Rouleaux x={30} y={H / 2 - 150} valeur={Math.min(9999999, vues)} chiffres={7} taille={30} t={t} col={vues >= 1e6 ? LUXE.orC : LUXE.creme} />
              </g>
            ) : null}
            {/* la barre de progression */}
            <rect x={-W / 2 + 16} y={H / 2 - 64} width={W - 32} height={5} rx={2.5} fill="#2A2D33" />
            <rect x={-W / 2 + 16} y={H / 2 - 64} width={(W - 32) * ((t * 0.23) % 1)} height={5} rx={2.5} fill={LUXE.creme} />
            {/* les notifications qui poppent et s'empilent */}
            {visibles.map((n, i) => {
              const k = visibles.length - 1 - i;
              const e = eOut(prog(t, n.t, 0.22));
              const yy = -H / 2 + 74 + k * 62 + (1 - e) * -50;
              const col = n.ico === 'coeur' ? '#E07A8C' : n.ico === 'abo' ? '#4FC3D0' : n.ico === 'msg' ? '#8A8A8A' : LUXE.or;
              return (
                <g key={n.t} opacity={e * (k === 3 ? 0.5 : 1)} transform={`translate(0 ${yy}) scale(${1 - 0.04 * k})`}>
                  <rect x={-W / 2 + 12} y={0} width={W - 24} height={54} rx={14} fill="#1E2126" stroke="rgba(237,232,220,0.25)" strokeWidth={1} {...NS} />
                  <circle cx={-W / 2 + 40} cy={27} r={14} fill={col} />
                  <text x={-W / 2 + 64} y={34} fontFamily={ANTON} fontSize={19} letterSpacing="0.03em" fill={LUXE.creme}>{n.txt}</text>
                </g>
              );
            })}
          </g>
        )}
        {/* le reflet de la vitre */}
        <path d={`M${-W / 2} ${-H / 2 + 140} L${W / 2} ${-H / 2 - 40} L${W / 2} ${-H / 2 + 30} L${-W / 2} ${-H / 2 + 210} Z`} fill="#FFFFFF" opacity={0.035} />
      </g>
      {/* la barre d'état et l'îlot */}
      <rect x={-46} y={-H / 2 + 12} width={92} height={26} rx={13} fill="#000000" />
      <text x={-W / 2 + 40} y={-H / 2 + 33} fontFamily={ANTON} fontSize={18} fill={LUXE.creme}>06:00</text>
      {[0, 1, 2, 3].map((k) => <rect key={k} x={W / 2 - 92 + 7 * k} y={-H / 2 + 31 - 4 - 3 * k} width={4} height={4 + 3 * k} rx={1} fill={LUXE.creme} />)}
      <rect x={W / 2 - 58} y={-H / 2 + 19} width={30} height={14} rx={4} fill="none" stroke={LUXE.creme} strokeWidth={1.4} {...NS} />
      <rect x={W / 2 - 56} y={-H / 2 + 21} width={20} height={10} rx={2} fill={LUXE.creme} />
    </g>
  );
};
// l'ancienne API (petit téléphone tenu en main) : un Smartphone éteint ou allumé, réduit
export const Telephone: React.FC<{x: number; y: number; s: number; rot?: number; ecran?: string; lum?: number; t?: number}> = ({x, y, s, rot = 0, lum = 0, t = 0}) => (
  <Smartphone x={x} y={y} s={s * 0.21} t={t} rot={rot} mode={lum > 0.5 ? 'fil' : 'vues'} lum={lum} />
);

// ═══ LA BULLE « GO » ═══ double filet, « GO » en Anton dégradé or, ombre douce
export const Bulle: React.FC<{x: number; y: number; s: number; txt: string; w?: number; col?: string; fond?: string; queue?: number}> = ({x, y, s, txt, w = 220, col = LUXE.orC, fond = '#0E0E0E', queue = -1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={urlOmbreTexte()}>
      <rect x={-w / 2} y={-60} width={w} height={110} rx={36} fill={fond} stroke={col} strokeWidth={2} {...NS} />
      <rect x={-w / 2 + 7} y={-53} width={w - 14} height={96} rx={30} fill="none" stroke={col} strokeWidth={1} opacity={0.5} {...NS} />
      <path d={`M${queue * 40} 48 L${queue * 70} 100 L${queue * 4} 50`} fill={fond} stroke={col} strokeWidth={2} {...NS} />
      <text x={0} y={22} textAnchor="middle" fontFamily={ANTON} fontSize={62} letterSpacing="0.06em" fill={urlOr()}>{txt}</text>
    </g>
  ) : null;

// ═══ LA VILLE DE NUIT ═══ immeubles aux fenêtres à meneaux, antennes, châteaux d'eau, étoiles qui scintillent,
//     lune aux cratères ; idée : seule SA fenêtre s'allume, et la lumière dessine un petit soleil gravé.
export const Ville: React.FC<{x: number; y: number; s: number; allume: number; t: number}> = ({x, y, s, allume, t}) => {
  const imm = [[-760, 520, 300], [-440, 760, 240], [-180, 600, 260], [110, 900, 280], [420, 560, 250], [700, 700, 280]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 40}).map((_, k) => <path key={'e' + k} d={etoile4(-900 + rnd(k * 3) * 1800, -1500 + rnd(k * 7) * 500, 3 + 4 * rnd(k + 2))} fill={LUXE.creme} opacity={0.3 + 0.5 * Math.max(0, Math.sin(t * (1 + rnd(k)) * 2 + k))} />)}
      <circle cx={560} cy={-1150} r={72} fill="#E9E3D6" stroke="#2A2620" strokeWidth={1.5} {...NS} />
      {[[540, -1170, 12], [590, -1130, 8], [570, -1190, 6], [520, -1130, 5]].map(([cx2, cy2, r], k) => <circle key={k} cx={cx2} cy={cy2} r={r} fill="none" stroke="#9A9284" strokeWidth={1.2} {...NS} />)}
      <circle cx={560} cy={-1150} r={96} fill="none" stroke={LUXE.creme} strokeWidth={1} opacity={0.25} {...NS} />
      {imm.map(([bx, h, w], k) => (
        <g key={k}>
          <rect x={bx - w / 2} y={-h} width={w} height={h} fill="#0F0F10" stroke="#6E6E6E" strokeWidth={2} {...NS} />
          <path d={`M${bx - w / 2 + 6} ${-h + 10} H${bx + w / 2 - 6}`} stroke="#3A3A3A" strokeWidth={1} {...NS} />
          {k % 2 ? <g><path d={`M${bx} ${-h} V${-h - 90} M${bx - 14} ${-h - 60} H${bx + 14}`} stroke="#6E6E6E" strokeWidth={2} {...NS} /><circle cx={bx} cy={-h - 92} r={4} fill="#E23B3B" opacity={0.5 + 0.5 * Math.sin(t * 4 + k)} /></g>
            : <g><rect x={bx + w * 0.15} y={-h - 60} width={50} height={40} rx={6} fill="#0F0F10" stroke="#6E6E6E" strokeWidth={1.5} {...NS} /><path d={`M${bx + w * 0.15 + 10} ${-h - 20} V${-h} M${bx + w * 0.15 + 40} ${-h - 20} V${-h}`} stroke="#6E6E6E" strokeWidth={1.5} {...NS} /></g>}
          {Array.from({length: Math.floor(h / 110)}).map((_, r) => [0, 1].map((c) => {
            const lui = k === 3 && r === 4 && c === 1;
            const wx = bx - w / 2 + 40 + c * (w - 130), wy = -h + 50 + 110 * r;
            return (
              <g key={`${r}${c}`}>
                <rect x={wx} y={wy} width={50} height={60} rx={4} fill={lui && allume > 0.5 ? '#E9C877' : '#1C1C1E'} stroke={lui && allume > 0.5 ? '#FFF4D6' : '#3A3A3A'} strokeWidth={1.2} {...NS} />
                <path d={`M${wx + 25} ${wy} V${wy + 60} M${wx} ${wy + 26} H${wx + 50}`} stroke={lui && allume > 0.5 ? '#8C6626' : '#2E2E30'} strokeWidth={1.2} {...NS} />
              </g>
            );
          }))}
        </g>
      ))}
      {allume > 0.5 ? (
        <g>
          <circle cx={185} cy={-380} r={150} fill={urlLueur()} opacity={0.9} />
          {Array.from({length: 14}).map((_, k) => {
            const an = (k / 14) * Math.PI * 2 + t * 0.6;
            return <path key={k} d={`M${185 + Math.cos(an) * 56} ${-380 + Math.sin(an) * 56} L${185 + Math.cos(an) * (86 + 14 * Math.sin(t * 5 + k))} ${-380 + Math.sin(an) * (86 + 14 * Math.sin(t * 5 + k))}`} stroke="#FFF4D6" strokeWidth={1.6} {...NS} opacity={0.8} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ═══ LE MIROIR ═══ cadre Art déco (rayons gravés tout autour, double filet), vitre aux reflets qui glissent
export const Miroir: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; id: string; t?: number}> = ({x, y, w, h, children, id, t = 0}) => (
  <g>
    <defs><clipPath id={id}><ellipse cx={x} cy={y - h / 2} rx={w / 2 - 16} ry={h / 2 - 16} /></clipPath></defs>
    {Array.from({length: 48}).map((_, k) => {
      const a = (k / 48) * Math.PI * 2;
      const r0 = 1.02, r1 = k % 2 ? 1.1 : 1.16;
      return <path key={k} d={`M${x + Math.cos(a) * (w / 2) * r0} ${y - h / 2 + Math.sin(a) * (h / 2) * r0} L${x + Math.cos(a) * (w / 2) * r1} ${y - h / 2 + Math.sin(a) * (h / 2) * r1}`} stroke={LUXE.orC} strokeWidth={k % 2 ? 1 : 1.8} opacity={0.7} {...NS} />;
    })}
    <ellipse cx={x} cy={y - h / 2} rx={w / 2} ry={h / 2} fill="#121212" stroke={LUXE.orC} strokeWidth={2.4} {...NS} />
    <ellipse cx={x} cy={y - h / 2} rx={w / 2 - 8} ry={h / 2 - 8} fill="none" stroke="rgba(243,226,179,0.5)" strokeWidth={1} {...NS} />
    <ellipse cx={x} cy={y - h / 2} rx={w / 2 - 16} ry={h / 2 - 16} fill="#101318" stroke="#55595E" strokeWidth={1.5} {...NS} />
    <g clipPath={`url(#${id})`}>
      {children}
      {[0, 1].map((k) => {
        const p = ((t * 0.35 + k * 0.5) % 1);
        const xx = x - w * 0.8 + p * w * 1.6;
        return <path key={k} d={`M${xx} ${y - h} l${w * 0.12} 0 l${-w * 0.5} ${h} l${-w * 0.12} 0 Z`} fill="#FFFFFF" opacity={0.06} />;
      })}
    </g>
  </g>
);

// ═══ LE BULLETIN ═══ papier au grain, en-tête gravé, tableau des matières, sceau ; le 8 barré devient 16 (or),
//     la courbe monte sur une grille fine.
export const Bulletin: React.FC<{x: number; y: number; s: number; p: number; t?: number}> = ({x, y, s, p, t = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-200} y={-260} width={400} height={520} rx={12} fill="#E4DDCD" stroke="#1A1714" strokeWidth={2} {...NS} />
      <Grain x={-196} y={-256} w={392} h={512} n={240} col="#6E6250" op={0.25} graine={7} />
      <rect x={-184} y={-244} width={368} height={488} rx={6} fill="none" stroke="rgba(60,50,40,0.45)" strokeWidth={1} {...NS} />
      <circle cx={-150} cy={-210} r={20} fill="none" stroke="#6E5A2E" strokeWidth={1.4} {...NS} />
      <Guilloche x={-150} y={-210} r={15} lobes={8} traits={6} col="#6E5A2E" op={0.7} />
      <text x={-118} y={-200} fontFamily={ANTON} fontSize={30} letterSpacing="0.06em" fill="#1E1A14">BULLETIN</text>
      {[0, 1, 2].map((k) => <g key={k}><path d={`M-170 ${-150 + 40 * k} H${40}`} stroke="rgba(60,50,40,0.45)" strokeWidth={1.2} {...NS} /><path d={`M60 ${-150 + 40 * k} H170`} stroke="rgba(60,50,40,0.3)" strokeWidth={1} {...NS} /></g>)}
      <text x={-90} y={60} textAnchor="middle" fontFamily={ANTON} fontSize={130} fill="#8A8278">8</text>
      {p > 0.15 ? <path d={`M-140 ${-20} L${-140 + 110 * clamp((p - 0.15) / 0.2)} ${-20 + 90 * clamp((p - 0.15) / 0.2)}`} stroke="#B03030" strokeWidth={10} {...NS} /> : null}
      {p > 0.4 ? <TexteGrave x={90} y={60} txt="16" taille={150 * eOut(clamp((p - 0.4) / 0.2))} or /> : null}
      {Array.from({length: 7}).map((_, k) => <path key={'g' + k} d={`M-170 ${110 + 20 * k} H170`} stroke="rgba(60,50,40,0.18)" strokeWidth={0.8} {...NS} />)}
      {Array.from({length: 9}).map((_, k) => <path key={'v' + k} d={`M${-170 + 42 * k} 110 V230`} stroke="rgba(60,50,40,0.18)" strokeWidth={0.8} {...NS} />)}
      <path d="M-170 230 L-90 200 L-20 210 L60 140 L160 90" fill="none" stroke="#8C6626" strokeWidth={6} {...NS} pathLength={100} strokeDasharray={`${100 * clamp((p - 0.5) / 0.4)} 100`} />
      <g transform="translate(140 -200) rotate(-12)" opacity={0.75}><circle r={34} fill="none" stroke="#8E2A2A" strokeWidth={2} {...NS} /><circle r={27} fill="none" stroke="#8E2A2A" strokeWidth={1} {...NS} /><text x={0} y={6} textAnchor="middle" fontFamily={ANTON} fontSize={14} fill="#8E2A2A">VALIDÉ</text></g>
      <Reflet x={-200} y={-260} w={400} h={520} t={t} periode={2.4} op={0.08} />
    </g>
  ) : null;

// ═══ LA FUSÉE ═══ acier gravé (rangées de rivets), hublot au reflet, ailerons rayés, coiffe or, flamme en couches qui vacille
export const Fusee: React.FC<{x: number; y: number; s: number; t: number; feu: number}> = ({x, y, s, t, feu}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {feu > 0.01 ? (
      <g>
        <path d={`M-30 70 Q0 ${200 + 50 * Math.sin(t * 40)} 30 70 Z`} fill="#A67C2E" opacity={0.85} />
        <path d={`M-22 70 Q0 ${160 + 40 * Math.sin(t * 47)} 22 70 Z`} fill="#E3C77A" />
        <path d={`M-12 70 Q0 ${120 + 25 * Math.sin(t * 53)} 12 70 Z`} fill="#FFF4D6" />
      </g>
    ) : null}
    <path d="M-40 70 L-96 116 L-62 26 Z M40 70 L96 116 L62 26 Z" fill="#6E1A1A" stroke="#1A0606" strokeWidth={1.5} {...NS} />
    <path d="M-52 60 L-84 96 M52 60 L84 96" stroke={LUXE.orC} strokeWidth={2} {...NS} />
    <path d="M-40 70 V-40 Q0 -150 40 -40 V70 Z" fill={urlAcier()} stroke="#3E4247" strokeWidth={1.8} {...NS} />
    {[-10, 30].map((yy) => <path key={yy} d={`M-40 ${yy} H40`} stroke="#55595E" strokeWidth={1} {...NS} />)}
    {[-30, -18, -6, 6, 18, 30].map((xx) => <circle key={xx} cx={xx} cy={48} r={2} fill="#55595E" />)}
    <path d="M-28 -74 Q0 -150 28 -74 Z" fill={urlOrH()} stroke="#5A4418" strokeWidth={1} {...NS} />
    <circle cx={0} cy={-18} r={19} fill="#0D0D0E" stroke={urlOrR()} strokeWidth={5} />
    <circle cx={0} cy={-18} r={14} fill="#1A3A44" />
    <path d="M-8 -28 Q-2 -32 4 -28" fill="none" stroke="#FFFFFF" strokeWidth={2} opacity={0.6} />
  </g>
);

// ═══ LA VIGNETTE D'UN EFFORT ═══ cadre doré à double filet, coins perlés
export const Vignette: React.FC<{x: number; y: number; s: number; k: number; t: number}> = ({x, y, s, k, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-92} y={-72} width={184} height={144} rx={16} fill="#0E0E0E" stroke={LUXE.orC} strokeWidth={2} {...NS} />
      <rect x={-84} y={-64} width={168} height={128} rx={12} fill="none" stroke={LUXE.or} strokeWidth={1} opacity={0.6} {...NS} />
      {[[-84, -64], [84, -64], [-84, 64], [84, 64]].map(([a, b], i) => <circle key={i} cx={a} cy={b} r={3.5} fill={LUXE.orC} />)}
      {k % 4 === 0 ? <Haltere x={0} y={0} s={0.42} t={t} /> : k % 4 === 1 ? <EcranMontage x={0} y={54} s={0.36} t={t} /> : k % 4 === 2 ? <LivreGeant x={0} y={50} s={0.28} t={t} ouvert={1} feuillette={0} /> : <Reveil x={0} y={4} s={0.36} t={t} affiche="05:59" heure={5.98} />}
    </g>
  ) : null;

// ═══ LE FEU D'ARTIFICE ═══ de fines traînées d'étincelles qui retombent, des paillettes qui scintillent
export const FeuArtifice: React.FC<{x: number; y: number; t: number; t0: number; col: string; s?: number}> = ({x, y, t, t0, col, s = 1}) => {
  const p = prog(t, t0, 1.2);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g transform={`translate(${x} ${y + 70 * p * p}) scale(${s})`} opacity={1 - p * p}>
      {Array.from({length: 18}).map((_, k) => {
        const an = (k / 18) * Math.PI * 2 + 0.2 * rnd(k);
        const r1 = 200 * e * (0.85 + 0.3 * rnd(k + 5)), r0 = Math.max(0, r1 - 90 * (1 - p) - 20);
        const g = 40 * p * p;
        return (
          <g key={k}>
            <path d={`M${Math.cos(an) * r0} ${Math.sin(an) * r0 + g * 0.5} Q${Math.cos(an) * (r0 + r1) / 2} ${Math.sin(an) * (r0 + r1) / 2 + g * 0.6} ${Math.cos(an) * r1} ${Math.sin(an) * r1 + g}`} fill="none" stroke={col} strokeWidth={1.8} {...NS} />
            <path d={etoile4(Math.cos(an) * r1, Math.sin(an) * r1 + g, 7 * (1 - p) + 2)} fill="#FFF4D6" opacity={0.5 + 0.5 * Math.sin(t * 30 + k)} />
          </g>
        );
      })}
    </g>
  );
};

// ═══ LE CHAMP DE COMMENTAIRE ═══ interface détaillée : avatar, placeholder, émoji, envoi ; le curseur clignote, « GO » s'écrit
export const ChampCommentaire: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) => {
  if (s <= 0.01) return null;
  const n = t < t0 ? 0 : t < t0 + 0.14 ? 1 : 2;
  const cur = Math.floor(t * 3) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={urlOmbreTexte()}>
      <rect x={-340} y={-64} width={680} height={128} rx={64} fill="#141518" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <rect x={-332} y={-56} width={664} height={112} rx={56} fill="none" stroke="rgba(237,232,220,0.25)" strokeWidth={1} {...NS} />
      <circle cx={-268} cy={0} r={36} fill="#2A2C30" stroke={LUXE.orC} strokeWidth={2} {...NS} />
      <circle cx={-268} cy={-8} r={12} fill={LUXE.creme} />
      <path d="M-290 22 q22 -22 44 0" fill={LUXE.creme} />
      {n === 0 ? <text x={-210} y={14} fontFamily="JB" fontWeight={400} fontSize={34} fill="rgba(237,232,220,0.4)">Ajouter un commentaire…</text> : null}
      <text x={-210} y={24} fontFamily={ANTON} fontSize={66} letterSpacing="0.05em" fill={urlOr()}>{'GO'.slice(0, n)}<tspan fill={LUXE.or} opacity={cur ? 1 : 0}>|</tspan></text>
      <circle cx={190} cy={0} r={20} fill="none" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <path d="M182 -6 v2 M198 -6 v2 M180 6 q10 10 20 0" fill="none" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <circle cx={270} cy={0} r={34} fill={n >= 2 ? '#8C6626' : '#2A2C30'} stroke={n >= 2 ? '#FFF4D6' : LUXE.creme} strokeWidth={2} {...NS} />
      <path d="M256 -14 L290 0 L256 14 L262 0 Z" fill={n >= 2 ? '#FFF4D6' : LUXE.creme} />
    </g>
  );
};

// ═══ LA FEUILLE DE « RÉSOLUTIONS » ═══ papier réglé, marge rouge, gribouillis, lignes barrées
export const Feuille: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-140} width={220} height={280} rx={8} fill="#E4DDCD" stroke="#1A1714" strokeWidth={2} {...NS} />
    {Array.from({length: 9}).map((_, k) => <path key={k} d={`M-104 ${-70 + 24 * k} H104`} stroke="rgba(70,110,160,0.35)" strokeWidth={1} {...NS} />)}
    <path d="M-76 -136 V136" stroke="rgba(180,60,60,0.5)" strokeWidth={1.2} {...NS} />
    <text x={4} y={-96} textAnchor="middle" fontFamily={ANTON} fontSize={24} letterSpacing="0.05em" fill="#1E1A14">RÉSOLUTIONS 2027</text>
    {[0, 1, 2, 3, 4].map((k) => <path key={'s' + k} d={`M-66 ${-60 + 24 * k} q14 -10 28 0 t28 0 t28 0 t${20 + 10 * (k % 2)} 0`} fill="none" stroke="#3A3A44" strokeWidth={1.6} {...NS} />)}
    {[1, 3].map((k) => <path key={'b' + k} d={`M-70 ${-60 + 24 * k} H${70 + 10 * k}`} stroke="#3A3A44" strokeWidth={1.8} {...NS} />)}
  </g>
);

// ═══ LE POST DES RÉSULTATS ═══ un grand téléphone : ses 3 victoires (reflet doré, copie VALIDÉE, compteur de vues),
//     les likes qui explosent, la barre de progression.
export const Post: React.FC<{x: number; y: number; s: number; t: number; likes: number; vues?: number; txtVues?: string}> = ({x, y, s, t, likes, vues = 1e6}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-268} y={-428} width={536} height={856} rx={60} fill="#2A2C30" stroke="#BFC3C8" strokeWidth={2} {...NS} />
      <rect x={-260} y={-420} width={520} height={840} rx={56} fill="#08090B" />
      <rect x={-46} y={-404} width={92} height={26} rx={13} fill="#000000" />
      <text x={-210} y={-384} fontFamily={ANTON} fontSize={20} fill={LUXE.creme}>06:00</text>
      <rect x={-226} y={-360} width={452} height={600} rx={22} fill="#101216" stroke="rgba(237,232,220,0.3)" strokeWidth={1} {...NS} />
      <Guilloche x={0} y={-60} r={210} lobes={20} traits={10} col={LUXE.orC} op={0.06} rot={t * 3} />
      {/* 1. le miroir au reflet doré */}
      <g transform="translate(-110 -210)">
        <ellipse rx={72} ry={102} fill="#121212" stroke={LUXE.orC} strokeWidth={2} {...NS} />
        {Array.from({length: 20}).map((_, k) => { const a = (k / 20) * Math.PI * 2; return <path key={k} d={`M${Math.cos(a) * 74} ${Math.sin(a) * 104} L${Math.cos(a) * 84} ${Math.sin(a) * 116}`} stroke={LUXE.orC} strokeWidth={1} {...NS} />; })}
        <circle cy={-30} r={22} fill={urlOr()} stroke="#5A4418" strokeWidth={1} {...NS} />
        <rect x={-20} y={-6} width={40} height={70} rx={20} fill={urlOr()} stroke="#5A4418" strokeWidth={1} {...NS} />
      </g>
      {/* 2. la copie VALIDÉE */}
      <g transform="translate(110 -210)">
        <rect x={-80} y={-100} width={160} height={200} rx={8} fill="#E4DDCD" stroke="#1A1714" strokeWidth={1.5} {...NS} />
        {Array.from({length: 6}).map((_, k) => <path key={k} d={`M-60 ${-70 + 22 * k} H${50 - 10 * (k % 3)}`} stroke="rgba(60,50,40,0.4)" strokeWidth={1} {...NS} />)}
        <g transform="rotate(-14)"><rect x={-76} y={-24} width={152} height={48} rx={6} fill="none" stroke="#8C6626" strokeWidth={4} {...NS} /><text x={0} y={13} textAnchor="middle" fontFamily={ANTON} fontSize={30} letterSpacing="0.06em" fill="#8C6626">VALIDÉE</text></g>
      </g>
      {/* 3. le compteur de vues, à rouleaux */}
      <g transform="translate(0 84)">
        <rect x={-200} y={-66} width={400} height={132} rx={20} fill="#0D0D0E" stroke={vues >= 1e6 ? LUXE.orC : LUXE.creme} strokeWidth={2} {...NS} />
        <path d="M-176 0 q26 -26 52 0 q-26 26 -52 0 Z" fill="none" stroke={vues >= 1e6 ? LUXE.orC : LUXE.creme} strokeWidth={3} {...NS} />
        <circle cx={-150} cy={0} r={7} fill={vues >= 1e6 ? LUXE.orC : LUXE.creme} />
        <Rouleaux x={36} y={2} valeur={Math.min(9999999, vues)} chiffres={7} taille={42} t={t} col={vues >= 1e6 ? LUXE.orC : LUXE.creme} />
      </g>
      {/* les likes */}
      <g transform="translate(0 200)">
        <path d="M-20 -14 a18 18 0 0 1 36 0 a18 18 0 0 1 36 0 q0 26 -36 50 q-36 -24 -36 -50 Z" transform="translate(-176 0)" fill="#E07A8C" stroke="#1A1A1A" strokeWidth={1} {...NS} />
        <text x={-80} y={24} fontFamily={ANTON} fontSize={58} letterSpacing="0.02em" fill={LUXE.creme}>{Math.round(likes).toLocaleString('fr-FR')}</text>
      </g>
      <rect x={-226} y={306} width={452} height={6} rx={3} fill="#2A2D33" />
      <rect x={-226} y={306} width={452 * ((t * 0.3) % 1)} height={6} rx={3} fill={LUXE.creme} />
      <path d="M-260 -60 L260 -300 L260 -230 L-260 10 Z" fill="#FFFFFF" opacity={0.03} />
    </g>
  ) : null;

// ═══ UN CŒUR ═══ avec son reflet
export const Coeur: React.FC<{x: number; y: number; s: number; col?: string; op?: number}> = ({x, y, s, col = '#E07A8C', op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <path d="M0 30 Q-60 -10 -40 -40 Q-20 -60 0 -36 Q20 -60 40 -40 Q60 -10 0 30 Z" fill={col} stroke="#1A1A1A" strokeWidth={1} {...NS} />
      <path d="M-30 -34 Q-22 -44 -12 -38" fill="none" stroke="#FFFFFF" strokeWidth={3} opacity={0.6} />
    </g>
  ) : null;
