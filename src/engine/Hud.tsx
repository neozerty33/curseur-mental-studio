// ═══════════════════════════════════════════════════════════════════════════
//  LE HUD : les repères fixes en haut de l'écran, présents dès la 1re image
//  À gauche : « > NOM DE TA SÉRIE ». À droite : une étiquette (une date, un chiffre, un thème).
//  bosses : les moments où l'étiquette « saute » (sur les mots qui la concernent).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, ZONE} from '../theme';
import {bosse} from './maths';

export const Hud: React.FC<{t: number; serie: string; etiquette: string; bosses?: number[]}> = ({t, serie, etiquette, bosses = []}) => {
  const b = 1 + bosses.reduce((a, t0) => a + bosse(t, t0 + 0.06, 0.2, 0.12), 0);
  const y = ZONE.hudHaut;
  const w = Math.max(160, etiquette.length * 19 + 40);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <text x={92} y={y + 12} fontFamily="JB" fontWeight={800} fontSize={32} fill={C.goldDim}>&gt;</text>
      <text x={128} y={y + 10} fontFamily="JB" fontWeight={800} fontSize={25} letterSpacing={2} fill="#DCDCDC">{serie}</text>
      <g transform={`translate(${986 - w / 2} ${y}) scale(${b}) translate(${-(986 - w / 2)} ${-y})`}>
        <rect x={986 - w} y={y - 22} width={w} height={44} rx={10} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={3} />
        <text x={986 - w / 2} y={y + 10} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={30} fill={C.goldHi}>{etiquette}</text>
      </g>
    </svg>
  );
};
