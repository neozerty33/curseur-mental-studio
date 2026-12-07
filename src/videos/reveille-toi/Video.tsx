// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO « reveille-toi » — le squelette de départ (créé par « npm run nouvelle »).
//  Même plan que la vidéo d'exemple (src/videos/exemple/Video.tsx) : ANCRES → MONDE → CAMÉRA → SCÈNES → IMPACTS → VIDÉO.
//  Demande à Claude de remplir chaque partie, mot par mot (prompts du module 5 du guide).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {Cadre, Flash, Secousse} from '../../engine/Cadre';
import {CamState, creerCamera, P, Seg} from '../../engine/camera';
import {EASE_MOVE, EASE_WHIP, bosse} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {Symbole} from '../../engine/Symbole';
import {Voile} from '../../engine/Lumiere';
import {BLOCS} from './mots';

// ── 1. LES ANCRES : a(n° du bloc, 'mot') = le moment où ce mot est prononcé ──
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
const Q = {
  DEBUT: a(0, 'remplace'),
};

// ── 2. LE MONDE : un décor par idée, posés côte à côte ──
const Z1 = 0;

// ── 3. LA CAMÉRA : un mouvement par idée, calé sur les mots ──
const SEGS: Seg[] = [
  {s: Q.DEBUT - 0.05, d: 0.14, e: EASE_WHIP, to: P(Z1, -760, 1.08), drift: 0},
  {s: Q.DEBUT + 0.3, d: 0.5, e: EASE_MOVE, to: P(Z1, -760, 1.0), drift: 0.02},
];
const camera = creerCamera({x: Z1, y: -760, z: 1.0}, SEGS, DUREE);

// ── 4. LES SCÈNES ──
const Scene = (t: number, _cam: CamState) => (
  <g>
    <Symbole t={t} x={Z1} y={-760} taille={0.8} lum={1 + bosse(t, Q.DEBUT, 0.4, 0.3)} reflets={[[0.2, 0.6]]} />
  </g>
);

// ── 5. LES IMPACTS ──
const FLASHS: Flash[] = [];
const VOILES: Voile[] = [];
const SECOUSSES: Secousse[] = [];

// ── 6. LA VIDÉO ──
export const Video_ReveilleToi: React.FC = () => (
  <Cadre blocs={BLOCS} duree={DUREE} camera={camera} scene={Scene} flashs={FLASHS} voiles={VOILES} secousses={SECOUSSES}
    nom="reveille-toi" hud={{serie: 'MA SÉRIE', etiquette: 'REVEILLE TOI', bosses: []}} />
);
