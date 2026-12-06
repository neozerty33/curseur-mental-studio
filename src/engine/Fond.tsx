// ═══════════════════════════════════════════════════════════════════════════
//  LE FOND : noir profond + grille de petits points dorés (deux trames superposées)
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C} from '../theme';
import {FID} from './fid';

export const Fond: React.FC<{couleur?: string}> = ({couleur = C.gold}) => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <defs>
      <pattern id={`pts${FID}`} width={45} height={45} patternUnits="userSpaceOnUse"><circle cx={22.5} cy={22.5} r={2.3} fill={couleur} opacity={0.2} /></pattern>
      <pattern id={`pts4${FID}`} width={180} height={180} patternUnits="userSpaceOnUse"><circle cx={22.5} cy={22.5} r={3.1} fill={couleur} opacity={0.34} /></pattern>
    </defs>
    <rect width={1080} height={1920} fill={`url(#pts${FID})`} />
    <rect width={1080} height={1920} fill={`url(#pts4${FID})`} />
  </svg>
);
