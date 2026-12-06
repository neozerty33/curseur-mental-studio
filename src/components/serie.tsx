// ═══════════════════════════════════════════════════════════════════════════
//  LES ÉLÉMENTS DE LA SÉRIE « JETON » (validés par Fabian sur la vidéo 29, à réutiliser partout)
//   · JetonTourne : le jeton tourne TOUJOURS sur lui-même (jamais à plat), on voit sa tranche dorée ;
//     son éclat = le jeton teinté jaune vif posé « en écran » par-dessus (jamais un disque autour).
//   · Rayons : la lumière DIFFUSE de la série (halo radial doux + fins traits), jamais de triangles nets.
//   · courbe : recopie une mesure (temps, valeur) en interpolant en ligne droite.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {staticFile} from 'remotion';
import {fx, FID} from '../engine/fid';
import {lerp} from '../engine/maths';

export const courbe = (t: number, pts: [number, number][]) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};

// la vitesse de rotation mesurée sur la vidéo 29 : un demi-tour toutes les 1,31 s
export const VIT_JETON = 2.4;

export const JetonTourne: React.FC<{t: number; x: number; y: number; taille: number; vit?: number; phase?: number; ang?: number; lum?: number; op?: number; eteint?: number}> = ({t, x, y, taille, vit = VIT_JETON, phase = 0, ang: angImpose, lum = 1.4, op = 1, eteint = 0}) => {
  if (taille <= 0.005 || op <= 0.01) return null;
  const R = 200 * taille;
  const ang = angImpose ?? vit * t + phase;
  const sx = Math.abs(Math.cos(ang));
  const ep = R * 0.11; // l'épaisseur de la pièce
  const gris = Math.min(1, Math.max(0, eteint));
  return (
    <g opacity={op}>
      <defs>
        <filter id={`jaunir${FID}`}><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.86  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id={`griser${FID}`}><feColorMatrix type="saturate" values="0" /></filter>
      </defs>
      <circle cx={x} cy={y} r={R * 1.9} fill={`url(#halo${FID})`} opacity={Math.min(1.4, lum) * (1 - gris)} />
      <g filter={gris > 0.5 ? `url(#griser${FID})` : undefined} opacity={1 - 0.45 * gris}>
        {sx < 0.35 ? <rect x={x - ep / 2 - R * sx * 0.2} y={y - R * 0.97} width={ep + R * sx * 0.4} height={R * 1.94} rx={ep / 2} fill={gris > 0.5 ? '#9A9A9A' : '#FFD23F'} stroke={gris > 0.5 ? '#CFCFCF' : '#FFF1B8'} strokeWidth={2} filter={fx('glowS')} /> : null}
        {sx > 0.04 ? (
          <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
            <image href={staticFile('jeton.png')} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" />
            {lum > 1.01 && gris < 0.5 ? <image href={staticFile('jeton.png')} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" filter={`url(#jaunir${FID})`} opacity={Math.min(0.62, (lum - 1) * 0.55) * (1 - gris)} style={{mixBlendMode: 'screen'}} /> : null}
          </g>
        ) : null}
      </g>
    </g>
  );
};

// La lumière diffuse : un halo radial doux + de fins traits qui traversent l'écran
let RID = 0;
export const Rayons: React.FC<{x: number; y: number; r: number; op: number; t: number; n?: number; halo?: number; couleur?: string}> = ({x, y, r, op, t, n = 22, halo = 1, couleur = '#FFF6E0'}) => {
  if (op <= 0.01) return null;
  const id = `rayS_${Math.round(x)}_${Math.round(y)}_${RID++ % 1000}`;
  return (
    <g opacity={op} style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={id + 'h'}>
          <stop offset="0" stopColor="#FFF8E6" stopOpacity={0.6} />
          <stop offset="0.3" stopColor="#FFE7A3" stopOpacity={0.28} />
          <stop offset="0.65" stopColor="#E9C77B" stopOpacity={0.09} />
          <stop offset="1" stopColor="#E9C77B" stopOpacity={0} />
        </radialGradient>
      </defs>
      {halo > 0 ? <circle cx={x} cy={y} r={r * 0.62} fill={`url(#${id}h)`} opacity={halo} /> : null}
      {Array.from({length: n}).map((_, i) => {
        const a0 = (i / n) * Math.PI * 2 + t * 0.05 + 0.31 * Math.sin(i * 2.3);
        return <line key={i} x1={x + Math.cos(a0) * 60} y1={y + Math.sin(a0) * 60} x2={x + Math.cos(a0) * r * 1.4} y2={y + Math.sin(a0) * r * 1.4} stroke={couleur} strokeWidth={2.2} opacity={0.16 + 0.14 * (0.5 + 0.5 * Math.sin(i * 1.3 + t * 2))} />;
      })}
    </g>
  );
};
