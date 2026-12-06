// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO « C'EST UN SCANDALE ! » (06/12/2026) — texte, voix et indications de Fabian.
//  Fil conducteur : le jeton est bloqué et inaccessible. Le bonhomme court vers lui, le sol s'effondre.
//  Dans la morale, il construit lui-même son pont doré au-dessus du vide : le jeton n'est plus là, c'est LUI qui brille.
//  Règles de la série : formes simples et épurées, lumière diffuse, jeton qui tourne, fond noir + grille (ici en parallaxe).
//  Plan : ANCRES → MONDE → CAMÉRA → SCÈNES → IMPACTS → VIDÉO.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {C, FPS} from '../../theme';
import {Cadre, Flash, Secousse} from '../../engine/Cadre';
import {CamState, creerCamera, P, Seg} from '../../engine/camera';
import {bosse, clamp, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, pop, prog, rnd, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {Voile} from '../../engine/Lumiere';
import {Hud} from '../../engine/Hud';
import {fx} from '../../engine/fid';
import {Burst, Confetti, Heart, Ring} from '../../components/impacts';
import {GiftBox} from '../../components/objets';
import {Me, mixPose, PoseFig, PoseSet, PZ, runPose} from '../../components/personnages';
import {PS} from '../../components/_base';
import {CmtBubble} from '../../components/social';
import {Digital, GoldTag} from '../../components/texte';
import {courbe, JetonTourne, Rayons} from '../../components/serie';
import {
  BlocOr, Botte, BullePensee, Calque, CarteRoutes, Chemin, Compteur, Concert, Couronne, Echelle, Eclatement, Ecran, Effondrement,
  Fissure, FondParallaxe, MotTerminal, Obscur, OndePoussiere, PointLumiere, Ruban, Serveur, Sol, Tel, Trou, WifiBarre,
} from './elements';
import {BLOCS} from './mots';
import {staticFile} from 'remotion';
import {Bonhomme, Expr} from './bonhomme';
import type {Onde} from './elements';

// ── 1. LES ANCRES : a(bloc, 'mot') = l'instant où le mot est prononcé ──────────
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
const Q = {
  SCANDALE: a(0, 'scandale'),
  DERNIER: a(1, 'dernier'), BOOST: a(1, 'boost'), X10: a(1, '10'), ET: a(1, 'et'), CETAIT: a(1, 'cetait'), INJOUABLE: a(1, 'injouable'),
  BUG: a(2, 'bug'), CONNEXION: a(2, 'connexion'), SERVEURS: a(2, 'serveurs'), SATURES: a(2, 'satures'),
  UNE: a(3, 'une'), SEULE: a(3, 'seule'), UNE2: a(3, 'une', 2),
  TROUVAIT: a(4, 'trouvait'), AUCUNE: a(4, 'aucune'), APRES: a(4, 'apres'),
  APPELLE: a(5, 'jappelle'), FRERE: a(6, 'frere'), BLOQUE: a(6, 'bloque'), TOUTLEMONDE: a(7, 'toutlemonde'),
  SEMAINES: a(8, 'semaines'), ROUTES: a(8, 'routes'),
  H1920: a(9, '19h20'), JETON1: a(9, 'jeton'), EVENT: a(9, 'levent'),
  DEGOUTE: a(10, 'degoute'), RIEN: a(10, 'rien'),
  FINAL: a(11, 'final'), PALE: a(12, 'pale'), TRAVIS: a(12, 'travisscott'),
  CERISE: a(13, 'cerise'), RECOMPENSE: a(13, 'recompense'), CAPITAINE: a(14, 'capitainex'), ENOR: a(14, 'enor'),
  BLAGUE: a(15, 'blague'), CESTUNE: a(15, 'cest'),
  ELLE: a(16, 'elleestou'), MIKU: a(16, 'mikuputain'),
  ETEINT: a(17, 'eteint'), PC: a(17, 'pc'), NOIR: a(18, 'noir'), COMPRIS: a(19, 'compris'),
  SERVEURS2: a(20, 'serveurs'), AUCUN1: a(20, 'aucun'), CONCERT: a(21, 'concert'), AUCUN2: a(21, 'aucun'), JETON2: a(22, 'jeton'), AUCUN3: a(22, 'aucun'),
  MAIS: a(23, 'mais'), LEVER: a(23, 'lever'), PREPARER: a(23, 'preparer'), CROIRE: a(24, 'croire'), SECONDE: a(24, 'seconde'),
  CA: a(25, 'ca'), QUE: a(25, 'que'), VOUS0: a(26, 'vous'), FAIT: a(26, 'fait'), TOUS: a(27, 'tous'), BOUT: a(27, 'bout'),
  VRAIS: a(28, 'vrais'), GAGNANTS: a(28, 'gagnants'),
  JETON3: a(29, 'jeton'), MENTAL1: a(30, 'mental'), SUIVRA: a(31, 'suivra'), TOUTE: a(31, 'toute'),
  REGARDE: a(32, 'regardemoi'), LACHE: a(33, 'lache'), GAGNE: a(34, 'gagne'), VOUS1: a(35, 'vous'), MERCI: a(36, 'merci'), TOUS2: a(36, 'tous'),
  MAINTENANT: a(37, 'maintenant'), VOUS2: a(37, 'vous'), DITES: a(38, 'ditesmoi'), COMMENTAIRE: a(38, 'commentaire'),
  MOTIVATION: a(39, 'motivation'), COUP: a(40, 'coup'), CUL: a(40, 'cul'), FORTNITE: a(41, 'fortnite'), CREE: a(42, 'cree'),
  COMM2: a(43, 'commentaire'), LIKE: a(43, 'like'), PROCHAINE: a(43, 'prochaine'),
  NOUVEL: a(44, 'nouvel'), ENERGIE: a(45, 'energie'), MENTAL2: a(46, 'mental'),
};
// l'impact des mots criés = l'attaque de la syllabe forte (mesurée sur la voix), là où tombent slam, coup de zoom et bosse de musique
const I_SCANDALE = Q.SCANDALE + 0.18; // « s-CAN-dale » : le « CAN » éclate à 0,88 s

// l'image du concert « pâle copie » (fichier envoyé par Fabian) ; vide = silhouette grise en attendant
const IMG_TRAVIS = '';
// la bannière du HUD passe à « > CURSEUR MENTAL » au moment du CTA
const T_BANNIERE = Q.MAINTENANT;

// ── 2. LE MONDE ─────────────────────────────────────────────────────────────
// Le sol (y = 0), le trou entre le bonhomme et le jeton, l'autre côté (serveur, jeton, scène du concert au loin),
// la grille des autres trous (les potes), puis le pont doré qui continue vers le nouveau sol (les 3 chemins).
const HX = 235, HR = 265;            // le trou (une fois ouvert) : centre et demi-largeur (bords à −30 et 500)
const ZFIS = 120;                    // la fissure va du pied jusqu'ici : ce morceau de sol s'effondre
const GLISSE = 380;                  // puis l'autre côté (sol + jeton) recule de 380 : le trou se creuse entre eux
const J0X = 260, J0Y = -250;         // le jeton AVANT (à un pas de sa main)
const BORD_G = HX - HR, BORD_D = HX + HR;
const JX = 640, JY = -430;           // le jeton (de l'autre côté, en hauteur)
const SVX = 610;                     // le serveur
const STX = 470, STY = -690;         // la petite scène du concert (au loin, au-dessus de l'autre côté)
const FALAISE = 960;                 // le bout de l'autre côté : au-delà, le vide (le pont continue)
const NOUVEAU = 2100;                // le nouveau sol (les 3 chemins, la squad)
const GX = 1500, GY = 1300;          // la grille des autres trous (potes)
const POTES: [number, number, string][] = [
  [-1, -1, '#57E389'], [0, -1, '#4DB5FF'], [1, -1, '#FF6CB8'],
  [-1, 0, '#FFB347'], [1, 0, '#B388FF'],
  [-1, 1, '#7CF0E0'], [0, 1, '#FF8A80'], [1, 1, '#C6FF6B'],
];

// le centre de la squad à la fin (le héros devant, la foule juste derrière) : la caméra la suit
const SQUAD_X = (t: number) => NOUVEAU + 120 + clamp((t - (Q.NOUVEL - 0.3)) / (DUREE - Q.NOUVEL + 0.3)) * 1530 - 260;

// ── 3. LA CAMÉRA (plan-séquence : jamais de coupe) ───────────────────────────
const SEGS: Seg[] = [
  {s: 0, d: 0.01, e: EASE_MOVE, to: P(JX, JY, 2.4), drift: 0.03},
  {s: Q.SCANDALE - 0.03, d: 0.12, e: EASE_WHIP, to: P(JX, JY, 2.62), drift: 0},
  {s: Q.SCANDALE + 0.25, d: 0.4, e: EASE_MOVE, to: P(JX, JY, 2.46), drift: 0.02},
  // « le dernier jour » : on recule, plan large : le jeton de l'autre côté du sol, le bonhomme arrive en courant
  {s: Q.DERNIER - 0.32, d: 0.62, e: EASE_MOVE, to: P(40, -520, 0.62), drift: 0},
  // travelling de côté pendant la course
  {s: Q.DERNIER + 0.3, d: 1.85, e: EASE_MOVE, to: P(190, -400, 0.8), drift: 0},
  // la pause : on s'approche doucement
  {s: Q.ET + 0.05, d: 0.95, e: EASE_MOVE, to: P(170, -360, 0.88), drift: 0},
  // « INJOUABLE » : légère plongée vers le trou
  {s: Q.INJOUABLE - 0.02, d: 0.35, e: EASE_WHIP, to: P(300, -170, 1.02), drift: 0},
  // serré sur le bonhomme au bord, le jeton qui brille au loin, zoom lent ×1,1
  {s: Q.INJOUABLE + 0.62, d: 0.5, e: EASE_MOVE, to: P(290, -330, 0.98), drift: 0.1},
  // les potes : gros plan téléphone, puis dézoom sur tous les trous
  {s: Q.APPELLE - 0.12, d: 0.4, e: EASE_MOVE, to: P(-20, -300, 1.15), drift: 0.02},
  {s: Q.FRERE - 0.2, d: 1.25, e: EASE_MOVE, to: P(HX, -250, 0.5), drift: 0},
  {s: Q.TOUTLEMONDE - 0.25, d: 0.45, e: EASE_WHIP, to: P(HX, -280, 0.25), drift: 0.03},
  // la fin de l'event : retour au bord
  {s: Q.SEMAINES - 0.45, d: 0.5, e: EASE_WHIP, to: P(170, -330, 1.0), drift: 0.03},
  {s: Q.H1920 - 0.03, d: 0.12, e: EASE_WHIP, to: P(170, -345, 1.07), drift: 0},
  {s: Q.H1920 + 0.3, d: 0.4, e: EASE_MOVE, to: P(170, -335, 1.02), drift: 0.02},
  {s: Q.DEGOUTE - 0.4, d: 0.6, e: EASE_MOVE, to: P(60, -270, 1.2), drift: 0.03},
  {s: Q.RIEN - 0.03, d: 0.12, e: EASE_WHIP, to: P(60, -275, 1.28), drift: 0},
  {s: Q.RIEN + 0.25, d: 0.4, e: EASE_MOVE, to: P(60, -270, 1.2), drift: 0.02},
  // le concert « photocopie » (au loin), puis le cadeau, puis la bulle Miku
  {s: Q.FINAL - 0.5, d: 0.5, e: EASE_WHIP, to: P(STX, STY - 110, 2.2), drift: 0.03},
  {s: Q.CERISE - 0.4, d: 0.45, e: EASE_WHIP, to: P(-170, -330, 1.08), drift: 0.02},
  {s: Q.CAPITAINE - 0.15, d: 0.5, e: EASE_MOVE, to: P(-190, -420, 0.95), drift: 0.02},
  {s: Q.ELLE - 0.2, d: 0.4, e: EASE_MOVE, to: P(-40, -470, 0.95), drift: 0},
  {s: Q.MIKU - 0.03, d: 0.12, e: EASE_WHIP, to: P(-40, -470, 1.05), drift: 0},
  {s: Q.MIKU + 0.3, d: 0.4, e: EASE_MOVE, to: P(-40, -460, 0.98), drift: 0.02},
  // le noir
  {s: Q.ETEINT - 0.2, d: 0.9, e: EASE_MOVE, to: P(-40, -230, 1.25), drift: 0.04},
  // aucun contrôle : plan large du bord et de l'autre côté
  {s: Q.SERVEURS2 - 0.45, d: 0.5, e: EASE_WHIP, to: P(380, -360, 0.76), drift: 0.02},
  {s: Q.AUCUN1 - 0.03, d: 0.12, e: EASE_WHIP, to: P(380, -360, 0.8), drift: 0},
  {s: Q.AUCUN1 + 0.3, d: 0.4, e: EASE_MOVE, to: P(380, -360, 0.76), drift: 0.01},
  {s: Q.AUCUN2 - 0.03, d: 0.12, e: EASE_WHIP, to: P(380, -360, 0.8), drift: 0},
  {s: Q.AUCUN2 + 0.3, d: 0.4, e: EASE_MOVE, to: P(380, -360, 0.76), drift: 0.01},
  {s: Q.AUCUN3 - 0.03, d: 0.12, e: EASE_WHIP, to: P(380, -360, 0.8), drift: 0},
  {s: Q.AUCUN3 + 0.3, d: 0.4, e: EASE_MOVE, to: P(380, -360, 0.76), drift: 0.01},
  // le pont : il se relève, prend son élan, et court au-dessus du vide (la caméra le suit)
  {s: Q.LEVER - 0.3, d: 0.6, e: EASE_MOVE, to: P(40, -320, 1.0), drift: 0.02},
  {s: Q.CROIRE - 0.15, d: 1.3, e: EASE_MOVE, to: P(460, -320, 1.0), drift: 0.02},
  {s: Q.QUE - 0.03, d: 0.12, e: EASE_WHIP, to: P(480, -330, 1.1), drift: 0},
  {s: Q.QUE + 0.3, d: 0.4, e: EASE_MOVE, to: P(480, -330, 1.02), drift: 0.01},
  // « vous l'avez fait » : tous les potes construisent leur pont
  {s: Q.VOUS0 - 0.35, d: 0.8, e: EASE_MOVE, to: P(HX + 120, -280, 0.25), drift: 0.02},
  {s: Q.VRAIS - 0.03, d: 0.12, e: EASE_WHIP, to: P(HX + 120, -280, 0.275), drift: 0},
  {s: Q.VRAIS + 0.3, d: 0.4, e: EASE_MOVE, to: P(HX + 120, -280, 0.26), drift: 0.02},
  // le mental : retour sur lui, l'endroit vide du jeton, puis le pont qui continue
  {s: Q.JETON3 - 0.45, d: 0.6, e: EASE_WHIP, to: P(600, -330, 1.1), drift: 0.02},
  {s: Q.MENTAL1 - 0.1, d: 2.2, e: EASE_MOVE, to: P(1560, -340, 0.92), drift: 0.02},
  // merci : gros plan, puis il se retourne vers la foule
  {s: Q.REGARDE - 0.35, d: 0.5, e: EASE_WHIP, to: P(1700, -300, 1.55), drift: 0.03},
  {s: Q.VOUS1 - 0.35, d: 0.55, e: EASE_WHIP, to: P(1460, -380, 0.82), drift: 0.02},
  // le CTA : le nouveau sol et les 3 chemins
  {s: Q.MAINTENANT - 0.3, d: 0.7, e: EASE_MOVE, to: P(NOUVEAU + 330, -380, 0.8), drift: 0.02},
  {s: Q.CUL - 0.03, d: 0.12, e: EASE_WHIP, to: P(NOUVEAU + 330, -390, 0.87), drift: 0},
  {s: Q.CUL + 0.3, d: 0.4, e: EASE_MOVE, to: P(NOUVEAU + 330, -380, 0.8), drift: 0.02},
  // la fin : la couronne, puis la squad sur le nouveau sol à l'infini
  {s: Q.NOUVEL - 0.3, d: 1.0, e: EASE_MOVE, to: P(SQUAD_X(Q.NOUVEL + 0.7), -320, 1.0), drift: 0},
  {s: Q.NOUVEL + 0.7, d: Q.MENTAL2 - Q.NOUVEL - 0.75, e: (p: number) => p, to: P(SQUAD_X(Q.MENTAL2 - 0.03), -320, 1.0), drift: 0},
  {s: Q.MENTAL2 - 0.03, d: 0.12, e: EASE_WHIP, to: P(SQUAD_X(Q.MENTAL2 + 0.09), -330, 1.1), drift: 0},
  {s: Q.MENTAL2 + 0.3, d: DUREE - Q.MENTAL2 - 0.3, e: (p: number) => p, to: P(SQUAD_X(DUREE), -320, 1.0), drift: 0},
];
const camBase = creerCamera({x: JX, y: JY, z: 2.4}, SEGS, DUREE);

// ── 3 bis. LA CAMÉRA DU HOOK (0 → 5,9 s) : un cadrage toutes les 0,5 à 1 s, gros plans, suivi du coureur, roulis, plongée.
// Chaque clé : instant, position (fixe ou qui suit un sujet), zoom, roulis (°), courbe pour y arriver.
type Cle = {t: number; x: number | ((t: number) => number); y: number | ((t: number) => number); z: number; r: number; e?: (p: number) => number};
const lin = (p: number) => p;
const val = (f: number | ((t: number) => number), t: number) => (typeof f === 'function' ? f(t) : f);
const T_FIN_HOOK = Q.INJOUABLE + 1.19;
const xCoureur = (t: number) => courbe(t, COURSE);
const teteHeros = (t: number) => {
  const h = heros(t);
  const a = (((h.pose.lean ?? 0) + (h.lean ?? 0)) * Math.PI) / 180;
  return {x: h.x + PS * (4 * Math.cos(a) + 130 * Math.sin(a)), y: h.y - PS * (20 + 130 * Math.cos(a) - 4 * Math.sin(a))};
};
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
const camCles = (CL: Cle[], tremble: (t: number) => number = () => 0) => (t: number): CamState => {
  let k = 0;
  while (k < CL.length - 2 && t >= CL[k + 1].t) k++;
  const A = CL[k], B = CL[k + 1];
  const e = (B.e ?? EASE_MOVE)(clamp((t - A.t) / (B.t - A.t)));
  const z = lerp(A.z, B.z, e);
  // la caméra ne s'arrête jamais : légère dérive et léger roulis en continu
  // + le tremblement (grondement) : quelques pixels d'écran, rapides
  const tr = tremble(t);
  return {x: lerp(val(A.x, t), val(B.x, t), e) + (Math.sin(t * 1.3) * 6 + tr * Math.sin(t * 2 * Math.PI * 12)) / z, y: lerp(val(A.y, t), val(B.y, t), e) + (Math.cos(t * 1.1) * 4 + tr * Math.cos(t * 2 * Math.PI * 15)) / z, z, rot: lerp(A.r, B.r, e) + Math.sin(t * 0.9) * 0.4};
};
const camHook = camCles(CLES);
// la plongée : le trou s'arrondit quand la caméra plonge dessus
const plongee = (t: number) => win(t, Q.INJOUABLE, Q.INJOUABLE + 0.6, 0.12, 0.12);
const camera = (t: number): CamState => (t < T_FIN_HOOK ? camHook(t) : camBase(t));

// ── 4. LE BONHOMME (toi) : où il est, ce qu'il fait ─────────────────────────
type Etat = {x: number; y: number; pose: PoseSet; flip?: boolean; lean?: number; nod?: number; gold?: number; bob?: number; op?: number; expr?: Expr; doigts?: number};
const T_ARRIVE = Q.X10 + 0.65;                // il arrive au bord, main tendue
const T_COURSE = Q.DERNIER - 0.42;            // il entre dans le cadre en courant
const X_ARRET = -88;                          // il s'arrête là : sa main est à un doigt du coin du ruban
const COURSE: [number, number][] = [[T_COURSE, -1250], [T_ARRIVE, X_ARRET]];
const SAUT0 = Q.TROUVAIT - 0.25;             // le saut (rattrapé par le « lag »)
const ASSIS = Q.DEGOUTE - 0.2;               // il s'assoit au bord, les jambes dans le vide
const PONT0 = Q.CROIRE - 0.2, PONT1 = Q.SECONDE + 0.1; // il court au-dessus du vide (les blocs d'or se posent)
const MARCHE0 = Q.MENTAL1, MARCHE1 = Q.MENTAL1 + 2.1;   // il avance sur le pont qui continue
const POSE_TEND: PoseSet = {la: [124, 4], ra: [40, 30], ll: [16, 6], rl: [-14, 4], lean: 8}; // la main à un doigt du coin du ruban (sans le toucher)
const POSE_CRIE: PoseSet = {la: [158, 48], ra: [172, 40], ll: [10, 2], rl: [-10, 2], lean: -8, nod: -22};
const POSE_FACEPALM: PoseSet = {la: [150, 150], ra: [6, 14], ll: [5, 0], rl: [-5, 0], nod: 16, lean: 4};
const POSE_TEL: PoseSet = {la: [150, 140], ra: [-6, 14], ll: [5, 0], rl: [-5, 0], nod: 6};
const POSE_ELAN: PoseSet = {la: [-48, 30], ra: [-56, 30], ll: [36, 70], rl: [-24, 58], lean: 18};
const heros = (t: number): Etat => {
  // 1. la course vers le jeton
  if (t < T_ARRIVE) {
    const x = courbe(t, COURSE);
    const run = 1 - prog(t, T_ARRIVE - 0.18, 0.18);
    const ph = t * 10.5;
    return {x, y: 0, pose: mixPose(runPose(ph, 1), POSE_TEND, 1 - run), bob: -Math.abs(Math.sin(ph)) * 15 * run, expr: {colere: 0.45, t}, doigts: 1 - run};
  }
  // 2. la main tendue, puis il bascule au bord (bras qui moulinent) et se rattrape
  if (t < Q.BUG) {
    const x = lerp(X_ARRET, -70, eInOut(prog(t, Q.INJOUABLE + 0.6, 0.45))); // en se rattrapant, il fait un petit pas en avant
    if (t < Q.INJOUABLE) return {x, y: 0, pose: POSE_TEND, lean: 6 * eOut(prog(t, T_ARRIVE, 0.6)), doigts: 1, expr: {surprise: 0.3 + 0.5 * prog(t, Q.CETAIT, 0.3), machoire: 0.25, t}};
    const bascule = eOut(prog(t, Q.INJOUABLE + 0.02, 0.3)) * (1 - eInOut(prog(t, Q.INJOUABLE + 0.6, 0.45)));
    const w = (t - Q.INJOUABLE) * 900;
    const moulin: PoseSet = {la: [w % 360, 10], ra: [(w + 180) % 360, 10], ll: [14, 6], rl: [-18, 4]};
    return {x, y: 0, pose: mixPose(PZ.stand, moulin, clamp(bascule * 1.6)), lean: 32 * bascule, expr: {surprise: 1, sueur: 1, machoire: 0.6 * bascule, t}};
  }
  // 3. les bugs : l'échelle, la corde, le saut « rattrapé »
  if (t < Q.APPELLE - 0.1) {
    let x = -70, y = 0, pose: PoseSet = PZ.stand, lean = 0;
    if (t < Q.SERVEURS) pose = mixPose(PZ.stand, PZ.hold, win(t, Q.BUG, Q.CONNEXION + 0.3, 0.15, 0.2));
    if (t > Q.UNE2 - 0.9 && t < Q.SEULE + 0.4) pose = t < Q.UNE2 - 0.6 ? PZ.aim : mixPose(PZ.hold, PZ.scared, prog(t, Q.SEULE, 0.15));
    if (t > SAUT0 - 0.35 && t < Q.APRES) {
      const p = prog(t, SAUT0, Q.AUCUNE - SAUT0);
      if (t < SAUT0) x = lerp(-70, -260, eOut(prog(t, SAUT0 - 0.35, 0.3)));
      else if (t < Q.AUCUNE) { x = lerp(-260, 150, p); y = -280 * Math.sin(Math.PI * Math.min(1, p * 0.75)); pose = PZ.open; lean = 10; }
      else { x = -70; pose = PZ.scared; }
    }
    return {x, y, pose, lean};
  }
  // 4. le téléphone
  if (t < Q.SEMAINES - 0.2) return {x: -70, y: 0, pose: POSE_TEL};
  // 5. la carte des routes, puis il est dégoûté et s'assoit au bord
  if (t < ASSIS) {
    if (t < Q.ROUTES) return {x: -70, y: 0, pose: PZ.hold};
    if (t < Q.H1920) return {x: -70, y: 0, pose: PZ.open, lean: 6};
    return {x: -70, y: 0, pose: mixPose(PZ.stand, PZ.slump, prog(t, Q.H1920, 0.4))};
  }
  // 6. assis au bord (sauf pour le cadeau, le fou rire et le cri vers le ciel)
  const assis: Etat = {x: -78, y: 62 * PS, pose: PZ.sitIdle};
  if (t < Q.CERISE - 0.2) return assis;
  if (t < Q.ETEINT - 0.3) {
    const base: Etat = {x: -40, y: 0, pose: PZ.stand, flip: true};
    if (t < Q.CAPITAINE) return base;
    if (t < Q.CESTUNE - 0.1) return {...base, pose: PZ.open};
    if (t < Q.ELLE - 0.1) return {...base, pose: POSE_FACEPALM};
    return {...base, pose: mixPose(PZ.stand, POSE_CRIE, prog(t, Q.MIKU - 0.1, 0.15)), flip: false};
  }
  if (t < Q.LEVER - 0.15) return assis;
  // 7. il se relève, prend son élan, court au-dessus du vide
  if (t < PONT0) {
    const lev = eInOut(prog(t, Q.LEVER - 0.15, 0.4));
    if (t < Q.PREPARER - 0.1) return {x: lerp(-78, -70, lev), y: lerp(62 * PS, 0, lev), pose: mixPose(PZ.sitIdle, PZ.stand, lev)};
    const p = eInOut(prog(t, Q.PREPARER - 0.1, 0.4));
    return {x: lerp(-70, -230, p), y: 26 * p, pose: mixPose(PZ.stand, POSE_ELAN, p)};
  }
  if (t < PONT1) {
    const p = (t - PONT0) / (PONT1 - PONT0);
    const ph = t * 11;
    return {x: lerp(-230, 520, p), y: 0, pose: runPose(ph, 1), bob: -Math.abs(Math.sin(ph)) * 15};
  }
  // 8. de l'autre côté : il tient debout, fier ; tout le monde devient doré sur « VRAIS gagnants »
  const gold = eInOut(prog(t, Q.VRAIS - 0.05, 0.5));
  if (t < MARCHE0) return {x: 520, y: 0, pose: mixPose(PZ.stand, PZ.cheer, win(t, Q.QUE - 0.05, Q.FAIT, 0.15, 0.3)), gold};
  // 9. il avance sur le pont qui continue de se construire devant lui
  if (t < MARCHE1) {
    const p = (t - MARCHE0) / (MARCHE1 - MARCHE0);
    const ph = t * 8;
    return {x: lerp(520, 1700, p), y: 0, pose: runPose(ph, 0.55), bob: -Math.abs(Math.sin(ph)) * 8, gold};
  }
  // 10. « regarde-moi » … puis il se retourne vers la foule (« VOUS ! »)
  if (t < Q.NOUVEL - 0.3) {
    const flip = t > Q.GAGNE && t < Q.MAINTENANT - 0.3;
    const pose = t > Q.LACHE - 0.15 && t < Q.LACHE + 0.6 ? PZ.cheer : t > Q.VOUS1 - 0.1 && t < Q.TOUS2 + 0.5 ? PZ.open : PZ.stand;
    const x = t < Q.MAINTENANT - 0.3 ? 1700 : lerp(1700, NOUVEAU + 120, eInOut(prog(t, Q.MAINTENANT - 0.3, 1.2)));
    const marche = win(t, Q.MAINTENANT - 0.3, Q.MAINTENANT + 0.9, 0.1, 0.2);
    return {x, y: 0, pose: marche > 0.01 ? mixPose(pose, runPose(t * 8, 0.5), marche) : pose, flip, gold};
  }
  // 11. la fin : la squad avance ensemble sur le nouveau sol
  const p = (t - (Q.NOUVEL - 0.3)) / (DUREE - Q.NOUVEL + 0.3);
  return {x: lerp(NOUVEAU + 120, NOUVEAU + 1650, p), y: 0, pose: runPose(t * 8, 0.55), bob: -Math.abs(Math.sin(t * 8)) * 8, gold};
};

// ── 5. LES SCÈNES ───────────────────────────────────────────────────────────
// l'effondrement : ralenti sur la 1re demi-seconde (×0,35), puis vitesse normale
const uEffondrement = (t: number) => {
  const d = t - Q.INJOUABLE;
  if (d < 0) return -1;
  return d < 0.5 ? d * 0.35 : 0.175 + (d - 0.5);
};
const trouOuvert = (t: number) => eOut(clamp(uEffondrement(t) / 0.32));
// l'autre côté (son sol et le jeton) recule : 0 → 1
const glisse = (t: number) => eOut(clamp(uEffondrement(t) / 0.28)); // le trou s'ouvre vite (il doit être géant pendant la plongée)
const bordDroit = (t: number) => ZFIS + GLISSE * glisse(t);
const jetonPos = (t: number) => ({x: lerp(J0X, JX, glisse(t)), y: lerp(J0Y, JY, glisse(t))});

// Le jeton derrière ses deux rubans ; il s'éteint à « 19h20 », pâlit à « AUCUN contrôle », puis disparaît
const LeJeton: React.FC<{t: number}> = ({t}) => {
  const slam = 1 + 0.28 * (1 - eOut(prog(t, 0, 0.2)));
  const eteint = eInOut(prog(t, Q.JETON1, 1.1));
  const disparait = prog(t, Q.JETON3 - 0.1, 0.5);
  const pale = prog(t, Q.AUCUN3, 0.3);
  const op = (1 - 0.6 * pale) * (1 - disparait) * (1 - win(t, Q.FINAL - 0.4, Q.SERVEURS2 - 0.5, 0.2, 0.3));
  if (op <= 0.01) return null;
  const r1 = t > I_SCANDALE - 0.04 ? 1 + 0.9 * (1 - eOut(prog(t, I_SCANDALE - 0.04, 0.13))) : 0;
  const r2 = t > I_SCANDALE + 0.03 ? 1 + 0.9 * (1 - eOut(prog(t, I_SCANDALE + 0.03, 0.13))) : 0;
  const {x: jx, y: jy} = jetonPos(t);
  return (
    <g opacity={op}>
      <Rayons x={jx} y={jy} r={520} op={0.55 * (1 - eteint)} t={t} n={14} halo={0.6} />
      {/* les poussières qui flottent dans sa lumière */}
      {Array.from({length: 18}).map((_, k) => {
        const ph = (t * (0.05 + 0.04 * rnd(k + 40)) + rnd(k + 41)) % 1;
        const mx = jx + (rnd(k + 42) - 0.5) * 640 + 18 * Math.sin(t * 0.8 + k), my = jy + 260 - 560 * ph;
        return <circle key={k} cx={mx} cy={my} r={1.6 + 2.2 * rnd(k + 43)} fill="#FFF4D6" opacity={(1 - eteint) * 0.7 * Math.sin(Math.PI * ph) * (0.6 + 0.4 * Math.sin(t * 5 + k))} />;
      })}
      <JetonTourne t={t} x={jx} y={jy} taille={0.42 * slam} lum={1.7 + bosse(t, I_SCANDALE, 0.4, 0.2) - 0.7 * eteint} eteint={eteint} />
      <Ruban x={jx} y={jy} ang={28 + 1.6 * Math.sin(t * 2.1) + 14 * (1 - eOut(prog(t, I_SCANDALE - 0.04, 0.13)))} L={560} s={r1} gris={eteint} />
      <Ruban x={jx} y={jy} ang={-28 + 1.6 * Math.sin(t * 2.4 + 1) - 14 * (1 - eOut(prog(t, I_SCANDALE + 0.03, 0.13)))} L={560} s={r2} gris={eteint} />
      <GoldTag x={jx} y={jy - 185} t="×10" size={48} s={pop(t, Q.X10 - 0.05, 0.35) * (1 - eteint)} />
    </g>
  );
};

// Le décor principal : le sol, le trou (après l'effondrement), la fissure, l'autre côté, la falaise
const SceneTrou: React.FC<{t: number}> = ({t}) => {
  const ouvert = trouOuvert(t);
  const fiss = eInOut(prog(t, Q.INJOUABLE - 0.43, 0.43)); // la fissure part pendant la pause
  const u = uEffondrement(t);
  const chaud = 1 - 0.8 * eInOut(prog(t, Q.JETON1, 1.1)) * (1 - prog(t, Q.VRAIS, 0.5));
  return (
    <g>
      {/* le sol (coupé au trou une fois effondré ; coupé à la falaise) */}
      {u < 0 ? <Sol y={0} x0={-3200} x1={FALAISE - GLISSE} /> : (
        <g>
          <Sol y={0} x0={-3200} x1={BORD_G} />
          <Sol y={0} x0={bordDroit(t)} x1={FALAISE - GLISSE + GLISSE * glisse(t)} />
        </g>
      )}
      {/* le trou géant (la lueur dorée du jeton éclaire son bord droit) */}
      <Trou x={(BORD_G + bordDroit(t)) / 2} y={0} rx={(bordDroit(t) - BORD_G) / 2} t={t} ouvert={ouvert} chaud={chaud} plonge={plongee(t)} />
      <Effondrement x0={BORD_G} x1={ZFIS} y={0} u={u} />
      {u < 0 ? <Fissure x0={X_ARRET + 26} x1={ZFIS} y={0} p={fiss} /> : null}
      {/* pendant la fissure : de petits éclats sautent le long du sol (le grondement) */}
      {fiss > 0 && u < 0 ? Array.from({length: 10}).map((_, k) => {
        const xk = lerp(X_ARRET + 30, ZFIS, k / 9);
        if ((xk - X_ARRET - 26) / (ZFIS - X_ARRET - 26) > fiss) return null;
        const h = Math.abs(Math.sin(t * 40 + k * 2.1)) * 9;
        return <rect key={k} x={xk} y={-6 - h} width={5} height={4} fill="#F2F2F2" opacity={0.8} transform={`rotate(${30 * k} ${xk} ${-6 - h})`} />;
      }) : null}
      <OndePoussiere x={HX} y={0} t={t} t0={Q.INJOUABLE} />
    </g>
  );
};

// Les bugs : le Wi-Fi qui clignote, l'échelle qui bugge et casse, le serveur qui fume, le compteur bloqué, la corde qui lâche
const SceneBugs: React.FC<{t: number}> = ({t}) => {
  if (t < Q.BUG - 0.3 || t > Q.FAIT + 1) return null;
  const ech = t > Q.BUG && t < Q.SERVEURS + 0.8;
  const pose = eOut(prog(t, Q.BUG, 0.3));
  const bug = win(t, Q.CONNEXION, Q.CONNEXION + 0.4, 0.05, 0.05);
  const casse = prog(t, Q.CONNEXION + 0.35, 0.75);
  const corde = t > Q.UNE2 - 0.6 && t < Q.SEULE + 0.9;
  const cordeP = eOut(prog(t, Q.UNE2 - 0.6, 0.35));
  const lache = prog(t, Q.SEULE, 0.5);
  const scompteur = t < Q.APPELLE ? pop(t, Q.UNE - 0.05, 0.35) : 0;
  const rouge = t > Q.AUCUNE - 0.05 ? 1 : 0;
  const lag = win(t, Q.AUCUNE - 0.06, Q.AUCUNE + 0.14, 0.02, 0.02);
  return (
    <g>
      {ech ? (
        <g transform={`rotate(${(1 - pose) * -70} ${BORD_G - 30} -10)`}>
          <Echelle x0={BORD_G - 40} x1={BORD_D + 30} y={-8} bug={bug} casse={casse} t={t} />
        </g>
      ) : null}
      {corde ? (
        <g opacity={1 - clamp((lache - 0.5) / 0.5)}>
          <path d={`M-30 -170 Q${lerp(-30, 230, cordeP * 0.5)} ${-170 + 140 * cordeP + 220 * lache} ${lerp(-30, BORD_D + 40, cordeP)} ${lerp(-170, -12, cordeP) + 600 * lache * lache}`} fill="none" stroke="#F2F2F2" strokeWidth={5} strokeLinecap="round" strokeDasharray={lache > 0 ? '30 6' : undefined} />
          <path d={`M${lerp(-30, BORD_D + 40, cordeP)} ${lerp(-170, -12, cordeP) + 600 * lache * lache} l18 -16 m-18 16 l22 6`} stroke="#F2F2F2" strokeWidth={5} strokeLinecap="round" />
        </g>
      ) : null}
      {/* le Wi-Fi qui clignote */}
      {t < Q.APPELLE ? <g transform={`translate(${HX} -380) scale(${pop(t, Q.BUG - 0.05, 0.3)})`}><circle r={62} fill="#0B0B0B" stroke={Math.sin(t * 16) > 0 ? '#FF5A5A' : '#5A2020'} strokeWidth={5} /><WifiBarre x={0} y={2} s={1.2} col={Math.sin(t * 16) > 0 ? '#FF5A5A' : '#7A3030'} barre="#FF5A5A" /></g> : null}
      {/* le compteur bloqué à 1 */}
      <Compteur x={HX - 30} y={-610} s={scompteur} val={lag > 0.01 && Math.sin(t * 80) > 0 ? '2' : '1'} rouge={rouge} />
      {lag > 0.01 ? <g opacity={lag}>{[0, 1, 2, 3].map((k) => <rect key={k} x={-120 + 60 * rnd(k + Math.floor(t * 30))} y={-300 + 60 * k} width={260} height={14} fill="#FF5A5A" opacity={0.6} />)}</g> : null}
    </g>
  );
};

// Les potes : chacun au bord de son propre trou, au téléphone ; ils construisent ensuite leur pont et deviennent dorés
const ScenePotes: React.FC<{t: number}> = ({t}) => {
  const vis = win(t, Q.FRERE - 0.3, Q.SEMAINES - 0.3, 0.3, 0.2) + win(t, Q.VOUS0 - 0.4, Q.JETON3 - 0.3, 0.3, 0.2);
  if (vis <= 0.01) return null;
  const traverse = (i: number) => eInOut(prog(t, Q.FAIT - 0.3 + 0.12 * i, 1.4));
  const gold = eInOut(prog(t, Q.VRAIS - 0.05, 0.5));
  return (
    <g opacity={clamp(vis)}>
      {POTES.map(([i, j, col], k) => {
        const hx = HX + GX * i, gy = GY * j;
        const p = traverse(k);
        const blocs = t > Q.VOUS0 - 0.4;
        const x = blocs ? lerp(hx - HR - 50, hx + HR + 120, p) : hx - HR - 50;
        const court = blocs && p > 0.01 && p < 0.99;
        const pose = court ? runPose(t * 11 + k, 1) : blocs && p >= 0.99 ? PZ.cheer : POSE_TEL;
        return (
          <g key={k}>
            <Sol y={gy} x0={hx - 700} x1={hx + 700} trous={[[hx - HR, hx + HR]]} col="#BDBDBD" />
            <Trou x={hx} y={gy} rx={HR} t={t + k} ouvert={1} chaud={0.2} seed={k + 2} debris={0.6} />
            {blocs ? Array.from({length: 5}).map((_, b) => {
              const bx = hx - HR + 40 + b * 80;
              const pb = clamp((p * (2 * HR + 170) - (bx - (hx - HR - 50))) / 30 + 1);
              return <BlocOr key={b} x={bx} y={gy} s={eOut(clamp(pb))} w={84} />;
            }) : null}
            <PoseFig x={x} y={gy} s={PS * 1.5} pose={pose} fill={col} gold={gold} id={`pote${k}`} />
            {!blocs ? <Tel x={x + 24} y={gy - 310} s={1.6} t={t + k * 0.3} col={col} /> : null}
          </g>
        );
      })}
      {/* les appels d'un trou à l'autre */}
      {t < Q.SEMAINES ? POTES.map(([i, j], k) => {
        const [i2, j2] = POTES[(k + 1) % POTES.length];
        const x1 = HX + GX * i - HR - 40, y1 = GY * j - 230, x2 = HX + GX * i2 - HR - 40, y2 = GY * j2 - 230;
        return <path key={'c' + k} d={`M${x1} ${y1} Q${(x1 + x2) / 2} ${Math.min(y1, y2) - 300} ${x2} ${y2}`} fill="none" stroke="#F2F2F2" strokeWidth={6} strokeDasharray="22 18" strokeDashoffset={-t * 120} opacity={0.5} />;
      }) : null}
    </g>
  );
};

// La fin de l'event : la carte des routes s'envole, l'horloge à 19:20
const SceneFinEvent: React.FC<{t: number}> = ({t}) => {
  if (t < Q.SEMAINES - 0.3 || t > Q.FINAL) return null;
  const vol = prog(t, Q.ROUTES, 1.4);
  const cx = lerp(-10, 420, eInOut(vol)), cy = -170 - 160 * Math.sin(Math.PI * vol) + 700 * vol * vol;
  return (
    <g>
      <CarteRoutes x={cx} y={cy} s={pop(t, Q.SEMAINES - 0.1, 0.35) * (1 - 0.5 * vol)} rot={-8 + 540 * vol * vol} op={1 - prog(vol, 0.75, 0.25)} />
      <Digital x={HX} y={-650} s={0.8 * pop(t, Q.H1920 - 0.03, 0.3) * (1 - prog(t, Q.DEGOUTE - 0.45, 0.3))} txt="19:20" col="#FF5A5A" strike={eOut(prog(t, Q.EVENT, 0.4))} />
    </g>
  );
};

// Le concert « pâle copie » (au loin), le cadeau Capitaine X, la bulle Miku qui éclate
const SceneCadeau: React.FC<{t: number}> = ({t}) => {
  if (t < Q.CERISE - 0.4 || t > Q.ETEINT + 0.4) return null;
  const tombe = eOut(prog(t, Q.CERISE - 0.1, 0.35));
  const ouvre = prog(t, Q.CAPITAINE - 0.08, 0.5);
  const sort = eOut(prog(t, Q.CAPITAINE, 0.45));
  const degonfle = eInOut(prog(t, Q.CESTUNE - 0.1, 0.5));
  const bulle = t < Q.MIKU + 0.05 ? pop(t, Q.ELLE - 0.05, 0.35) : 0;
  const bx = -260, by = 0;
  return (
    <g opacity={1 - prog(t, Q.ETEINT - 0.2, 0.3)}>
      <g transform={`translate(0 ${-700 * (1 - tombe)})`}>
        <GiftBox x={bx} y={by} s={0.55} open={ouvre} t={t} label="RÉCOMPENSE" lab={1 - ouvre} />
        {/* la cerise sur le gâteau (sur le couvercle) */}
        {ouvre < 0.2 ? <g><path d={`M${bx + 4} ${by - 190} q8 -30 30 -40`} stroke="#57E389" strokeWidth={4} fill="none" /><circle cx={bx} cy={by - 180} r={17} fill="#E23B3B" stroke="#FFFFFF" strokeWidth={3} /></g> : null}
      </g>
      {sort > 0.01 ? (
        <g transform={`translate(${bx} ${by - 150 - 330 * sort}) rotate(${-14 * degonfle}) scale(${(0.3 + 0.7 * sort) * (1 - 0.18 * degonfle)})`} opacity={1 - 0.45 * degonfle}>
          <Rayons x={0} y={0} r={420} op={0.7 * sort * (1 - degonfle)} t={t} n={16} halo={0.8} />
          <image href={staticFile('scandale/capitaine_x_or.png')} x={-150} y={-205} width={300} height={410} preserveAspectRatio="xMidYMid meet" />
        </g>
      ) : null}
      <BullePensee x={130} y={-660} s={bulle} traine={[-170, 250]}>
        <image href={staticFile('scandale/miku_or.png')} x={-48} y={-112} width={96} height={226} preserveAspectRatio="xMidYMid meet" />
      </BullePensee>
    </g>
  );
};

// Le noir : l'écran du PC s'éteint, tout s'éteint ; le bonhomme seul, un petit point de lumière
const SceneNoir = (t: number, cam: CamState, dessinerHeros: () => React.ReactNode) => {
  const noir = win(t, Q.ETEINT - 0.05, Q.SERVEURS2 - 0.3, 0.35, 0.45);
  if (noir <= 0.005) return null;
  const pt = prog(t, Q.NOIR - 0.4, 0.5);
  const grandit = eOut(prog(t, Q.COMPRIS, 0.6));
  return (
    <g>
      <Obscur cam={cam} op={0.93 * noir} />
      <g opacity={noir}>
        {dessinerHeros()}
        <PointLumiere x={-10} y={-260} r={5 + 6 * grandit} op={pt * (0.7 + 0.3 * grandit)} />
      </g>
    </g>
  );
};

// L'autre côté : le serveur, la petite scène (au loin), le jeton ; chacun pâlit à son « AUCUN contrôle »
const SceneAutreCote: React.FC<{t: number}> = ({t}) => {
  const sv = t < Q.SERVEURS - 0.1 ? 0 : pop(t, Q.SERVEURS - 0.1, 0.35);
  const fume = win(t, Q.SATURES, Q.APPELLE, 0.2, 0.3);
  const conc = t < Q.FINAL - 0.3 ? 0 : 1;
  const copie = prog(t, Q.PALE - 0.1, 0.5);
  return (
    <g>
      <Serveur x={SVX} y={0} s={sv * 0.95} t={t} fume={fume} pale={prog(t, Q.AUCUN1, 0.3)} />
      {conc > 0.01 ? <Concert x={STX} y={STY} s={0.6 * pop(t, Q.FINAL - 0.3, 0.35) * (1 - win(t, Q.CERISE - 0.3, Q.SERVEURS2 - 0.5, 0.25, 0.3))} t={t} img={IMG_TRAVIS} copie={copie} pale={prog(t, Q.AUCUN2, 0.3)} /> : null}
    </g>
  );
};

// Le pont doré (le bonhomme) et le pont qui continue au-delà de la falaise ; le nouveau sol et les 3 chemins
const ScenePont: React.FC<{t: number}> = ({t}) => {
  const blocs: React.ReactNode[] = [];
  // au-dessus du trou : un bloc sous chaque pas
  if (t > PONT0) {
    for (let b = 0; b < 5; b++) {
      const bx = BORD_G + 40 + b * 80;
      const tb = PONT0 + ((bx - -230) / (520 - -230)) * (PONT1 - PONT0) - 0.06;
      blocs.push(<BlocOr key={'p' + b} x={bx} y={0} s={eOut(prog(t, tb, 0.12))} w={84} lum={1 + bosse(t, tb + 0.1, 0.5, 0.1)} />);
    }
  }
  // le pont qui continue (au-delà de la falaise), devant ses pas
  if (t > MARCHE0 - 0.2) {
    for (let b = 0; b < 16; b++) {
      const bx = FALAISE + 40 + b * 80;
      const hx = lerp(520, 1700, clamp((t - MARCHE0) / (MARCHE1 - MARCHE0))) + 260 + (t > MARCHE1 ? (t - MARCHE1) * 400 : 0);
      blocs.push(<BlocOr key={'c' + b} x={bx} y={0} s={eOut(clamp((hx - bx) / 60))} w={84} />);
    }
  }
  return <g>{blocs}</g>;
};
const SceneChemins: React.FC<{t: number}> = ({t}) => {
  if (t < Q.MAINTENANT - 0.6) return null;
  const x0 = NOUVEAU + 380, y0 = -6;
  const lum = (t0: number) => win(t, t0, t0 + 0.9, 0.1, 0.4);
  const couronne = t > Q.COMM2 - 0.2;
  const cv = eOut(prog(t, Q.COMM2 - 0.2, 0.5));
  // la couronne hésite entre les 3 chemins, puis reste au-dessus, sans dire lequel
  const cx = couronne ? x0 + 330 * Math.sin((t - Q.COMM2) * 3.2) * (1 - 0.6 * prog(t, Q.PROCHAINE, 0.6)) : 0;
  const disp = 1 - prog(t, Q.NOUVEL + 0.4, 0.5);
  return (
    <g opacity={disp}>
      <Chemin x0={x0} y0={y0} x1={x0 - 430} y1={-500} p={eOut(prog(t, Q.MOTIVATION - 0.15, 0.5))} nom="MOTIVATION" lum={lum(Q.MOTIVATION)} />
      <Chemin x0={x0} y0={y0} x1={x0} y1={-560} p={eOut(prog(t, Q.FORTNITE - 0.15, 0.5))} nom="FORTNITE" lum={lum(Q.FORTNITE)} />
      <Chemin x0={x0} y0={y0} x1={x0 + 430} y1={-500} p={eOut(prog(t, Q.CREE - 0.15, 0.5))} nom="CRÉATION" lum={lum(Q.CREE)} />
      <CmtBubble x={x0} y={-760} s={1.5 * pop(t, Q.DITES - 0.05, 0.35) * (1 - prog(t, Q.MOTIVATION - 0.3, 0.3))} txt="TON CHOIX ?" col={C.goldHi} />
      <Botte x={x0 - 300} y={260 - 480 * eOut(prog(t, Q.COUP - 0.1, 0.25)) + 500 * prog(t, Q.CUL + 0.5, 0.4)} s={t > Q.COUP - 0.1 && t < Q.CUL + 0.9 ? 0.9 : 0} rot={-30 + 40 * eOut(prog(t, Q.CUL - 0.05, 0.12))} />
      {couronne ? (
        <g>
          <Heart x={cx} y={-660 + 16 * Math.sin(t * 5)} s={1.25 * cv} col="#FF5A8A" />
          <Couronne x={cx} y={-760 + 16 * Math.sin(t * 5)} s={1.1 * cv} rot={8 * Math.sin(t * 4)} />
        </g>
      ) : null}
    </g>
  );
};

// La foule qui l'a suivi (« VOUS ! ») : cœurs et bulles de commentaires qui montent
const FOULE: [number, string][] = [[1180, '#57E389'], [1300, '#4DB5FF'], [1400, '#FF6CB8'], [1490, '#FFB347'], [1250, '#B388FF'], [1350, '#7CF0E0'], [1450, '#FF8A80']];
const SceneFoule: React.FC<{t: number}> = ({t}) => {
  if (t < Q.VOUS1 - 0.6) return null;
  const arrive = eOut(prog(t, Q.VOUS1 - 0.6, 0.6));
  const marche = t > Q.NOUVEL - 0.3 ? (t - (Q.NOUVEL - 0.3)) / (DUREE - Q.NOUVEL + 0.3) : 0;
  const avance = t > Q.MAINTENANT - 0.3 ? eInOut(prog(t, Q.MAINTENANT - 0.3, 1.2)) * (NOUVEAU - 1700 + 120) : 0;
  const coeurs = t > Q.MERCI - 0.1 && t < Q.MAINTENANT + 1.2;
  const COMS = ['GG FRÈRE', 'ON LÂCHE RIEN', 'MERCI À TOI', 'LA SQUAD'];
  return (
    <g>
      {FOULE.map(([x, col], k) => {
        const xx = x + avance + marche * 1530 - 300 * (1 - arrive);
        const court = marche > 0 || (avance > 1 && t < Q.MAINTENANT + 0.9);
        const pose = court ? runPose(t * 8 + k, 0.55) : t > Q.MERCI - 0.1 && t < Q.TOUS2 + 0.6 ? PZ.cheer : PZ.stand;
        return <PoseFig key={k} x={xx} y={0} s={PS * 0.92} pose={pose} fill={col} gold={eInOut(prog(t, Q.MENTAL2 - 0.1, 0.5))} op={arrive} id={`foule${k}`} />;
      })}
      {coeurs ? Array.from({length: 9}).map((_, k) => {
        const t0 = Q.MERCI - 0.1 + 0.18 * k;
        const v = clamp((t - t0) / 1.6);
        if (v <= 0 || v >= 1) return null;
        return <Heart key={'h' + k} x={1180 + 360 * rnd(k + 2) + 30 * Math.sin(t * 3 + k)} y={-260 - 620 * v} s={0.55 + 0.3 * rnd(k)} col={k % 3 ? '#FF5A8A' : C.goldHi} op={1 - v} />;
      }) : null}
      {coeurs ? COMS.map((txt, k) => {
        const t0 = Q.TOUS2 - 0.5 + 0.3 * k;
        const v = clamp((t - t0) / 1.4);
        if (v <= 0 || v >= 1) return null;
        return <CmtBubble key={'m' + k} x={1150 + (k % 2) * 480} y={-420 - 420 * v - 70 * k} s={0.85} txt={txt} col={['#57E389', '#4DB5FF', C.goldHi, '#FF6CB8'][k]} />;
      }) : null}
    </g>
  );
};

// un voile sombre très doux derrière la zone des sous-titres : ce qui passe derrière le texte ne le rend jamais illisible
const VoileSousTitres: React.FC<{cam: CamState}> = ({cam}) => (
  <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z}) rotate(${-cam.rot}) translate(-540 -960)`}>
    <defs>
      <linearGradient id={`voileST`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#020202" stopOpacity={0} />
        <stop offset="0.2" stopColor="#020202" stopOpacity={0.45} />
        <stop offset="0.6" stopColor="#020202" stopOpacity={0.45} />
        <stop offset="1" stopColor="#020202" stopOpacity={0} />
      </linearGradient>
    </defs>
    <rect x={-200} y={110} width={1480} height={680} fill="url(#voileST)" />
  </g>
);

// ── LA SCÈNE COMPLÈTE ──
const Scene = (t: number, cam: CamState, v: 'A' | 'B' = 'A') => {
  const h = heros(t);
  const dessinerHeros = () => (
    <Bonhomme x={h.x} y={h.y} s={PS} pose={h.pose} flip={h.flip} lean={h.lean} nod={h.nod} gold={h.gold} bob={h.bob} id="heros" expr={h.expr ?? {t}} doigts={h.doigts ?? 0} />
  );
  const lag = win(t, Q.AUCUNE - 0.06, Q.AUCUNE + 0.14, 0.02, 0.02);
  return (
    <g>
      <FondParallaxe cam={cam} t={t} ondes={v === 'B' ? ONDES_B : ONDES} vibre={v === 'B' ? vibreB(t) : 0} />
      {/* arrière-plan : la scène du concert au loin */}
      <Calque cam={cam} k={1}>
        <SceneAutreCote t={t} />
      </Calque>
      <ScenePotes t={t} />
      <SceneTrou t={t} />
      <ScenePont t={t} />
      <SceneChemins t={t} />
      {/* le sol nouveau, à l'infini */}
      {t > Q.MAINTENANT - 1 ? <Sol y={0} x0={NOUVEAU - 40} x1={NOUVEAU + 9000} /> : null}
      {t > Q.NOUVEL - 0.5 ? (
        <g opacity={0.35 * prog(t, Q.NOUVEL - 0.5, 0.8)}>
          {Array.from({length: 9}).map((_, k) => <path key={k} d={`M${NOUVEAU + 6000} 0 L${NOUVEAU - 600 + k * 420} ${360}`} stroke="#E9C77B" strokeWidth={2} />)}
          {[30, 80, 160, 280].map((yy, k) => <path key={'h' + k} d={`M${NOUVEAU - 600} ${yy} H${NOUVEAU + 6000}`} stroke="#E9C77B" strokeWidth={2} opacity={0.6 - 0.12 * k} />)}
        </g>
      ) : null}
      <LeJeton t={t} />
      <SceneBugs t={t} />
      <SceneFinEvent t={t} />
      <SceneCadeau t={t} />
      <SceneFoule t={t} />
      {v === 'B' ? <TraitsVitesse t={t} /> : null}
      {/* le bonhomme (il clignote quand le « lag » le renvoie au bord) */}
      <g opacity={lag > 0.01 && Math.sin(t * 90) > 0 ? 0.35 : 1}>{dessinerHeros()}</g>
      {v === 'B' ? <Coeur t={t} /> : null}
      {/* la poussière sous ses pas pendant la course */}
      {t > T_COURSE + 0.05 && t < T_ARRIVE + 0.45 ? Array.from({length: 14}).map((_, n) => {
        const tk = (Math.ceil(((T_COURSE + 0.05) * 10.5) / Math.PI) + n) * (Math.PI / 10.5);
        const d = t - tk;
        if (tk > T_ARRIVE || d < 0 || d > 0.45) return null;
        const fx0 = xCoureur(tk) - 6, q = d / 0.45;
        return <g key={'pas' + n} opacity={0.7 * (1 - q)}>{[-1, 0, 1].map((j) => <circle key={j} cx={fx0 + j * (8 + 18 * q)} cy={-4 - 10 * q - (j === 0 ? 6 * q : 0)} r={4 + 10 * q} fill="none" stroke="#F2F2F2" strokeWidth={2.5} />)}</g>;
      }) : null}
      {t > Q.APPELLE - 0.1 && t < Q.SEMAINES - 0.2 ? <Tel x={h.x + 22} y={h.y - 205} s={1.15} t={t} /> : null}
      {t > Q.SEMAINES - 0.2 && t < Q.ROUTES ? <CarteRoutes x={h.x + 60} y={h.y - 140} s={0.55} rot={-6} /> : null}
      {/* le PC qui s'éteint */}
      {t > Q.ETEINT - 0.6 && t < Q.NOIR ? <Ecran x={-260} y={0} s={0.7 * pop(t, Q.ETEINT - 0.6, 0.3)} off={prog(t, Q.PC - 0.1, 0.35)} /> : null}
      {SceneNoir(t, cam, dessinerHeros)}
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
      {v === 'B' ? (
        <g>
          {/* « SCANDALE » : l'onde de choc au trait (double) */}
          <Ring t={t} t0={I_SCANDALE} x={J0X} y={J0Y} r0={50} r1={330} d={0.45} color="#FFFFFF" w={2.2} />
          <Ring t={t} t0={I_SCANDALE + 0.07} x={J0X} y={J0Y} r0={40} r1={420} d={0.55} color="#FFFFFF" w={1.3} />
        </g>
      ) : null}
      {/* les impacts */}
      <Ring t={t} t0={0.02} x={JX} y={JY} r0={90} r1={700} d={0.8} color={C.goldHi} w={8} />
      <Burst t={t} t0={I_SCANDALE} x={JX} y={JY} r={260} n={18} color="#FF7A7A" />
      <Ring t={t} t0={I_SCANDALE} x={JX} y={JY} r0={120} r1={900} d={0.8} color="#FF5A5A" w={8} />
      <Ring t={t} t0={Q.RIEN} x={-30} y={-120} r0={60} r1={500} color="#8A8A8A" w={5} />
      <Eclatement x={130} y={-660} t={t} t0={Q.MIKU} s={1.4} />
      <Ring t={t} t0={Q.MIKU} x={130} y={-660} r0={120} r1={900} d={0.8} color="#FF5A5A" w={8} />
      {[Q.AUCUN1, Q.AUCUN2, Q.AUCUN3].map((t0, i) => <Ring key={i} t={t} t0={t0} x={[SVX, STX, JX][i]} y={[-100, STY - 100, JY][i]} r0={60} r1={420} color="#8A8A8A" w={5} />)}
      <Ring t={t} t0={Q.QUE} x={520} y={-120} r0={100} r1={1000} d={0.9} color={C.goldHi} w={10} />
      <Burst t={t} t0={Q.QUE} x={520} y={-120} r={300} n={20} color={C.goldHi} />
      <Ring t={t} t0={Q.VRAIS} x={HX + 120} y={-200} r0={300} r1={4000} d={1.0} color={C.goldHi} w={30} />
      <Confetti t={t} t0={Q.VRAIS} x={HX + 120} y={-1600} n={60} />
      <Ring t={t} t0={Q.VOUS1} x={1450} y={-150} r0={100} r1={1100} color={C.goldHi} w={8} />
      <Ring t={t} t0={Q.MENTAL2} x={SQUAD_X(Q.MENTAL2) + 150} y={-200} r0={150} r1={1300} d={1.0} color={C.goldHi} w={12} />
    </g>
  );
};

// ── 6. LES IMPACTS ──────────────────────────────────────────────────────────
// les points de la grille réagissent aux impacts (une onde de points plus brillants part du choc)
const ONDES: Onde[] = [
  {t0: 0.02, x: J0X, y: J0Y, col: C.goldHi, force: 0.7},
  {t0: I_SCANDALE, x: J0X, y: J0Y, col: '#FF7A7A', force: 1},
  {t0: Q.X10, x: J0X, y: J0Y - 185, col: C.goldHi, force: 0.8},
  {t0: Q.INJOUABLE, x: 45, y: 0, col: '#FFFFFF', force: 1},
  {t0: Q.MIKU, x: 130, y: -660, col: '#FF7A7A'},
  {t0: Q.QUE, x: 520, y: -120},
  {t0: Q.VRAIS, x: HX + 120, y: -200, force: 1},
  {t0: Q.VOUS1, x: 1450, y: -150},
  {t0: Q.MENTAL2, x: SQUAD_X(Q.MENTAL2) + 150, y: -200, force: 1},
];
const FLASHS: Flash[] = [
  {t0: I_SCANDALE, x: JX, y: JY, force: 0.45},
  {t0: Q.INJOUABLE, x: HX, y: 0, force: 0.25, rayon: 900},
  {t0: Q.MIKU, x: 130, y: -660, force: 0.4},
  {t0: Q.QUE, x: 520, y: -120, force: 0.4},
  {t0: Q.VRAIS, x: HX + 120, y: -200, force: 0.6, rayon: 1100},
  {t0: Q.MENTAL2, x: SQUAD_X(Q.MENTAL2) + 150, y: -200, force: 0.55, rayon: 1100},
];
const VOILES: Voile[] = [
  {t0: I_SCANDALE, couleur: 'or', force: 0.18},
  {t0: Q.VRAIS, couleur: 'or', force: 0.4},
  {t0: Q.MENTAL2, couleur: 'or', force: 0.35},
];
const SECOUSSES: Secousse[] = [
  [0.02, 6], [I_SCANDALE, 14], [Q.INJOUABLE, 15], [Q.CONNEXION + 0.35, 5], [Q.AUCUNE, 6], [Q.TOUTLEMONDE, 6], [Q.H1920, 6], [Q.RIEN, 8],
  [Q.CAPITAINE, 5], [Q.MIKU, 14], [Q.AUCUN1, 4], [Q.AUCUN2, 4], [Q.AUCUN3, 5], [Q.QUE, 11], [Q.VRAIS, 14], [Q.TOUTE, 6], [Q.VOUS1, 8], [Q.CUL, 9], [Q.MENTAL2, 13],
];

// ── 6 bis. LE HOOK « B » (directives visuelles de Fabian du 06/12) ─────────────
// Un plan toutes les 0,5 à 0,9 s (jamais plus de 1,5 s), gros plans, contre-plongées, sujets à 40–70 % de l'écran.
const CLES_B: Cle[] = [
  // image 0 : très gros plan sur le jeton (70 % de la largeur), il tourne et brille ; on s'approche lentement
  // (le PNG du jeton n'est jamais affiché plus grand que sa taille d'origine : boîte 168 × zoom ≤ 1232 px, même pendant le « slam » d'entrée)
  {t: 0, x: J0X, y: J0Y - 34, z: 5.4, r: -1.5},
  {t: I_SCANDALE - 0.1, x: J0X, y: J0Y - 30, z: 6.3, r: -0.5, e: lin},
  // « SCANDALE » : les rubans s'abattent en croix → coup de zoom + secousse violente, puis on recule pour voir la croix
  {t: I_SCANDALE, x: J0X, y: J0Y - 34, z: 7.1, r: 3.0, e: EASE_WHIP},
  {t: I_SCANDALE + 0.16, x: J0X, y: J0Y - 36, z: 6.8, r: 2.0, e: lin},
  {t: Q.DERNIER - 0.24, x: J0X - 10, y: J0Y - 60, z: 2.3, r: -1.0},
  // « le dernier jour » : dézoom rapide en contre-plongée : le long sol blanc, le jeton au loin, le bonhomme entre dans le cadre
  {t: Q.DERNIER + 0.02, x: -390, y: -760, z: 0.65, r: -4.0, e: EASE_WHIP},
  {t: Q.DERNIER + 0.34, x: -350, y: -740, z: 0.72, r: -3.5, e: lin},
  // travelling de côté sur le coureur (traits de vitesse)
  {t: Q.DERNIER + 0.48, x: (t) => xCoureur(t) + 40, y: -200, z: 2.8, r: 1.0, e: EASE_WHIP},
  {t: Q.BOOST - 0.22, x: (t) => xCoureur(t) + 30, y: -200, z: 3.0, r: 0.5, e: lin},
  // « le boost » : fouet vers le jeton, en contre-plongée ; « ×10 » : coup de zoom sur le badge, qu'on garde à l'écran
  {t: Q.BOOST + 0.02, x: J0X, y: -380, z: 2.4, r: -3.0, e: EASE_WHIP},
  {t: Q.X10 - 0.04, x: J0X, y: -385, z: 2.55, r: -2.0, e: lin},
  {t: Q.X10 + 0.06, x: J0X, y: -420, z: 3.2, r: 1.5, e: EASE_WHIP},
  {t: Q.X10 + 0.4, x: J0X - 10, y: -425, z: 3.0, r: 1.0, e: lin},
  // il arrive : gros plan sur sa main tendue, à un doigt des rubans ; son cœur bat
  {t: Q.X10 + 0.54, x: -40, y: -190, z: 2.6, r: -1.0, e: EASE_WHIP},
  {t: T_ARRIVE + 0.08, x: -10, y: -160, z: 3.4, r: 0},
  {t: Q.INJOUABLE - 0.5, x: -5, y: -165, z: 3.8, r: 0.6, e: lin},
  // la pause : gros plan sur son pied, la fissure part vers le jeton ; on la suit (le sol gronde)
  {t: Q.INJOUABLE - 0.4, x: -30, y: -30, z: 4.0, r: -2.0, e: EASE_WHIP},
  {t: Q.INJOUABLE - 0.03, x: 20, y: -30, z: 3.9, r: -0.8, e: lin},
  // « INJOUABLE » : le sol s'effondre ; ralenti, plongée dans le trou (anneaux qui tournent, débris)
  {t: Q.INJOUABLE + 0.06, x: 190, y: 120, z: 1.7, r: 4.0, e: EASE_WHIP},
  {t: Q.INJOUABLE + 0.5, x: 240, y: 150, z: 2.3, r: 7.0, e: lin},
  // il bascule au bord, bras qui moulinent, et se rattrape ; puis le trou géant, le jeton au loin, inaccessible
  {t: Q.INJOUABLE + 0.62, x: (t) => teteHeros(t).x + 20, y: (t) => teteHeros(t).y + 40, z: 3.4, r: -2.0, e: EASE_WHIP},
  {t: Q.INJOUABLE + 0.95, x: (t) => teteHeros(t).x + 30, y: (t) => teteHeros(t).y + 30, z: 3.1, r: -0.5, e: lin},
  {t: T_FIN_HOOK, x: 290, y: -330, z: 0.98, r: 0, e: EASE_MOVE},
];
// le sol gronde : la caméra tremble de plus en plus jusqu'à l'effondrement
const trembleB = (t: number) => (t < Q.INJOUABLE ? 3.5 * prog(t, Q.INJOUABLE - 0.45, 0.45) ** 1.5 : 3.5 * (1 - prog(t, Q.INJOUABLE, 0.25)));
const camHookB = camCles(CLES_B, trembleB);
const cameraB = (t: number): CamState => (t < T_FIN_HOOK ? camHookB(t) : camBase(t));
// la grille vibre derrière le jeton au début, puis tremble avec le grondement
const vibreB = (t: number) => (t < I_SCANDALE + 0.4 ? 3 : 0) + 5 * win(t, Q.INJOUABLE - 0.45, Q.INJOUABLE + 0.15, 0.45, 0.1);

// les traits de vitesse : il court, l'air file derrière lui (des traits qui partent de son dos, qui vibrent et filent)
const TraitsVitesse: React.FC<{t: number}> = ({t}) => {
  const f = win(t, T_COURSE + 0.25, T_ARRIVE - 0.15, 0.15, 0.15);
  if (f <= 0.01) return null;
  const x = xCoureur(t);
  return (
    <g opacity={f}>
      {Array.from({length: 10}).map((_, k) => {
        const ph = (t * 3.2 + rnd(k + 70)) % 1;                 // chaque trait file vers l'arrière puis renaît
        const y = -215 + 190 * rnd(k + 71);
        const L = (90 + 170 * rnd(k + 72)) * (0.7 + 0.3 * Math.abs(Math.sin(t * 23 + k)));
        const x0 = x - 38 - 22 * rnd(k + 74) - 150 * ph;
        return <path key={k} d={`M${x0} ${y} H${x0 - L}`} stroke="#F2F2F2" strokeWidth={3 + 3 * rnd(k + 73)} strokeLinecap="round" opacity={0.85 * (1 - ph) * (0.6 + 0.4 * Math.sin(t * 31 + k * 1.7))} />;
      })}
    </g>
  );
};

// son cœur bat : un petit cercle rouge qui pulse sur sa poitrine (calé sur les battements du son : boum-boum, boum-boum)
const BATTEMENTS = [Q.INJOUABLE - 1.0, Q.INJOUABLE - 0.78, Q.INJOUABLE - 0.48, Q.INJOUABLE - 0.26];
const Coeur: React.FC<{t: number}> = ({t}) => {
  const f = win(t, T_ARRIVE - 0.05, Q.INJOUABLE + 0.05, 0.1, 0.08);
  if (f <= 0.01) return null;
  const h = heros(t);
  const a = (((h.pose.lean ?? 0) + (h.lean ?? 0)) * Math.PI) / 180;
  const lx = 7, ly = -98; // la poitrine (repère du bonhomme)
  const px = h.x + PS * (lx * Math.cos(a) - (ly + 20) * Math.sin(a)), py = h.y + PS * (-20 + lx * Math.sin(a) + (ly + 20) * Math.cos(a));
  const coup = BATTEMENTS.reduce((m, tb) => Math.max(m, t >= tb ? Math.exp(-(t - tb) / 0.09) : 0), 0);
  return (
    <g opacity={f}>
      <circle cx={px} cy={py} r={10 + 22 * coup} fill="none" stroke="#FF5A5A" strokeWidth={2.5} opacity={coup * 0.8} />
      <circle cx={px} cy={py} r={7.5 * (1 + 0.55 * coup)} fill="#FF5A5A" stroke="#FFFFFF" strokeWidth={1.6} filter={fx('glowS')} />
    </g>
  );
};

const ONDES_B: Onde[] = [
  {t0: 0.02, x: J0X, y: J0Y, col: C.goldHi, force: 0.7},
  {t0: I_SCANDALE, x: J0X, y: J0Y, col: '#FF7A7A', force: 1, saute: true},
  {t0: Q.X10, x: J0X, y: J0Y - 185, col: C.goldHi, force: 0.8},
  {t0: Q.INJOUABLE, x: 45, y: 0, col: '#FFFFFF', force: 1, saute: true},
  ...ONDES.slice(4),
];
const FLASHS_B: Flash[] = [{t0: I_SCANDALE, x: J0X, y: J0Y, force: 0.6}, {t0: Q.INJOUABLE, x: HX, y: 0, force: 0.35, rayon: 900}, ...FLASHS.slice(2)];
const SECOUSSES_B: Secousse[] = [[0.02, 6], [I_SCANDALE, 26], [I_SCANDALE + 0.09, 10], [Q.INJOUABLE, 18], ...SECOUSSES.slice(3)];

// ── 7. LA VIDÉO ─────────────────────────────────────────────────────────────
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

// La version B du hook (directives visuelles du 06/12) : même monde, autre caméra et effets du hook
const ECRAN: CamState = {x: 540, y: 960, z: 1, rot: 0}; // pour dessiner directement en pixels d'écran
export const Video_ScandaleB: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Cadre blocs={BLOCS} duree={DUREE} camera={cameraB} scene={(tt, cam) => Scene(tt, cam, 'B')} flashs={FLASHS_B} voiles={VOILES} secousses={SECOUSSES_B} nom="scandale" />
      {/* « INJOUABLE » : le mot claque en rouge, façon terminal, et reste à l'écran (au-dessus de la caméra : toujours net) */}
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
        <MotTerminal cam={ECRAN} t={t} t0={Q.INJOUABLE} t1={Q.INJOUABLE + 1.1} txt="INJOUABLE" y={1420} />
      </svg>
      <Hud t={t} serie={banniere(t)} etiquette="5 DÉC" bosses={[Q.H1920]} />
    </AbsoluteFill>
  );
};
