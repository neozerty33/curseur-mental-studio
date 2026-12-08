// ═══════════════════════════════════════════════════════════════════════════
//  TEST DA « SALLE DE CINÉMA » — les personnages. La squad : des pictogrammes (tête ronde, corps fin), chacun d'une
//  couleur vive avec un léger halo de sa couleur, assis dans les fauteuils, de dos (face à l'écran) ou tournés vers nous
//  aux moments forts (bouche bée, sourcils froncés, sueur, étoiles dans les yeux, yeux en spirale).
//  Les autres (la mère, la foule des « 90 % ») sont en gris ou en silhouette.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {PZ, PoseSet} from '../../components/personnages';
import {Bonhomme, Expr} from '../scandale/bonhomme';
import {Fauteuil, Faisceau, melange, rgb} from './salle';

export const SQUAD = {bleu: '#5CB6FF', menthe: '#6EF0C0', corail: '#FF8A72', rose: '#FF7AC8'};
export const S_PERSO = 1.7;

export type EtatSpectateur = {
  face?: Expr;            // tourné vers nous, avec cette expression ; sinon de dos (pas de visage)
  pose?: PoseSet;
  dx?: number; dy?: number; rot?: number;
  miroir?: boolean;       // tourné vers la gauche (pour faire face à son voisin)
  sansFauteuil?: boolean;
  op?: number;
};

// un spectateur dans son fauteuil (le dossier passe devant lui : on voit la tête et les épaules)
export const Spectateur: React.FC<{x: number; y: number; col: string; f: Faisceau; e?: EtatSpectateur; id: string; children?: React.ReactNode}> = ({x, y, col, f, e = {}, id, children}) => {
  const op = e.op ?? 1;
  const rim = rgb(melange(f.col, [0, 0, 0], 0.35), 1);
  return (
    <g>
      {op > 0.01 ? (
        <g transform={`translate(${x + (e.dx ?? 0)} ${y + (e.dy ?? 0)}) rotate(${e.rot ?? 0})${e.miroir ? ' scale(-1 1)' : ''}`} opacity={op}>
          <Bonhomme x={0} y={0} s={S_PERSO} pose={e.pose ?? PZ.sitIdle} fill={col} id={id} glow rim={f.force > 0.05 ? rim : '#050505'} expr={e.face ? {face: 1, ...e.face} : undefined} />
          {children}
        </g>
      ) : null}
      {e.sansFauteuil ? null : <Fauteuil x={x} y={y + 40} s={0.86} f={f} />}
    </g>
  );
};

// la mère : silhouette noire dans l'encadrement de la porte, bras croisés, éclairée par derrière (orange)
export const Mere: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-70 0 L-58 -190 Q-60 -250 0 -262 Q60 -250 58 -190 L70 0 Z" fill="#0A0604" stroke="#FFB061" strokeWidth={4} />
    <circle cx={0} cy={-300} r={40} fill="#0A0604" stroke="#FFB061" strokeWidth={4} />
    <circle cx={-6} cy={-348} r={22} fill="#0A0604" stroke="#FFB061" strokeWidth={4} />
    {/* les bras croisés, le pied qui tape */}
    <path d="M-62 -190 Q-10 -150 52 -170 M62 -190 Q10 -150 -52 -170" stroke="#FFB061" strokeWidth={4} fill="none" />
    <path d={`M20 0 l30 ${-6 - 6 * Math.abs(Math.sin(t * 9))}`} stroke="#0A0604" strokeWidth={12} strokeLinecap="round" />
  </g>
));
