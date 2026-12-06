// ═══════════════════════════════════════════════════════════════════════════
//  « SCANDALE » — LE MONDE PARTAGÉ : les ancres (mots), les repères du décor, la caméra à clés, l'effondrement.
//  Utilisé par le hook (Video.tsx), le décor permanent (hub.tsx) et la suite (suite.tsx).
// ═══════════════════════════════════════════════════════════════════════════
import {CamState} from '../../engine/camera';
import {clamp, EASE_MOVE, eOut, lerp, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {BLOCS} from './mots';

// ── 1. LES ANCRES : a(bloc, 'mot') = l'instant où le mot est prononcé ──────────
export const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
export const Q = {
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
export const I_SCANDALE = Q.SCANDALE + 0.18; // « s-CAN-dale » : le « CAN » éclate à 0,88 s

// l'image du concert « pâle copie » (fichier envoyé par Fabian, 740 × 686 : jamais affichée plus grande)
export const IMG_TRAVIS = 'scandale/travis.png';
// la bannière du HUD passe à « > CURSEUR MENTAL » au moment du CTA
export const T_BANNIERE = Q.MAINTENANT;

// ── 2. LE MONDE ─────────────────────────────────────────────────────────────
// Le sol (y = 0), le trou entre le bonhomme et le jeton, l'autre côté (serveur, jeton, scène du concert au loin),
// la grille des autres trous (les potes), puis le pont doré qui continue vers le nouveau sol (les 3 chemins).
export const HX = 235, HR = 265;            // le trou (une fois ouvert) : centre et demi-largeur (bords à −30 et 500)
export const ZFIS = 120;                    // la fissure va du pied jusqu'ici : ce morceau de sol s'effondre
export const GLISSE = 380;                  // puis l'autre côté (sol + jeton) recule de 380 : le trou se creuse entre eux
export const J0X = 260, J0Y = -250;         // le jeton AVANT (à un pas de sa main)
export const BORD_G = HX - HR, BORD_D = HX + HR;
export const JX = 640, JY = -430;           // le jeton (de l'autre côté, en hauteur)
export const SVX = 610;                     // le serveur
export const STX = 470, STY = -690;         // la petite scène du concert (au loin, au-dessus de l'autre côté)
export const FALAISE = 960;                 // le bout de l'autre côté : au-delà, le vide (le pont continue)
export const NOUVEAU = 2100;                // le nouveau sol (les 3 chemins, la squad)
export const GX = 1500, GY = 1300;          // la grille des autres trous (potes)
export const POTES: [number, number, string][] = [
  [-1, -1, '#57E389'], [0, -1, '#4DB5FF'], [1, -1, '#FF6CB8'],
  [-1, 0, '#FFB347'], [1, 0, '#B388FF'],
  [-1, 1, '#7CF0E0'], [0, 1, '#FF8A80'], [1, 1, '#C6FF6B'],
];

// le centre de la squad à la fin (le héros devant, la foule juste derrière) : la caméra la suit
export const SQUAD_X = (t: number) => NOUVEAU + 120 + clamp((t - (Q.NOUVEL - 0.3)) / (DUREE - Q.NOUVEL + 0.3)) * 1530 - 260;

// ── LA CAMÉRA À CLÉS : chaque clé = instant, point visé (fixe ou qui suit un sujet), zoom, roulis (°), courbe pour y arriver ──
export type Cle = {t: number; x: number | ((t: number) => number); y: number | ((t: number) => number); z: number; r: number; e?: (p: number) => number};
export const lin = (p: number) => p;
export const val = (f: number | ((t: number) => number), t: number) => (typeof f === 'function' ? f(t) : f);
export const camCles = (CL: Cle[], tremble: (t: number) => number = () => 0) => (t: number): CamState => {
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

// ── L'EFFONDREMENT ──
// l'effondrement : ralenti sur la 1re demi-seconde (×0,35), puis vitesse normale
export const uEffondrement = (t: number) => {
  const d = t - Q.INJOUABLE;
  if (d < 0) return -1;
  return d < 0.5 ? d * 0.35 : 0.175 + (d - 0.5);
};
export const trouOuvert = (t: number) => eOut(clamp(uEffondrement(t) / 0.32));
// l'autre côté (son sol et le jeton) recule : 0 → 1
export const glisse = (t: number) => eOut(clamp(uEffondrement(t) / 0.28)); // le trou s'ouvre vite (il doit être géant pendant la plongée)
export const bordDroit = (t: number) => ZFIS + GLISSE * glisse(t);
export const jetonPos = (t: number) => ({x: lerp(J0X, JX, glisse(t)), y: lerp(J0Y, JY, glisse(t))});

export const T_FIN_HOOK = Q.INJOUABLE + 1.19;
export const plongee = (t: number) => win(t, Q.INJOUABLE, Q.INJOUABLE + 0.6, 0.12, 0.12);
