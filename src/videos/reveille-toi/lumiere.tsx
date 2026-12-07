// ═══════════════════════════════════════════════════════════════════════════
//  LA RECETTE DU FLASH (référence : capture des téléphones 10K€ de Fabian — REGLES_VISUEL.md)
//  1. halo radial #FFF4D6 → #E8B84A → transparent, centré sur le sujet, 250–750 px, opacité 0 → 0,9 en 0,25 s,
//     tenue 0,6 s, décroissance 0,6 s ;  2. le monde : brightness 1 → 1,3 ;  3. 2–3 anneaux fins (1–2 px) ;
//  4. 12–20 rayons fins (1–2 px, 15–35 %) qui s'estompent ;  5. 5–10 particules qui montent ;
//  6. lueur dorée sur les contours des objets proches (les objets loin restent sombres).
//  Tailles en pixels d'ÉCRAN : on divise par le zoom de la caméra pour les poser dans le décor.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {CamState} from '../../engine/camera';
import {clamp, eInOut, eOut, prog, rnd} from '../../engine/maths';
import {FID} from '../../components/_base';

export type FlashR = {t0: number; tenue?: number; centre: (t: number) => {x: number; y: number}; rayon: (t: number) => number};

// l'intensité du flash (0 → 1) : monte en 0,25 s, tient, redescend en 0,6 s
export const enveloppe = (t: number, f: FlashR) => {
  const a = t - f.t0, ten = f.tenue ?? 0.6;
  if (a < 0) return 0;
  if (a < 0.25) return eOut(a / 0.25);
  if (a < 0.25 + ten) return 1;
  return 1 - eInOut(clamp((a - 0.25 - ten) / 0.6));
};
export const flashEnCours = (t: number, flashs: FlashR[]) => {
  let f: FlashR | null = null, e = 0;
  for (const x of flashs) {
    const v = enveloppe(t, x);
    if (v > e) { e = v; f = x; }
  }
  return f && e > 0.002 ? {f, e, c: f.centre(t), r: f.rayon(t)} : null;
};

const ids = (n: string) => `fl10k_${n}${FID}`; // préfixe unique : le moteur a déjà un dégradé « halo »
// la zone visible du décor (un carré qui couvre l'écran même quand la caméra tourne) : pour borner les filtres
const zone = (cam: CamState) => {
  const d = 1150 / cam.z;
  return {x: cam.x - d, y: cam.y - d, width: 2 * d, height: 2 * d};
};

// les définitions : luminosité du monde, lueur dorée des contours, dégradés du halo, des rayons et du masque
export const DefsFlash: React.FC<{cam: CamState; e: number; cx: number; cy: number; rMonde: number}> = ({cam, e, cx, cy, rMonde}) => {
  const zn = zone(cam);
  // 2. la luminosité du monde : ×1,3 au maximum dans les tons sombres, avec une courbe douce dans les tons clairs
  //    (une simple multiplication fait saturer le rouge de l'or : il vire au jaune vif ; la courbe garde la teinte chaude)
  const k = 1 + 0.3 * e;
  const table = Array.from({length: 21}).map((_, i) => (1 - Math.pow(1 - i / 20, k)).toFixed(4)).join(' ');
  return (
    <defs>
      <filter id={ids('lumMonde')} filterUnits="userSpaceOnUse" {...zn} colorInterpolationFilters="sRGB">
        <feComponentTransfer>
          <feFuncR type="table" tableValues={table} />
          <feFuncG type="table" tableValues={table} />
          <feFuncB type="table" tableValues={table} />
        </feComponentTransfer>
      </filter>
      {/* la lueur : la luminance des objets devient l'opacité, on la floute, on la teinte d'or (sans l'objet lui-même) */}
      <filter id={ids('lueur')} filterUnits="userSpaceOnUse" {...zn} colorInterpolationFilters="sRGB">
        <feColorMatrix in="SourceGraphic" type="luminanceToAlpha" result="L" />
        <feGaussianBlur in="L" stdDeviation={14 / cam.z} result="Bl" />
        <feGaussianBlur in="L" stdDeviation={4 / cam.z} result="Bs" />
        <feComponentTransfer in="Bl" result="Bl2"><feFuncA type="linear" slope={2.2} /></feComponentTransfer>
        <feComponentTransfer in="Bs" result="Bs2"><feFuncA type="linear" slope={1.6} /></feComponentTransfer>
        <feFlood floodColor="#F3E2B3" result="C" />
        <feComposite in="C" in2="Bl2" operator="in" result="G1" />
        <feComposite in="C" in2="Bs2" operator="in" result="G2" />
        <feMerge><feMergeNode in="G1" /><feMergeNode in="G2" /></feMerge>
      </filter>
      <radialGradient id={ids('halo')}>
        <stop offset="0" stopColor="#FFF4D6" stopOpacity={1} />
        <stop offset="0.22" stopColor="#FFF4D6" stopOpacity={0.85} />
        <stop offset="0.5" stopColor="#E8B84A" stopOpacity={0.45} />
        <stop offset="0.78" stopColor="#E8B84A" stopOpacity={0.12} />
        <stop offset="1" stopColor="#E8B84A" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={ids('rayon')} gradientUnits="userSpaceOnUse" cx={cx} cy={cy} r={1150 / cam.z}>
        <stop offset="0" stopColor="#FFF4D6" stopOpacity={1} />
        <stop offset="0.7" stopColor="#FFF4D6" stopOpacity={0.75} />
        <stop offset="1" stopColor="#FFF4D6" stopOpacity={0} />
      </radialGradient>
      <radialGradient id={ids('masqueG')}>
        <stop offset="0" stopColor="#FFFFFF" stopOpacity={1} />
        <stop offset="0.55" stopColor="#FFFFFF" stopOpacity={0.6} />
        <stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
      </radialGradient>
      <mask id={ids('masqueLueur')} maskUnits="userSpaceOnUse" {...zn}>
        <circle cx={cx} cy={cy} r={rMonde * 1.25} fill={`url(#${ids('masqueG')})`} />
      </mask>
    </defs>
  );
};
export const urlLum = () => `url(#${ids('lumMonde')})`;
export const urlLueur = () => `url(#${ids('lueur')})`;
export const urlMasqueLueur = () => `url(#${ids('masqueLueur')})`;

// 1. le halo (à poser DERRIÈRE les objets)
export const Halo: React.FC<{cx: number; cy: number; rMonde: number; e: number}> = ({cx, cy, rMonde, e}) => (
  <circle cx={cx} cy={cy} r={rMonde} fill={`url(#${ids('halo')})`} opacity={0.9 * e} />
);

// 3–5. les anneaux, les rayons, les particules (DEVANT les objets, très légers)
const NS = 'non-scaling-stroke' as const;
export const Eclat: React.FC<{cx: number; cy: number; z: number; e: number; t: number; t0: number}> = ({cx, cy, z, e, t, t0}) => {
  const a = t - t0;
  return (
    <g>
      {/* 4. les rayons : 16 traits fins de longueurs variées, qui s'estompent vers la transparence */}
      {Array.from({length: 16}).map((_, k) => {
        const an = (k / 16) * Math.PI * 2 + 0.16 * Math.sin(k * 1.7) + 0.05 * a;
        const L = (520 + 720 * rnd(k + 40)) / z, r0 = 34 / z;
        return <line key={'r' + k} x1={cx + Math.cos(an) * r0} y1={cy + Math.sin(an) * r0} x2={cx + Math.cos(an) * L} y2={cy + Math.sin(an) * L}
          stroke={`url(#${ids('rayon')})`} strokeWidth={k % 3 ? 1.5 : 2} vectorEffect={NS} strokeLinecap="round" opacity={e * (0.18 + 0.17 * rnd(k + 70))} />;
      })}
      {/* 3. les anneaux : 3 cercles fins qui s'étendent depuis le sujet et s'estompent */}
      {[0, 1, 2].map((k) => {
        const p = prog(t, t0 + 0.12 * k, 1.1);
        if (p <= 0 || p >= 1) return null;
        return <circle key={'a' + k} cx={cx} cy={cy} r={(30 + 700 * eOut(p)) / z} fill="none" stroke={k === 1 ? '#E8B84A' : '#FFF4D6'} strokeWidth={k === 0 ? 2 : 1.3} vectorEffect={NS} opacity={(0.55 - 0.12 * k) * (1 - p)} />;
      })}
      {/* 5. les particules : 8 petites étincelles dorées qui montent doucement */}
      {Array.from({length: 8}).map((_, k) => {
        const age = a - 0.07 * k, vie = 1.3;
        if (age <= 0 || age >= vie) return null;
        const x = cx + ((rnd(k + 11) - 0.5) * 300) / z, y = cy + ((rnd(k + 23) - 0.4) * 160 - (45 + 45 * rnd(k + 31)) * age) / z;
        return <circle key={'p' + k} cx={x} cy={y} r={(1.6 + 1.6 * rnd(k + 5)) / z} fill="#F3E2B3" opacity={e * Math.sin((Math.PI * age) / vie)} />;
      })}
    </g>
  );
};
export {eInOut};
