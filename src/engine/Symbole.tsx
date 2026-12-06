// ═══════════════════════════════════════════════════════════════════════════
//  L'OBJET-SYMBOLE : la « star » de tes vidéos (dans la série d'origine : un jeton)
//  Par défaut : une pièce d'or dessinée (aucun problème de droits).
//  Avec ta propre image : mets un PNG détouré dans public/ et passe image="mon-objet.png".
//
//  Réglages :
//   x, y    position dans le décor          taille  1 = 400 px de diamètre
//   lum     luminosité (1 normal, 1,8 = éblouissant)   eteint 0 → 1 : devient gris, sans halo
//   ecrase  écrasement au rebond (0 → 1,5)  tourne  la pièce tourne sur elle-même
//   reflets liste de [début, durée] : un reflet de lumière balaie l'objet
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {staticFile} from 'remotion';
import {C, GRIS, GOLD_DK, OR_LUMIERE, OR_PLEIN, OR_SOMBRE} from '../theme';
import {FID, fx} from './fid';
import {lerp, mixHex} from './maths';

type Props = {t: number; x: number; y: number; taille?: number; lum?: number; eteint?: number; ecrase?: number; tourne?: boolean; reflets?: [number, number][]; image?: string; op?: number};

export const Symbole: React.FC<Props> = ({t, x, y, taille = 1, lum = 1, eteint = 0, ecrase = 0, tourne = false, reflets = [], image, op = 1}) => {
  if (op <= 0.01 || taille <= 0.005) return null;
  const R = 200;
  const sx = tourne ? Math.max(0.05, Math.abs(Math.cos(t * 4))) : Math.cos(0.45 * Math.sin(t * 2.2)); // il « respire » en pivotant à peine
  const ex = 1 + 0.12 * ecrase, ey = 1 - 0.14 * ecrase; // écrasé quand il touche le sol
  const col = (c: string) => mixHex(c, GRIS, eteint);
  let p = -1; // progression du reflet en cours
  for (const [a, d] of reflets) if (t >= a && t <= a + d) p = (t - a) / d;
  const cid = `sym${Math.round(x)}${Math.round(y)}${FID}`;
  const branche = (rr: number) => `M0 ${-rr * 1.35} L${rr * 0.22} ${-rr * 0.22} L${rr * 1.35} 0 L${rr * 0.22} ${rr * 0.22} L0 ${rr * 1.35} L${-rr * 0.22} ${rr * 0.22} L${-rr * 1.35} 0 L${-rr * 0.22} ${-rr * 0.22} Z`;
  return (
    <g transform={`translate(${x} ${y}) scale(${taille})`} opacity={op}>
      {/* le halo doré derrière (plus fort quand l'objet est « allumé ») */}
      {eteint < 0.99 ? <circle r={R * (1.6 + 0.3 * Math.max(0, lum - 1))} fill={`url(#halo${FID})`} opacity={Math.min(1.5, lum * lum) * (1 - eteint)} /> : null}
      <g transform={`scale(${sx * ex} ${ey})`}>
        <clipPath id={cid}><circle r={R} /></clipPath>
        {image ? (
          <image href={staticFile(image)} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" opacity={1 - 0.6 * eteint} />
        ) : (
          <g filter={eteint < 0.5 ? fx('glowS') : undefined}>
            <circle r={R} fill={col(OR_PLEIN)} stroke={col(GOLD_DK)} strokeWidth={12} />
            <circle r={R * 0.8} fill={col(OR_SOMBRE)} opacity={0.35} />
            <circle r={R * 0.82} fill="none" stroke={col(C.goldHi)} strokeWidth={7} opacity={0.8} />
            <path d={branche(R * 0.42)} fill={col(C.goldHi)} opacity={0.95} />
            <circle r={R * 0.15} fill={col(OR_LUMIERE)} />
          </g>
        )}
        {/* la luminosité en plus : un voile clair par-dessus */}
        {lum > 1.01 ? <circle r={R} fill={OR_LUMIERE} opacity={Math.min(0.55, (lum - 1) * 0.6)} style={{mixBlendMode: 'screen'}} /> : null}
        {/* le reflet qui balaie l'objet */}
        {p >= 0 ? (
          <g clipPath={`url(#${cid})`}>
            <rect x={lerp(-R * 2.2, R * 1.4, p)} y={-R * 1.5} width={R * 0.5} height={R * 3} fill={OR_LUMIERE} opacity={0.75} transform="rotate(25)" />
          </g>
        ) : null}
      </g>
    </g>
  );
};
