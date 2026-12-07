// ═══════════════════════════════════════════════════════════════════════════
//  « RÉVEILLE-TOI » — LES IMAGES DE COUVERTURE (nouvelle DA, modèle : src/components/couverture.tsx).
//   A · « le 24 qui brise l'écran » : le 24 fait d'engrenages, la vitre fêlée en étoile, le titre en or.
//   B · « la meilleure version de toi » : lui, entièrement doré, debout et fier sur son piédestal cannelé (comme dans
//       la vidéo), les motifs gravés lumineux sur lui, dans la lumière ; le 24 en filigrane derrière.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Couverture, EnteteSerie, TitreOr} from '../../components/couverture';
import {LUXE} from '../../components/luxe';
import {PS} from '../../components/_base';
import {Bonhomme} from '../scandale/bonhomme';
import {Brisure, Engrenages24} from './objets';

const TITRE = (
  <g>
    <EnteteSerie y={318} etiquette="24 JOURS" />
    <TitreOr x={540} y={548} txt="RÉVEILLE-TOI" taille={170} />
  </g>
);

export const Couverture_ReveilleToi_A: React.FC = () => (
  <AbsoluteFill style={{background: '#020202'}}>
    <Couverture
      lumiere={{x: 565, y: 975, r: 660, force: 0.8}}
      avant={
        <g>
          {TITRE}
          <TitreOr x={540} y={1436} txt="JOURS AVANT 2027" taille={118} or={false} col={LUXE.creme} espacement={0.03} />
        </g>
      }>
      <Engrenages24 x={540} y={985} taille={845} s={1} t={0.35} />
      <Brisure cx={605} cy={930} t={0.09} t0={0} fin={1} />
    </Couverture>
  </AbsoluteFill>
);

export const Couverture_ReveilleToi_B: React.FC = () => (
  <AbsoluteFill style={{background: '#020202'}}>
    <Couverture
      lumiere={{x: 540, y: 960, r: 700, force: 0.9}}
      avant={
        <g>
          {TITRE}
          <TitreOr x={540} y={1606} txt="24 JOURS AVANT 2027" taille={110} or={false} col={LUXE.creme} espacement={0.03} />
        </g>
      }>
      {/* le « 24 » géant, gravé en filigrane derrière lui */}
      <text x={540} y={1330} textAnchor="middle" fontFamily="Anton" fontSize={1050} fill="none" stroke="rgba(243,226,179,0.22)" strokeWidth={2}>24</text>
      {/* le piédestal cannelé (gravé, filets champagne) : il se tient dessus */}
      <g>
        <rect x={300} y={1310} width={480} height={32} rx={8} fill="#141414" stroke={LUXE.orC} strokeWidth={2.2} />
        <rect x={334} y={1342} width={412} height={108} fill="#101010" stroke={LUXE.orC} strokeWidth={1.8} />
        {Array.from({length: 13}).map((_, k) => <path key={k} d={`M${356 + 30.7 * k} 1352 V1440`} stroke="rgba(243,226,179,0.3)" strokeWidth={1.3} />)}
        <rect x={286} y={1450} width={508} height={34} rx={8} fill="#141414" stroke={LUXE.orC} strokeWidth={2.2} />
        <path d="M312 1323 H768 M300 1464 H780" stroke="rgba(243,226,179,0.5)" strokeWidth={1.2} />
        <rect x={372} y={1374} width={336} height={46} rx={6} fill="#0B0B0B" stroke="rgba(243,226,179,0.55)" strokeWidth={1.2} />
        <text x={540} y={1408} textAnchor="middle" fontFamily="Anton" fontSize={30} letterSpacing="0.26em" fill={LUXE.orC}>TA MEILLEURE VERSION</text>
      </g>
      {/* lui, entièrement doré, debout et fier, les motifs gravés lumineux sur lui */}
      <Bonhomme x={545} y={1252} s={PS * 2.5} pose={{la: [14, 30], ra: [-10, 30], ll: [8, 2], rl: [-8, 2], nod: -12}} gold={1} motifs={1} details glow={false} id="couv" expr={{joie: 0.9, coin: 1, etoiles: 1, etoileCol: '#FFFFFF', face: 1, t: 0.35}} />
    </Couverture>
  </AbsoluteFill>
);
