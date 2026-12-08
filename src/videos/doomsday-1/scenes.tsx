// ═══════════════════════════════════════════════════════════════════════════
//  TEST DA « SALLE DE CINÉMA » — « La meilleure méthode pour préparer Avengers Doomsday » (partie 1/3).
//  Brief de Fabian du 08/12/2026 (ne vaut que pour cette vidéo). Ordre : ANCRES → FAISCEAU → AFFICHES → ÉTIQUETTES
//  → PERSONNAGES → ÉCRAN → SCÈNE → CAMÉRA → IMPACTS.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {CamState} from '../../engine/camera';
import {Secousse} from '../../engine/Cadre';
import {clamp, eBack, eInOut, eOut, lerp, prog, rnd, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {FID} from '../../engine/fid';
import {camCles, Cle, K, lin, net, vise} from '../../components/cles';
import {PoseSet, PZ} from '../../components/personnages';
import {BLOCS} from './mots';
import {Affiche, COULEURS, DefsDuotone, ECRAN, Ecran, Etiquette, Faisceau, Fixation, LumiereMur, melange, Mur, Porte, PORTE, RANG_Y, Rayon, RGB, rgb} from './salle';
import {AfficheJetonDore, Avalanche, BusCornu, Branches, Calendrier2, ExplosionVerte, Horloge, JetonDore, JetonVert, LivreMaths, Nonante, PiegeFoule, QuatreCadenas, QuestionsOrbite, Sablier, SilhouetteCoupee, TelephoneGeant, XMenSil} from './objets';
import {EtatSpectateur, Mere, Spectateur, SQUAD} from './persos';

// ═══ LES ANCRES (instant où chaque mot est dit, en secondes de vidéo) ═══
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
export const Q = {
  MEILLEURE: a(0, 'meilleure'), POUR0: a(0, 'pour'), AVENGERS: a(0, 'avengers'), DOOMSDAY: a(0, 'doomsday'),
  IL1: a(1, 'il'), SEIZE: a(1, '16'), DECEMBRE: a(1, 'decembre'),
  IL2: a(2, 'il'), HUIT: a(2, 'huit'),
  ET3: a(3, 'et'), QUINZE: a(3, 'quinze'), TITRES: a(3, 'titres'), RATTRAPER: a(3, 'rattraper'),
  RESTE: a(4, 'reste'), FIN: a(4, 'fin'),
  POUR5: a(5, 'pour'), ERREUR: a(5, 'lerreur'), NONANTE: a(5, '90'), COMMETTRE: a(5, 'commettre'),
  ETAPE1: a(6, 'etape'), UN: a(6, 'un'), INDISP: a(6, 'indispensables'),
  INFINITY: a(7, 'infinity'), ENDGAME: a(7, 'endgame'),
  SI8: a(8, 'si'), SOIRS: a(8, 'soirs'), POINT: a(8, 'point'),
  ENDGAME2: a(9, 'endgame'), HEURES: a(9, 'heures'),
  PREVOIS: a(10, 'prevois'), GRAILLE: a(10, 'graille'), BOISSONS: a(10, 'boissons'),
  MAIS11: a(11, 'mais'), LA11: a(11, 'la'),
  TU12: a(12, 'tu'), MOITIE: a(12, 'moitie'), FILM12: a(12, 'film'),
  ETAPE2: a(13, 'etape'), DEUX13: a(13, 'deux'), LES13: a(13, 'les'), PREMIERS: a(13, 'premiers'), XMEN: a(13, 'xmen'),
  MAGNETO: a(14, 'magneto'), XAVIER: a(14, 'xavier'), MYSTIQUE: a(14, 'mystique'), REVIENNENT: a(14, 'reviennent'),
  ET15: a(15, 'et'), COMPRENDRE: a(15, 'comprendre'), DANS15: a(15, 'dans'),
  ETAPE3: a(16, 'etape'), TROIS16: a(16, 'trois'), LOKI: a(16, 'loki'), PENDANT: a(16, 'pendant'), MANGES: a(16, 'manges'),
  LE17: a(17, 'le'), MULTIVERS: a(17, 'multivers'), FOU: a(17, 'fou'), BUS: a(17, 'bus'),
  SI18: a(18, 'si'), MERE: a(18, 'mere'), POURQUOI: a(18, 'pourquoi'), JOURNEE: a(18, 'journee'),
  JE19: a(19, 'je'), MAMAN: a(19, 'maman'),
  ET20: a(20, 'et'), QUATRIEME: a(20, 'quatrieme'),
  CELLE: a(21, 'celle'), SURTOUT: a(21, 'surtout'), MANQUER: a(21, 'manquer'),
  ETAPE4: a(22, 'etape'), QUATRE22: a(22, 'quatre'), JOUR22: a(22, 'jour'), COUPES: a(22, 'coupes'), TOUT: a(22, 'tout'),
  MODE: a(23, 'mode'), DERANGER: a(23, 'deranger'), GROUPE: a(23, 'groupe'), CLASSE: a(23, 'classe'), SILENCIEUX: a(23, 'silencieux'),
  ET24: a(24, 'et'), POTE: a(24, 'pote'), SPOILE: a(24, 'spoile'),
  TU25: a(25, 'tu'), ETRANGLEMENT: a(25, 'etranglement'), JONES: a(25, 'jones'),
  FRANCHEMENT: a(26, 'franchement'), EPIQUE: a(26, 'epique'),
  JEN: a(27, 'jen'), PLUS27: a(27, 'plus'),
  ALORS: a(28, 'alors'),
  LA29: a(29, 'la'), NOIRE: a(29, 'noire'),
  LE30: a(30, 'le'), LOGO: a(30, 'logo'),
  TREMBLE: a(31, 'tremble'), IL31B: a(31, 'il', 2), BRILLE: a(31, 'brille'),
  IL32: a(32, 'il'), EXPLOSE: a(32, 'explose'),
  MERDE: a(33, 'merde'), TRAUMAS: a(33, 'traumas'),
  ET34: a(34, 'et'), PARTIE: a(34, 'partie'), UNE: a(34, 'une'),
  IL35: a(35, 'il'), DIX: a(35, 'dix'),
  ABONNE: a(36, 'abonnetoi'), SUITE: a(36, 'suite'),
  ET37: a(37, 'et'), ENVOIE: a(37, 'envoie'), PREPARER2: a(37, 'preparer'),
};
export const T_BOUCLE = Q.PREPARER2 + 0.75; // retour sur le jeton doré qui brille sur l'écran (la boucle)

// ═══ LE FAISCEAU : une couleur par partie, changement en 0,3 s (il balaie la salle) ═══
const SEGS: {t: number; col: RGB}[] = [
  {t: -1, col: COULEURS.vert},
  {t: Q.ETAPE1 - 0.06, col: COULEURS.rouge},
  {t: Q.ETAPE2 - 0.06, col: COULEURS.bleu},
  {t: Q.ETAPE3 - 0.06, col: COULEURS.violet},
  {t: Q.ETAPE4 - 0.06, col: COULEURS.orange},
  {t: Q.LE30 - 0.02, col: COULEURS.vert},
];
export const CHANGEMENTS = SEGS.slice(1).map((s) => s.t);
const vacille = (t: number) => (Math.sin(t * 53) > 0.2 ? 1 : 0.25) * (Math.sin(t * 31 + 1) > -0.6 ? 1 : 0.35);
export const faisceau = (t: number): Faisceau => {
  let i = 0;
  while (i + 1 < SEGS.length && t >= SEGS[i + 1].t) i++;
  const p = i > 0 ? prog(t, SEGS[i].t, 0.3) : 1;
  let col = i > 0 ? melange(SEGS[i - 1].col, SEGS[i].col, eInOut(p)) : SEGS[0].col;
  const sens = i % 2 ? 1 : -1;
  const cible = {x: (p < 1 ? sens * 1100 * Math.sin(Math.PI * p) : 0) + 50 * Math.sin(t * 0.5), y: ECRAN.y};
  let force = p < 1 ? 1 - 0.25 * Math.sin(Math.PI * p) : 1;
  // le hook : la salle est sombre, puis le faisceau vert tombe du plafond sur « MEILLEURE »
  if (t < Q.MEILLEURE - 0.04) force = 0;
  else if (t < Q.MEILLEURE + 0.3) { const q = eOut(prog(t, Q.MEILLEURE - 0.04, 0.32)); force = q; cible.y = lerp(-2600, ECRAN.y, q); }
  // le premier rebondissement : la lumière vacille
  if (t > Q.MAIS11 - 0.03 && t < Q.LA11 + 0.12) force *= vacille(t);
  // la visualisation : la lumière baisse, puis la salle est noire, puis le faisceau vert tombe sur l'écran
  if (t > Q.ALORS && t < Q.LA29) force *= 1 - 0.75 * prog(t, Q.ALORS, Q.LA29 - Q.ALORS);
  if (t >= Q.LA29 - 0.03 && t < Q.LE30 - 0.03) force = 0;
  if (t >= Q.LE30 - 0.03 && t < Q.LE30 + 0.3) { const q = eOut(prog(t, Q.LE30 - 0.03, 0.32)); force = q; cible.y = lerp(-2600, ECRAN.y, q); }
  // le flashback doré (« les traumas du jeton »)
  const dore = win(t, Q.MERDE - 0.04, Q.MERDE + 0.5, 0.06, 0.12);
  if (dore > 0) col = melange(col, COULEURS.or, dore);
  // la boucle : l'écran éteint, le faisceau s'en va
  if (t > T_BOUCLE - 0.3) force *= 1 - prog(t, T_BOUCLE - 0.3, 0.3);
  return {col, force, balayage: p < 1 ? p : 0, cible};
};

// ═══ LA BARRE DE PROGRESSION : 8 parties ═══
export const PARTIES = [Q.MEILLEURE - 0.02, Q.IL1 - 0.02, Q.ETAPE1 - 0.02, Q.MAIS11 - 0.02, Q.ETAPE2 - 0.02, Q.ET20 - 0.02, Q.ETAPE4 - 0.02, Q.ET34 - 0.02];
export const COULEURS_PARTIES: RGB[] = [COULEURS.vert, COULEURS.vert, COULEURS.rouge, COULEURS.rouge, COULEURS.bleu, COULEURS.violet, COULEURS.orange, COULEURS.vert];

// ═══ LES AFFICHES (Doomsday + les 15 titres) ═══
type Aff = {img: string; x: number; y: number; rot: number; fix: Fixation; t0: number; arr: 'tombe' | 'glisse' | 'descend'; vu?: boolean};
const T_SLAM = Q.DOOMSDAY;
const AFFICHES: Aff[] = [
  // le hook : les 4 premières se plaquent autour de l'écran (scotch)
  {img: 'doomsday', x: -650, y: -840, rot: -3, fix: 'scotch', t0: T_SLAM + 0.12, arr: 'tombe'},
  {img: 'avengers', x: 650, y: -840, rot: 2.5, fix: 'scotch', t0: T_SLAM + 0.2, arr: 'tombe'},
  {img: 'captain-america-fa', x: -650, y: -590, rot: 2, fix: 'scotch', t0: T_SLAM + 0.28, arr: 'glisse'},
  {img: 'deadpool-wolverine', x: 650, y: -590, rot: -2, fix: 'scotch', t0: T_SLAM + 0.36, arr: 'glisse'},
  // « quinze titres à rattraper » : les 12 autres descendent du plafond, suspendues à des fils
  {img: 'infinity-war', x: -650, y: -1090, rot: -2, fix: 'fil', t0: Q.QUINZE - 0.1, arr: 'descend', vu: true},
  {img: 'endgame', x: 650, y: -1090, rot: 2, fix: 'fil', t0: Q.QUINZE - 0.04, arr: 'descend', vu: true},
  {img: 'x-men', x: -860, y: -965, rot: 3, fix: 'fil', t0: Q.QUINZE + 0.02, arr: 'descend', vu: true},
  {img: 'x-men-2', x: -860, y: -715, rot: -3, fix: 'fil', t0: Q.QUINZE + 0.08, arr: 'descend', vu: true},
  {img: 'loki', x: 860, y: -965, rot: -2.5, fix: 'fil', t0: Q.QUINZE + 0.14, arr: 'descend', vu: true},
  {img: 'shang-chi', x: 860, y: -715, rot: 3, fix: 'fil', t0: Q.QUINZE + 0.2, arr: 'descend'},
  {img: 'spider-man-nwh', x: -1060, y: -1090, rot: 2, fix: 'fil', t0: Q.QUINZE + 0.26, arr: 'descend'},
  {img: 'doctor-strange-mom', x: -1060, y: -840, rot: -2, fix: 'fil', t0: Q.QUINZE + 0.32, arr: 'descend'},
  {img: 'black-panther-wf', x: -1060, y: -590, rot: 3.5, fix: 'fil', t0: Q.QUINZE + 0.38, arr: 'descend'},
  {img: 'captain-america-bnw', x: 1060, y: -1090, rot: -3, fix: 'fil', t0: Q.QUINZE + 0.44, arr: 'descend'},
  {img: 'thunderbolts', x: 1060, y: -840, rot: 2.5, fix: 'fil', t0: Q.QUINZE + 0.5, arr: 'descend'},
  {img: 'quatre-fantastiques', x: 1060, y: -590, rot: -2, fix: 'fil', t0: Q.QUINZE + 0.56, arr: 'descend'},
];
const EPINGLE: Record<string, number> = {'x-men': Q.LES13 - 0.02, 'x-men-2': Q.PREMIERS - 0.02, loki: Q.LOKI - 0.02};
const ECRAN_AFF: Record<string, {t0: number; x: number}> = {'infinity-war': {t0: Q.INFINITY - 0.06, x: -250}, endgame: {t0: Q.ENDGAME - 0.06, x: 250}};
const RETOUR = Q.SI8 - 0.12;

const Affiches: React.FC<{t: number; f: Faisceau}> = ({t, f}) => (
  <g>
    {AFFICHES.map((A, k) => {
      if (A.img === 'doomsday' && t >= Q.IL35 - 0.1) return null; // à la fin, seuls les 15 titres reviennent
      // à la fin : les 15 titres reviennent sur le mur ; les 10 pas encore vus sont voilés
      if (t >= Q.IL35 - 0.1) {
        return <Affiche key={k} img={A.img} x={A.x} y={A.y} rot={A.rot} fix="scotch" t={t} t0={Q.IL35 - 0.05 + 0.045 * k} arrivee="tombe" graine={k} voile={A.vu ? 0 : 1} f={f} />;
      }
      // l'explosion : le souffle les arrache du mur, elles volent vers la caméra
      if (t >= Q.EXPLOSE - 0.02) {
        const e = prog(t, Q.EXPLOSE - 0.02 + 0.02 * k, 0.8);
        if (e >= 1) return null;
        const dx = (A.x - ECRAN.x) * 2.6 * eOut(e), dy = (A.y - ECRAN.y) * 2.6 * eOut(e) + 500 * e * e;
        return <Affiche key={k} img={A.img} x={A.x + dx} y={A.y + dy} rot={A.rot + (k % 2 ? 1 : -1) * 160 * e} fix="aucune" t={t} t0={-10} arrivee="tombe" graine={k} f={f} echelle={1 + 3.2 * eOut(e)} brille={1 - e} />;
      }
      let x = A.x, y = A.y, rot = A.rot, ech = 1, fix: Fixation = A.fix;
      // étape 1 : Infinity War et Endgame s'arrachent du mur et viennent en gros plan sur l'écran
      const E = ECRAN_AFF[A.img];
      if (E && t >= E.t0 && t < RETOUR + 0.4) {
        const p = eOut(prog(t, E.t0, 0.38)), r = eInOut(prog(t, RETOUR, 0.4));
        const q = p * (1 - r);
        x = lerp(A.x, E.x, q); y = lerp(A.y, ECRAN.y, q) - 120 * Math.sin(Math.PI * prog(t, E.t0, 0.38)) * (1 - r); rot = lerp(A.rot, 0, q); ech = lerp(1, 2.55, q); fix = q > 0.02 ? 'aucune' : A.fix;
      }
      // étapes 2 et 3 : les X-Men et Loki s'épinglent sur le mur (la pince lâche, elles se plaquent plus grandes, scotchées)
      const tp = EPINGLE[A.img];
      if (tp !== undefined && t >= tp) { fix = 'scotch'; ech = lerp(1.7, 1.28, eBack(prog(t, tp, 0.3))); rot = A.rot * 0.4; }
      // le premier rebondissement : la moitié droite du mur s'éteint d'un coup (jusqu'à l'étape 2)
      const eteinte = A.x > 0 && t >= Q.LA11 - 0.02 && t < Q.ETAPE2 - 0.06 ? 1 : A.x > 0 && t > Q.MAIS11 && t < Q.LA11 ? 1 - vacille(t) : 0;
      // la visualisation : elles tremblent avec le jeton, puis s'illuminent en vert
      const tremble = t >= Q.TREMBLE - 0.05 && t < Q.EXPLOSE ? 1 : 0;
      const brille = t >= Q.BRILLE - 0.05 && t < Q.EXPLOSE ? eOut(prog(t, Q.BRILLE - 0.05, 0.3)) : 0;
      return <Affiche key={k} img={A.img} x={x} y={y} rot={rot} fix={fix} t={t} t0={A.t0} arrivee={A.arr} graine={k} f={f} eteinte={eteinte} tremble={tremble} brille={brille} echelle={ech} />;
    })}
  </g>
);

// ═══ LES ÉTIQUETTES (papier déchiré, scotchées ; elles restent et s'accumulent) ═══
const COMPTEUR: [number, string][] = [[Q.RATTRAPER - 0.02, '0/15'], [Q.BOISSONS + 0.3, '2/15'], [Q.DANS15 - 0.02, '4/15'], [Q.MAMAN + 0.84, '5/15']];
const ERR = {x: -1300, y: -230}; // loin de la colonne d'affiches : rien de clair derrière les sous-titres en gros plan
// le tableau d'étiquettes sous l'écran : 3 rangées serrées (x dans ±340, y de −581 à −308 avec le scotch et l'ombre),
// pour qu'aucune étiquette ne passe derrière les sous-titres dans les plans sur le rang ni ne soit coupée en plan moyen
const LB = {
  dec: {x: -210, y: -527}, j8: {x: 10, y: -527}, cpt: {x: 220, y: -527},
  e1: {x: -140, y: -437}, e2: {x: 200, y: -437}, e3: {x: -200, y: -352}, e4: {x: 165, y: -352},
};
const dosErreur = (t: number) => {
  if (t < Q.QUATRIEME - 0.02) return 1;
  if (t < Q.QUATRE22 - 0.02) return lerp(1, 0.66, eOut(prog(t, Q.QUATRIEME - 0.02, 0.35))) + (t > Q.QUATRIEME + 0.3 ? 0.015 * Math.sin(t * 40) * Math.exp(-(t - Q.QUATRIEME - 0.3) * 6) : 0);
  return lerp(0.66, 0, eInOut(prog(t, Q.QUATRE22 - 0.02, 0.32)));
};
const Etiquettes: React.FC<{t: number}> = ({t}) => {
  if (t >= Q.EXPLOSE + 0.05 && t < Q.IL35 - 0.1) return null; // le souffle de l'explosion les a emportées
  const cpt = [...COMPTEUR].reverse().find(([t0]) => t >= t0);
  const j8tremble = t >= Q.PLUS27 - 0.05 && t < Q.ALORS ? 1 : 0;
  return (
    <g>
      <Etiquette x={LB.dec.x} y={LB.dec.y} w={250} h={80} txt="16 DÉC." t={t} t0={Q.SEIZE - 0.04} rot={-3} graine={3} tampon="AU CINÉ" />
      <Etiquette x={LB.j8.x} y={LB.j8.y} w={140} h={80} txt="J-8" t={t} t0={Q.HUIT - 0.04} rot={4} graine={5} tremble={j8tremble} />
      {cpt ? <Etiquette key={cpt[1]} x={LB.cpt.x} y={LB.cpt.y} w={170} h={80} txt={cpt[1]} t={t} t0={cpt[0]} rot={-2} graine={7} /> : null}
      <Etiquette x={LB.e1.x} y={LB.e1.y} w={400} h={70} taille={34} txt="1. LES INDISPENSABLES" t={t} t0={Q.UN - 0.04} rot={2} graine={11} />
      <Etiquette x={LB.e2.x} y={LB.e2.y} w={250} h={70} taille={34} txt="2. LES X-MEN" t={t} t0={Q.DEUX13 - 0.04} rot={-3} graine={13} />
      <Etiquette x={LB.e3.x} y={LB.e3.y} w={170} h={70} taille={34} txt="3. LOKI" t={t} t0={Q.TROIS16 - 0.04} rot={-2} graine={17} />
      <Etiquette x={LB.e4.x} y={LB.e4.y} w={265} h={70} taille={34} txt="4. ZÉRO SPOIL" t={t} t0={Q.QUATRE22 - 0.04} rot={3} graine={19} />
      {/* « ERREUR » : cachée dans un coin du mur, face retournée ; elle se retourne à moitié, se fige, puis révèle tout */}
      <Etiquette x={ERR.x} y={ERR.y} w={330} h={110} txt="SE FAIRE SPOILER" txtDos="ERREUR" alerteDos t={t} t0={Q.RESTE - 0.1} rot={-4} graine={23} dos={dosErreur(t)} couleurTxt={t >= Q.QUATRE22 ? '#B0161C' : '#111'} />
    </g>
  );
};

// la claque de la tape dans la main : une petite étoile de traits blancs qui s'ouvre et s'éteint
const Claque: React.FC<{x: number; y: number; a: number}> = ({x, y, a}) => (
  <g transform={`translate(${x} ${y})`} opacity={1 - a}>
    {Array.from({length: 7}).map((_, k) => {
      // des traits vers le haut seulement (aucun ne barre les visages)
      const an = -Math.PI * (0.1 + 0.8 * (k / 6)), r0 = 34 + 70 * eOut(a), r1 = r0 + 44 * (1 - a);
      return <line key={k} x1={Math.cos(an) * r0} y1={Math.sin(an) * r0} x2={Math.cos(an) * r1} y2={Math.sin(an) * r1} stroke="#FFF" strokeWidth={8} strokeLinecap="round" />;
    })}
    <circle r={22 + 60 * eOut(a)} fill="none" stroke="#FFF" strokeWidth={4} />
  </g>
);

// le bras de l'étranglement, dessiné PAR-DESSUS le pote : de l'épaule de ton perso, il passe sous le menton du pote
const BrasEtrangle: React.FC<{t: number; f: Faisceau}> = ({t, f}) => {
  const a = clamp((t - (Q.TU25 + 0.26)) / 0.1);
  if (a <= 0) return null;
  const r = (ETR.rot * Math.PI) / 180;
  const sx = XP.moi + ETR.dx + 190 * Math.sin(r), sy = RANG_Y + ETR.dy - 190 * Math.cos(r); // l'épaule
  const cx = XP.pote, cy = RANG_Y - 250 + 52; // juste sous le menton du pote
  const serre = 3 * Math.sin(t * 26); // il serre (petite secousse)
  const d = `M${sx} ${sy} C${sx + 18} ${cy + 44 + serre} ${cx + 10} ${cy + 46 + serre} ${cx + 44} ${cy + 8}`;
  const rim = f.force > 0.05 ? rgb(melange(f.col, [0, 0, 0], 0.35), 1) : '#050505';
  return (
    <g opacity={a}>
      <path d={d} fill="none" stroke={rim} strokeWidth={36} strokeLinecap="round" />
      <path d={d} fill="none" stroke={SQUAD.menthe} strokeWidth={26} strokeLinecap="round" />
      <circle cx={cx + 46} cy={cy + 6} r={15} fill={SQUAD.menthe} stroke={rim} strokeWidth={5} />
    </g>
  );
};

// ═══ LES PERSONNAGES (le rang des spectateurs) ═══
const XP = {bleu: -390, moi: -130, pote: 130, rose: 390};
const vers = (pose: PoseSet, l: [number, number]): PoseSet => ({...pose, la: l});
// l'étranglement « à la Jon Jones » : ton perso se lève derrière le pote (position finale), son bras passe devant, autour du cou
const ETR = {dx: 175, dy: -30, rot: 8};
const etatMoi = (t: number): EtatSpectateur => {
  if (t >= Q.RATTRAPER - 0.12 && t < Q.RESTE) return {face: {surprise: 1, machoire: 0.7, t}};
  if (t >= Q.FILM12 - 0.12 && t < Q.ETAPE2 - 0.06) return {face: {surprise: 0.5, tristesse: 0.6, t}, pose: vers(PZ.sitIdle, [168, 32 + 14 * Math.sin(t * 16)])};
  if (t >= Q.ET15 - 0.05 && t < Q.ETAPE3 - 0.06) return {face: {surprise: 0.8, tristesse: 0.4, t}};
  if (t >= Q.PENDANT - 0.08 && t < Q.LE17 - 0.05) return {face: {joie: 0.7, machoire: 0.45 * Math.abs(Math.sin(t * 11)), t}, pose: vers(PZ.sitIdle, [62, 96 + 18 * Math.sin(t * 11)])};
  if (t >= Q.JE19 - 0.35 && t < Q.ET20 - 0.05) return {face: {surprise: 0.6, sueur: 1, t}, pose: vers(PZ.sitIdle, [150, 8])};
  if (t >= Q.ET24 - 0.05 && t < Q.TU25 - 0.02) return {face: {colere: 0.7, t}};
  if (t >= Q.TU25 - 0.02 && t < Q.FRANCHEMENT - 0.08) {
    const s = eOut(prog(t, Q.TU25 - 0.02, 0.3));
    return {face: {colere: 1, dents: 1, t}, pose: vers(PZ.sitIdle, [92, 88]), dx: lerp(0, ETR.dx, s), dy: lerp(0, ETR.dy, s) - 110 * Math.sin(Math.PI * prog(t, Q.TU25 - 0.02, 0.3)), rot: lerp(0, ETR.rot, s), sansFauteuil: false};
  }
  if (t >= Q.FRANCHEMENT - 0.08 && t < Q.JEN - 0.03) return {face: {etoiles: 1, joie: 1, rire: 0.7, t}};
  if (t >= Q.JEN - 0.03 && t < Q.ALORS - 0.05) return {face: {joie: 0.6, dents: 1, colere: 0.2, t}, dy: -16 * Math.abs(Math.sin(t * 15)), pose: vers(PZ.sitIdle, [40 + 50 * Math.abs(Math.sin(t * 15)), 60])};
  if (t >= Q.EXPLOSE - 0.02 && t < Q.MERDE - 0.04) return {face: {etoiles: 1, surprise: 0.6, machoire: 0.6, t}};
  if (t >= Q.MERDE - 0.04 && t < Q.ET34 - 0.05) return {face: {ferme: 1, tristesse: 0.4, t}, pose: vers(PZ.sitIdle, [158, 58 + 10 * Math.sin(t * 20)])};
  if (t >= Q.ENVOIE - 0.05 && t < T_BOUCLE - 0.3) {
    // la tape dans la main avec le pote : le bras monte, puis les deux se penchent l'un vers l'autre (claque à ENVOIE + 0,4)
    const bras = eOut(prog(t, Q.ENVOIE - 0.05, 0.3)), pench = eInOut(prog(t, Q.ENVOIE + 0.1, 0.3));
    // le bras de derrière (il sort de derrière la tête, sans passer devant le visage)
    return {face: {joie: 1, rire: 1, t}, pose: {...PZ.sitIdle, ra: [lerp(-6, 132, bras), lerp(40, 10, bras)]}, dx: 14 * pench, rot: 4 * pench};
  }
  return {};
};
const etatPote = (t: number): EtatSpectateur => {
  if (t >= Q.RATTRAPER - 0.12 && t < Q.RESTE) return {face: {surprise: 1, machoire: 0.6, t}};
  if (t >= Q.ET24 - 0.05 && t < Q.TU25 + 0.15) return {face: {coin: 1, machoire: 0.55, t}};
  if (t >= Q.TU25 + 0.15 && t < Q.FRANCHEMENT - 0.08) return {face: {spirale: 1, langue: 1, t}};
  if (t >= Q.EXPLOSE - 0.02 && t < Q.MERDE - 0.04) return {face: {etoiles: 1, machoire: 0.6, t}};
  if (t >= Q.ENVOIE - 0.05 && t < T_BOUCLE - 0.3) {
    const bras = eOut(prog(t, Q.ENVOIE - 0.05, 0.3)), pench = eInOut(prog(t, Q.ENVOIE + 0.1, 0.3));
    return {face: {joie: 1, rire: 1, t}, pose: {...PZ.sitIdle, ra: [lerp(-6, 132, bras), lerp(40, 10, bras)]}, dx: -14 * pench, rot: -4 * pench, miroir: true};
  }
  return {};
};
const etatAutre = (t: number, k: number): EtatSpectateur => {
  if (t >= Q.RATTRAPER - 0.12 + 0.05 * k && t < Q.RESTE) return {face: {surprise: 1, machoire: 0.65, t}};
  if (k === 0 && t >= Q.GRAILLE - 0.25 && t < Q.ETAPE2 - 0.06) return {op: 0}; // enseveli sous l'avalanche de bouffe
  if (t >= Q.EXPLOSE - 0.02 && t < Q.MERDE - 0.04) return {face: {etoiles: 1, machoire: 0.6, t}};
  if (t >= Q.ENVOIE - 0.05 && t < T_BOUCLE - 0.3) return {face: {joie: 1, rire: 1, t}, pose: vers(PZ.sitIdle, [150, k ? 30 : -30])};
  return {};
};
const Rang: React.FC<{t: number; f: Faisceau}> = ({t, f}) => {
  const moi = etatMoi(t);
  const etrangle = t >= Q.TU25 - 0.02 && t < Q.FRANCHEMENT - 0.08;
  const livre = t >= Q.JE19 - 0.35 && t < Q.ET20 - 0.05;
  const mange = t >= Q.PENDANT - 0.08 && t < Q.LE17 - 0.05;
  const persoMoi = (
    <Spectateur x={XP.moi} y={RANG_Y} col={SQUAD.menthe} f={f} e={moi} id="moi">
      {mange ? <g transform="translate(70 -150)"><ellipse rx={58} ry={14} fill="#EEE" stroke="#333" strokeWidth={3} /><circle cx={-10} cy={-8} r={12} fill="#E8B020" /><circle cx={16} cy={-6} r={10} fill="#C0272D" /></g> : null}
      {livre ? <LivreMaths x={36} y={-330} s={0.75} rot={-4} /> : null}
    </Spectateur>
  );
  return (
    <g>
      <Spectateur x={XP.bleu} y={RANG_Y} col={SQUAD.bleu} f={f} e={etatAutre(t, 0)} id="bleu" />
      {persoMoi}
      <Spectateur x={XP.pote} y={RANG_Y} col={SQUAD.corail} f={f} e={etatPote(t)} id="pote" />
      <Spectateur x={XP.rose} y={RANG_Y} col={SQUAD.rose} f={f} e={etatAutre(t, 1)} id="rose" />
      {/* l'étranglement « à la Jon Jones » (cartoon) : il est derrière le pote ; seul son bras passe devant, sous le menton */}
      {etrangle ? <BrasEtrangle t={t} f={f} /> : null}
      {t >= Q.JONES + 0.08 && t < Q.FRANCHEMENT + 0.4 ? <Etiquette x={XP.pote + 30} y={RANG_Y - 400} w={210} h={84} txt="BLOQUÉ" t={t} t0={Q.JONES + 0.08} rot={-8} graine={29} couleurTxt="#B0161C" /> : null}
      {/* « tu vas rien comprendre » : les points d'interrogation tournent au-dessus de lui */}
      {t >= Q.ENVOIE + 0.38 && t < Q.ENVOIE + 0.8 ? <Claque x={0} y={RANG_Y - 257} a={prog(t, Q.ENVOIE + 0.38, 0.42)} /> : null}
      <QuestionsOrbite x={XP.moi} y={RANG_Y - 360} t={t} op={win(t, Q.ET15, Q.ETAPE3 - 0.1, 0.15, 0.15)} r={120} />
      {/* l'avalanche de bouffe sur les fauteuils de gauche */}
      {t >= Q.PREVOIS - 0.05 && t < Q.ETAPE2 - 0.06 ? <Avalanche x={XP.bleu + 40} sol={RANG_Y + 40} t={t} t0={Q.PREVOIS - 0.05} /> : null}
    </g>
  );
};

// ═══ CE QUI EST PROJETÉ SUR L'ÉCRAN ═══
const TitreEcran: React.FC<{txt: string; t: number; t0: number; col: RGB}> = ({txt, t, t0, col}) => {
  const s = lerp(1.5, 1, eBack(prog(t, t0, 0.25)));
  return <text x={ECRAN.x} y={ECRAN.y + 70} textAnchor="middle" fontFamily="BC" fontWeight={900} fontSize={220} fill="#FFFFFF" opacity={0.92} transform={`translate(${ECRAN.x} ${ECRAN.y}) scale(${s}) translate(${-ECRAN.x} ${-ECRAN.y})`} style={{filter: `drop-shadow(0 0 24px ${rgb(col, 0.8)})`}}>{txt}</text>;
};
const ContenuEcran: React.FC<{t: number; f: Faisceau}> = ({t, f}) => {
  const {x, y} = ECRAN;
  // la boucle : retour sur le jeton doré qui brille sur l'écran
  if (t >= T_BOUCLE - 0.3) return <JetonDore x={x} y={y} taille={420} t={t} />;
  // le hook : le jeton doré brille ; il tremble et se fissure en vert ; il explose et le jeton vert surgit des débris
  if (t < Q.DOOMSDAY - 0.03) {
    return <JetonDore x={x} y={y} taille={420} t={t} fissure={eOut(prog(t, Q.MEILLEURE - 0.02, Q.AVENGERS - Q.MEILLEURE + 0.35))} tremble={t < Q.MEILLEURE - 0.02 ? 0 : 0.35 + 0.65 * prog(t, Q.AVENGERS - 0.4, 0.55)} />;
  }
  if (t < Q.NONANTE - 0.04) {
    return (
      <g>
        <JetonDore x={x} y={y} taille={420} t={t} explose={prog(t, Q.DOOMSDAY - 0.03, 0.75)} />
        <JetonVert x={x} y={y + 10} taille={460} t={t} slam={prog(t, Q.DOOMSDAY + 0.02, 0.32)} surgit op={1 - 0.2 * prog(t, Q.IL1, 1)} />
      </g>
    );
  }
  if (t < Q.ETAPE1 - 0.06) return <g><Nonante x={x} y={y - 60} s={lerp(1.8, 1, eBack(prog(t, Q.NONANTE - 0.04, 0.22)))} /><PiegeFoule x={x} y={y + 210} t={t} t0={Q.NONANTE + 0.25} /></g>;
  if (t < Q.INFINITY - 0.08) return <TitreEcran txt="ÉTAPE 1" t={t} t0={Q.ETAPE1 - 0.06} col={f.col} />;
  if (t < Q.SI8 - 0.08) return null; // les deux affiches sont venues en gros plan devant l'écran
  if (t < Q.PREVOIS - 0.1) return <Calendrier2 x={x} y={y + 10} s={lerp(0.6, 0.82, eOut(prog(t, Q.SI8 - 0.08, 0.3)))} t={t} t0={Q.SI8} />;
  if (t < Q.TU12 - 0.06) return null;
  if (t < Q.ETAPE2 - 0.06) return <SilhouetteCoupee x={x} y={y + 30} s={0.78} t={t} coupe={eOut(prog(t, Q.MOITIE - 0.06, 0.3))} />;
  if (t < Q.MAGNETO - 0.08) return <TitreEcran txt="ÉTAPE 2" t={t} t0={Q.ETAPE2 - 0.06} col={f.col} />;
  if (t < Q.ETAPE3 - 0.06) {
    const rev = t >= Q.REVIENNENT - 0.04 ? lerp(1.25, 1.05, eBack(prog(t, Q.REVIENNENT - 0.04, 0.3))) : 1;
    return <XMenSil x={x} y={y + 40} s={0.72 * rev} t={t} casque={prog(t, Q.MAGNETO - 0.08, 0.25)} fauteuil={prog(t, Q.XAVIER - 0.08, 0.25)} bleue={prog(t, Q.MYSTIQUE - 0.08, 0.25)} champ={prog(t, Q.MAGNETO + 0.2, 0.5)} />;
  }
  if (t < Q.PENDANT - 0.08) return <TitreEcran txt="ÉTAPE 3" t={t} t0={Q.ETAPE3 - 0.06} col={f.col} />;
  if (t < Q.LE17 - 0.06) return <g><Branches x={x} y={y + 40} s={0.85} t={t} p={prog(t, Q.PENDANT - 0.08, 0.9)} col={f.col} /><Sablier x={x} y={y + 10} s={0.95} t={t} col={f.col} /></g>;
  if (t < Q.SI18 + 0.9) return <g><Branches x={x} y={y + 40} s={0.85} t={t} p={1} col={f.col} /><BusCornu x={x} y={y + 40} s={0.72} t={t} col={f.col} /></g>;
  if (t < Q.ET20 - 0.06) return null;
  if (t < Q.ETAPE4 - 0.06) return <QuatreCadenas x={x} y={y} s={t >= Q.SURTOUT - 0.05 ? lerp(1.5, 0.82, eBack(prog(t, Q.SURTOUT - 0.05, 0.25))) : 0} ouvre={eOut(prog(t, Q.MANQUER - 0.05, 0.35))} />;
  if (t < Q.JOUR22 - 0.1) return <TitreEcran txt="ÉTAPE 4" t={t} t0={Q.ETAPE4 - 0.06} col={f.col} />;
  if (t < Q.ET24 - 0.06) {
    const barres = [0, 1, 2].map((k) => eOut(prog(t, Q.GROUPE - 0.25 + 0.17 * k, 0.15)));
    return <TelephoneGeant x={x} y={y + 30} s={lerp(0.4, 0.66, eBack(prog(t, Q.JOUR22 - 0.1, 0.3)))} t={t} lune={prog(t, Q.DERANGER - 0.05, 0.5)} barres={barres} classe={prog(t, Q.CLASSE - 0.05, 0.25)} />;
  }
  if (t < Q.FRANCHEMENT - 0.08) return null;
  if (t < Q.ALORS + 0.3) {
    // « ce film va être ÉPIQUE » : l'affiche de Doomsday, en grand sur l'écran
    return <Affiche img="doomsday" x={x} y={y} w={340} rot={0} fix="aucune" t={t} t0={Q.FRANCHEMENT - 0.08} arrivee="tombe" graine={1} f={f} releve echelle={t >= Q.EPIQUE - 0.04 ? lerp(1.3, 1.12, eBack(prog(t, Q.EPIQUE - 0.04, 0.25))) : 1} />;
  }
  if (t < Q.LE30 - 0.03) return null;
  if (t < Q.EXPLOSE + 0.05) {
    return <JetonVert x={x} y={y + 10} taille={470} t={t} slam={prog(t, Q.LOGO - 0.06, 0.3)} tremble={t >= Q.TREMBLE - 0.05 ? 1 : 0} brille={eOut(prog(t, Q.BRILLE - 0.05, 0.4))} />;
  }
  if (t < Q.ET34 - 0.05) return null;
  return null;
};

// ═══ LA SCÈNE COMPLÈTE ═══
export const Scene = (t: number, _cam: CamState) => {
  const f = faisceau(t);
  const allume = t < Q.MEILLEURE - 0.04 ? 0.25 : f.force;
  return (
    <g>
      <DefsDuotone col={f.col} lum={0.25 + 0.75 * Math.max(f.force, t < Q.MEILLEURE ? 0.5 : 0)} />
      <Mur f={f} />
      <LumiereMur f={f} />
      <Ecran f={f} allume={allume}><ContenuEcran t={t} f={f} /></Ecran>
      {/* la lueur verte du « 8 » au hook (l'écran éteint) */}
      <Horloge x={860} y={-1380} s={0.8} t={t} vite={t >= Q.ENDGAME2 - 0.05 && t < Q.PREVOIS ? 1 : 0.02} col={f.col} />
      <Etiquettes t={t} />
      <Affiches t={t} f={f} />
      {/* « PARTIE 1/3 » : la grande étiquette scotchée sur l'écran */}
      {t >= Q.PARTIE - 0.05 && t < T_BOUCLE - 0.3 ? <Etiquette x={ECRAN.x} y={ECRAN.y} w={640} h={200} txt="PARTIE 1/3" t={t} t0={Q.PARTIE - 0.05} rot={-4} graine={31} taille={150} /> : null}
      {/* le flashback doré : l'affiche du vieux jeton se décroche du mur et tombe */}
      {t >= Q.MERDE - 0.1 && t < Q.ET34 ? <AfficheJetonDore x={420 + 60 * prog(t, Q.MERDE, 0.6)} y={-760 + 2200 * Math.pow(prog(t, Q.MERDE + 0.1, 1.0), 2)} s={1} rot={-6 + 70 * prog(t, Q.MERDE + 0.1, 1)} /> : null}
      <Porte ouvre={win(t, Q.SI18 - 0.1, Q.ET20, 0.35, 0.3)} t={t}><Mere x={PORTE.x - 20} y={PORTE.y} s={win(t, Q.SI18 + 0.1, Q.ET20 - 0.2, 0.2, 0.2)} t={t} /></Porte>
      <Rayon f={f} t={t} />
      {/* le hook : le jeton doré explose (flash blanc bref, halo vert diffus, onde de choc fine) ; la lumière illumine la salle */}
      <ExplosionVerte x={ECRAN.x} y={ECRAN.y} t={t} t0={Q.DOOMSDAY - 0.03} echelle={0.6} />
      {/* l'explosion verte jaillit de l'écran dans la salle */}
      <ExplosionVerte x={ECRAN.x} y={ECRAN.y} t={t} t0={Q.EXPLOSE - 0.02} />
      <Rang t={t} f={f} />
      {/* la lumière de l'explosion sur les visages émerveillés de la squad */}
      {t >= Q.EXPLOSE && t < Q.MERDE ? (
        <g opacity={1 - prog(t, Q.EXPLOSE + 0.6, 1.2)} style={{mixBlendMode: 'screen'}}>
          <defs>
            <radialGradient id={`lueurRang${FID}`}>
              <stop offset="0" stopColor="#7DFF5A" stopOpacity={0.3} /><stop offset="0.55" stopColor="#7DFF5A" stopOpacity={0.12} /><stop offset="1" stopColor="#7DFF5A" stopOpacity={0} />
            </radialGradient>
          </defs>
          <ellipse cx={0} cy={RANG_Y - 220} rx={1000} ry={340} fill={`url(#lueurRang${FID})`} />
        </g>
      ) : null}
    </g>
  );
};

// ═══ LA CAMÉRA : des plans de 1,5 s au plus, toujours en mouvement (dérive, poussée, petit travelling), coupes sur le mot ═══
const P = (x: number, y: number, z: number, sy = 960) => vise(x, y, 540, sy, z);
type Cadrage = {x: number; y: number; z: number};
const LARGE = (z = 0.6, dx = 0) => P(dx, -420, z);
const ECR = (z = 1.0, dx = 0, dy = 0) => P(ECRAN.x + dx, ECRAN.y + dy, z, 900);
const RANGP = (z = 1.05, dx = 0) => P(dx, 170, z, 1400); // z ≤ 1,1 : le tableau d'étiquettes reste sous les sous-titres
const VIS = (x: number, z = 2.6) => P(x, 150, z, 1100); // z ≥ 1,95 : le tableau d'étiquettes reste au-dessus des sous-titres
const ETQ = (x: number, y: number, z = 1.8) => P(x, y, z, 1000);
export const PLANS: [number, Cadrage, Cadrage][] = [
  // HOOK (vert)
  [0, LARGE(0.6), LARGE(0.64)],
  [Q.MEILLEURE - 0.03, ECR(0.98), ECR(1.06)],
  [Q.POUR0 - 0.03, ECR(1.55, 0, -10), ECR(1.68, 0, -10)],
  [Q.AVENGERS - 0.03, ECR(1.1), ECR(1.16)],
  [Q.DOOMSDAY - 0.03, LARGE(0.62), LARGE(0.68)],
  // LEAD (vert)
  [Q.IL1 - 0.03, ECR(1.0, 0, 10), ECR(1.06, 0, 10)],
  [Q.SEIZE - 0.05, ETQ(LB.dec.x, LB.dec.y, 1.7), ETQ(LB.dec.x + 25, LB.dec.y, 1.85)],
  [Q.IL2 - 0.03, ETQ(LB.j8.x, LB.j8.y, 1.75), ETQ(LB.j8.x - 20, LB.j8.y, 1.9)],
  [Q.ET3 - 0.03, ECR(0.92), LARGE(0.5)], // dézoom qui révèle les 15 affiches qui descendent
  [Q.RATTRAPER - 0.06, RANGP(1.0), RANGP(1.08)],
  [Q.RESTE - 0.03, P(-480, -430, 0.8), P(-620, -420, 0.86)], // travelling le long du mur d'affiches
  [8.83, P(-1000, -320, 1.15), P(-1120, -290, 1.25)], // « jusqu'à » : on s'approche du coin, l'étiquette retournée
  [Q.POUR5 - 0.03, ETQ(ERR.x, ERR.y, 2.1), ETQ(ERR.x, ERR.y, 2.3)],
  [Q.NONANTE - 0.05, ECR(1.0), ECR(1.08)],
  [Q.COMMETTRE - 0.05, ECR(1.25, 0, 100), ECR(1.35, 0, 100)],
  // ÉTAPE 1 (rouge)
  [Q.ETAPE1 - 0.06, LARGE(0.6), LARGE(0.63)],
  [Q.UN - 0.04, ECR(1.0, -60, 140), ECR(1.08, -60, 140)], // « ÉTAPE 1 » à l'écran + l'étiquette qui se plaque dessous,
  [Q.INDISP + 0.5, P(-650, -1090, 1.35, 1050), P(-600, -1090, 1.45, 1050)],
  [Q.INFINITY - 0.04, ECR(0.95), ECR(1.02)],
  [Q.ENDGAME - 0.04, ECR(1.2, 60), ECR(1.3, 60)],
  [Q.SI8 - 0.04, ECR(1.02), ECR(1.1)],
  [18.42, LARGE(0.62), LARGE(0.66)], // « c'est ces deux-là »
  [Q.POINT - 0.04, ECR(1.28, 40, 10), ECR(1.36, 40, 10)],
  [Q.ENDGAME2 - 0.04, P(860, -1380, 1.55, 1000), P(860, -1380, 1.75, 1000)],
  [Q.PREVOIS - 0.04, RANGP(0.95, -200), RANGP(1.05, -240)],
  [Q.BOISSONS - 0.04, ETQ(LB.cpt.x, LB.cpt.y, 1.7), ETQ(LB.cpt.x, LB.cpt.y, 1.85)],
  // REBONDISSEMENT 1 (le rouge vacille)
  [Q.MAIS11 - 0.04, LARGE(0.58), LARGE(0.62)],
  [Q.TU12 - 0.04, ECR(1.0), ECR(1.08)],
  [Q.MOITIE - 0.04, ECR(1.3), ECR(1.38)],
  [Q.FILM12 - 0.1, VIS(XP.moi, 2.4), VIS(XP.moi, 2.6)],
  // ÉTAPE 2 (bleu)
  [Q.ETAPE2 - 0.06, LARGE(0.6), LARGE(0.63)],
  [Q.LES13 - 0.04, P(-860, -840, 1.15, 980), P(-820, -840, 1.25, 980)],
  [Q.MAGNETO - 0.04, ECR(1.0, -120), ECR(1.06, -60)],
  [Q.MYSTIQUE - 0.04, ECR(1.25, 60), ECR(1.32, 60)],
  [Q.REVIENNENT - 0.04, LARGE(0.62), LARGE(0.67)],
  [Q.ET15 - 0.04, VIS(XP.moi, 2.2), VIS(XP.moi, 2.4)],
  [33.32, ECR(1.05), ECR(1.12)], // « tu vas rien » : les silhouettes à l'écran
  [Q.COMPRENDRE - 0.04, RANGP(1.02), RANGP(1.1)],
  // ÉTAPE 3 (violet)
  [Q.ETAPE3 - 0.06, ECR(0.85, 0, 180), ECR(0.92, 0, 180)], // « ÉTAPE 3 » + « 3. LOKI » qui se plaque
  [Q.LOKI - 0.04, P(860, -940, 1.1, 980), P(845, -940, 1.2, 980)], // l'affiche Loki s'épingle,
  [Q.PENDANT - 0.04, ECR(1.0), ECR(1.06)],
  [Q.MANGES - 0.04, VIS(XP.moi, 2.0), VIS(XP.moi, 2.15)],
  [Q.LE17 - 0.04, ECR(1.04), ECR(1.12)],
  [Q.BUS - 0.04, ECR(1.32, 0, 40), ECR(1.42, 0, 40)],
  [Q.SI18 - 0.04, P(1150, -380, 0.85), P(1220, -360, 0.92)],
  [Q.POURQUOI - 0.04, P(PORTE.x - 20, -260, 1.5, 1000), P(PORTE.x - 20, -260, 1.65, 1000)],
  [Q.JOURNEE - 0.1, RANGP(1.02, -60), RANGP(1.1, -60)],
  [Q.MAMAN - 0.04, VIS(XP.moi, 1.95), VIS(XP.moi, 2.1)],
  [Q.MAMAN + 0.78, ETQ(LB.cpt.x, LB.cpt.y, 1.7), ETQ(LB.cpt.x - 15, LB.cpt.y, 1.82)], // « 5/15 »,
  // REBONDISSEMENT 2 (violet)
  [Q.ET20 - 0.04, ETQ(ERR.x, ERR.y, 2.0), ETQ(ERR.x, ERR.y, 2.2)],
  [Q.CELLE - 0.04, ECR(1.0), ECR(1.08)],
  [Q.MANQUER - 0.04, ECR(1.3, 40), ECR(1.38, 40)],
  // ÉTAPE 4 (orange)
  [Q.ETAPE4 - 0.06, LARGE(0.55, -300), LARGE(0.58, -320)],
  [Q.QUATRE22 + 0.25, ETQ(ERR.x, ERR.y, 1.8), ETQ(ERR.x, ERR.y, 1.95)],
  [Q.COUPES - 0.04, ECR(1.0), ECR(1.06)],
  [Q.MODE - 0.04, ECR(1.3, 0, -90), ECR(1.38, 0, -90)],
  [Q.GROUPE - 0.04, ECR(1.3, 0, 110), ECR(1.4, 0, 110)],
  [53.18, LARGE(0.6), LARGE(0.64)], // « en silencieux »
  [Q.ET24 - 0.04, RANGP(1.0, 0), RANGP(1.08, 20)],
  [Q.SPOILE - 0.04, VIS(XP.pote, 2.4), VIS(XP.pote, 2.6)],
  [Q.TU25 - 0.04, RANGP(1.04, 60), RANGP(1.1, 60)],
  [Q.ETRANGLEMENT - 0.04, VIS(105, 1.95), VIS(105, 2.05)],
  [Q.JONES - 0.04, VIS(130, 2.35), VIS(130, 2.45)],
  [Q.FRANCHEMENT - 0.1, VIS(XP.moi, 2.4), VIS(XP.moi, 2.6)],
  [59.14, ECR(1.0), ECR(1.06)], // « ce film » : l'affiche Doomsday
  [Q.EPIQUE - 0.04, VIS(XP.moi, 2.2), VIS(XP.moi, 2.35)], // « ÉPIQUE » : les yeux étoilés
  [Q.JEN - 0.04, RANGP(1.02, -60), RANGP(1.08, -60)],
  [Q.PLUS27 + 0.28, ETQ(LB.j8.x, LB.j8.y, 1.8), ETQ(LB.j8.x, LB.j8.y, 1.95)],
  // LA VISUALISATION (la salle s'éteint, puis le vert)
  [Q.ALORS - 0.04, LARGE(0.6), LARGE(0.64)],
  [Q.LA29 - 0.04, LARGE(0.64), LARGE(0.66)],
  [Q.LE30 - 0.04, ECR(1.0), ECR(1.05)],
  [Q.TREMBLE - 0.2, LARGE(0.6), LARGE(0.63)],
  [Q.IL31B - 0.04, ECR(1.06), ECR(1.16)],
  [Q.EXPLOSE - 0.04, LARGE(0.66), LARGE(0.56)],
  [Q.EXPLOSE + 0.95, RANGP(1.2), RANGP(1.3)],
  [Q.MERDE - 0.06, P(420, -700, 1.0), P(440, -560, 1.08)],
  [Q.TRAUMAS - 0.02, VIS(XP.moi, 2.2), VIS(XP.moi, 2.4)],
  // FIN (vert)
  [Q.ET34 - 0.04, ECR(1.0), ECR(1.06)],
  [Q.PARTIE - 0.06, ECR(1.25), ECR(1.32)],
  [Q.IL35 - 0.06, ECR(1.0), LARGE(0.5)], // dézoom qui révèle le mur : les 10 titres restants, voilés
  [Q.ABONNE - 0.04, LARGE(0.6), LARGE(0.63)],
  [76.91, P(-720, -840, 1.15, 980), P(-680, -840, 1.25, 980)], // « la suite » : les affiches voilées
  [Q.ENVOIE - 0.04, VIS(0, 1.95), VIS(0, 2.05)], // la tape dans la main
  [Q.PREPARER2 - 0.4, LARGE(0.6), LARGE(0.64)], // la salle entière, « PARTIE 1/3 » à l'écran
  [T_BOUCLE - 0.3, ECR(1.0), ECR(1.06)], // la boucle : le jeton doré qui brille sur l'écran
  [80.72, ECR(1.3), ECR(1.38)],
];
const CLES: Cle[] = PLANS.flatMap(([t0, A, B], i) => {
  const t1 = i + 1 < PLANS.length ? PLANS[i + 1][0] : DUREE + 1;
  return [K(t0, A, 0, i ? net : lin), K(t1 - 1 / 60, B, 0, lin)];
});
export const camera = camCles(CLES, () => 0, 0.6, true);

// ═══ LES IMPACTS (légers) ═══
export const SECOUSSES: Secousse[] = [
  [Q.DOOMSDAY, 12], [Q.NONANTE, 6], [Q.ENDGAME, 8], [Q.MOITIE, 6], [Q.REVIENNENT, 8], [Q.SURTOUT, 7], [Q.TOUT, 6], [Q.JONES, 7], [Q.EXPLOSE, 14], [Q.PARTIE, 6],
];
export {rnd, clamp};
