// ═══════════════════════════════════════════════════════════════════════════
//  « RÉVEILLE-TOI » — LES SCÈNES. Un personnage ordinaire (blanc, un peu voûté) profite des 24 derniers jours
//  de l'année et devient doré. Chaque scène a sa place dans le décor ; la caméra (à clés) passe de l'une à l'autre.
//  Règles du brief : composition qui change toutes les 1 à 1,5 s, caméra toujours en mouvement, gros plan sur
//  le visage à chaque mot crié, un seul élément lumineux par scène, explosions de lumière seulement sur les
//  3 « PUTAIN » et sur le final (recette du flash : REGLES_VISUEL.md), rien sous l'interface TikTok.
//  v3 (07/12/2026) : objets gravés « montre de luxe » (objets.tsx), personnage détaillé aux motifs gravés lumineux,
//  la fusion avec sa meilleure version pile sur « PUTAIN » (la lumière intense naît de la fusion), le « 24 » fait
//  d'engrenages qui brise l'écran, la flèche qui se plante dans la cible sur « objectifs », compteurs à rouleaux.
//  Ordre : ANCRES → DÉCOR → PERSONNAGE → SCÈNES → PREMIER PLAN → CAMÉRA → IMPACTS.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {CamState} from '../../engine/camera';
import {Secousse} from '../../engine/Cadre';
import {clamp, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, pop, prog, rnd, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {mixPose, PoseSet, PZ, runPose} from '../../components/personnages';
import {FID, PS} from '../../components/_base';
import {camCles, Cle, K, lin, net, Num, vise} from '../../components/cles';
import {Bonhomme, Expr} from '../scandale/bonhomme';
import {aLEcran, LumierePoints, Poussiere} from '../../components/poussiere';
import {BLOCS} from './mots';
import {
  Bloc, Brisure, Bulle, Bulletin, CercleLumiere, ChampCommentaire, Coeur, Compteur, COUL, Crayon, CroixRouge, Dalle, EcranMontage, Engrenages24, EPH, Ephemeride,
  etoile4, FeuArtifice, Feuille, Fusee, GrosChiffre, Haltere, IconePorte, jourDecembre, Lit, LivreGeant, MainPince, Miroir, Mur, Objectif,
  PageEph, Pancarte, Porte, Portail, Post, Questions, Reveil, Smartphone, T, Table, Telephone, Timeline, Ville, Vignette, Vitesse,
} from './objets';
import {DefsLuxe, Graduations, Guilloche, LUXE, NS, Reflet, TexteGrave, urlOmbreTexte, urlOr} from '../../components/luxe';
import {DefsFlash, Eclat, flashEnCours, FlashR, Halo, urlLueur, urlLum, urlMasqueLueur} from './lumiere';

// ═══ LES ANCRES (l'instant où chaque mot est dit, en secondes de vidéo) ═══
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
export const Q = {
  REVEILLE: a(0, 'reveilletoi'),
  PLUS: a(1, 'plus'), VINGT: a(1, 'vingtquatre'), JOURS1: a(1, 'jours'), AN2027: a(1, '2027'),
  DECEMBRE: a(2, 'decembre'), MOIS: a(2, 'mois'), TOUT: a(2, 'tout'), LACHE: a(2, 'lache'),
  ET1: a(3, 'et'), EXACT: a(3, 'exactement'), CE: a(3, 'ce'), PAS1: a(3, 'pas'), FAIRE: a(3, 'faire'),
  TOI1: a(4, 'toi'), BESOIN: a(4, 'besoin'), ANNEE: a(4, 'annee'),
  DOUTE: a(5, 'doute'), MEME2: a(5, 'meme', 2), TOMBE: a(5, 'tombe'),
  QUE_DUR: a(6, 'que'), DUR: a(6, 'dur'),
  ECOUTE: a(7, 'ecoutemoi'), BIEN: a(7, 'bien'),
  TES: a(8, 'tes'), CA: a(8, 'ca'), CHANGER: a(8, 'changer'), PUTAIN1: a(8, 'putain'),
  JESAIS: a(9, 'je'), LOIN: a(9, 'loin'),
  MAIS1: a(10, 'mais'), CHAQUE1: a(10, 'chaque'), EFFORT1: a(10, 'effort'), RAPPROCHE: a(10, 'rapproche'), OBJECTIFS: a(10, 'objectifs'),
  CHAQUE2: a(11, 'chaque'), EFFORT2: a(11, 'effort'), COMPTE: a(11, 'compte'),
  CHAQUE3: a(12, 'chaque'), CHANGE: a(12, 'change'),
  JUSQUA: a(13, 'jusqua'), MEILLEURE: a(13, 'meilleureversion'), DETOI: a(13, 'toi'),
  CESOIT: a(14, 'ce'), TOI2: a(14, 'toi'), PUTAIN2: a(14, 'putain'),
  REGARDE: a(15, 'regarde'),
  JOUR1: a(16, 'jourun'),
  SPORT: a(17, 'sport'), UNE2: a(18, 'une'), PROJET: a(18, 'projet'), DEUX: a(19, 'deux'), REVISION: a(19, 'revision'),
  TASPAS: a(20, 'tas'), ENVIE: a(20, 'envie'), MAIS2: a(20, 'mais'), FAIS: a(20, 'fais'),
  JOUR7: a(21, 'joursept'),
  TU: a(22, 'tu'), REVEIL: a(22, 'reveil'),
  PERSONNE: a(23, 'personne'), VOIT: a(23, 'voit'), TOI3: a(23, 'toi'), SENS: a(23, 'sens'),
  JOUR14: a(24, 'jourquatorze'),
  TON: a(25, 'ton'), REFLET: a(25, 'reflet'), CHANGE14: a(25, 'change'),
  NOTES: a(26, 'notes'), REMONTENT: a(26, 'remontent'),
  VUES: a(27, 'vues'), DECOLLENT: a(27, 'decollent'),
  ETLA: a(28, 'et'), COMPRENDS: a(28, 'comprends'), MARCHE: a(28, 'marche'), PUTAIN3: a(28, 'putain'),
  JOUR24: a(29, 'jourvingtquatre'),
  PLUS2: a(30, 'plus'), SOIXANTE: a(30, 'soixantedix'), HEURES: a(30, 'heures'), INVESTIES: a(30, 'investies'), SURTOI: a(30, 'toi'),
  ETRE: a(31, 'a'), VERSION: a(31, 'version'), TOIMEME: a(31, 'toi'), PENDANT: a(31, 'pendant'), AUTRES1: a(31, 'autres'),
  SCROLL: a(32, 'scrollaient'),
  ALORS: a(33, 'alors'), MAINTENANT: a(33, 'maintenant'),
  ECRIS: a(34, 'ecris'), COMMENTAIRE: a(34, 'commentaire'), GO: a(34, 'go'),
  PREMIER: a(35, 'premier'), JANVIER: a(35, 'janvier'), AN2027B: a(35, '2027'),
  AUTRES2: a(36, 'autres'), ECRIRONT: a(36, 'ecriront'), RESOLUTIONS: a(36, 'resolutions'),
  TOI4: a(37, 'toi'), PUBLIERAS: a(37, 'publieras'), RESULTATS: a(37, 'resultats'),
};
export const T_CLIN = Q.RESULTATS + 0.58;  // le plan du clin d'œil (dans la lumière du téléphone)
const T_S4 = Q.PUTAIN1 + 0.93;            // fin du plan de lumière du drop 1 (halo : 0,25 s de montée + 0,6 s tenue)
export const T_BOUCLE = DUREE - 0.84;      // cut sec sur le réveil du début qui sonne : la vidéo boucle
const T_FUSION = Q.PUTAIN2;               // sa meilleure version le rejoint pile sur « PUTAIN » : la lumière intense naît de la fusion
const T_IMPACT24 = Q.VINGT;               // le « 24 » (fait d'engrenages) frappe l'écran et le brise
const PIED_REVEIL = 172;                  // du centre du réveil à ses pieds (en unités du réveil)

// ═══ LE DÉCOR : chaque scène a sa place ═══
const O1 = 0, O2 = 5000, O3 = 10000, O4 = 15000;
const EPHX = O1 + 2600;                     // l'éphéméride du hook
const TL = {x0: 20000, x1: 23500, y: 0};    // la timeline géante (fil conducteur)
const J1 = 20500, J7 = 21400, J14 = 22300, J24 = 23200;
const D1 = 27000, D7 = 32000, D14 = 38000, SCR = 45000, F = 50000;
const ASSIS = 62 * PS;                      // décalage d'un personnage assis par terre
const CPT = {x: O4 + 1820, y: -1520};       // le compteur d'efforts
const PIED = O4 + 3500;                     // le piédestal de « la meilleure version de toi »
const POST = {x: F + 11650, y: -700};       // le post des résultats
const CIBLE = {x: O4 + 1700, y: -2200};     // la cible de « tes objectifs »

// ═══ LE PERSONNAGE ═══
type Etat = {x: number; y: number; pose: PoseSet; flip?: boolean; lean?: number; nod?: number; gold?: number; rim?: string; aura?: number; expr?: Expr; rot?: number; op?: number; s?: number; doigts?: number; bob?: number; tient?: 'haltere' | 'tel'; motifs?: number; effort?: number};
const P: Record<string, PoseSet> = {
  pointe: {la: [92, 2], ra: [14, 18], ll: [10, 2], rl: [-10, 2], lean: 6},
  pousse: {la: [84, 12], ra: [90, 16], ll: [34, 14], rl: [-34, 26], lean: 30},
  tombe: {la: [150, 40], ra: [-150, 40], ll: [40, 70], rl: [-30, 60]},
  saut: {la: [70, 40], ra: [-70, 30], ll: [75, 85], rl: [40, 95], lean: 8},
  regarde: {la: [8, 12], ra: [-6, 12], ll: [6, 0], rl: [-6, 0], nod: -18},
  voute: {la: [6, 10], ra: [-4, 10], ll: [4, 0], rl: [-4, 0], lean: 8, nod: 12},
  touche: {la: [80, 4], ra: [12, 16], ll: [10, 2], rl: [-10, 2], lean: 4},
  fier: {la: [14, 30], ra: [-10, 30], ll: [8, 2], rl: [-8, 2], nod: -14},
  victoire: {la: [125, 25], ra: [-125, -25], ll: [12, 2], rl: [-12, 2], nod: -8},
  curlBas: {la: [18, 25], ra: [-8, 14], ll: [12, 2], rl: [-12, 2]},
  curlHaut: {la: [22, 140], ra: [-8, 14], ll: [12, 2], rl: [-12, 2]},
  clavier: {la: [70, 40], ra: [62, 44], ll: [95, 95], rl: [88, 92]},
  lit: {la: [40, 60], ra: [30, 70], ll: [6, 0], rl: [-6, 0], nod: 14, lean: 6},
  telAssis: {la: [60, 100], ra: [-6, 40], ll: [95, 95], rl: [88, 92], nod: 12},
  telBas: {la: [20, 60], ra: [-6, 40], ll: [95, 95], rl: [88, 92]},
  lance: {la: [-140, -30], ra: [40, 20], ll: [95, 95], rl: [88, 92], lean: -8},
  tel: {la: [60, 100], ra: [-6, 14], ll: [6, 0], rl: [-6, 0], nod: 10},
  telHaut: {la: [80, 60], ra: [-6, 14], ll: [8, 2], rl: [-8, 2], nod: -4},
  pret: {la: [10, 30], ra: [-10, 30], ll: [8, 2], rl: [-8, 2], nod: -6, lean: -3},
  ecrit: {la: [70, 50], ra: [60, 60], ll: [95, 95], rl: [88, 92], nod: 10},
  leveTete: {la: [8, 12], ra: [-6, 12], ll: [6, 0], rl: [-6, 0], nod: -26},
};
const marche = (t: number, k = 0.55) => runPose(t * 8, k);
const course = (t: number) => runPose(t * 11, 1);
const tremble = (t: number, amp = 2.5) => Math.sin(t * 63) * amp;
// la main de devant (bout du bras « la »), en unités du décor, par rapport aux pieds
const mainDe = (l: [number, number]) => {
  const up = (l[0] * Math.PI) / 180, fo = ((l[0] + l[1]) * Math.PI) / 180;
  const ex = Math.sin(up) * 28, ey = -112 + Math.cos(up) * 28;
  return {x: (ex + Math.sin(fo) * 26) * PS, y: (ey + Math.cos(fo) * 26) * PS};
};
const interp = (t: number, pts: [number, number][], e: (p: number) => number = eInOut) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], e((t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])));
  return pts[pts.length - 1][1];
};

// les plateformes de la scène 4 : il atterrit sur chacune pile sur un mot (elle s'allume en or)
const SAUTS = [
  {t: Q.CHAQUE1 + 0.04, x: O4 + 300, y: -240},
  {t: Q.EFFORT1 + 0.28, x: O4 + 620, y: -480},
  {t: Q.RAPPROCHE + 0.25, x: O4 + 940, y: -720},
  {t: Q.OBJECTIFS + 0.06, x: O4 + 1260, y: -940},
  {t: Q.OBJECTIFS + 0.53, x: O4 + 1560, y: -1100},
];
const sautAt = (t: number, arc = true) => {
  let prev = {x: O4, y: 0};
  for (let j = 0; j < SAUTS.length; j++) {
    const s = SAUTS[j];
    if (t < s.t - 0.3) return {x: prev.x, y: prev.y, vol: 0, j};
    if (t < s.t) {
      const p = prog(t, s.t - 0.3, 0.3);
      return {x: lerp(prev.x, s.x, eInOut(p)), y: lerp(prev.y, s.y, p) - (arc ? 150 * Math.sin(Math.PI * p) : 0), vol: 1, j};
    }
    prev = s;
  }
  return {x: prev.x, y: prev.y, vol: 0, j: SAUTS.length};
};
// « la meilleure version de toi » : elle apparaît sur son piédestal, puis vient à sa rencontre (à vitesse régulière,
// en accélérant un peu à la fin : ils ne se touchent que sur « PUTAIN »)
const approche = (t: number) => {
  const p = prog(t, Q.CESOIT + 0.03, T_FUSION - Q.CESOIT - 0.03);
  return 0.5 * eInOut(p) + 0.5 * p * p;
};
const version = (t: number) => {
  const v = approche(t);
  return {x: lerp(PIED, O4 + 3060, v), y: lerp(-1260, -1100, v), s: lerp(1.2, 1, v), sc: pop(t, Q.MEILLEURE - 0.1, 0.45), op: t < T_FUSION ? clamp(prog(t, Q.MEILLEURE - 0.1, 0.12)) : 0, marche: v > 0.01 && v < 0.99};
};
// la timeline : jusqu'où elle est dorée
const PX_TL: [number, number][] = [[Q.JOUR1 - 0.12, TL.x0], [Q.JOUR1 + 0.05, J1], [Q.JOUR7 - 0.15, J1], [Q.JOUR7 + 0.05, J7], [Q.JOUR14 - 0.18, J7], [Q.JOUR14 + 0.05, J14], [Q.JOUR24 - 0.25, J14 + 480], [Q.JOUR24 + 0.42, TL.x1]];
const HJ24 = TL.x1 - 20; // où il s'arrête, au bout de la timeline
const pxTL = (t: number) => interp(t, PX_TL);
const ETAPES = [
  {x: J1, nom: 'JOUR 1', jour: 1, t: Q.JOUR1 + 0.05},
  {x: J7, nom: 'JOUR 7', jour: 7, t: Q.JOUR7 + 0.05},
  {x: J14, nom: 'JOUR 14', jour: 14, t: Q.JOUR14 + 0.05},
  {x: J24, nom: 'JOUR 24', jour: 24, t: Q.JOUR24 + 0.3},
];
// les vignettes de ses efforts (jour 24) : elles se rejoignent et fusionnent dans sa silhouette
const VIGN = Array.from({length: 8}).map((_, k) => ({an: (k / 8) * Math.PI * 2 - Math.PI / 2, tf: Q.INVESTIES - 0.05 + 0.075 * k}));
const bosseFusion = (t: number) => VIGN.reduce((m, v) => m + Math.exp(-Math.pow((t - v.tf - 0.2) / 0.06, 2)), 0);
// la fusée (jour 14)
const fuseeY = (t: number) => -430 - 9000 * Math.pow(Math.max(0, t - (Q.DECOLLENT + 0.1)), 2);

const heros = (t: number): Etat => {
  // ═ S1 : le hook ═
  if (t < Q.PLUS - 0.08) return {x: O1 + 20, y: -98, rot: -90, pose: PZ.stand, expr: t > Q.REVEILLE + 0.42 ? {surprise: 1, choc: 1, t} : {ferme: 1, machoire: 0.55, t}};
  if (t < Q.PLUS + 0.3) { // il bondit hors du lit
    const p = eOut(prog(t, Q.PLUS - 0.08, 0.38));
    return {x: lerp(O1 + 20, O1 + 330, p), y: lerp(-98, 0, p) - 170 * Math.sin(Math.PI * p), rot: lerp(-90, 0, eOut(Math.min(1, p * 1.5))), pose: P.saut, expr: {surprise: 1, cri: 0.5, sueur: 1, t}};
  }
  if (t < Q.JOURS1 - 0.12) return {x: O1 + 330 + (t > Q.VINGT + 0.15 ? tremble(t, 3) : 0), y: 0, pose: P.regarde, expr: {surprise: 1, sueur: t > Q.VINGT ? 1 : 0, t}};
  if (t < Q.DECEMBRE - 0.15) { // il court sur l'éphéméride dont les pages s'arrachent, paniqué
    const p = prog(t, Q.JOURS1 - 0.12, Q.DECEMBRE - Q.JOURS1 - 0.03);
    return {x: lerp(EPHX - 300, EPHX + 420, p), y: -EPH.H + EPH.DY * 0.5, pose: course(t), bob: -Math.abs(Math.sin(t * 11)) * 14, lean: 8, expr: {surprise: 1, sueur: 1, cri: 0.5, t}};
  }
  // ═ S2 : décembre, tout le monde lâche ═
  if (t < Q.EXACT - 0.05) return {x: O2 + 1650, y: 0, pose: P.voute, expr: {colere: 0.6, t}};
  if (t < Q.CE - 0.08) return {x: O2 + 1650, y: 0, pose: P.pointe, doigts: 1, expr: {colere: 1, face: 1, t}};
  if (t < Q.FAIRE - 0.12) return {x: O2 + 1650, y: 0, pose: PZ.stand, expr: {colere: 0.7, t}};
  if (t < Q.TOI1 - 0.2) { // il prend le chemin de droite : il passe sous la pancarte et monte les marches
    const x = lerp(O2 + 1650, O2 + 2300, prog(t, Q.FAIRE - 0.12, Q.TOI1 - Q.FAIRE - 0.08));
    const k = Math.min(6, Math.floor((x - O2 - 1950) / 120));
    return {x, y: x < O2 + 1950 ? 0 : -40 * (k + 1), pose: marche(t, 0.8), expr: {colere: 0.6, t}};
  }
  // ═ S3 : le déclic ═
  if (t < Q.DOUTE - 0.45) return {x: O3, y: 0, pose: t < Q.BESOIN - 0.1 ? P.regarde : PZ.open, expr: {surprise: 1, face: t > Q.BESOIN - 0.1 && t < Q.ANNEE ? 1 : 0, t}};
  if (t < Q.MEME2 - 0.15) { // deux chemins : il regarde à gauche, à droite
    const g = Math.sin(clamp((t - Q.DOUTE + 0.45) / 0.9) * Math.PI * 2);
    return {x: O3, y: 0, pose: P.voute, flip: g < 0, expr: {tristesse: 0.6, surprise: 0.3, t}};
  }
  if (t < Q.QUE_DUR - 0.12) { // il trébuche, tombe dans le trou… et reste un instant suspendu dans le vide
    const t0 = Q.MEME2 - 0.15;
    if (t < t0 + 0.3) return {x: lerp(O3 + 380, O3 + 640, prog(t, t0, 0.3)), y: 0, pose: marche(t, 0.8), expr: {tristesse: 0.4, t}};
    const p = prog(t, t0 + 0.3, Q.QUE_DUR - 0.12 - t0 - 0.3);
    const f = p < 0.3 ? 0.35 * Math.pow(p / 0.3, 2) : p < 0.62 ? 0.35 + 0.04 * ((p - 0.3) / 0.32) : 0.39 + 0.61 * Math.pow((p - 0.62) / 0.38, 2);
    return {x: lerp(O3 + 640, O3 + 770, Math.min(1, p * 3)), y: 1500 * f, rot: 25 + 70 * p, pose: P.tombe, expr: {surprise: 1, cri: 0.7, sueur: 1, t}};
  }
  if (t < Q.ECOUTE - 0.1) { // il pousse l'énorme bloc, recule, prend son élan, recommence
    const ph = prog(t, Q.QUE_DUR - 0.12, Q.ECOUTE - Q.QUE_DUR + 0.02);
    const recule = win(ph, 0.22, 0.4, 0.06, 0.06);
    return {x: O3 + 1950 - 160 * recule, y: 0, pose: recule > 0.5 ? course(t) : P.pousse, expr: {dents: 1, colere: 1, sueur: 1, t}};
  }
  if (t < Q.TES - 0.05) return {x: O3 + 1800, y: 0, pose: PZ.stand, expr: {colere: 0.5, face: 1, t}};
  if (t < Q.CHANGER - 0.25) return {x: O3 + 1800, y: 0, pose: PZ.stand, op: 0};
  if (t < T_S4) { // la main sur le mur : ses yeux s'illuminent d'or, le sourire arrive ; le mur s'ouvre, il est dans la lumière
    const sourire = t > Q.CHANGER + 0.1;
    return {x: O3 + 3490, y: 0, pose: t > Q.PUTAIN1 + 0.1 ? P.fier : P.touche, doigts: t > Q.PUTAIN1 + 0.1 ? 0 : 1, expr: {or: 1, joie: sourire ? 1 : 0, surprise: sourire ? 0 : 0.6, t}};
  }
  // ═ S4 : chaque effort te change ═
  if (t < Q.MAIS1 - 0.3) return {x: O4, y: 0, pose: P.regarde, expr: {surprise: 0.7, machoire: 0.4, t}};
  if (t < SAUTS[SAUTS.length - 1].t + 0.02) {
    const s = sautAt(t);
    return {x: s.x, y: s.y, pose: s.vol ? P.saut : PZ.stand, expr: {colere: 0.35, coin: s.j >= 2 ? 1 : 0, t}};
  }
  if (t < Q.CHAQUE3 - 0.15) return {x: O4 + 1560, y: -1100, pose: t < Q.COMPTE + 0.25 ? P.regarde : PZ.stand, expr: {colere: 0.6, t}};
  if (t < Q.JUSQUA - 0.15) { // il traverse les 3 cadres : blanc → contour doré → aura dorée
    const x = lerp(O4 + 1560, O4 + 2650, prog(t, Q.CHAQUE3 - 0.15, Q.CHANGE - Q.CHAQUE3 + 0.1)); // à vitesse régulière : un cadre toutes les 0,19 s
    const rim = x > O4 + 2220 ? COUL.or : undefined, aura = x > O4 + 2420 ? 1 : 0;
    return {x, y: -1100, pose: x < O4 + 2645 ? marche(t) : P.fier, rim, aura, expr: {colere: 0.3, coin: x > O4 + 2220 ? 1 : 0, t}};
  }
  if (t < Q.CESOIT) return {x: O4 + 2650, y: -1100, pose: PZ.stand, rim: COUL.or, aura: 1, expr: {surprise: t > Q.MEILLEURE ? 1 : 0.3, machoire: t > Q.MEILLEURE ? 0.45 : 0, t}};
  if (t < T_FUSION) { // ils marchent l'un vers l'autre… et se rejoignent pile sur « PUTAIN »
    const v = approche(t);
    return {x: lerp(O4 + 2650, O4 + 3060, v), y: -1100, pose: v < 0.98 ? marche(t) : PZ.stand, rim: COUL.or, aura: 1, expr: {joie: 0.6, surprise: 0.4, t}};
  }
  // la fusion : il devient entièrement doré, les motifs gravés lumineux se dessinent sur lui, la lumière explose
  if (t < Q.REGARDE - 0.06) return {x: O4 + 3060, y: -1100, pose: mixPose(PZ.stand, P.victoire, eOut(prog(t, T_FUSION, 0.12))), gold: 1, motifs: eOut(prog(t, T_FUSION, 0.5)), expr: {rire: 1, etoiles: 1, etoileCol: '#FFFFFF', face: 1, t}};
  // ═ S5 : « Regarde. » ═
  if (t < Q.REGARDE + 0.5) return {x: TL.x0 - 150, y: 0, pose: PZ.stand, op: 0};
  if (t < Q.REGARDE + 0.72) return {x: TL.x0 - 150, y: -11, pose: P.pointe, doigts: 1, gold: 1, expr: {coin: 1, colere: 0.2, t}};
  if (t < Q.JOUR1 + 0.6) return {x: lerp(TL.x0 - 150, J1 - 260, eInOut(prog(t, Q.REGARDE + 0.72, Q.JOUR1 - Q.REGARDE - 0.17))), y: -11, pose: marche(t), gold: 1, expr: {coin: 1, t}};
  // ═ S6 : jour 1 (il est redevenu blanc) ═
  if (t < Q.SPORT - 0.12) return {x: lerp(D1 - 1350, D1 - 950, prog(t, Q.JOUR1 + 0.6, 0.4)), y: 0, pose: marche(t), expr: {t}};
  if (t < Q.UNE2 - 0.04) { // porte 1 : l'haltère, tremblant, grimaçant
    const c = 0.5 - 0.5 * Math.cos((t - Q.SPORT + 0.12) * 11);
    return {x: D1 - 700 + tremble(t, 2.5), y: 0, pose: mixPose(P.curlBas, P.curlHaut, c), tient: 'haltere', effort: c, expr: {dents: 1, colere: 0.7, sueur: 1, t}};
  }
  if (t < Q.DEUX - 0.3) return {x: D1 - 60, y: 0, pose: P.clavier, expr: {langue: 1, colere: 0.25, regardBas: 0.2, t}}; // porte 2 : le montage
  if (t < Q.TASPAS - 0.35) return {x: D1 + 520, y: 0, pose: P.lit, expr: {colere: 0.8, regardBas: 0.3, t}};             // porte 3 : le livre géant
  if (t < Q.MAIS2 - 0.05) { // assis par terre, téléphone en main, les yeux lourds, il bâille
    const baille = win(t, Q.ENVIE - 0.2, Q.ENVIE + 0.35, 0.12, 0.15);
    return {x: D1 - 300, y: ASSIS, pose: P.telAssis, tient: 'tel', expr: {miClos: 1, machoire: baille, t}};
  }
  if (t < Q.FAIS + 0.12) { // la mâchoire serrée… il jette le téléphone derrière lui et se lève
    const debout = eOut(prog(t, Q.FAIS - 0.08, 0.18));
    const jette = t > Q.FAIS - 0.12;
    return {x: D1 - 300, y: lerp(ASSIS, 0, debout), pose: jette ? mixPose(P.lance, PZ.stand, debout) : P.telBas, tient: jette ? undefined : 'tel', expr: {colere: 1, dents: 1, t}};
  }
  if (t < Q.JOUR7 - 0.15) return {x: lerp(D1 - 300, D1 + 1350, prog(t, Q.FAIS + 0.12, Q.JOUR7 - Q.FAIS - 0.27)), y: 0, pose: course(t), lean: 10, expr: {colere: 0.8, cri: 0.3, t}};
  // ═ S7 : jour 7 ═
  if (t < Q.TU - 0.17) return {x: D7 + 200, y: 0, pose: P.pret, flip: true, op: 0};
  if (t < Q.PERSONNE - 0.04) return {x: D7 + 200, y: 0, pose: P.pret, flip: true, expr: {colere: 0.25, coin: t > Q.REVEIL + 0.1 ? 1 : 0.4, t}};
  if (t < Q.SENS - 0.47) return {x: D7 + 200, y: 0, pose: P.pret, flip: true, op: 0};
  if (t < Q.JOUR14 - 0.18) { // la lumière dorée se propage dans son corps ; il ferme les yeux, puis relève le menton
    const fier = t > Q.SENS - 0.04;
    return {x: D7 + 200, y: 0, pose: fier ? P.fier : PZ.stand, flip: true, gold: 0.5 * eOut(prog(t, Q.SENS - 0.42, 0.55)), expr: fier ? {coin: 1, joie: 0.6, t} : {ferme: 1, joie: 0.8, t}};
  }
  // ═ S8 : jour 14 (à moitié doré) ═
  if (t < Q.TON - 0.14) return {x: D14 - 420, y: 0, pose: PZ.stand, op: 0};
  if (t < Q.NOTES - 0.32) {
    const touche = t > Q.CHANGE14 - 0.1;
    return {x: D14 - 420, y: 0, pose: touche ? P.touche : PZ.stand, doigts: touche ? 1 : 0, gold: 0.5, expr: {surprise: t > Q.REFLET - 0.05 ? 1 : 0.2, machoire: t > Q.REFLET - 0.05 ? 0.5 : 0, t}};
  }
  if (t < Q.VUES - 0.36) return {x: D14 + 1250, y: 0, pose: P.regarde, gold: 0.5, expr: {surprise: t > Q.REMONTENT ? 1 : 0.3, t}};
  if (t < Q.ETLA - 0.11) {
    const haut = t > Q.DECOLLENT;
    return {x: D14 + 2950, y: 0, pose: haut ? P.leveTete : PZ.stand, gold: 0.5, expr: haut ? {cri: 0.6, surprise: 1, t} : {surprise: 0.4, t}};
  }
  if (t < Q.MARCHE - 0.13) return {x: D14 + 4500, y: 0, pose: PZ.stand, flip: Math.sin((t - Q.ETLA) * 3.2) > 0.4, gold: 0.5, expr: {surprise: 0.6, joie: t > Q.COMPRENDS ? 0.5 : 0, t}};
  if (t < Q.JOUR24 - 0.23) return {x: D14 + 4500, y: 0, pose: P.victoire, gold: 0.5, expr: {cri: 1, joie: 1, traits: 1, face: 1, t}};
  // ═ S9 : jour 24 (entièrement doré) ═
  if (t < Q.JOUR24 + 0.42) return {x: pxTL(t) - 20, y: -11, pose: marche(t, 0.7), gold: lerp(0.5, 1, prog(t, Q.JOUR24 - 0.23, 0.6)), expr: {coin: 1, t}};
  if (t < Q.ETRE - 0.02) return {x: HJ24, y: -11, pose: t < Q.PLUS2 ? PZ.stand : P.fier, gold: 1, s: 1 + 0.06 * bosseFusion(t), expr: {joie: 0.5, coin: 1, face: t < Q.PLUS2 ? 1 : 0, t}};
  if (t < Q.PENDANT - 0.01) return {x: HJ24, y: -11, pose: P.fier, gold: 1, expr: {coin: 1, face: 1, t}};
  if (t < Q.SCROLL - 0.12) return {x: SCR, y: 0, pose: PZ.stand, op: 0};
  if (t < Q.ALORS - 0.02) return {x: lerp(SCR - 1000, SCR + 900, prog(t, Q.SCROLL - 0.12, Q.ALORS - Q.SCROLL + 0.1)), y: -40, s: 0.8, pose: marche(t), gold: 1, expr: {coin: 1, t}};
  // ═ S10 : le final ═
  if (t < Q.MAINTENANT + 0.18) {
    const pointe = t > Q.MAINTENANT - 0.1;
    return {x: F, y: 0, pose: pointe ? P.pointe : PZ.stand, doigts: pointe ? 1 : 0, gold: 1, expr: {face: clamp((t - Q.ALORS) / 0.15), colere: 0.85, cri: pointe ? 0.7 : 0, t}};
  }
  if (t < Q.ECRIS - 0.04) return {x: lerp(F, F + 1700, prog(t, Q.MAINTENANT + 0.18, Q.ECRIS - Q.MAINTENANT - 0.22)), y: 0, pose: course(t), lean: 10, gold: 1, expr: {colere: 0.6, coin: 1, t}};
  if (t < Q.PREMIER - 0.24) return {x: F + 2600, y: 0, pose: P.tel, tient: 'tel', gold: 1, expr: {coin: 1, regardBas: 0.5, t}};
  if (t < Q.AUTRES2 - 0.37) return {x: F + 4250, y: 0, pose: P.leveTete, gold: 1, expr: {joie: 0.8, surprise: 0.3, t}};
  if (t < Q.TOI4 - 0.13) return {x: F + 11000, y: 0, pose: PZ.stand, op: 0};
  if (t < T_CLIN) return {x: F + 11000, y: 0, pose: P.telHaut, tient: 'tel', gold: 1, expr: {rire: 1, joie: 1, t}};
  return {x: F + 11000, y: 0, pose: P.telHaut, tient: 'tel', gold: 1, expr: {face: 1, clin: t > T_CLIN + 0.12 ? 1 : 0, coin: 1, t}};
};

// ═══ LES SCÈNES ═══
const PAGES_DEC: PageEph[] = Array.from({length: 25}).map((_, k) => ({n: `${7 + k}`, h: 'DÉCEMBRE', jour: jourDecembre(7 + k), annee: '2026', col: k === 24 ? COUL.rouge : undefined}));
const S1: React.FC<{t: number}> = ({t}) => {
  if (t > Q.DECEMBRE + 0.2) return null;
  return (
    <g>
      {/* le réveil qui sonne violemment et saute sur la table */}
      <Table x={O1 - 1400} y={0} w={520} />
      <Reveil x={O1 - 1400} y={-PIED_REVEIL * 0.9} s={0.9} t={t} sonne={t < Q.PLUS - 0.1 ? 1 : 0} heure={6} />
      {/* son lit */}
      <Lit x={O1 + 20} y={0} s={1} couverture={0} t={t} />
      {/* « jours avant 2027 » : l'éphéméride géante, les pages s'arrachent jusqu'au 31 */}
      {t > Q.JOURS1 - 0.3 ? <Ephemeride x={EPHX} y={0} s={1} t={t} pages={PAGES_DEC} t0={Q.JOURS1 - 0.05} dt={(Q.DECEMBRE - 0.35 - Q.JOURS1) / 24} /> : null}
    </g>
  );
};

// la foule grise : ils avancent ensemble, puis s'arrêtent un par un (assis, allongés, téléphone), l'air blasé
const FOULE = Array.from({length: 10}).map((_, k) => ({dx: -1250 + 190 * k + 40 * rnd(k + 10), arret: Q.DECEMBRE + 0.5 + 0.13 * k, geste: k % 3}));
const fouleX = (k: number, t: number) => O2 + FOULE[k].dx + 170 * (Math.min(t, FOULE[k].arret) - (Q.DECEMBRE - 0.4));
const S2: React.FC<{t: number}> = ({t}) => {
  if (t < Q.DECEMBRE - 0.4 || t > Q.TOI1 + 0.3) return null;
  const tombe = prog(t, Q.PAS1 - 0.16, 0.16);
  return (
    <g>
      <Dalle x0={O2 - 1500} x1={O2 + 1500} y={0} h={40} />
      {FOULE.map((f, k) => {
        const x = fouleX(k, t);
        const arrete = t > f.arret;
        const pose = !arrete ? marche(t + k * 0.3, 0.5) : f.geste === 0 ? PZ.sitIdle : f.geste === 1 ? PZ.stand : P.tel;
        const y = arrete && f.geste === 0 ? ASSIS : 0;
        const couche = arrete && f.geste === 1 ? clamp((t - f.arret) / 0.3) : 0;
        const m = mainDe(P.tel.la);
        return (
          <g key={k} transform={couche > 0 ? `rotate(${-80 * couche} ${x} ${-10})` : undefined}>
            <Bonhomme x={x} y={y} s={PS} pose={pose} fill={k % 4 === 1 ? COUL.teal : COUL.gris} id={`foule${k}`} glow={false} details expr={{miClos: arrete ? 1 : 0.5, regardBas: arrete && f.geste === 2 ? 0.6 : 0, t}} />
            {arrete && f.geste === 2 ? <Telephone x={x + m.x + 8} y={m.y - 6} s={0.42} rot={10} lum={0} /> : null}
          </g>
        );
      })}
      {/* la grosse croix rouge s'écrase sur eux */}
      <CroixRouge x={O2} y={lerp(-1100, -170, tombe * tombe)} s={t > Q.PAS1 - 0.16 ? 1 + 0.25 * Math.sin(Math.PI * prog(t, Q.PAS1, 0.2)) : 0} t={t} />
      {/* le petit tertre d'où il observe, la pancarte à deux directions, l'escalier qui monte */}
      <Dalle x0={O2 + 1520} x1={O2 + 1950} y={0} h={40} />
      <Pancarte x={O2 + 1800} y={0} s={1.6 * pop(t, Q.FAIRE - 0.25, 0.3)} t={t} choix={t > Q.FAIRE ? 1 : 0} />
      {t > Q.FAIRE - 0.3 ? Array.from({length: 7}).map((_, k) => <Dalle key={k} x0={O2 + 1950 + 120 * k} x1={O2 + 2070 + 120 * k} y={-40 * (k + 1)} h={40} />) : null}
    </g>
  );
};

const S3: React.FC<{t: number}> = ({t}) => {
  if (t < Q.TOI1 - 0.3 || t >= T_S4) return null;
  const cercle = eOut(prog(t, Q.TOI1 + 0.05, 0.6)) * (1 - prog(t, Q.DOUTE - 0.5, 0.15));
  const chemins = win(t, Q.DOUTE - 0.5, Q.MEME2 - 0.1, 0.15, 0.1);
  const pince = win(t, Q.TES - 0.1, Q.CHANGER - 0.2, 0.06, 0.06);
  const route = (d: number) => `M${O3 + d * 40} 0 L${O3 + d * 760} -560 L${O3 + d * 900} -560 L${O3 + d * 170} 0 Z`;
  return (
    <g>
      {/* il est seul : le cercle lumineux se dessine autour de lui */}
      <CercleLumiere x={O3} y={0} r={260} p={cercle} t={t} />
      {/* « même si t'as douté » : deux chemins */}
      {chemins > 0.01 ? (
        <g opacity={chemins}>
          {[-1, 1].map((d) => <path key={d} d={route(d)} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} />)}
          {[-1, 1].map((d) => <path key={'p' + d} d={`M${O3 + d * 105} -20 L${O3 + d * 830} -540`} stroke={COUL.blanc} strokeWidth={4} strokeDasharray="30 26" {...T} />)}
          <Questions x={O3 + 4} y={-300} t={t} op={1} />
        </g>
      ) : null}
      {/* « même si t'es tombé » : le trou */}
      {t > Q.MEME2 - 0.4 && t < Q.QUE_DUR ? (
        <g>
          <Dalle x0={O3 + 200} x1={O3 + 560} y={0} h={40} />
          <Dalle x0={O3 + 980} x1={O3 + 1400} y={0} h={40} />
          <ellipse cx={O3 + 770} cy={10} rx={210} ry={40} fill={COUL.encre} stroke={COUL.blanc} strokeWidth={4} {...T} />
          {[0, 1, 2, 3].map((k) => <ellipse key={k} cx={O3 + 770} cy={240 + 300 * k} rx={190 - 30 * k} ry={34 - 5 * k} fill="none" stroke={COUL.grisF} strokeWidth={4} {...T} />)}
        </g>
      ) : null}
      {/* « que c'est DUR » : l'énorme bloc */}
      {t > Q.QUE_DUR - 0.3 && t < Q.ECOUTE + 0.2 ? <g><Dalle x0={O3 + 1500} x1={O3 + 2700} y={0} h={40} /><Bloc x={O3 + 2280} y={0} w={420} h={620} t={t} pousse={t > Q.QUE_DUR - 0.12 && t < Q.ECOUTE - 0.1 ? 1 : 0} /></g> : null}
      {/* « t'es à ÇA » : la main, le mince rayon doré entre les doigts */}
      <MainPince x={O3 + 2900} y={-1600} s={1.1 * pince} t={t} ecart={lerp(70, 16, eOut(prog(t, Q.CA - 0.12, 0.25)))} rayon={eOut(prog(t, Q.CA - 0.08, 0.2))} />
      {/* « de tout changer » : le mur immense, la petite fissure ; il s'ouvre */}
      {t > Q.CHANGER - 0.5 ? (
        <g>
          <Dalle x0={O3 + 2700} x1={O3 + 4500} y={0} h={40} />
          <Mur x={O3 + 3600} y={0} w={1300} h={1500} ouvre={eInOut(prog(t, Q.PUTAIN1 - 0.1, 0.35))} fissure={eOut(prog(t, Q.CHANGER - 0.25, 0.25))} lumiere={eOut(prog(t, Q.CHANGER, 0.3))} t={t} />
        </g>
      ) : null}
    </g>
  );
};

const S4: React.FC<{t: number}> = ({t}) => {
  if (t < Q.JESAIS - 0.3 || t > Q.REGARDE + 0.1) return null;
  const cpt = 5 + eInOut(prog(t, Q.EFFORT2 - 0.13, 0.12)) + eInOut(prog(t, Q.COMPTE - 0.13, 0.12)); // les rouleaux tournent
  const v = version(t);
  const fusion = prog(t, T_FUSION, 0.45);
  const ped = pop(t, Q.JUSQUA - 0.15, 0.3);
  return (
    <g>
      <Dalle x0={O4 - 400} x1={O4 + 160} y={0} h={34} />
      {/* la cible, immense, au loin : sur « objectifs », une flèche s'y plante en plein centre */}
      <Objectif x={CIBLE.x} y={CIBLE.y} s={t < Q.CHAQUE2 - 0.14 ? 1 : 0} t={t} tFleche={Q.OBJECTIFS} />
      {/* les plateformes : elles apparaissent, puis s'allument quand il pose le pied dessus */}
      {SAUTS.map((p, k) => {
        const app = pop(t, p.t - 0.55, 0.3);
        if (app <= 0.01) return null;
        const allumee = t >= p.t;
        const fin = k === SAUTS.length - 1;
        return (
          <g key={k} transform={`translate(${p.x} ${p.y}) scale(${app}) translate(${-p.x} ${-p.y})`}>
            <Dalle x0={p.x - 110} x1={p.x + 110 + (fin ? 2500 : 0)} y={p.y} h={34} allumee={allumee} t={t} />
          </g>
        );
      })}
      {/* le compteur d'efforts */}
      <Compteur x={CPT.x} y={CPT.y} s={1.15 * pop(t, Q.CHAQUE2 - 0.25, 0.3) * (1 - prog(t, Q.CHAQUE3, 0.2))} valeur={cpt} or={t > Q.COMPTE - 0.03} label="EFFORTS" t={t} />
      {/* les 3 cadres : blanc, contour doré, aura dorée */}
      <Portail x={O4 + 2000} y={-1100} w={300} h={440} col={COUL.blanc} s={pop(t, Q.CHAQUE3 - 0.35, 0.3)} t={t} />
      <Portail x={O4 + 2200} y={-1100} w={300} h={440} col={COUL.or} s={pop(t, Q.CHAQUE3 - 0.25, 0.3)} t={t} />
      <Portail x={O4 + 2400} y={-1100} w={300} h={440} col={COUL.or} s={pop(t, Q.CHAQUE3 - 0.15, 0.3)} t={t} />
      {/* la meilleure version de lui : entièrement dorée, sur son piédestal cannelé, posture assurée, sourire calme */}
      {t > Q.JUSQUA - 0.2 && ped > 0.01 ? (
        <g transform={`translate(${PIED} -1100) scale(${ped}) translate(${-PIED} 1100)`}>
          <rect x={PIED - 190} y={-1290} width={380} height={30} rx={6} fill="#141414" stroke={LUXE.orC} strokeWidth={2} {...NS} />
          <rect x={PIED - 160} y={-1260} width={320} height={130} fill="#111111" stroke={LUXE.orC} strokeWidth={1.6} {...NS} />
          {Array.from({length: 11}).map((_, k) => <path key={k} d={`M${PIED - 140 + 28 * k} -1250 V-1140`} stroke="rgba(243,226,179,0.45)" strokeWidth={1.2} {...NS} />)}
          <rect x={PIED - 200} y={-1130} width={400} height={30} rx={6} fill="#141414" stroke={LUXE.orC} strokeWidth={2} {...NS} />
          <path d={`M${PIED - 180} -1278 H${PIED + 180} M${PIED - 190} -1116 H${PIED + 190}`} stroke="rgba(243,226,179,0.5)" strokeWidth={1} {...NS} />
          <Reflet x={PIED - 160} y={-1260} w={320} h={130} t={t} periode={1.7} op={0.2} />
        </g>
      ) : null}
      {v.op > 0.01 ? <Bonhomme x={v.x} y={v.y} s={PS * v.s * Math.max(0.01, v.sc)} pose={v.marche ? marche(t) : P.fier} gold={1} id="version" glow={false} op={v.op} flip details motifs={1} expr={{joie: 0.7, t}} /> : null}
      {/* la fusion : des anneaux dorés qui s'élargissent depuis sa poitrine */}
      {[0, 1].map((k) => {
        const f2 = prog(t, T_FUSION + 0.08 * k, 0.45);
        return f2 > 0 && f2 < 1 ? <circle key={k} cx={O4 + 3060} cy={-1240} r={40 + 460 * eOut(f2)} fill="none" stroke="#FFF4D6" strokeWidth={k ? 1.2 : 2} opacity={0.7 * (1 - f2)} {...T} /> : null;
      })}
    </g>
  );
};

// la timeline géante (S5, puis on y revient à chaque « JOUR »)
const STL: React.FC<{t: number}> = ({t}) => {
  const vis = (t > Q.REGARDE + 0.45 && t < Q.JOUR1 + 0.62) || (t > Q.JOUR7 - 0.2 && t < Q.TU - 0.1) || (t > Q.JOUR14 - 0.24 && t < Q.TON - 0.08) || (t > Q.JOUR24 - 0.3 && t < Q.PENDANT + 0.02);
  if (!vis) return null;
  const n = (t0: number, t1: number) => pop(t, t0 - 0.03, 0.35) * (1 - prog(t, t1, 0.12));
  return (
    <g>
      <Timeline x0={TL.x0} x1={TL.x1} y={TL.y} etapes={ETAPES} px={pxTL(t)} t={t} mats={1 - win(t, Q.JOUR24 + 0.42, Q.TOIMEME + 0.1, 0.08, 0.1)} />
      <GrosChiffre x={J1} y={-1150} txt="1" taille={1000} s={n(Q.JOUR1, Q.JOUR1 + 0.5)} guilloche t={t} />
      <Reveil x={J7} y={-1050} s={2.6 * n(Q.JOUR7, Q.TU)} t={t} affiche="05:59" heure={5.98} />
      <GrosChiffre x={J14} y={-1150} txt="14" taille={900} s={n(Q.JOUR14, Q.TON)} guilloche t={t} />
      {/* « JOUR 24 » : le 24 du début revient, ses engrenages tournent, il est en or */}
      <Engrenages24 x={J24} y={-980} taille={700} s={n(Q.JOUR24, Q.PLUS2 - 0.12)} t={t} />
    </g>
  );
};

// S6 — jour 1 : les 3 portes
const PORTES = [D1 - 700, D1, D1 + 700];
const S6: React.FC<{t: number; hx: number}> = ({t, hx}) => {
  if (t < Q.JOUR1 + 0.5 || t > Q.JOUR7 - 0.1) return null;
  return (
    <g>
      <Dalle x0={D1 - 1800} x1={D1 + 1900} y={0} h={30} />
      {PORTES.map((px, k) => (
        <g key={k}>
          <Porte x={px} y={0} w={340} h={600} ouverte={t > Q.FAIS + 0.12 ? 0.3 + 0.7 * clamp((hx - (px - 260)) / 200) : 0.3} t={t + k * 0.7} />
          <IconePorte x={px} y={-720} s={0.8} k={k} t={t} />
        </g>
      ))}
      {/* porte 2 : le tabouret, le bureau, l'écran de montage */}
      <rect x={D1 - 110} y={-80} width={90} height={80} rx={8} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <Table x={D1 + 110} y={-150} w={220} />
      <EcranMontage x={D1 + 120} y={-150} s={0.55} t={t} />
      {/* porte 3 : le livre géant */}
      <LivreGeant x={D1 + 880} y={0} s={1.1} t={t} ouvert={1} feuillette={t > Q.REVISION - 0.1 && t < Q.TASPAS ? 1 : 0} />
      {/* les heures : des cadrans de montre, le chiffre roule jusqu'à sa valeur */}
      {[{x: PORTES[0], t0: Q.SPORT, v: 1, nom: 'SPORT'}, {x: D1 - 60, t0: Q.PROJET, v: 1, nom: 'PROJET'}, {x: D1 + 560, t0: Q.REVISION, v: 2, nom: 'RÉVISION'}].map((c) => (
        <Compteur key={c.nom} x={c.x} y={-385} s={0.56 * pop(t, c.t0 - 0.04, 0.3)} valeur={c.v * eOut(prog(t, c.t0 - 0.02, 0.35))} chiffres={1} suffixe="H" label={c.nom} t={t} or={t > c.t0 + 0.3} />
      ))}
      {/* la course à travers les portes */}
      {t > Q.FAIS + 0.12 ? <Vitesse x={hx} y={0} t={t} op={1} /> : null}
    </g>
  );
};

// S7 — jour 7 : la chambre, puis la ville de nuit
const S7: React.FC<{t: number}> = ({t}) => {
  if (t < Q.TU - 0.3 || t > Q.JOUR14 - 0.1) return null;
  return (
    <g>
      <Dalle x0={D7 - 1300} x1={D7 + 900} y={0} h={30} />
      <Lit x={D7 - 300} y={0} s={1} couverture={1} t={t} />
      <Table x={D7 - 750} y={-150} w={200} />
      <Reveil x={D7 - 750} y={-150 - 0.6 * PIED_REVEIL} s={0.6} t={t} sonne={t > Q.REVEIL - 0.08 && t < Q.PERSONNE ? 1 : 0} heure={t < Q.REVEIL - 0.08 ? 5.98 : 6} affiche={t < Q.REVEIL - 0.08 ? '05:59' : '06:00'} />
      {/* la fenêtre de la chambre : cadre mouluré, croisillons, appui, la nuit dehors (étoiles qui scintillent) */}
      <rect x={D7 + 362} y={-778} width={336} height={396} rx={12} fill="#141210" stroke={LUXE.creme} strokeWidth={2} {...NS} />
      <rect x={D7 + 380} y={-760} width={300} height={360} rx={6} fill="#05070C" stroke="rgba(237,232,220,0.5)" strokeWidth={1.2} {...NS} />
      {Array.from({length: 9}).map((_, k) => <path key={k} d={etoile4(D7 + 400 + rnd(k * 5 + 1) * 260, -740 + rnd(k * 3 + 2) * 320, 4 + 3 * rnd(k))} fill={LUXE.creme} opacity={0.3 + 0.5 * Math.max(0, Math.sin(t * 2.5 + k * 1.7))} />)}
      <path d={`M${D7 + 530} -760 V-400 M${D7 + 380} -580 H${D7 + 680}`} stroke={LUXE.creme} strokeWidth={2.4} {...NS} />
      <rect x={D7 + 350} y={-382} width={360} height={18} rx={4} fill="#141210" stroke={LUXE.creme} strokeWidth={1.6} {...NS} />
      <Ville x={D7 + 4000} y={0} s={1} allume={t > Q.TOI3 - 0.02 ? 1 : 0} t={t} />
    </g>
  );
};

// S8 — jour 14 : le miroir, le bulletin, le téléphone-fusée, les 3 résultats
const NOTIFS_VUES = [
  {t: Q.VUES - 0.12, txt: '+1 200 VUES', ico: 'vue' as const}, {t: Q.VUES + 0.12, txt: '+8 400 VUES', ico: 'vue' as const},
  {t: Q.DECOLLENT - 0.34, txt: '+340 ABONNÉS', ico: 'abo' as const}, {t: Q.DECOLLENT - 0.16, txt: '+120K VUES', ico: 'vue' as const},
  {t: Q.DECOLLENT - 0.02, txt: '+12K J\'AIME', ico: 'coeur' as const},
].sort((a, b) => a.t - b.t);
const vuesTxt = (n: number) => (n >= 1e6 ? '1M' : n >= 1e4 ? `${Math.round(n / 1000)}K` : n >= 1000 ? `${(n / 1000).toFixed(1)}K` : `${Math.round(n)}`);
const S8: React.FC<{t: number}> = ({t}) => {
  if (t < Q.TON - 0.3 || t > Q.JOUR24 - 0.1) return null;
  const telS = t < Q.DECOLLENT + 0.04 ? pop(t, Q.VUES - 0.42, 0.3) : 1 - prog(t, Q.DECOLLENT + 0.04, 0.1);
  const vues = 120 + (1e6 - 120) * Math.pow(prog(t, Q.VUES - 0.25, Q.DECOLLENT - Q.VUES + 0.2), 3);
  const fy = fuseeY(t);
  return (
    <g>
      <Dalle x0={D14 - 1100} x1={D14 + 5400} y={0} h={30} />
      {/* le miroir : son reflet est plus grand, plus droit, au contour doré */}
      <path d={`M${D14 - 130} 0 L${D14} -50 L${D14 + 130} 0`} fill="none" stroke={COUL.blanc} strokeWidth={4} {...T} />
      <Miroir x={D14} y={-40} w={420} h={660} id={`miroir${FID}`} t={t}>
        <Bonhomme x={D14 + 40} y={-52} s={PS * 1.12} pose={P.fier} flip id="reflet" glow={false} rim={COUL.or} gold={0.5} details motifs={1} expr={{coin: 1, t}} />
      </Miroir>
      {/* le bulletin : le 8 barré devient 16, la courbe monte */}
      <Bulletin x={D14 + 1650} y={-560} s={1.1} p={prog(t, Q.NOTES - 0.12, Q.REMONTENT + 0.45 - Q.NOTES + 0.12)} t={t} />
      {/* le téléphone : le compteur de vues roule, les notifications poppent et s'empilent… */}
      <Smartphone x={D14 + 3250} y={-430} s={1.05 * telS} t={t} mode="vues" vues={vues} likes={vues * 0.12} notifs={NOTIFS_VUES} />
      {/* … et il devient une fusée qui décolle */}
      {t > Q.DECOLLENT + 0.04 && t < Q.ETLA ? (
        <g>
          {Array.from({length: 7}).map((_, k) => {
            const te = Q.DECOLLENT + 0.1 + 0.045 * k, a2 = t - te;
            if (a2 < 0 || a2 > 0.55) return null;
            return <circle key={k} cx={D14 + 3250 + 30 * Math.sin(k * 2.1)} cy={fuseeY(te) + 150} r={30 + 80 * a2} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} opacity={1 - a2 / 0.55} {...T} />;
          })}
          <Fusee x={D14 + 3250} y={fy} s={1.8 * pop(t, Q.DECOLLENT + 0.04, 0.25)} t={t} feu={1} />
        </g>
      ) : null}
      {/* les 3 résultats flottent autour de lui */}
      {t > Q.ETLA - 0.2 ? [0, 1, 2].map((k) => {
        const an = (t - Q.ETLA) * 1.7 + (k * Math.PI * 2) / 3;
        const sc = pop(t, Q.ETLA - 0.1 + 0.1 * k, 0.35) * (0.85 + 0.15 * Math.sin(an));
        return (
          <g key={k} transform={`translate(${D14 + 4500 + Math.cos(an) * 430} ${-200 + Math.sin(an) * 100}) scale(${sc})`}>
            {k === 0 ? (
              <g>
                <ellipse rx={62} ry={92} fill="#121212" stroke={LUXE.orC} strokeWidth={2} {...NS} />
                <ellipse rx={54} ry={84} fill="none" stroke="rgba(243,226,179,0.45)" strokeWidth={1} {...NS} />
                <circle cy={-34} r={20} fill={urlOr()} stroke="#5A4418" strokeWidth={1} {...NS} />
                <rect x={-18} y={-12} width={36} height={66} rx={18} fill={urlOr()} stroke="#5A4418" strokeWidth={1} {...NS} />
              </g>
            ) : k === 1 ? (
              <g>
                <rect x={-62} y={-80} width={124} height={160} rx={10} fill="#E4DDCD" stroke="#1A1714" strokeWidth={1.5} {...NS} />
                {[0, 1, 2].map((j) => <path key={j} d={`M-44 ${-56 + 16 * j} H40`} stroke="rgba(60,50,40,0.4)" strokeWidth={1} {...NS} />)}
                <TexteGrave x={0} y={50} txt="16" taille={78} or />
              </g>
            ) : (
              <g><Fusee x={0} y={-10} s={0.62} t={t} feu={1} /><TexteGrave x={0} y={112} txt="1M" taille={60} or /></g>
            )}
          </g>
        );
      }) : null}
    </g>
  );
};

// S9 — jour 24 : +70H, les vignettes qui fusionnent en lui
const S9: React.FC<{t: number}> = ({t}) => {
  if (t < Q.JOUR24 - 0.3 || t > Q.PENDANT) return null;
  const n = 70 * eOut(prog(t, Q.PLUS2, Q.SOIXANTE + 0.3 - Q.PLUS2));
  return (
    <g>
      <Compteur x={HJ24} y={-1150} s={2.3 * pop(t, Q.PLUS2 - 0.04, 0.3) * (1 - prog(t, Q.INVESTIES - 0.02, 0.14))} valeur={n} prefixe="+" suffixe="H" label="HEURES" or t={t} taille={64} />
      {VIGN.map((v, k) => {
        const app = pop(t, Q.PLUS2 + 0.15 + 0.05 * k, 0.3);
        const f = eInOut(prog(t, v.tf, 0.2));
        if (app <= 0.01 || f >= 1) return null;
        const x = lerp(HJ24 + Math.cos(v.an) * 540, HJ24, f), y = lerp(-320 + Math.sin(v.an) * 340, -120, f);
        return <Vignette key={k} x={x} y={y} s={0.95 * app * (1 - f)} k={k} t={t} />;
      })}
      {VIGN.map((v, k) => {
        const p = prog(t, v.tf + 0.2, 0.3);
        return p > 0 && p < 1 ? <circle key={'r' + k} cx={HJ24} cy={-130} r={30 + 220 * eOut(p)} fill="none" stroke="#FFF4D6" strokeWidth={1.6} opacity={0.7 * (1 - p)} {...T} /> : null;
      })}
    </g>
  );
};

// S10 — le final : le calendrier du 1er janvier et les feux, les « résolutions », le post des résultats
const PAGES_NOUVEL: PageEph[] = [{n: '29', h: 'DÉCEMBRE', jour: 'MARDI'}, {n: '30', h: 'DÉCEMBRE', jour: 'MERCREDI'}, {n: '31', h: 'DÉCEMBRE', jour: 'JEUDI', col: COUL.rouge}, {n: '01.01', n2: '2027', h: 'JANVIER', jour: 'VENDREDI', annee: '2027'}];
const FEUX = [
  {t0: Q.PREMIER - 0.05, x: F + 4300, y: -1500, col: COUL.blanc}, {t0: Q.PREMIER + 0.15, x: F + 5600, y: -1750, col: COUL.teal},
  {t0: Q.JANVIER, x: F + 4700, y: -1900, col: COUL.or}, {t0: Q.JANVIER + 0.2, x: F + 5350, y: -1450, col: COUL.rose},
  {t0: Q.AN2027B, x: F + 4950, y: -1800, col: COUL.or}, {t0: Q.AN2027B + 0.25, x: F + 4250, y: -1950, col: COUL.teal},
  {t0: Q.AN2027B + 0.45, x: F + 5700, y: -2000, col: COUL.blanc}, {t0: Q.AN2027B + 0.65, x: F + 4600, y: -1600, col: COUL.rose},
  {t0: Q.AN2027B + 0.8, x: F + 5250, y: -2150, col: COUL.or},
];
const RESOL = [F + 7550, F + 8000, F + 8450];
const vuesFinal = (t: number) => 1e6 * eOut(prog(t, Q.RESULTATS, 0.75)); // 0 → 1M sur « RÉSULTATS »
const likes = (t: number) => (t < Q.PUBLIERAS ? 0 : 3000 * prog(t, Q.PUBLIERAS, 0.6) + 1237000 * eOut(prog(t, Q.RESULTATS - 0.05, 0.8)));
const S10: React.FC<{t: number}> = ({t}) => {
  if (t < Q.ALORS - 0.1) return null;
  const pile = Math.floor(16 * clamp((t - (Q.AUTRES2 - 0.2)) / 1.5));
  return (
    <g>
      {t < Q.PREMIER ? <Dalle x0={F - 1200} x1={F + 3400} y={0} h={30} /> : null}
      {/* « le premier janvier 2027 » : les pages de décembre se retournent, feux d'artifice */}
      {t > Q.PREMIER - 0.3 && t < Q.AUTRES2 ? (
        <g>
          <Dalle x0={F + 3700} x1={F + 6300} y={0} h={30} />
          {FEUX.map((f, k) => <FeuArtifice key={k} x={f.x} y={f.y} t={t} t0={f.t0} col={f.col} s={1.3} />)}
          <Ephemeride x={F + 4950} y={0} s={1} t={t} pages={PAGES_NOUVEL} t0={Q.PREMIER - 0.1} dt={0.2} />
        </g>
      ) : null}
      {/* « les autres écriront leurs résolutions… » */}
      {t > Q.AUTRES2 - 0.5 && t < Q.TOI4 ? (
        <g>
          <Dalle x0={F + 6900} x1={F + 9400} y={0} h={30} />
          {RESOL.map((x, k) => (
            <g key={k}>
              <rect x={x - 70} y={-80} width={90} height={80} rx={8} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
              <Table x={x + 170} y={-150} w={220} />
              <Feuille x={x + 175} y={-150 - 0.42 * 140} s={0.42} rot={-6 + 4 * k} />
              <Bonhomme x={x} y={0} s={PS} pose={P.ecrit} fill={k === 1 ? COUL.teal : COUL.gris} id={`resol${k}`} glow={false} details expr={{miClos: 0.5, tristesse: 0.5, regardBas: 0.3, t}} />
              <Crayon x={x + 24} y={-181} s={1.1} rot={14} />
            </g>
          ))}
          {/* la pile de feuilles qui grossit */}
          {Array.from({length: pile}).map((_, j) => <rect key={j} x={F + 8850 - 110 + 14 * Math.sin(j * 2.3)} y={-14 - 13 * j} width={220} height={13} rx={3} fill="#E4DDCD" stroke="#1A1714" strokeWidth={1.4} {...NS} />)}
          {[0, 1, 2].map((k) => {
            const p = prog(t, Q.ECRIRONT + 0.25 * k, 0.5);
            return p > 0 && p < 1 ? <Feuille key={k} x={F + 8850 + 160 * Math.sin(k * 2 + p * 4)} y={lerp(-1100, -60 - 13 * pile, p)} s={0.45} rot={200 * p + 40 * k} /> : null;
          })}
        </g>
      ) : null}
      {/* « toi, tu publieras tes RÉSULTATS ! » : le post et ses 3 victoires, les likes explosent */}
      {t > Q.TOI4 - 0.3 ? (
        <g>
          <Dalle x0={F + 10300} x1={F + 12400} y={0} h={30} />
          <Post x={POST.x} y={POST.y} s={pop(t, Q.TOI4 + 0.1, 0.4)} t={t} likes={likes(t)} vues={vuesFinal(t)} txtVues={vuesTxt(vuesFinal(t))} />
          {Array.from({length: 14}).map((_, k) => {
            const p = prog(t, Q.RESULTATS + 0.04 * k, 0.9);
            if (p <= 0 || p >= 1) return null;
            const cote = k % 2 ? 1 : -1, an = -Math.PI / 2 + cote * (0.75 + 0.5 * rnd(k + 300));
            return <Coeur key={k} x={POST.x - 170 + Math.cos(an) * 720 * eOut(p)} y={POST.y + 330 + Math.sin(an) * 760 * eOut(p)} s={0.7 + 0.5 * rnd(k + 9)} op={1 - p * p} />;
          })}
        </g>
      ) : null}
    </g>
  );
};

// ═══ LE PREMIER PLAN (par-dessus le personnage) ═══
const Devant: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  // ce qu'il tient dans la main
  let tenu: React.ReactNode = null;
  if (h.tient && (h.op ?? 1) > 0.01) {
    const m = mainDe(h.pose.la), sx = h.flip ? -1 : 1;
    const x = h.x + sx * m.x, y = h.y + m.y;
    const fin = t > Q.RESULTATS - 0.7;
    tenu = h.tient === 'haltere' ? <Haltere x={x} y={y} s={0.6} effort={h.effort ?? 0} t={t} /> : (
      <g>
        <Telephone x={x + sx * 8} y={y - 6} s={0.42} rot={sx * 10} lum={fin ? 0 : 1} t={t} />
        {fin ? <g transform={`rotate(${sx * 10} ${x + sx * 8} ${y - 6})`}><TexteGrave x={x + sx * 8} y={y} txt={vuesTxt(vuesFinal(t))} taille={13} or /></g> : null}
      </g>
    );
  }
  const jete = prog(t, Q.FAIS - 0.12, 0.6);
  const mb = mainDe(P.telBas.la);
  return (
    <g>
      {tenu}
      {/* il dort : la couverture par-dessus lui, les « Z » */}
      {t < Q.PLUS - 0.08 ? (
        <g>
          <path d={`M${O1 - 100} -70 L${O1 - 90} -112 Q${O1 + 60} ${-146 + 3 * Math.sin(t * 1.6)} ${O1 + 246} -108 L${O1 + 250} -70 Z`} fill="#2C6E76" stroke="#0E2E32" strokeWidth={1.5} {...NS} />
          {Array.from({length: 9}).map((_, k) => <path key={k} d={`M${O1 - 80 + 36 * k} -76 l22 -34`} stroke="#9FD6DC" strokeWidth={0.9} strokeDasharray="5 4" opacity={0.5} {...NS} />)}
          {t < Q.REVEILLE + 0.42 ? [0, 1, 2].map((k) => <text key={k} x={O1 - 150 + 40 * k + 10 * Math.sin(t * 3 + k)} y={-200 - 40 * k - 10 * ((t * 1.5 + k * 0.3) % 1)} fontFamily="Anton" fontSize={38 + 12 * k} fill={LUXE.creme} filter={urlOmbreTexte()}>Z</text>) : null}
        </g>
      ) : null}
      {/* jour 1 : le lit au premier plan qui l'appelle (« Zzz »), le téléphone jeté */}
      {t > Q.TASPAS - 0.4 && t < Q.MAIS2 ? (
        <g>
          <Lit x={D1 - 1100} y={120} s={1.7} couverture={1} t={t} />
          <Bulle x={D1 - 940} y={-520} s={1.4 * pop(t, Q.TASPAS - 0.1, 0.35)} txt="Zzz" w={210} queue={-1} />
        </g>
      ) : null}
      {jete > 0 && jete < 1 ? <Telephone x={D1 - 300 + mb.x - 900 * jete} y={ASSIS + mb.y - 700 * jete + 1500 * jete * jete} s={0.42} rot={-720 * jete} lum={0} /> : null}
      {/* jour 7 : la lumière dorée qui naît dans sa poitrine */}
      {t > Q.SENS - 0.47 && t < Q.JOUR14 - 0.18 ? (() => {
        const p = eOut(prog(t, Q.SENS - 0.45, 0.3));
        const cx = D7 + 200, cy = -124;
        return (
          <g opacity={p}>
            {Array.from({length: 8}).map((_, k) => {
              const an = (k / 8) * Math.PI * 2 + t * 0.8;
              return <path key={k} d={`M${cx + Math.cos(an) * 30} ${cy + Math.sin(an) * 30} L${cx + Math.cos(an) * (52 + 10 * Math.sin(t * 8 + k))} ${cy + Math.sin(an) * (52 + 10 * Math.sin(t * 8 + k))}`} stroke={COUL.or} strokeWidth={4} {...T} />;
            })}
            <path d={etoile4(cx, cy, 24 * p)} fill={COUL.or} stroke={COUL.encre} strokeWidth={3} {...T} />
          </g>
        );
      })() : null}
      {/* « SCROLLAIENT » : ceux qui scrollent, assis, les yeux en spirale, éclairés par leur écran (le héros doré passe derrière eux) */}
      {t > Q.PENDANT - 0.05 && t < Q.ALORS + 0.05 ? (
        <g>
          <Dalle x0={SCR - 950} x1={SCR + 950} y={-70} h={26} />
          {[-600, -200, 200, 600].map((dx, k) => {
            const la: [number, number] = [60 + 5 * Math.sin(t * 13 + k), 100];
            const m = mainDe(la);
            return (
              <g key={k}>
                <Bonhomme x={SCR + dx} y={0} s={PS} pose={{...P.telAssis, la}} fill={k === 2 ? COUL.teal : COUL.gris} id={`scroll${k}`} glow={false} details expr={{spirale: 1, t: t + k}} />
                <Telephone x={SCR + dx + m.x + 8} y={m.y - 6} s={0.42} rot={10} lum={1} t={t + k} />
              </g>
            );
          })}
        </g>
      ) : null}
    </g>
  );
};

// ═══ PAR-DESSUS TOUT, EN COORDONNÉES D'ÉCRAN ═══
const Ecran: React.FC<{cam: CamState; children: React.ReactNode}> = ({cam, children}) => (
  <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z}) rotate(${-cam.rot}) translate(-540 -960)`}>{children}</g>
);
// ═══ LES FLASHS (recette de la capture des téléphones 10K€ : voir lumiere.tsx et REGLES_VISUEL.md) ═══
// centre = le sujet (dans le décor) ; rayon = taille du halo à l'écran (250–750 px). Quand le plan change,
// la lumière suit le sujet dans le plan suivant (elle finit de décroître sur lui).
const mainTel = mainDe(P.telHaut.la);
const FLASHS_R: FlashR[] = [
  {t0: Q.PUTAIN1, centre: (t) => (t < T_S4 ? {x: O3 + 3600, y: -470} : {x: O4 + 5, y: -195}), rayon: (t) => (t < T_S4 ? 700 : 380)},
  {t0: T_FUSION, centre: () => ({x: O4 + 3065, y: -1240}), rayon: () => 750}, // la fusion : la lumière la plus intense
  {t0: Q.PUTAIN3, centre: (t) => (t < Q.JOUR24 - 0.23 ? {x: D14 + 4500, y: -170} : {x: heros(t).x, y: -170}), rayon: (t) => (t < Q.JOUR24 - 0.23 ? 650 : 420)},
  {t0: Q.RESULTATS, centre: (t) => (t < T_CLIN ? {x: POST.x, y: POST.y} : {x: F + 11000 + mainTel.x + 8, y: mainTel.y - 6}), rayon: (t) => (t < T_CLIN ? 720 : 420)},
];
const GOS = [{x: 250, y: 640, q: 1}, {x: 790, y: 700, q: -1}, {x: 190, y: 920, q: 1}, {x: 810, y: 960, q: -1}, {x: 270, y: 1190, q: 1}, {x: 540, y: 560, q: 1}];
const BRIS = {x: 590, y: 900}; // le point d'impact du 24 sur la vitre (à l'écran)
const Surimpression: React.FC<{t: number}> = ({t}) => {
  const dx = 16 * Math.sin(t * 10), fs = pop(t, Q.COMMENTAIRE - 0.05, 0.3);
  return (
    <g>
      {/* « VINGT-QUATRE » : le 24, fait d'engrenages qui tournent, jaillit du fond, frappe l'écran et le brise, puis retombe */}
      {t > T_IMPACT24 - 0.17 && t < Q.JOURS1 - 0.12 ? (() => {
        const a = t - T_IMPACT24;
        const vol = clamp((a + 0.17) / 0.17);
        const s = a < 0 ? 0.1 + 0.9 * Math.pow(vol, 2.4) : 1 - 0.06 * Math.sin(Math.PI * clamp(a / 0.12));
        const chute = Math.max(0, a - 0.25);
        return (
          <g>
            <g transform={`translate(0 ${6000 * chute * chute}) rotate(${(a < 0 ? -12 * (1 - vol) : 0) + 40 * chute} 540 930)`}>
              <Engrenages24 x={540} y={930} taille={900} s={s} t={t} vitesse={1.8} />
            </g>
            <Brisure cx={BRIS.x} cy={BRIS.y} t={t} t0={T_IMPACT24} fin={Q.JOURS1 - 0.12} />
          </g>
        );
      })() : null}
      {/* « écris en commentaire GO » : le champ, les bulles GO partout, la flèche vers l'icône commentaire de TikTok */}
      {t > Q.ECRIS - 0.04 && t < Q.PREMIER - 0.24 ? (
        <g>
          <ChampCommentaire x={540} y={1400} s={1.15 * pop(t, Q.ECRIS, 0.3)} t={t} t0={Q.GO - 0.06} />
          {GOS.map((g, k) => <Bulle key={k} x={g.x} y={g.y} s={1.25 * pop(t, Q.GO + 0.04 + 0.04 * k, 0.3)} txt="GO" w={170} col={COUL.or} queue={g.q} />)}
          {fs > 0.01 ? (
            <g transform={`translate(${815 + dx} 1290) scale(${fs})`} filter={urlOmbreTexte()}>
              <path d="M-115 -14 H40 V-38 L112 0 L40 38 V14 H-115 Z" fill="#141414" stroke={LUXE.orC} strokeWidth={2} {...NS} />
              <path d="M-105 -6 H48 V-24 L96 0 L48 24 V6 H-105 Z" fill="none" stroke="rgba(243,226,179,0.5)" strokeWidth={1} {...NS} />
              <Reflet x={-115} y={-38} w={227} h={76} t={t} periode={0.9} op={0.4} />
            </g>
          ) : null}
        </g>
      ) : null}
      {/* « Regarde. » : coupure nette, écran noir une demi-seconde */}
      {t > Q.REGARDE - 0.02 && t < Q.REGARDE + 0.5 ? <rect x={-300} y={-300} width={1680} height={2520} fill="#000000" /> : null}
    </g>
  );
};

// ═══ LA SCÈNE COMPLÈTE ═══
const dessinerHeros = (h: Etat) => {
  if ((h.op ?? 1) <= 0.01) return null;
  return (
    <g transform={`translate(${h.x} ${h.y}) rotate(${h.rot ?? 0})`}>
      <Bonhomme x={0} y={0} s={PS * (h.s ?? 1)} pose={h.pose} flip={h.flip} lean={h.lean} nod={h.nod} gold={h.gold} bob={h.bob} id="heros" expr={h.expr} doigts={h.doigts ?? 0} glow={false} rim={h.rim} aura={h.aura} op={h.op ?? 1}
        details motifs={h.motifs ?? ((h.gold ?? 0) > 0.01 ? 1 : 0)} />
    </g>
  );
};
// les points du fond qui s'allument en or : près du personnage doré, de sa meilleure version, des flashs
const lumieresPoussiere = (t: number, cam: CamState, h: Etat, fl: ReturnType<typeof flashEnCours>): LumierePoints[] => {
  const L: LumierePoints[] = [];
  const r = 230 + 110 * Math.min(cam.z, 3);
  const g = (h.gold ?? 0) + 0.35 * (h.aura ?? 0);
  if (g > 0.05 && (h.op ?? 1) > 0.05) L.push({...aLEcran(cam, h.x, h.y - 120 * (h.s ?? 1)), r, force: Math.min(1, 0.9 * g) * (h.op ?? 1)});
  const v = version(t);
  if (v.op > 0.01) L.push({...aLEcran(cam, v.x, v.y - 140 * v.s), r, force: 0.85 * v.op});
  if (fl) L.push({...aLEcran(cam, fl.c.x, fl.c.y), r: fl.r * 1.15, force: fl.e});
  return L;
};
export const Scene = (t: number, cam: CamState) => {
  const h = heros(t);
  const fl = flashEnCours(t, FLASHS_R);
  const rM = fl ? fl.r / cam.z : 0;
  const contenu = (cle: string) => (
    <g key={cle}>
      <S1 t={t} />
      <S2 t={t} />
      <S3 t={t} />
      <S4 t={t} />
      <STL t={t} />
      <S6 t={t} hx={h.x} />
      <S7 t={t} />
      <S8 t={t} />
      <S9 t={t} />
      <S10 t={t} />
      {dessinerHeros(h)}
      <Devant t={t} h={h} />
    </g>
  );
  return (
    <g filter={fl ? urlLum() : undefined}>
      <DefsLuxe />
      {fl ? <DefsFlash cam={cam} e={fl.e} cx={fl.c.x} cy={fl.c.y} rMonde={rM} /> : null}
      <Poussiere cam={cam} t={t} lumieres={lumieresPoussiere(t, cam, h, fl)} />
      {/* 1. le halo, derrière les objets */}
      {fl ? <Halo cx={fl.c.x} cy={fl.c.y} rMonde={rM} e={fl.e} /> : null}
      {/* 6. la lueur dorée sur les contours des objets proches de la lumière (les objets loin restent sombres) */}
      {fl ? <g mask={urlMasqueLueur()} opacity={fl.e}><g filter={urlLueur()}>{contenu('lueur')}</g></g> : null}
      {contenu('net')}
      {fl ? <g mask={urlMasqueLueur()} opacity={0.28 * fl.e} style={{mixBlendMode: 'screen'}}><g filter={urlLueur()}>{contenu('lueur2')}</g></g> : null}
      {/* 3–5. anneaux, rayons, particules */}
      {fl ? <Eclat cx={fl.c.x} cy={fl.c.y} z={cam.z} e={fl.e} t={t} t0={fl.f.t0} /> : null}
      <Ecran cam={cam}><Surimpression t={t} /></Ecran>
    </g>
  );
};

// ═══ LA CAMÉRA ═══
// tete(x, y, z) : la tête du personnage (debout, pieds en x, y) tombe en (540, sy) à l'écran, au zoom z
const tete = (x: number, y: number, z: number, sy = 1150, flip = false) => vise(x + (flip ? -5 : 5), y - 195, 540, sy, z);
const hx = (t: number) => heros(t).x;
const hy = (t: number) => heros(t).y;
const suit = (fx: Num, fy: Num, z: number) => ({x: fx, y: fy, z});
const CLES: Cle[] = [
  // ═ S1 — très gros plan sur le réveil qui sonne violemment ═
  K(0, vise(O1 - 1400, -112, 540, 1150, 3.1), -4),
  K(Q.REVEILLE + 0.2, vise(O1 - 1400, -112, 540, 1150, 3.45), 3, lin),
  // cut : il dort, bouche ouverte… ses yeux s'ouvrent d'un coup
  K(Q.REVEILLE + 0.21, vise(O1 - 175, -103, 540, 1150, 3.5), -2, net),
  K(Q.PLUS - 0.1, vise(O1 - 175, -103, 540, 1150, 3.9), 1, lin),
  // il bondit hors du lit
  K(Q.PLUS - 0.09, vise(O1 + 120, -150, 540, 1250, 1.45), -2, net),
  K(Q.PLUS + 0.3, vise(O1 + 300, -170, 540, 1250, 1.6), 0, EASE_MOVE),
  K(Q.VINGT - 0.04, vise(O1 + 330, -175, 540, 1250, 1.75), 0, lin),
  // « VINGT-QUATRE » : le 24 jaillit vers nous et brise l'écran ; derrière la vitre fêlée, son visage paniqué
  K(Q.VINGT + 0.1, tete(O1 + 330, 0, 2.6, 1260), 2, EASE_WHIP),
  K(Q.JOURS1 - 0.13, tete(O1 + 330, 0, 2.9, 1260), 1, lin),
  // « jours avant 2027 » : il court sur l'éphéméride, travelling latéral
  K(Q.JOURS1 - 0.12, suit((t) => hx(t) + 60, -500, 0.95), -2, net),
  K(Q.AN2027 - 0.04, suit((t) => hx(t) + 60, -500, 1.0), 0, lin),
  K(Q.AN2027 + 0.08, suit((t) => hx(t) + 40, -520, 1.2), 2, EASE_WHIP),
  K(Q.DECEMBRE - 0.3, suit((t) => hx(t) + 40, -520, 1.25), 1, lin),
  // ═ S2 — la foule grise : travelling latéral à travers le groupe ═
  K(Q.DECEMBRE - 0.07, vise(O2 - 900, -200, 540, 1300, 1.5), 2, EASE_WHIP),
  K(Q.MOIS - 0.02, vise(O2 - 350, -200, 540, 1300, 1.55), -1, lin),
  K(Q.MOIS + 0.12, suit((t) => fouleX(5, t) + 5, -195 - 190 / 2.6, 2.6), 2, EASE_WHIP),
  K(Q.TOUT - 0.05, suit((t) => fouleX(5, t) + 5, -195 - 190 / 2.7, 2.7), 1, lin),
  K(Q.TOUT + 0.1, vise(O2, -250, 540, 1300, 0.75), -2, EASE_WHIP),
  K(Q.ET1 - 0.06, vise(O2 + 250, -250, 540, 1300, 0.8), 1, lin),
  // « EXACTEMENT » : gros plan sur lui, le seul en blanc ; il pointe la caméra
  K(Q.ET1 + 0.02, tete(O2 + 1650, 0, 2.8, 1200), 2, EASE_WHIP),
  K(Q.EXACT - 0.06, tete(O2 + 1650, 0, 3.0, 1180), 0.5, lin),
  K(Q.EXACT + 0.06, tete(O2 + 1650, 0, 3.8, 1130), -2, EASE_WHIP),
  K(Q.CE - 0.12, tete(O2 + 1650, 0, 3.9, 1130), -1, lin),
  // « ce qu'il faut PAS faire » : la croix rouge s'écrase ; la pancarte ; il prend le chemin qui monte
  K(Q.CE + 0.02, vise(O2, -200, 540, 1250, 0.6), 1.5, EASE_WHIP),
  K(Q.PAS1 - 0.02, vise(O2 + 40, -200, 540, 1250, 0.63), 0, lin),
  K(Q.PAS1 + 0.08, vise(O2 + 60, -190, 540, 1250, 0.78), -2, EASE_WHIP),
  K(Q.FAIRE - 0.06, vise(O2 + 80, -190, 540, 1250, 0.8), -1, lin),
  K(Q.FAIRE + 0.08, vise(O2 + 1850, -330, 540, 1150, 1.05), 1, EASE_WHIP),
  K(Q.TOI1 - 0.22, vise(O2 + 2050, -420, 540, 1150, 1.25), 0, lin),
  // ═ S3 — « TOI » : seul au centre, le cercle de lumière ; la caméra tourne autour de lui ═
  K(Q.TOI1 - 0.04, vise(O3, -120, 540, 1250, 2.4), -6, EASE_WHIP),
  K(Q.BESOIN - 0.1, vise(O3, -140, 540, 1250, 2.2), 6, lin),
  K(Q.BESOIN + 0.04, tete(O3, 0, 4.2, 1120), 2, EASE_WHIP),
  K(Q.ANNEE - 0.1, tete(O3, 0, 4.3, 1120), 0, lin),
  K(Q.ANNEE + 0.06, vise(O3, -150, 540, 1300, 1.3), -8, EASE_WHIP),
  K(Q.DOUTE - 0.5, vise(O3, -150, 540, 1300, 1.35), 6, lin),
  // « même si t'as douté » : deux chemins
  K(Q.DOUTE - 0.38, vise(O3, -250, 540, 1250, 1.6), 0, EASE_WHIP),
  K(Q.MEME2 - 0.17, vise(O3, -250, 540, 1250, 1.75), 0, lin),
  // « même si t'es tombé » : il trébuche, tombe ; la caméra plonge avec lui
  K(Q.MEME2 - 0.02, vise(O3 + 560, -150, 540, 1200, 1.6), 2, EASE_WHIP),
  K(Q.MEME2 + 0.22, vise(O3 + 640, -150, 540, 1200, 1.7), 0, lin),
  K(Q.TOMBE - 0.1, suit(hx, (t) => hy(t) - 120, 1.9), 6, EASE_MOVE),
  K(Q.QUE_DUR - 0.14, suit(hx, (t) => hy(t) - 120, 2.0), 8, lin),
  // « que c'est DUR » : l'énorme bloc, les dents serrées
  K(Q.QUE_DUR - 0.02, vise(O3 + 2050, -300, 540, 1300, 1.25), -2, EASE_WHIP),
  K(Q.DUR - 0.05, vise(O3 + 2000, -300, 540, 1300, 1.3), 0, lin),
  K(Q.DUR + 0.06, vise(O3 + 2039, -170, 540, 1150, 4.0), 2, EASE_WHIP),
  K(Q.ECOUTE - 0.11, vise(O3 + 2039, -170, 540, 1150, 4.15), 1, lin),
  // « écoute-moi BIEN » : gros plan, regard fixe dans la caméra, zoom progressif
  K(Q.ECOUTE - 0.1, tete(O3 + 1800, 0, 3.2, 1120), 0, net),
  K(Q.BIEN - 0.04, tete(O3 + 1800, 0, 3.9, 1120), 0, lin),
  K(Q.BIEN + 0.06, tete(O3 + 1800, 0, 5.0, 1100), 0, EASE_WHIP),
  K(Q.TES - 0.14, tete(O3 + 1800, 0, 5.2, 1100), 0, lin),
  // « t'es à ÇA » : très gros plan sur la main
  K(Q.TES - 0.02, vise(O3 + 2900, -1600, 620, 1150, 1.25), -3, EASE_WHIP),
  K(Q.CA - 0.04, vise(O3 + 2900, -1600, 620, 1150, 1.4), 0, lin),
  K(Q.CA + 0.06, vise(O3 + 2900, -1600, 620, 1150, 2.2), 3, EASE_WHIP),
  K(Q.CHANGER - 0.26, vise(O3 + 2900, -1600, 620, 1150, 2.3), 2, lin),
  // « de tout changer PUTAIN ! » : le mur immense ; ses yeux s'illuminent ; le mur s'ouvre, on traverse la fissure
  K(Q.CHANGER - 0.14, vise(O3 + 3500, -600, 540, 1250, 0.75), -2, EASE_WHIP),
  K(Q.CHANGER + 0.08, tete(O3 + 3490, 0, 3.2, 1150), 0, EASE_WHIP),
  K(Q.PUTAIN1 - 0.14, tete(O3 + 3490, 0, 3.4, 1150), 0, lin),
  K(Q.PUTAIN1 - 0.02, vise(O3 + 3545, -420, 540, 1100, 1.2), 2, EASE_WHIP),
  K(T_S4 - 0.01, vise(O3 + 3525, -370, 540, 1120, 1.6), 0, EASE_MOVE),
  // ═ S4 — « ça paraît loin » : son visage impressionné, puis zoom arrière : l'objectif doré, si loin ═
  K(T_S4, tete(O4, 0, 3.0, 1150), -2, net),
  K(Q.LOIN - 0.42, tete(O4, 0, 3.25, 1150), 0, lin),
  K(Q.LOIN + 0.16, vise(O4, 0, 150, 1560, 0.4), 2, EASE_MOVE),
  K(Q.MAIS1 - 0.12, vise(O4, 0, 150, 1560, 0.41), 1, lin),
  // « chaque effort te rapproche » : les plateformes, travelling vertical
  K(Q.MAIS1 + 0.12, suit((t) => sautAt(t, false).x + 150, (t) => sautAt(t, false).y - 280, 1.25), -2, EASE_WHIP),
  K(Q.RAPPROCHE - 0.05, suit((t) => sautAt(t, false).x + 150, (t) => sautAt(t, false).y - 280, 1.3), 1, lin),
  K(Q.RAPPROCHE + 0.1, suit((t) => sautAt(t, false).x + 60, (t) => sautAt(t, false).y - 230, 1.7), 4, EASE_WHIP),
  K(Q.OBJECTIFS - 0.2, suit((t) => sautAt(t, false).x + 60, (t) => sautAt(t, false).y - 240, 1.75), 2, lin),
  // « de tes OBJECTIFS » : la cible, énorme ; la flèche s'y plante en plein centre, onde de choc
  K(Q.OBJECTIFS - 0.08, vise(CIBLE.x, CIBLE.y, 540, 1000, 0.62), -2, EASE_WHIP),
  K(Q.OBJECTIFS + 0.02, vise(CIBLE.x, CIBLE.y, 540, 1000, 0.64), 0, lin),
  K(Q.OBJECTIFS + 0.12, vise(CIBLE.x, CIBLE.y, 540, 1000, 0.74), 2, EASE_WHIP),
  K(Q.CHAQUE2 - 0.15, vise(CIBLE.x, CIBLE.y, 540, 1000, 0.79), 0, lin),
  // « chaque effort COMPTE » : le compteur, puis son visage concentré
  K(Q.CHAQUE2 - 0.14, vise(CPT.x, CPT.y, 540, 1000, 1.9), 2, EASE_WHIP),
  K(Q.COMPTE - 0.04, vise(CPT.x, CPT.y, 540, 1000, 2.05), 0, lin),
  K(Q.COMPTE + 0.08, vise(CPT.x, CPT.y, 540, 1000, 2.7), -2, EASE_WHIP),
  K(Q.COMPTE + 0.22, vise(CPT.x, CPT.y, 540, 1000, 2.75), -1, lin),
  K(Q.COMPTE + 0.4, tete(O4 + 1560, -1100, 3.4, 1150), 0, EASE_WHIP),
  K(Q.CHAQUE3 - 0.2, tete(O4 + 1560, -1100, 3.55, 1150), 1, lin),
  // « chaque effort te CHANGE » : il traverse les 3 cadres, la caméra traverse avec lui
  K(Q.CHAQUE3 - 0.06, suit((t) => hx(t) + 60, -1300, 1.6), -1, EASE_WHIP),
  K(Q.CHANGE - 0.06, suit((t) => hx(t) + 40, -1300, 1.85), 1, lin),
  K(Q.CHANGE + 0.06, tete(O4 + 2650, -1100, 3.6, 1150), 2, EASE_WHIP),
  K(Q.JUSQUA - 0.12, tete(O4 + 2650, -1100, 3.7, 1150), 0, lin),
  // « cette meilleure version de toi » : la silhouette dorée, au loin, en contre-plongée ; il est émerveillé
  K(Q.JUSQUA + 0.02, vise(O4 + 3080, -1300, 540, 1250, 0.8), -3, EASE_WHIP),
  K(Q.MEILLEURE - 0.1, vise(O4 + 3120, -1300, 540, 1250, 0.85), -2, lin),
  K(Q.MEILLEURE + 0.08, vise(PIED, -1260, 540, 1500, 1.9), -6, EASE_WHIP),
  K(Q.DETOI - 0.06, vise(PIED, -1270, 540, 1500, 2.05), -5, lin),
  K(Q.DETOI + 0.06, tete(O4 + 2650, -1100, 3.3, 1150), 2, EASE_WHIP),
  K(Q.CESOIT - 0.12, tete(O4 + 2650, -1100, 3.6, 1150), 1, lin),
  // « ce soit juste TOI PUTAIN ! » : ils marchent l'un vers l'autre ; ils fusionnent pile sur « PUTAIN » : la lumière
  // intense naît de la fusion, il devient doré, les motifs gravés se dessinent sur lui, étoiles dans les yeux ; zoom avant
  K(Q.CESOIT + 0.02, vise(O4 + 3000, -1300, 540, 1250, 1.05), -2, EASE_WHIP),
  K(Q.TOI2 - 0.1, vise(O4 + 3040, -1300, 540, 1250, 1.25), 2, lin),
  K(Q.TOI2 + 0.06, vise(O4 + 3060, -1215, 540, 1150, 2.3), 0, EASE_WHIP),
  K(T_FUSION - 0.04, vise(O4 + 3060, -1215, 540, 1150, 2.45), 0, lin),
  K(T_FUSION + 0.1, tete(O4 + 3060, -1100, 3.4, 1150), -3, EASE_WHIP),
  K(Q.REGARDE - 0.07, tete(O4 + 3060, -1100, 3.9, 1150), 0, lin),
  // ═ S5 — « Regarde. » : noir… puis il pointe la timeline ; zoom arrière : l'immense timeline à 4 étapes ═
  K(Q.REGARDE + 0.5, tete(TL.x0 - 150, -11, 1.7, 1150), 0, net),
  K(Q.JOUR1 + 0.02, vise(21675, -450, 540, 1150, 0.24), 0, EASE_MOVE),
  K(Q.JOUR1 + 0.2, vise(21600, -460, 540, 1150, 0.25), 0, lin),
  K(Q.JOUR1 + 0.45, vise(J1, -600, 540, 1150, 0.5), -2, EASE_WHIP),
  K(Q.JOUR1 + 0.59, vise(J1, -600, 540, 1150, 0.53), 0, lin),
  // ═ S6 — jour 1 : les 3 portes ═
  K(Q.JOUR1 + 0.6, vise(D1 - 250, -380, 540, 1150, 0.55), 2, net),
  K(Q.SPORT - 0.14, vise(D1 - 400, -380, 540, 1150, 0.6), 0, lin),
  K(Q.SPORT - 0.02, vise(D1 - 700, -290, 540, 1120, 1.36), -2, EASE_WHIP),
  K(Q.SPORT + 0.3, vise(D1 - 700, -290, 540, 1120, 1.44), 0, lin),
  K(Q.SPORT + 0.42, tete(D1 - 700, 0, 2.4, 1150), 2, EASE_WHIP),
  K(Q.UNE2 - 0.06, tete(D1 - 700, 0, 2.5, 1150), 1, lin),
  K(Q.UNE2 + 0.08, vise(D1, -290, 540, 1120, 1.36), -1, EASE_WHIP),
  K(Q.PROJET - 0.04, vise(D1, -290, 540, 1120, 1.46), 1, lin),
  K(Q.PROJET + 0.08, tete(D1 - 60, 0, 2.45, 1150), -1, EASE_WHIP),
  K(Q.DEUX - 0.33, tete(D1 - 60, 0, 2.55, 1150), 0, lin),
  K(Q.DEUX - 0.2, vise(D1 + 650, -290, 540, 1120, 1.3), 2, EASE_WHIP),
  K(Q.REVISION - 0.04, vise(D1 + 650, -290, 540, 1120, 1.42), 0, lin),
  K(Q.REVISION + 0.08, tete(D1 + 530, 0, 2.45, 1150), -2, EASE_WHIP),
  K(Q.TASPAS - 0.37, tete(D1 + 530, 0, 2.5, 1150), -1, lin),
  // « t'as pas envie… » : assis, téléphone en main ; le lit l'appelle au premier plan
  K(Q.TASPAS - 0.35, vise(D1 - 680, -320, 540, 1250, 0.74), 1, net),
  K(Q.MAIS2 - 0.07, vise(D1 - 620, -300, 540, 1250, 0.84), -1, lin),
  // « mais tu le FAIS putain » : la mâchoire serrée ; il jette le téléphone, se lève, traverse les 3 portes en courant
  K(Q.MAIS2 + 0.05, tete(D1 - 300, ASSIS, 3.4, 1150), 0, EASE_WHIP),
  K(Q.FAIS - 0.05, tete(D1 - 300, ASSIS, 3.6, 1150), 0, lin),
  K(Q.FAIS + 0.06, tete(D1 - 300, 0, 4.2, 1150), 2, EASE_WHIP),
  K(Q.FAIS + 0.11, tete(D1 - 300, 0, 4.25, 1150), 2, lin),
  K(Q.FAIS + 0.12, suit((t) => hx(t) + 280, -330, 0.9), -3, net),
  K(Q.JOUR7 - 0.16, suit((t) => hx(t) + 280, -330, 0.95), 2, lin),
  // ═ S7 — jour 7 : la timeline avance à 7, le réveil géant affiche 05:59 ═
  K(Q.JOUR7 - 0.15, vise(J1 + 450, -600, 540, 1150, 0.4), 0, net),
  K(Q.JOUR7 + 0.16, vise(J7, -650, 540, 1150, 0.5), 0, EASE_MOVE),
  K(Q.TU - 0.18, vise(J7, -680, 540, 1150, 0.58), 0, lin),
  // « tu te lèves avant ton réveil » : il est déjà debout ; le réveil sonne dans le vide ; son demi-sourire
  K(Q.TU - 0.17, vise(D7 + 20, -260, 540, 1200, 1.1), -2, net),
  K(Q.REVEIL - 0.2, vise(D7 + 60, -260, 540, 1200, 1.2), 1, lin),
  K(Q.REVEIL - 0.1, vise(D7 - 750, -224, 540, 1100, 2.4), 2, EASE_WHIP),
  K(Q.REVEIL + 0.1, vise(D7 - 750, -224, 540, 1100, 2.55), 0, lin),
  K(Q.REVEIL + 0.11, tete(D7 + 200, 0, 3.3, 1150, true), 0, net),
  K(Q.PERSONNE - 0.05, tete(D7 + 200, 0, 3.4, 1150, true), 0, lin),
  // « personne le voit… » : recul sur la ville de nuit, fenêtres éteintes
  K(Q.PERSONNE - 0.04, vise(D7 + 4185, -380, 540, 1000, 2.0), 0, net),
  K(Q.VOIT + 0.3, vise(D7 + 4000, -620, 540, 1150, 0.55), 0, EASE_MOVE),
  K(Q.TOI3 - 0.06, vise(D7 + 4000, -620, 540, 1150, 0.56), 0, lin),
  // « mais TOI, tu le sens » : sa fenêtre s'allume ; la lumière dorée se propage en lui ; il relève le menton
  K(Q.TOI3 + 0.16, vise(D7 + 4185, -380, 540, 1050, 1.5), 2, EASE_WHIP),
  K(Q.SENS - 0.48, vise(D7 + 4185, -380, 540, 1050, 1.6), 1, lin),
  K(Q.SENS - 0.47, vise(D7 + 200, -125, 540, 1150, 2.5), 0, net),
  K(Q.SENS - 0.06, vise(D7 + 200, -140, 540, 1150, 2.65), 0, lin),
  K(Q.SENS + 0.14, tete(D7 + 200, 0, 3.1, 1150, true), -1, EASE_MOVE),
  K(Q.JOUR14 - 0.19, tete(D7 + 200, 0, 3.2, 1150, true), 0, lin),
  // ═ S8 — jour 14 : énorme « 14 » ═
  K(Q.JOUR14 - 0.18, vise(J7 + 450, -600, 540, 1150, 0.4), 0, net),
  K(Q.JOUR14 + 0.14, vise(J14, -650, 540, 1150, 0.5), 0, EASE_MOVE),
  K(Q.TON - 0.15, vise(J14, -680, 540, 1150, 0.58), 0, lin),
  // « ton reflet change » : le miroir, le reflet au contour doré ; il le touche, bouche en « o »
  K(Q.TON - 0.14, vise(D14 - 200, -330, 540, 1150, 0.95), -2, net),
  K(Q.REFLET - 0.06, vise(D14 - 190, -330, 540, 1150, 1.0), 0, lin),
  K(Q.REFLET + 0.06, vise(D14 + 40, -230, 540, 1100, 2.2), 2, EASE_WHIP),
  K(Q.CHANGE14 - 0.12, vise(D14 + 40, -230, 540, 1100, 2.35), 1, lin),
  K(Q.CHANGE14 + 0.02, tete(D14 - 420, 0, 3.2, 1150), -1, EASE_WHIP),
  K(Q.NOTES - 0.33, tete(D14 - 420, 0, 3.35, 1150), 0, lin),
  // « tes notes remontent » : le bulletin, 8 → 16 ; il écarquille les yeux
  K(Q.NOTES - 0.2, vise(D14 + 1650, -560, 540, 1000, 1.15), 2, EASE_WHIP),
  K(Q.REMONTENT - 0.04, vise(D14 + 1650, -560, 540, 1000, 1.3), 0, lin),
  K(Q.REMONTENT + 0.08, vise(D14 + 1749, -494, 540, 1100, 1.7), 2, EASE_WHIP),
  K(Q.REMONTENT + 0.27, vise(D14 + 1749, -494, 540, 1100, 1.78), 1, lin),
  K(Q.REMONTENT + 0.28, tete(D14 + 1250, 0, 3.3, 1150), 0, net),
  K(Q.VUES - 0.38, tete(D14 + 1250, 0, 3.4, 1150), 0, lin),
  // « tes vues DÉCOLLENT » : le compteur de vues s'emballe, le téléphone devient une fusée ; on la suit vers le haut
  K(Q.VUES - 0.26, vise(D14 + 3250, -430, 540, 1000, 1.45), -2, EASE_WHIP),
  K(Q.DECOLLENT - 0.04, vise(D14 + 3250, -430, 540, 1000, 1.65), 0, lin),
  K(Q.DECOLLENT + 0.1, suit(D14 + 3250, (t) => fuseeY(t) - 100, 1.1), 2, EASE_WHIP),
  K(Q.ETLA - 0.32, suit(D14 + 3250, (t) => fuseeY(t) - 100, 1.0), 0, lin),
  K(Q.ETLA - 0.31, tete(D14 + 2950, 0, 3.0, 1150), 0, net),
  K(Q.ETLA - 0.12, tete(D14 + 2950, 0, 3.1, 1150), 0, lin),
  // « et là, tu comprends que ça MARCHE PUTAIN ! » : les 3 résultats autour de lui ; explosion de joie ; la caméra tourne
  K(Q.ETLA - 0.11, vise(D14 + 4500, -380, 540, 1150, 0.95), -6, net),
  K(Q.COMPRENDS, vise(D14 + 4500, -380, 540, 1150, 1.05), 6, lin),
  K(Q.COMPRENDS + 0.14, tete(D14 + 4500, 0, 2.6, 1150), 0, EASE_WHIP),
  K(Q.MARCHE - 0.04, tete(D14 + 4500, 0, 2.8, 1150), 0, lin),
  K(Q.MARCHE + 0.08, tete(D14 + 4500, 0, 3.6, 1150), 2, EASE_WHIP),
  K(Q.PUTAIN3 - 0.06, tete(D14 + 4500, 0, 3.7, 1150), 1, lin),
  K(Q.PUTAIN3 + 0.1, vise(D14 + 4500, -330, 540, 1150, 1.0), -10, EASE_WHIP),
  K(Q.JOUR24 - 0.24, vise(D14 + 4500, -330, 540, 1150, 1.15), 8, lin),
  // ═ S9 — jour 24 : il arrive au bout de la timeline, entièrement doré ═
  K(Q.JOUR24 - 0.23, suit((t) => hx(t) + 150, -450, 0.55), 0, net),
  K(Q.JOUR24 + 0.38, suit((t) => hx(t) + 60, -450, 0.68), 0, lin),
  K(Q.JOUR24 + 0.5, tete(HJ24, -11, 2.4, 1150), 0, EASE_WHIP),
  K(Q.PLUS2 - 0.02, tete(HJ24, -11, 2.6, 1150), 0, lin),
  // « plus de soixante-dix heures investies sur toi » : +70H, les vignettes de ses efforts fusionnent en lui
  K(Q.PLUS2 - 0.01, vise(HJ24, -650, 540, 1150, 0.62), 2, net),
  K(Q.SOIXANTE - 0.04, vise(HJ24, -650, 540, 1150, 0.66), 0, lin),
  K(Q.SOIXANTE + 0.08, vise(HJ24, -1150, 540, 900, 0.88), -2, EASE_WHIP),
  K(Q.HEURES + 0.05, vise(HJ24, -1150, 540, 900, 0.95), 0, lin),
  K(Q.INVESTIES + 0.05, vise(HJ24, -480, 540, 1150, 0.85), 4, EASE_WHIP),
  K(Q.SURTOI - 0.02, vise(HJ24, -450, 540, 1150, 0.98), -4, lin),
  K(Q.SURTOI + 0.1, tete(HJ24, -11, 2.3, 1150), 0, EASE_WHIP),
  K(Q.ETRE - 0.03, tete(HJ24, -11, 2.4, 1150), 0, lin),
  // « à être la meilleure version de toi-même » : contre-plongée, puis son visage calme, puis tout le chemin doré
  K(Q.ETRE - 0.02, vise(HJ24, -11, 540, 1560, 3.0), -8, net),
  K(Q.VERSION - 0.1, vise(HJ24, -11, 540, 1560, 3.2), -6, lin),
  K(Q.VERSION + 0.04, tete(HJ24, -11, 3.2, 1100), 0, EASE_WHIP),
  K(Q.TOIMEME + 0.05, tete(HJ24, -11, 3.6, 1100), 0, lin),
  K(Q.TOIMEME + 0.2, vise(HJ24 - 1900, -380, 540, 1150, 0.3), 0, EASE_WHIP),
  K(Q.PENDANT - 0.02, vise(HJ24 - 1800, -380, 540, 1150, 0.32), 0, lin),
  // « pendant que les autres SCROLLAIENT ! » : assis, les yeux en spirale ; la caméra tourne ; recul : le héros doré passe derrière
  K(Q.PENDANT - 0.01, vise(SCR, -260, 540, 1150, 1.0), 6, net),
  K(Q.AUTRES1 - 0.1, vise(SCR, -260, 540, 1150, 1.1), -6, lin),
  K(Q.AUTRES1 + 0.02, tete(SCR - 200, 0, 3.4, 1150), 0, EASE_WHIP),
  K(Q.SCROLL - 0.04, tete(SCR - 200, 0, 3.5, 1150), 0, lin),
  K(Q.SCROLL + 0.08, vise(SCR, -300, 540, 1150, 1.5), 8, EASE_WHIP),
  K(Q.ALORS - 0.03, vise(SCR, -300, 540, 1150, 0.72), -6, EASE_MOVE),
  // ═ S10 — « alors commence MAINTENANT ! » : il se tourne vers la caméra, la pointe, traverse l'écran en courant ═
  K(Q.ALORS - 0.02, tete(F, 0, 2.6, 1150), 0, net),
  K(Q.MAINTENANT - 0.04, tete(F, 0, 3.0, 1150), 0, lin),
  K(Q.MAINTENANT + 0.08, tete(F, 0, 3.9, 1150), -2, EASE_WHIP),
  K(Q.MAINTENANT + 0.17, tete(F, 0, 4.0, 1150), -2, lin),
  K(Q.MAINTENANT + 0.18, vise(F + 820, -260, 540, 1250, 1.0), 2, net),
  K(Q.ECRIS - 0.05, vise(F + 880, -260, 540, 1250, 1.05), -1, lin),
  // « écris en commentaire GO » : le champ de commentaire, GO s'écrit, des bulles GO partout
  K(Q.ECRIS - 0.04, vise(F + 2600, -250, 540, 1000, 1.3), 0, net),
  K(Q.PREMIER - 0.25, vise(F + 2600, -250, 540, 1000, 1.45), 2, lin),
  // « le premier janvier 2027 » : les pages de décembre se retournent, 01.01.2027, feux d'artifice
  K(Q.PREMIER - 0.24, vise(F + 4950, -620, 540, 1150, 0.7), -2, net),
  K(Q.AN2027B - 0.04, vise(F + 4980, -560, 540, 1150, 0.78), 0, lin),
  K(Q.AN2027B + 0.08, vise(F + 4950, -310, 540, 1100, 1.1), 2, EASE_WHIP),
  K(Q.AN2027B + 0.4, vise(F + 4950, -310, 540, 1100, 1.15), 1, lin),
  K(Q.AUTRES2 - 0.38, vise(F + 4950, -1500, 540, 1000, 0.6), -2, EASE_MOVE),
  // « les autres écriront leurs résolutions… » : crayon dans la bouche, regard perdu ; les feuilles s'empilent
  K(Q.AUTRES2 - 0.37, vise(F + 7700, -300, 540, 1200, 0.85), 2, net),
  K(Q.ECRIRONT - 0.06, vise(F + 8000, -300, 540, 1200, 0.9), 0, lin),
  K(Q.ECRIRONT + 0.06, tete(F + 8000, 0, 3.0, 1150), -2, EASE_WHIP),
  K(Q.RESOLUTIONS - 0.1, tete(F + 8000, 0, 3.1, 1150), -1, lin),
  K(Q.RESOLUTIONS + 0.06, vise(F + 8450, -450, 540, 1250, 0.7), 2, EASE_WHIP),
  K(Q.TOI4 - 0.14, vise(F + 8450, -450, 540, 1250, 0.76), -1, lin),
  // « toi, tu publieras tes RÉSULTATS ! » : il publie, grand sourire fier ; le post ; les likes explosent ; clin d'œil ; flash
  K(Q.TOI4 - 0.13, tete(F + 11000, 0, 2.6, 1150), 0, net),
  K(Q.PUBLIERAS - 0.22, tete(F + 11000, 0, 2.8, 1150), 0, lin),
  K(Q.PUBLIERAS - 0.08, vise(POST.x, POST.y + 20, 540, 1150, 1.12), -2, EASE_WHIP),
  K(Q.RESULTATS - 0.04, vise(POST.x, POST.y + 20, 540, 1150, 1.18), 0, lin),
  K(Q.RESULTATS + 0.08, vise(POST.x, POST.y + 20, 540, 1150, 1.25), 2, EASE_WHIP),
  K(T_CLIN - 0.01, vise(POST.x, POST.y + 20, 540, 1150, 1.3), 1, lin),
  // le clin d'œil, téléphone en main, dans la lumière qui décroît ; puis cut sec sur le réveil (la boucle)
  K(T_CLIN, vise(F + 11035, -185, 540, 1150, 2.4), 0, net),
  K(DUREE + 1, vise(F + 11035, -185, 540, 1150, 2.9), 0, lin),
];
export const camera = camCles(CLES);

// ═══ LES IMPACTS ═══
export const SECOUSSES: Secousse[] = [
  [0.02, 10], [Q.REVEILLE, 14], [Q.REVEILLE + 0.42, 8], [T_IMPACT24, 22], [Q.EXACT, 10], [Q.PAS1, 14], [Q.TOI1, 10], [Q.BESOIN, 8],
  [Q.DUR, 10], [Q.BIEN, 8], [Q.CA, 8], [Q.PUTAIN1, 18], [Q.OBJECTIFS, 10], [Q.COMPTE, 8], [Q.CHANGE, 8], [T_FUSION, 20],
  [Q.JOUR1, 10], [Q.SPORT, 5], [Q.PROJET, 5], [Q.REVISION, 5], [Q.FAIS, 12], [Q.JOUR7, 10], [Q.REVEIL, 6], [Q.TOI3, 8],
  [Q.JOUR14, 10], [Q.DECOLLENT, 10], [Q.MARCHE, 10], [Q.PUTAIN3, 18], [Q.JOUR24, 10], [Q.SOIXANTE, 8], [Q.SCROLL, 12],
  [Q.MAINTENANT, 16], [Q.GO, 6], [Q.AN2027B, 8], [Q.RESULTATS, 14], [T_BOUCLE, 10],
];
