// ═══════════════════════════════════════════════════════════════════════════
//  LA COUVERTURE (image de couverture TikTok, 1080 × 1920) dans la nouvelle DA (Fabian, 07/12/2026 :
//  « je change de DA : avant je mettais le fond noir avec le jeton, là il me faut autre chose »).
//  Modèle réutilisable pour la série :
//   • fond noir + poussières en profondeur, qui s'allument en or champagne près de la lumière ;
//   • la lumière selon la recette 10K€ (REGLES_VISUEL.md) : halo radial doux, rayons fins, anneaux fins, particules ;
//   • en haut « > CURSEUR MENTAL » (la série), un grand titre en Anton doré (dégradé, liseré clair, ombre douce) ;
//   • au centre, LE visuel gravé de la vidéo ; en bas, une ligne de sous-titre.
//  Tout ce qui compte reste dans la zone 3:4 du centre (y de 240 à 1680) : c'est ce que montre la grille du profil TikTok.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {camTf, CamState} from '../engine/camera';
import {usePolices} from '../engine/polices';
import {rnd} from '../engine/maths';
import {usePolicesPremium} from './SousTitresPremium';
import {DefsLuxe, LUXE, urlOmbreTexte} from './luxe';
import {LumierePoints, Poussiere} from './poussiere';

export const ZONE_GRILLE = {haut: 240, bas: 1680}; // la grille du profil montre l'image recadrée en 3:4

const CAM: CamState = {x: 0, y: 0, z: 1, rot: 0};

// la lumière (recette 10K€) : halo, rayons fins qui s'estompent, anneaux fins, particules qui montent
export const LumiereCouverture: React.FC<{cx: number; cy: number; r: number; force?: number; graine?: number}> = ({cx, cy, r, force = 1, graine = 0}) => (
  <g>
    <defs>
      <radialGradient id="couv_halo">
        <stop offset="0" stopColor="#FFF4D6" stopOpacity={0.9 * force} />
        <stop offset="0.22" stopColor="#FFF4D6" stopOpacity={0.62 * force} />
        <stop offset="0.5" stopColor="#E8B84A" stopOpacity={0.3 * force} />
        <stop offset="0.78" stopColor="#E8B84A" stopOpacity={0.08 * force} />
        <stop offset="1" stopColor="#E8B84A" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="couv_rayon" cx={cx} cy={cy} r={r * 1.6} gradientUnits="userSpaceOnUse">
        <stop offset="0" stopColor="#FFF4D6" stopOpacity={1} />
        <stop offset="0.7" stopColor="#F3E2B3" stopOpacity={0.6} />
        <stop offset="1" stopColor="#F3E2B3" stopOpacity={0} />
      </radialGradient>
    </defs>
    <circle cx={cx} cy={cy} r={r} fill="url(#couv_halo)" />
    {Array.from({length: 18}).map((_, k) => {
      const an = (k / 18) * Math.PI * 2 + 0.18 * Math.sin(k * 1.7 + graine);
      const L = r * (0.75 + 0.85 * rnd(k + 40 + graine)), r0 = r * 0.06;
      return <line key={'r' + k} x1={cx + Math.cos(an) * r0} y1={cy + Math.sin(an) * r0} x2={cx + Math.cos(an) * L} y2={cy + Math.sin(an) * L}
        stroke="url(#couv_rayon)" strokeWidth={k % 3 ? 1.5 : 2} strokeLinecap="round" opacity={force * (0.18 + 0.17 * rnd(k + 70 + graine))} />;
    })}
    {[0.42, 0.68, 0.9].map((f, k) => <circle key={'a' + k} cx={cx} cy={cy} r={r * f} fill="none" stroke={k === 1 ? '#E8B84A' : '#FFF4D6'} strokeWidth={k ? 1.2 : 1.8} opacity={force * (0.42 - 0.1 * k)} />)}
    {Array.from({length: 9}).map((_, k) => (
      <circle key={'p' + k} cx={cx + (rnd(k + 11 + graine) - 0.5) * r * 1.2} cy={cy + (rnd(k + 23 + graine) - 0.6) * r * 1.1} r={1.6 + 1.8 * rnd(k + 5)} fill="#F3E2B3" opacity={force * (0.5 + 0.4 * rnd(k + 2))} />
    ))}
  </g>
);

// l'en-tête de la série : « > CURSEUR MENTAL » (police du terminal, chevron doré), et une étiquette à droite
export const EnteteSerie: React.FC<{y: number; etiquette?: string}> = ({y, etiquette}) => (
  <g>
    <text x={70} y={y} fontFamily="JB" fontWeight={700} fontSize={34} letterSpacing="0.12em" fill={LUXE.creme} filter={urlOmbreTexte()}>
      <tspan fill={LUXE.or}>&gt; </tspan>CURSEUR MENTAL
    </text>
    {etiquette ? (
      <g>
        <rect x={1010 - 34 * 0.62 * etiquette.length - 36} y={y - 38} width={34 * 0.62 * etiquette.length + 36} height={52} rx={10} fill="#0B0B0B" stroke={LUXE.or} strokeWidth={2} />
        <text x={1010 - 18} y={y - 2} textAnchor="end" fontFamily="JB" fontWeight={700} fontSize={30} fill={LUXE.orC}>{etiquette}</text>
      </g>
    ) : null}
  </g>
);

// un titre en Anton : dégradé or premium, liseré clair d'1 px en haut, ombre douce (jamais de contour épais)
export const TitreOr: React.FC<{x: number; y: number; txt: string; taille: number; anchor?: 'start' | 'middle' | 'end'; espacement?: number; or?: boolean; col?: string}> = ({x, y, txt, taille, anchor = 'middle', espacement = 0.02, or = true, col = LUXE.creme}) => (
  <g filter={urlOmbreTexte()}>
    {or ? <text x={x} y={y - 1.5} textAnchor={anchor} fontFamily="Anton" fontSize={taille} letterSpacing={`${espacement}em`} fill="#FFF7E2" opacity={0.9}>{txt}</text> : null}
    <text x={x} y={y} textAnchor={anchor} fontFamily="Anton" fontSize={taille} letterSpacing={`${espacement}em`} fill={or ? 'url(#couv_or)' : col}>{txt}</text>
  </g>
);

// la page : fond, poussières (éclairées près de la lumière), lumière, puis le contenu
export const Couverture: React.FC<{lumiere: {x: number; y: number; r: number; force?: number}; children: React.ReactNode; avant?: React.ReactNode}> = ({lumiere, children, avant}) => {
  usePolices();
  usePolicesPremium();
  const lum: LumierePoints[] = [{x: lumiere.x, y: lumiere.y, r: lumiere.r * 1.2, force: lumiere.force ?? 1}];
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, background: '#020202'}}>
      <DefsLuxe />
      <defs>
        <linearGradient id="couv_or" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F3E2B3" /><stop offset="0.35" stopColor="#E3C77A" /><stop offset="0.62" stopColor="#D4AF37" /><stop offset="1" stopColor="#A67C2E" />
        </linearGradient>
        <radialGradient id="couv_vignette" cx="0.5" cy="0.5" r="0.75">
          <stop offset="0.55" stopColor="#000000" stopOpacity={0} /><stop offset="1" stopColor="#000000" stopOpacity={0.7} />
        </radialGradient>
      </defs>
      <rect width={1080} height={1920} fill="#020202" />
      <g transform={camTf(CAM)}><Poussiere cam={CAM} t={0.5} lumieres={lum} /></g>
      <LumiereCouverture cx={lumiere.x} cy={lumiere.y} r={lumiere.r} force={lumiere.force ?? 1} />
      {children}
      <rect width={1080} height={1920} fill="url(#couv_vignette)" />
      {avant}
    </svg>
  );
};
