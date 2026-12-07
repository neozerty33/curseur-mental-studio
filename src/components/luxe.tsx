// ═══════════════════════════════════════════════════════════════════════════
//  LE DESSIN « MONTRE DE LUXE / BILLET GRAVÉ » (demande de Fabian, 07/12/2026)
//  Chaque objet a 3 niveaux de détail : une forme forte, des détails intérieurs (gravures, graduations, chiffres,
//  motifs), des micro-textures fines (guilloché, hachures, moletage, grain, reflets) — et au moins une
//  micro-animation continue. Ici, les briques réutilisables : dégradés métal, engrenage, guilloché, graduations,
//  hachures, moletage, grain de papier, chiffres mécaniques qui roulent, texte gravé (ombre douce, sans contour).
//  Les traits fins sont en pixels d'écran (vector-effect) : ils restent fins à tous les zooms.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {FID} from '../engine/fid';
import {clamp, eInOut, rnd} from '../engine/maths';

export const LUXE = {
  or: '#D4AF37', orC: '#F3E2B3', orF: '#A67C2E', orN: '#6B4F1D', blancChaud: '#FFF4D6', creme: '#EDE8DC',
  noir: '#0B0B0B', encre: '#050505', ardoise: '#141414', acier: '#BFC3C8',
};
export const NS = {vectorEffect: 'non-scaling-stroke' as const, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
const id = (n: string) => `lx_${n}${FID}`;
export const urlOr = () => `url(#${id('or')})`;
export const urlOrH = () => `url(#${id('orH')})`;
export const urlOrR = () => `url(#${id('orR')})`;
export const urlAcier = () => `url(#${id('acier')})`;
export const urlOmbreTexte = () => `url(#${id('ombre')})`;
export const urlLueur = () => `url(#${id('lueur')})`;
export const urlRouge = () => `url(#${id('rouge')})`;

// les dégradés métal (or premium, acier) et l'ombre douce des textes (flou ≈ 10 px, noir 40 %) — une fois par image
export const DefsLuxe: React.FC = () => (
  <defs>
    <linearGradient id={id('or')} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F3E2B3" /><stop offset="0.3" stopColor="#E3C77A" /><stop offset="0.56" stopColor="#D4AF37" /><stop offset="1" stopColor="#A67C2E" />
    </linearGradient>
    <linearGradient id={id('orH')} x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stopColor="#A67C2E" /><stop offset="0.35" stopColor="#D4AF37" /><stop offset="0.5" stopColor="#F3E2B3" /><stop offset="0.65" stopColor="#D4AF37" /><stop offset="1" stopColor="#8C6626" />
    </linearGradient>
    <radialGradient id={id('orR')} cx="0.4" cy="0.35" r="0.75">
      <stop offset="0" stopColor="#F3E2B3" /><stop offset="0.45" stopColor="#D4AF37" /><stop offset="1" stopColor="#8C6626" />
    </radialGradient>
    <linearGradient id={id('acier')} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#F4F4F2" /><stop offset="0.5" stopColor="#C9CCD0" /><stop offset="1" stopColor="#8E9297" />
    </linearGradient>
    <radialGradient id={id('lueur')}>
      <stop offset="0" stopColor="#FFF4D6" stopOpacity="0.75" /><stop offset="0.35" stopColor="#F3E2B3" stopOpacity="0.35" /><stop offset="1" stopColor="#E8B84A" stopOpacity="0" />
    </radialGradient>
    <linearGradient id={id('rouge')} x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#D9534F" /><stop offset="0.55" stopColor="#B03030" /><stop offset="1" stopColor="#6E1A1A" />
    </linearGradient>
    <filter id={id('ombre')} x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="3" stdDeviation="5" floodColor="#000000" floodOpacity="0.4" />
    </filter>
  </defs>
);

// ── l'engrenage : dents trapézoïdales, moyeu, rayons ajourés, anneau gravé, fines stries ──
export const cheminEngrenage = (r: number, n: number, h = r * 0.16) => {
  const ri = r - h / 2, re = r + h / 2, da = (Math.PI * 2) / n;
  const p = (rr: number, a: number) => `${(rr * Math.cos(a)).toFixed(2)} ${(rr * Math.sin(a)).toFixed(2)}`;
  let d = '';
  for (let i = 0; i < n; i++) {
    const a = i * da;
    d += `${i ? 'L' : 'M'}${p(ri, a)} L${p(re, a + da * 0.2)} L${p(re, a + da * 0.46)} L${p(ri, a + da * 0.66)} `;
  }
  return d + 'Z';
};
export const Engrenage: React.FC<{x: number; y: number; r: number; dents?: number; rot?: number; rayons?: number; teinte?: 'or' | 'acier' | 'sombre'; op?: number}> = ({x, y, r, dents = Math.max(8, Math.round(r / 9)), rot = 0, rayons = 5, teinte = 'or', op = 1}) => {
  const fill = teinte === 'or' ? urlOr() : teinte === 'acier' ? urlAcier() : '#2A2418';
  const trait = teinte === 'or' ? LUXE.orN : teinte === 'acier' ? '#55595E' : '#6B4F1D';
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
      <path d={cheminEngrenage(r, dents)} fill={fill} stroke={trait} strokeWidth={1.2} {...NS} />
      <circle r={r * 0.72} fill="none" stroke="rgba(255,247,226,0.45)" strokeWidth={1} {...NS} />
      {Array.from({length: rayons}).map((_, k) => {
        const a = (k / rayons) * Math.PI * 2;
        return <ellipse key={k} cx={Math.cos(a) * r * 0.44} cy={Math.sin(a) * r * 0.44} rx={r * 0.17} ry={r * 0.12} transform={`rotate(${(a * 180) / Math.PI} ${Math.cos(a) * r * 0.44} ${Math.sin(a) * r * 0.44})`} fill="#0B0B0B" stroke={trait} strokeWidth={1} {...NS} />;
      })}
      <circle r={r * 0.2} fill={fill} stroke={trait} strokeWidth={1.2} {...NS} />
      <circle r={r * 0.07} fill="#0B0B0B" />
      {Array.from({length: 12}).map((_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return <path key={'s' + k} d={`M${Math.cos(a) * r * 0.24} ${Math.sin(a) * r * 0.24} L${Math.cos(a) * r * 0.3} ${Math.sin(a) * r * 0.3}`} stroke="rgba(60,40,10,0.55)" strokeWidth={0.8} {...NS} />;
      })}
    </g>
  );
};

// ── le guilloché : une rosace de fines courbes (comme le cadran d'une montre ou le fond d'un billet) ──
export const Guilloche: React.FC<{x: number; y: number; r: number; lobes?: number; traits?: number; col?: string; op?: number; rot?: number; amp?: number}> = ({x, y, r, lobes = 12, traits = 14, col = LUXE.orC, op = 0.25, rot = 0, amp = 0.09}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    {Array.from({length: traits}).map((_, k) => {
      const ph = (k / traits) * ((Math.PI * 2) / lobes);
      const pts: string[] = [];
      for (let i = 0; i <= 180; i++) {
        const a = (i / 180) * Math.PI * 2;
        const rr = r * (1 - amp + amp * Math.sin(lobes * a + ph * lobes));
        pts.push(`${(rr * Math.cos(a)).toFixed(1)} ${(rr * Math.sin(a)).toFixed(1)}`);
      }
      return <path key={k} d={'M' + pts.join(' L') + 'Z'} fill="none" stroke={col} strokeWidth={0.8} {...NS} />;
    })}
  </g>
);

// ── les graduations en couronne (minutes, degrés de boussole), avec chiffres minuscules ──
export const Graduations: React.FC<{x: number; y: number; r: number; n?: number; long?: number; court?: number; chaque?: number; col?: string; op?: number; rot?: number; chiffres?: (i: number) => string; tailleChiffres?: number; rChiffres?: number}> = ({x, y, r, n = 60, long = 16, court = 7, chaque = 5, col = LUXE.creme, op = 0.85, rot = 0, chiffres, tailleChiffres = 14, rChiffres}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot})`} opacity={op}>
    {Array.from({length: n}).map((_, i) => {
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, L = i % chaque === 0 ? long : court;
      return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r} L${Math.cos(a) * (r - L)} ${Math.sin(a) * (r - L)}`} stroke={col} strokeWidth={i % chaque === 0 ? 1.6 : 0.9} {...NS} />;
    })}
    {chiffres ? Array.from({length: n}).map((_, i) => {
      if (i % chaque) return null;
      const a = (i / n) * Math.PI * 2 - Math.PI / 2, rc = rChiffres ?? r - long - tailleChiffres * 0.9;
      return <text key={'c' + i} x={Math.cos(a) * rc} y={Math.sin(a) * rc + tailleChiffres * 0.35} textAnchor="middle" fontFamily="Anton" fontWeight={400} fontSize={tailleChiffres} fill={col}>{chiffres(i)}</text>;
    }) : null}
  </g>
);

// ── des hachures (gravure) dans une forme : lignes parallèles fines, découpées par un masque de la forme ──
let nHach = 0;
export const Hachures: React.FC<{d: string; pas?: number; angle?: number; col?: string; op?: number; largeur?: number}> = ({d, pas = 12, angle = 35, col = LUXE.creme, op = 0.22, largeur = 0.8}) => {
  const cid = `lx_h${nHach++ % 100000}${FID}`;
  return (
    <g opacity={op}>
      <defs><clipPath id={cid}><path d={d} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>
        <g transform={`rotate(${angle})`}>
          {Array.from({length: 240}).map((_, i) => <path key={i} d={`M-3000 ${(i - 120) * pas} H3000`} stroke={col} strokeWidth={largeur} {...NS} />)}
        </g>
      </g>
    </g>
  );
};

// ── le moletage (poignée striée) : losanges croisés dans un rectangle ──
export const Moletage: React.FC<{x: number; y: number; w: number; h: number; pas?: number; col?: string; op?: number}> = ({x, y, w, h, pas = 8, col = '#1A1A1A', op = 0.7}) => {
  const n = Math.ceil((w + h) / pas) + 2;
  const cid = `lx_m${Math.round(x * 7 + y * 13 + w)}${FID}`;
  return (
    <g opacity={op}>
      <defs><clipPath id={cid}><rect x={x} y={y} width={w} height={h} rx={h * 0.2} /></clipPath></defs>
      <g clipPath={`url(#${cid})`}>
        {Array.from({length: n}).map((_, i) => <path key={'a' + i} d={`M${x - h + i * pas} ${y + h} L${x + i * pas} ${y}`} stroke={col} strokeWidth={0.9} {...NS} />)}
        {Array.from({length: n}).map((_, i) => <path key={'b' + i} d={`M${x - h + i * pas} ${y} L${x + i * pas} ${y + h}`} stroke={col} strokeWidth={0.9} {...NS} />)}
      </g>
    </g>
  );
};

// ── le grain du papier : de minuscules points répartis au hasard (toujours les mêmes) ──
export const Grain: React.FC<{x: number; y: number; w: number; h: number; n?: number; col?: string; op?: number; graine?: number}> = ({x, y, w, h, n = 160, col = '#FFFFFF', op = 0.08, graine = 1}) => (
  <g opacity={op}>
    {Array.from({length: n}).map((_, i) => <circle key={i} cx={x + rnd(i * 3.1 + graine) * w} cy={y + rnd(i * 7.7 + graine * 2) * h} r={0.6 + rnd(i + graine * 5) * 1.1} fill={col} />)}
  </g>
);

// ── un reflet (trait de lumière qui glisse sur une surface, en continu) ──
export const Reflet: React.FC<{x: number; y: number; w: number; h: number; t: number; periode?: number; op?: number; angle?: number}> = ({x, y, w, h, t, periode = 2.6, op = 0.18, angle = 22}) => {
  const p = (t % periode) / periode;
  const cx = x - w * 0.3 + p * w * 1.6;
  return (
    <g opacity={op * Math.sin(Math.PI * p)}>
      <path d={`M${cx} ${y} l${w * 0.08} 0 l${-Math.tan((angle * Math.PI) / 180) * h} ${h} l${-w * 0.08} 0 Z`} fill="#FFFFFF" />
    </g>
  );
};

// ── les chiffres mécaniques (compteur de montre / tableau d'affichage) : chaque chiffre roule dans sa fenêtre ──
//    valeur = nombre (éventuellement non entier : les colonnes roulent en continu, avec un petit cran mécanique)
export const Rouleaux: React.FC<{x: number; y: number; valeur: number; chiffres: number; taille: number; t: number; col?: string; prefixe?: string; suffixe?: string; fond?: string}> = ({x, y, valeur, chiffres, taille, col = LUXE.orC, prefixe = '', suffixe = '', fond = '#0E0E0E'}) => {
  const lw = taille * 0.72, hw = taille * 1.18;
  const largeurs = [...prefixe].length * lw * 0.75 + chiffres * lw + [...suffixe].length * lw * 0.85;
  let cx = x - largeurs / 2;
  const items: React.ReactNode[] = [];
  const cid = `lx_r${Math.round(x + y * 3 + taille)}${FID}`;
  [...prefixe].forEach((c, i) => {
    items.push(<text key={'p' + i} x={cx + lw * 0.37} y={y + taille * 0.36} textAnchor="middle" fontFamily="Anton" fontWeight={400} fontSize={taille} fill={col} filter={urlOmbreTexte()}>{c}</text>);
    cx += lw * 0.75;
  });
  const v = Math.max(0, valeur);
  for (let k = chiffres - 1; k >= 0; k--) {
    // la colonne k (unités = 0) : sa position continue, avec un cran (le chiffre « tombe » en place)
    const brut = v / Math.pow(10, k);
    const ent = Math.floor(brut), frac = brut - ent;
    const cran = k === 0 ? frac : clamp((frac - 0.86) / 0.14); // les colonnes hautes ne bougent qu'au passage
    const pos = (ent % 10) + eInOut(cran);
    const x0 = cx;
    items.push(
      <g key={'k' + k}>
        <rect x={x0 + 2} y={y - hw / 2} width={lw - 4} height={hw} rx={taille * 0.1} fill={fond} stroke="rgba(212,175,55,0.65)" strokeWidth={1.2} {...NS} />
        <g clipPath={`url(#${cid}k${k})`}>
          <defs><clipPath id={`${cid}k${k}`}><rect x={x0 + 2} y={y - hw / 2} width={lw - 4} height={hw} rx={taille * 0.1} /></clipPath></defs>
          {[-1, 0, 1, 2].map((dd) => {
            const n = ((Math.floor(pos) + dd) % 10 + 10) % 10;
            const yy = y + (dd - (pos - Math.floor(pos))) * hw * -1;
            return <text key={dd} x={x0 + lw / 2} y={yy + taille * 0.36} textAnchor="middle" fontFamily="Anton" fontWeight={400} fontSize={taille} fill={col}>{n}</text>;
          })}
          {/* l'ombre en haut et en bas de la fenêtre : le rouleau est un cylindre */}
          <rect x={x0 + 2} y={y - hw / 2} width={lw - 4} height={hw * 0.16} fill="#000" opacity={0.55} />
          <rect x={x0 + 2} y={y + hw / 2 - hw * 0.16} width={lw - 4} height={hw * 0.16} fill="#000" opacity={0.55} />
        </g>
        <path d={`M${x0 + 6} ${y} H${x0 + lw - 6}`} stroke="rgba(0,0,0,0.6)" strokeWidth={1} {...NS} />
      </g>,
    );
    cx += lw;
  }
  [...suffixe].forEach((c, i) => {
    items.push(<text key={'s' + i} x={cx + lw * 0.45} y={y + taille * 0.36} textAnchor="middle" fontFamily="Anton" fontWeight={400} fontSize={taille * 0.9} fill={col} filter={urlOmbreTexte()}>{c}</text>);
    cx += lw * 0.85;
  });
  return <g>{items}</g>;
};

// ── un texte gravé : ombre douce (pas de contour épais), dégradé or possible, liseré clair d'1 px en haut ──
export const TexteGrave: React.FC<{x: number; y: number; txt: string; taille: number; or?: boolean; col?: string; police?: string; poids?: number; anchor?: 'start' | 'middle' | 'end'; espacement?: number; op?: number}> = ({x, y, txt, taille, or = false, col = LUXE.creme, police = 'Anton', poids = 400, anchor = 'middle', espacement = 0.03, op = 1}) => (
  <g opacity={op} filter={urlOmbreTexte()}>
    {or ? <text x={x} y={y - 1} textAnchor={anchor} fontFamily={police} fontWeight={poids} fontSize={taille} letterSpacing={`${espacement}em`} fill="#FFF7E2" opacity={0.85}>{txt}</text> : null}
    <text x={x} y={y} textAnchor={anchor} fontFamily={police} fontWeight={poids} fontSize={taille} letterSpacing={`${espacement}em`} fill={or ? urlOr() : col}>{txt}</text>
  </g>
);

// ── des traits de son (vibration) : petits arcs qui naissent et s'éloignent ──
export const TraitsDeSon: React.FC<{x: number; y: number; t: number; sens?: number; r0?: number; op?: number; col?: string}> = ({x, y, t, sens = 1, r0 = 40, op = 1, col = LUXE.creme}) => (
  <g opacity={op}>
    {[0, 1, 2].map((k) => {
      const p = (t * 3.2 + k / 3) % 1, r = r0 + 70 * p;
      return <path key={k} d={`M${x + sens * r * Math.cos(0.6)} ${y - r * Math.sin(0.6)} A${r} ${r} 0 0 ${sens > 0 ? 1 : 0} ${x + sens * r * Math.cos(0.6)} ${y + r * Math.sin(0.6)}`} fill="none" stroke={col} strokeWidth={1.6} opacity={1 - p} {...NS} />;
    })}
  </g>
);
export {rnd};
