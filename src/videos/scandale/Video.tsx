// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO « C'EST UN SCANDALE ! » (06/12/2026) — texte, voix et indications de Fabian.
//  Fil conducteur : le jeton est bloqué et inaccessible. Le bonhomme court vers lui, le sol s'effondre.
//  Dans la morale, il construit lui-même son pont doré au-dessus du vide : le jeton n'est plus là, c'est LUI qui brille.
//  Règles de la série : formes simples et épurées, lumière diffuse, jeton qui tourne, fond noir + grille (ici en parallaxe).
//  Organisation : monde.ts (ancres, repères, caméra à clés) · hub.tsx (sol, trou, jeton, bonhomme du hook)
//                 Video.tsx (le HOOK, validé par Fabian : version A) · suite.tsx (tout le reste de la vidéo).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS} from '../../theme';
import {Cadre, Flash, Secousse} from '../../engine/Cadre';
import {CamState} from '../../engine/camera';
import {EASE_MOVE, EASE_WHIP} from '../../engine/maths';
import {Voile} from '../../engine/Lumiere';
import {Hud} from '../../engine/Hud';
import {Burst, Ring} from '../../components/impacts';
import {PS} from '../../components/_base';
import {Bonhomme} from './bonhomme';
import {Calque, FondParallaxe, Onde} from './elements';
import {BLOCS} from './mots';
import {camCles, Cle, DUREE, I_SCANDALE, J0X, J0Y, JX, JY, HX, lin, Q, T_BANNIERE, T_FIN_HOOK, uEffondrement} from './monde';
import {herosHook, LeJeton, SceneTrou, T_ARRIVE, T_COURSE, teteHeros, VoileSousTitres, xCoureur} from './hub';
import {camSuite, FLASHS_S, ONDES_S, SceneSuite, SECOUSSES_S, T_BOUCLE, T_SUITE, VOILES_S} from './suite';
export {DUREE};

// ── LA CAMÉRA DU HOOK (0 → 6,3 s) : un cadrage toutes les 0,5 à 1 s, gros plans, suivi du coureur, roulis, plongée ──
const CLES: Cle[] = [
  // le jeton qui remplit presque l'écran (contre-plongée), on s'approche
  {t: 0, x: J0X, y: J0Y, z: 5.0, r: -2.5},
  {t: I_SCANDALE - 0.07, x: J0X + 2, y: J0Y - 2, z: 5.35, r: -0.8, e: lin},
  // « SCANDALE » : coup de zoom, les rubans s'abattent, puis on recule pour voir la croix
  {t: I_SCANDALE - 0.01, x: J0X + 2, y: J0Y - 5, z: 6.0, r: 2.5, e: EASE_WHIP},
  {t: I_SCANDALE + 0.19, x: J0X + 2, y: J0Y - 5, z: 5.7, r: 2.0, e: lin},
  {t: Q.DERNIER - 0.39, x: J0X - 10, y: J0Y - 50, z: 2.5, r: -1.0},
  // « le dernier jour » : fouet vers le bonhomme qui court (on le suit), on se rapproche de son visage
  {t: Q.DERNIER - 0.05, x: (t) => xCoureur(t) + 150, y: -175, z: 2.6, r: 1.5, e: EASE_WHIP},
  {t: Q.DERNIER + 0.63, x: (t) => xCoureur(t) + 60, y: -205, z: 3.6, r: 0.5, e: lin},
  // « le boost » : contre-plongée sur le jeton, immense ; « ×10 » : coup de zoom sur l'étiquette
  {t: Q.BOOST - 0.21, x: J0X + 40, y: -150, z: 2.0, r: -2.0, e: EASE_WHIP},
  {t: Q.X10 - 0.05, x: J0X + 30, y: -170, z: 2.2, r: -1.2, e: lin},
  {t: Q.X10 + 0.07, x: J0X, y: J0Y - 175, z: 3.4, r: 1.5, e: EASE_WHIP},
  {t: Q.X10 + 0.31, x: J0X - 15, y: J0Y - 140, z: 3.0, r: 1.0, e: lin},
  // il arrive ; gros plan sur sa main tendue vers le jeton
  {t: Q.X10 + 0.51, x: 40, y: -230, z: 1.5, r: -0.5, e: EASE_WHIP},
  {t: Q.X10 + 0.69, x: 110, y: -205, z: 2.6, r: 0},
  {t: Q.INJOUABLE - 0.53, x: 118, y: -208, z: 2.8, r: 0.8, e: lin},
  // la pause : gros plan sur son pied, la fissure part
  {t: Q.INJOUABLE - 0.41, x: 75, y: 5, z: 3.3, r: -1.5, e: EASE_WHIP},
  {t: Q.INJOUABLE - 0.03, x: 85, y: 8, z: 3.6, r: -0.5, e: lin},
  // « INJOUABLE » : plongée sur le trou (ralenti)
  {t: Q.INJOUABLE + 0.07, x: 200, y: 110, z: 1.6, r: 3.0, e: EASE_WHIP},
  {t: Q.INJOUABLE + 0.55, x: 215, y: 100, z: 1.7, r: 1.5, e: lin},
  // gros plan sur son visage au bord (choqué, sueur), puis on recule : le trou géant, le jeton au loin
  {t: Q.INJOUABLE + 0.67, x: (t) => teteHeros(t).x + 10, y: (t) => teteHeros(t).y, z: 4.2, r: -1.0, e: EASE_WHIP},
  {t: Q.INJOUABLE + 0.91, x: (t) => teteHeros(t).x + 15, y: (t) => teteHeros(t).y - 5, z: 3.9, r: -0.5, e: lin},
  {t: T_FIN_HOOK, x: 290, y: -330, z: 0.98, r: 0, e: EASE_MOVE},
];
const camHook = camCles(CLES);
// la BOUCLE : après « même MENTAL ! », cut sec sur le très gros plan du jeton de l'image 0 (le temps rejoint 0 pile à la fin)
const camera = (t: number): CamState => (t >= T_BOUCLE ? camHook(t - DUREE) : t < T_FIN_HOOK ? camHook(t) : camSuite(t));

// ── LA SCÈNE DU HOOK ──
const SceneHook = (t: number, cam: CamState) => {
  const h = herosHook(t);
  return (
    <g>
      <FondParallaxe cam={cam} t={t} ondes={ONDES} />
      <SceneTrou t={t} />
      <LeJeton t={t} />
      <Bonhomme x={h.x} y={h.y} s={PS} pose={h.pose} flip={h.flip} lean={h.lean} nod={h.nod} gold={h.gold} bob={h.bob} id="heros" expr={h.expr ?? {t}} doigts={h.doigts ?? 0} />
      {/* la poussière sous ses pas pendant la course */}
      {t > T_COURSE + 0.05 && t < T_ARRIVE + 0.45 ? Array.from({length: 14}).map((_, n) => {
        const tk = (Math.ceil(((T_COURSE + 0.05) * 10.5) / Math.PI) + n) * (Math.PI / 10.5);
        const d = t - tk;
        if (tk > T_ARRIVE || d < 0 || d > 0.45) return null;
        const fx0 = xCoureur(tk) - 6, q = d / 0.45;
        return <g key={'pas' + n} opacity={0.7 * (1 - q)}>{[-1, 0, 1].map((j) => <circle key={j} cx={fx0 + j * (8 + 18 * q)} cy={-4 - 10 * q - (j === 0 ? 6 * q : 0)} r={4 + 10 * q} fill="none" stroke="#F2F2F2" strokeWidth={2.5} />)}</g>;
      }) : null}
      {/* premier plan : de gros morceaux de sol qui tombent devant la caméra pendant l'effondrement */}
      <Calque cam={cam} k={1.8}>
        {t > Q.INJOUABLE && t < Q.INJOUABLE + 0.63 ? [0, 1, 2].map((k) => {
          const u = Math.max(0, uEffondrement(t) - 0.05 * k);
          const x = [10, 230, 420][k], y = -330 + 3800 * u * u + 50 * k;
          const w = [150, 110, 180][k], hh = [62, 48, 70][k];
          return <path key={k} d={`M${-w / 2} ${-hh / 2} L${w / 2} ${-hh / 2 - 12} L${w / 2 - 22} ${hh / 2} L${-w / 2 + 14} ${hh / 2 + 6} Z`} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={6} strokeLinejoin="round" transform={`translate(${x} ${y}) rotate(${(k - 1) * 35 + 260 * u * (k % 2 ? -1 : 1)})`} />;
        }) : null}
      </Calque>
      <VoileSousTitres cam={cam} />
      {/* les impacts */}
      <Ring t={t} t0={0.02} x={JX} y={JY} r0={90} r1={700} d={0.8} color={C.goldHi} w={8} />
      <Burst t={t} t0={I_SCANDALE} x={JX} y={JY} r={260} n={18} color="#FF7A7A" />
      <Ring t={t} t0={I_SCANDALE} x={JX} y={JY} r0={120} r1={900} d={0.8} color="#FF5A5A" w={8} />
    </g>
  );
};
const Scene = (t: number, cam: CamState) => (t >= T_BOUCLE ? SceneHook(t - DUREE, cam) : t < T_SUITE ? SceneHook(t, cam) : SceneSuite(t, cam));

// ── LES IMPACTS (hook puis suite) ──
const ONDES: Onde[] = [
  {t0: 0.02, x: J0X, y: J0Y, col: C.goldHi, force: 0.7},
  {t0: I_SCANDALE, x: J0X, y: J0Y, col: '#FF7A7A', force: 1},
  {t0: Q.X10, x: J0X, y: J0Y - 185, col: C.goldHi, force: 0.8},
  {t0: Q.INJOUABLE, x: 45, y: 0, col: '#FFFFFF', force: 1},
];
const FLASHS: Flash[] = [
  {t0: I_SCANDALE, x: JX, y: JY, force: 0.45},
  {t0: Q.INJOUABLE, x: HX, y: 0, force: 0.25, rayon: 900},
  ...FLASHS_S,
];
const VOILES: Voile[] = [{t0: I_SCANDALE, couleur: 'or', force: 0.18}, ...VOILES_S];
const SECOUSSES: Secousse[] = [[0.02, 6], [I_SCANDALE, 14], [Q.INJOUABLE, 15], ...SECOUSSES_S];

// ── LA VIDÉO ──
// La bannière du HUD : « > JETON PIRATE », puis elle s'efface et tape « > CURSEUR MENTAL » au moment du CTA
const banniere = (t: number) => {
  const A = 'JETON PIRATE', B = 'CURSEUR MENTAL';
  if (t < T_BANNIERE) return A;
  const d = t - T_BANNIERE;
  if (d < 0.36) return A.slice(0, Math.max(0, Math.round(A.length * (1 - d / 0.36))));
  return B.slice(0, Math.min(B.length, Math.round(((d - 0.36) / 0.5) * B.length)));
};
export const Video_Scandale: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Cadre blocs={BLOCS} duree={DUREE} camera={camera} scene={Scene} flashs={FLASHS} voiles={VOILES} secousses={SECOUSSES} nom="scandale" flou={0.25} />
      <Hud t={t} serie={banniere(t)} etiquette="5 DÉC" bosses={[Q.H1920]} />
    </AbsoluteFill>
  );
};
