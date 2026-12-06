// ═══════════════════════════════════════════════════════════════════════════
//  LES LUEURS (filtres SVG)
//  glowS : néon serré (le plus utilisé) · glow : un peu plus large · glowWide : grande lueur pour l'or
//  Utilisation dans un élément SVG : filter={fx('glowS')}
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {FID} from './fid';
import {C, OR_LUMIERE, OR_PLEIN} from '../theme';

export const Defs: React.FC = () => (
  <defs>
    <filter id={`glowS${FID}`} x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="7" result="b2" />
      <feMerge>
        <feMergeNode in="b2" />
        <feMergeNode in="b1" />
        <feMergeNode in="b1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`glow${FID}`} x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="b1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="b2" />
      <feMerge>
        <feMergeNode in="b2" />
        <feMergeNode in="b2" />
        <feMergeNode in="b1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <filter id={`glowWide${FID}`} x="-200%" y="-420%" width="500%" height="940%">
      <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b1" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b2" />
      <feGaussianBlur in="SourceGraphic" stdDeviation="18" result="b3" />
      <feMerge>
        <feMergeNode in="b3" />
        <feMergeNode in="b2" />
        <feMergeNode in="b2" />
        <feMergeNode in="b1" />
        <feMergeNode in="SourceGraphic" />
      </feMerge>
    </filter>
    <radialGradient id={`halo${FID}`}>
      <stop offset="0" stopColor={C.gold} stopOpacity="0.45" />
      <stop offset="0.45" stopColor={C.gold} stopOpacity="0.12" />
      <stop offset="1" stopColor={C.gold} stopOpacity="0" />
    </radialGradient>
    <radialGradient id={`flash${FID}`}>
      <stop offset="0" stopColor={OR_LUMIERE} stopOpacity="1" />
      <stop offset="0.35" stopColor="#F5D894" stopOpacity="0.8" />
      <stop offset="0.65" stopColor={OR_PLEIN} stopOpacity="0.35" />
      <stop offset="1" stopColor={OR_PLEIN} stopOpacity="0" />
    </radialGradient>
  </defs>
);
