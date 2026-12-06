// ═══════════════════════════════════════════════════════════════════════════
//  « SCANDALE » — LA SUITE (après le hook) : les bugs, les potes, la fin de l'event, le concert et le cadeau,
//  le noir, « aucun contrôle », le pont doré, le mental, le merci, le CTA et la boucle.
//  Même rythme que le hook : un cadrage toutes les 0,5 à 1,5 s, gros plans, sujets à 40–70 % de l'écran,
//  rien d'important sous les sous-titres (haut de l'écran) ni sous l'interface TikTok (bas et bord droit).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C, ROUGE} from '../../theme';
import {Flash, Secousse} from '../../engine/Cadre';
import {CamState} from '../../engine/camera';
import {fx} from '../../engine/fid';
import {clamp, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, pop, prog, rnd, win} from '../../engine/maths';
import {Voile} from '../../engine/Lumiere';
import {mixPose, PoseFig, PoseSet, PZ, runPose} from '../../components/personnages';
import {PS} from '../../components/_base';
import {Stamp} from '../../components/texte';
import {Burst, Confetti, Heart, Ring} from '../../components/impacts';
import {CmtBubble} from '../../components/social';
import {MiniChest} from '../../components/objets';
import {GiftBox} from '../../components/objets';
import {Rayons} from '../../components/serie';
import {staticFile} from 'remotion';
import {JetonTourne} from '../../components/serie';
import {Bonhomme, Expr} from './bonhomme';
import {BlocOr, CarteImage, Compteur, Echelle, FondParallaxe, Obscur, Onde, PointLumiere, Ruban, Serveur, Sol, Tel, Trou, WifiBarre} from './elements';
import {a, camCles, Cle, DUREE, FALAISE, HX, IMG_TRAVIS, lin, NOUVEAU, Q, T_FIN_HOOK} from './monde';
import {Etat, herosHook, jetonVu, LeJeton, SceneTrou, VoileSousTitres} from './hub';

export const T_SUITE = Q.BUG - 0.3;
const VERT = '#57E389';

// placer un point du monde (wx, wy) à l'endroit (sx, sy) de l'écran avec le zoom z
const vise = (wx: number, wy: number, sx: number, sy: number, z: number) => ({x: wx - (sx - 540) / z, y: wy - (sy - 960) / z, z});
const K = (t: number, p: {x: number; y: number; z: number}, r: number, e?: (q: number) => number): Cle => ({t, x: p.x, y: p.y, z: p.z, r, e});

// ── LES MOTS DE LA SUITE (en plus de Q) ──
const S = {
  JAI: a(3, 'jai'), FAIRE: a(3, 'faire'), GAME1: a(3, 'game'), CORRECTE: a(3, 'correcte'),
  TROUVAIT: a(4, 'trouvait'), GAME2: a(4, 'game'),
  PREPARER0: a(8, 'preparer'), ET1920: a(9, 'et'), TERMINE: a(9, 'termine'), JETAIS: a(10, 'jetais'),
  COPIE: a(12, 'copie'), CELUI: a(12, 'celui'), GATEAU: a(13, 'gateau'), MA: a(13, 'ma'), LE_CAP: a(14, 'le'),
  NOIR_RESTE: a(18, 'reste'), TRUC: a(19, 'truc'),
  CONTROLE3: a(22, 'controle'), JUSQUA: a(24, 'jusqua'), DERNIERE: a(24, 'derniere'), CA2: a(25, 'ca', 2), DEPENDAIT: a(25, 'dependait'), TOI: a(25, 'toi'),
  VOUSFAIT: a(26, 'vous'), LA_BOUT: a(27, 'la'), GAGNANTS: a(28, 'gagnants'),
  PASEU: a(29, 'pas'), FORGE: a(30, 'forge'), VIE: a(31, 'vie'), JETON4: a(33, 'jeton'), MAIS2: a(33, 'mais'),
  ET_GAGNE: a(34, 'et'), PLUS: a(34, 'plus'), VOUS3: a(36, 'vous'),
  ALORS: a(37, 'alors'), DECIDEZ: a(37, 'decidez'), SUITE: a(37, 'suite'), EN_COMM: a(38, 'en'),
  VIDEOS1: a(39, 'videos'), METTRE: a(39, 'mettre'), PIED: a(40, 'pied'), MATIN: a(40, 'matin'),
  ASTUCES: a(41, 'astuces'), MONTRE: a(42, 'montre'), MES_VID: a(42, 'videos'), LIKE: a(43, 'like'), VIDEO_FIN: a(43, 'video'),
  ARC: a(44, 'arc'), MEME2: a(46, 'meme'),
};

// ═════════════ SECTION 1 : LES BUGS, LES POTES, « TOUT LE MONDE » (6 → 16,8 s) ═════════════
const WIFI = {x: -60, y: -360};              // le Wi-Fi au-dessus de sa tête
const SRV = {x: -500, y: 0};                 // le serveur (de son côté du trou)
const FEN = {x: -430, y: -470};              // la fenêtre d'erreur qu'il crache
const CPT = {x: 275, y: -420};               // le compteur « GAMES »
const ECH = {x0: -40, x1: 540, y: -8};       // l'échelle jetée au-dessus du trou
const MUR = 140;                             // le mur invisible (au milieu du trou)
const T_ECHELLE = S.JAI - 0.08;              // il jette l'échelle
const T_POSE = S.FAIRE + 0.08;               // elle tombe en travers du trou
const T_PAS = Q.UNE - 0.28;                  // il fait un pas dessus
const T_CASSE = Q.TROUVAIT - 0.18;           // tentative 1 : l'échelle bugge et casse
const T_CORDE = Q.TROUVAIT + 0.08;           // tentative 2 : la corde, coupée net
const T_SAUT = Q.AUCUNE - 0.17;              // tentative 3 : le saut, qui rebondit sur un mur invisible
const T_MUR = Q.AUCUNE + 0.03;
const POSE_LANCE: PoseSet = {la: [70, 10], ra: [60, 20], ll: [24, 8], rl: [-18, 6], lean: 14};
const POSE_UN: PoseSet = {la: [172, 6], ra: [20, 20], ll: [6, 0], rl: [-6, 0], lean: -4}; // un doigt levé : « une seule ! »
const POSE_POINGS: PoseSet = {la: [30, 110], ra: [26, 115], ll: [10, 2], rl: [-10, 2], lean: 4};
const POSE_TEL: PoseSet = {la: [150, 140], ra: [-6, 14], ll: [5, 0], rl: [-5, 0], nod: 6};

// le Wi-Fi : vert (connecté), puis il bugge (secousses, couleurs décalées) et devient rouge, barré
const WifiGlitch: React.FC<{t: number}> = ({t}) => {
  const s = pop(t, Q.BUG - 0.05, 0.3) * (1 - prog(t, Q.SERVEURS - 0.2, 0.2));
  if (s <= 0.01) return null;
  const bug = t > Q.CONNEXION - 0.02;
  const g = bug ? win(t, Q.CONNEXION - 0.02, Q.CONNEXION + 0.35, 0.02, 0.1) : 0;
  const j = g * (rnd(Math.floor(t * 60)) - 0.5) * 34;
  const col = bug ? ROUGE : VERT;
  return (
    <g transform={`translate(${WIFI.x + j} ${WIFI.y}) scale(${s * 1.25})`}>
      <circle r={70} fill="#0B0B0B" stroke={col} strokeWidth={5} filter={fx('glowS')} />
      {g > 0.05 ? <g opacity={0.6}><WifiBarre x={-9} y={0} s={1.25} col="#00E5FF" barre={bug ? '#00E5FF' : 'transparent'} /><WifiBarre x={9} y={4} s={1.25} col="#FF2BD6" barre={bug ? '#FF2BD6' : 'transparent'} /></g> : null}
      <WifiBarre x={0} y={2} s={1.25} col={bug && Math.sin(t * 22) > -0.3 ? col : bug ? '#5A2020' : col} barre={bug ? ROUGE : 'transparent'} />
      {g > 0.05 ? [0, 1, 2].map((k) => <rect key={k} x={-80 + 40 * rnd(k + Math.floor(t * 30))} y={-50 + 34 * k} width={120} height={8} fill={k % 2 ? '#00E5FF' : ROUGE} opacity={0.7} />) : null}
    </g>
  );
};

// la fenêtre d'erreur que crache le serveur
const FenetreErreur: React.FC<{t: number}> = ({t}) => {
  const t0 = Q.SATURES - 0.06;
  const e = eOut(prog(t, t0, 0.18));
  const fin = prog(t, T_ECHELLE - 0.15, 0.15);
  if (t < t0 || fin >= 1) return null;
  const gl = t - t0 < 0.12 ? (rnd(Math.floor(t * 60)) - 0.5) * 30 : 0;
  const x = lerp(SRV.x + 40, FEN.x, e) + gl, y = lerp(-200, FEN.y, e), s = lerp(0.2, 1, e) * (1 - fin);
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-4 + 4 * e})`}>
      <g filter={fx('glowS')}><rect x={-270} y={-110} width={540} height={220} rx={16} fill="#0B0B0B" stroke={ROUGE} strokeWidth={6} /></g>
      <path d="M-270 -58 H270" stroke={ROUGE} strokeWidth={4} />
      <rect x={-264} y={-104} width={528} height={44} rx={10} fill={ROUGE} opacity={0.9} />
      {[0, 1, 2].map((k) => <circle key={k} cx={230 - 26 * k} cy={-82} r={8} fill="#0B0B0B" />)}
      <text x={-246} y={-70} fontFamily="JB" fontWeight={800} fontSize={30} fill="#0B0B0B">ERREUR</text>
      <path d="M-210 52 L-176 -8 L-142 52 Z" fill="none" stroke={ROUGE} strokeWidth={6} strokeLinejoin="round" />
      <path d="M-176 10 V32 M-176 42 V44" stroke={ROUGE} strokeWidth={6} strokeLinecap="round" />
      <text x={-118} y={8} fontFamily="JB" fontWeight={800} fontSize={40} fill="#F2F2F2">SERVEURS</text>
      <text x={-118} y={58} fontFamily="JB" fontWeight={800} fontSize={40} fill={ROUGE}>SATURÉS_</text>
    </g>
  );
};

// la corde lancée vers l'autre côté… coupée net
const Corde: React.FC<{t: number; hx: number}> = ({t, hx}) => {
  const p = eOut(prog(t, T_CORDE, 0.22));
  const coupe = prog(t, T_CORDE + 0.24, 0.3);
  if (t < T_CORDE || coupe >= 1) return null;
  const x1 = lerp(hx + 30, 560, p), y1 = lerp(-150, -60, p) + 500 * coupe * coupe;
  const mx = (hx + x1) / 2, my = Math.min(-150, y1) - 120 * (1 - coupe);
  return (
    <g opacity={1 - coupe}>
      <path d={`M${hx + 30} -150 Q${mx} ${my} ${x1} ${y1}`} fill="none" stroke="#F2F2F2" strokeWidth={6} strokeLinecap="round" strokeDasharray={coupe > 0 ? '26 10' : undefined} />
      <path d={`M${x1} ${y1} l20 -18 m-20 18 l24 6`} stroke="#F2F2F2" strokeWidth={6} strokeLinecap="round" />
      {coupe > 0 && coupe < 0.5 ? <path d={`M${(hx + x1) / 2 - 30} ${my + 60} l60 -40`} stroke={ROUGE} strokeWidth={8} strokeLinecap="round" opacity={1 - 2 * coupe} /> : null}
    </g>
  );
};

// le mur invisible : il n'apparaît qu'au choc (un panneau rouge barré de Wi-Fi), puis s'efface
const MurInvisible: React.FC<{t: number}> = ({t}) => {
  const p = prog(t, T_MUR, 0.45);
  if (p <= 0 || p >= 1) return null;
  const op = (1 - p) * (0.6 + 0.4 * Math.sin(p * 40));
  return (
    <g opacity={op}>
      <rect x={MUR - 18} y={-360} width={36} height={360} rx={10} fill="#E23B3B" opacity={0.25} stroke={ROUGE} strokeWidth={5} />
      {[0, 1, 2].map((k) => <WifiBarre key={k} x={MUR} y={-300 + 110 * k} s={0.7} col={ROUGE} />)}
      <circle cx={MUR} cy={-170} r={30 + 220 * eOut(p)} fill="none" stroke="#FFFFFF" strokeWidth={6 * (1 - p)} />
    </g>
  );
};

// la bulle moqueuse qui sort du téléphone : le pote vert, dépité (et bloqué lui aussi)
const BullePote: React.FC<{t: number; px: number; py: number}> = ({t, px, py}) => {
  const s = pop(t, Q.FRERE - 0.12, 0.3) * (1 - prog(t, Q.TOUTLEMONDE - 0.15, 0.12));
  if (s <= 0.01) return null;
  const bx = px + 190, by = py - 170;
  const nod = 10 + 6 * Math.sin(t * 3);
  return (
    <g transform={`translate(${bx} ${by}) scale(${s}) translate(${-bx} ${-by})`}>
      <path d={`M${px + 26} ${py - 30} L${bx - 60} ${by + 70} L${bx - 10} ${by + 82} Z`} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={5} strokeLinejoin="round" />
      <rect x={bx - 150} y={by - 120} width={300} height={210} rx={40} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={6} filter={fx('glowS')} />
      <g transform={`translate(${bx - 40} ${by + 82}) scale(0.62)`}>
        <Bonhomme x={0} y={0} s={1} pose={{la: [8, 10], ra: [-8, 10], ll: [4, 0], rl: [-4, 0]}} fill={VERT} nod={nod} id="pote" expr={{tristesse: 1, regardBas: 1, sueur: 1, t}} glow={false} />
      </g>
      <WifiBarre x={bx + 80} y={by - 40} s={0.8} col={ROUGE} />
      <text x={bx + 80} y={by + 50} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={34} fill="#F2F2F2">-_-</text>
    </g>
  );
};

// TOUT LE MONDE : des dizaines de bonshommes au bord de leur trou, chacun face à son jeton enrubanné ; les fils du téléphone se croisent
const GX2 = 1500, GY2 = 700;
const GRILLE: {i: number; j: number; col: string}[] = [];
{
  const cols = ['#57E389', '#4DB5FF', '#FF6CB8', '#FFB347', '#B388FF', '#7CF0E0', '#FF8A80', '#C6FF6B', '#FFD166', '#80D8FF'];
  let n = 0;
  for (let j = -3; j <= 2; j++) for (let i = -1; i <= 1; i++) if (i || j) GRILLE.push({i, j, col: cols[n++ % cols.length]});
}
const unPote = (g: {i: number; j: number; col: string}, k: number, t: number, tel: boolean, pont = 0, trav = 0, gold = 0) => {
  const hx = HX + GX2 * g.i, gy = GY2 * g.j;
  const fx0 = lerp(hx - 265 - 60, hx + 265 + 120, trav);
  const court = trav > 0.01 && trav < 0.99;
  const pose = tel ? POSE_TEL : court ? runPose(t * 11 + k, 1) : gold > 0.5 ? PZ.cheer : PZ.stand;
  return (
    <g key={k}>
      <Sol y={gy} x0={hx - 640} x1={hx + 600} trous={[[hx - 265, hx + 265]]} col="#BDBDBD" w={7} />
      <Trou x={hx} y={gy} rx={265} t={t + k} ouvert={1} chaud={0.2} seed={k + 2} debris={0} />
      {pont > 0 ? Array.from({length: 6}).map((_, b) => <BlocOr key={b} x={hx - 265 + 44 + b * 88} y={gy} s={eOut(clamp(pont * 6 - b))} w={92} />) : null}
      {gold < 0.5 ? (
        <g transform={`translate(${hx + 420} ${gy - 330})`} opacity={1 - gold * 2}>
          <JetonTourne t={t + k * 0.37} x={0} y={0} taille={0.34} lum={1.3} />
          <Ruban x={0} y={0} ang={28} L={300} s={1} />
          <Ruban x={0} y={0} ang={-28} L={300} s={1} />
        </g>
      ) : null}
      <PoseFig x={fx0} y={gy} s={PS * 1.25} pose={pose} fill={g.col} gold={gold} id={`pote${k}`} />
      {tel ? <Tel x={fx0 + 28} y={gy - 260} s={1.6} t={t + k * 0.3} col={g.col} /> : null}
    </g>
  );
};
const GrillePotes: React.FC<{t: number}> = ({t}) => {
  const vis = win(t, Q.TOUTLEMONDE - 0.2, Q.SEMAINES - 0.15, 0.05, 0.12);
  if (vis <= 0.01) return null;
  return (
    <g opacity={vis}>
      {GRILLE.map((g, k) => unPote(g, k, t, true))}
      {/* les fils du téléphone, d'un trou à l'autre, qui se croisent */}
      {GRILLE.map((g, k) => {
        const h = GRILLE[(k * 7 + 3) % GRILLE.length];
        const x1 = HX + GX2 * g.i - 300, y1 = GY2 * g.j - 260, x2 = HX + GX2 * h.i - 300, y2 = GY2 * h.j - 260;
        return <path key={'f' + k} d={`M${x1} ${y1} Q${(x1 + x2) / 2 + 300 * Math.sin(k)} ${Math.min(y1, y2) - 500} ${x2} ${y2}`} fill="none" stroke="#F2F2F2" strokeWidth={12} strokeDasharray="44 34" strokeDashoffset={-t * 400} opacity={0.45} />;
      })}
      <Stamp x={HX} y={-430} txt="TOUT LE MONDE" s={pop(t, Q.TOUTLEMONDE - 0.03, 0.25)} col={ROUGE} rot={-7} size={430} />
    </g>
  );
};

// la section 1 complète (dessinée après le décor permanent)
const Section1: React.FC<{t: number; hx: number}> = ({t, hx}) => {
  if (t > Q.SEMAINES) return null;
  const srv = pop(t, Q.SERVEURS - 0.08, 0.3) * (1 - prog(t, T_ECHELLE - 0.1, 0.2));
  const lance = eOut(prog(t, T_ECHELLE, T_POSE - T_ECHELLE));        // l'échelle bascule de verticale à horizontale
  const echBug = win(t, T_CASSE - 0.06, T_CASSE + 0.16, 0.02, 0.05);
  const echCasse = prog(t, T_CASSE + 0.1, 0.6);
  const cptS = t < Q.APPELLE - 0.2 ? pop(t, Q.UNE - 0.05, 0.3) : 1 - prog(t, Q.APPELLE - 0.2, 0.15);
  const rouge = t > T_MUR ? 1 : 0;
  const tremble = t > T_MUR ? (rnd(Math.floor(t * 40)) - 0.5) * 10 : 0;
  const coupDOr = t > Q.UNE - 0.05 && t < Q.UNE + 0.25 ? 1 - prog(t, Q.UNE - 0.05, 0.3) : t > Q.UNE2 - 0.05 && t < Q.UNE2 + 0.25 ? 1 - prog(t, Q.UNE2 - 0.05, 0.3) : 0;
  return (
    <g>
      <WifiGlitch t={t} />
      {srv > 0.01 ? <Serveur x={SRV.x} y={SRV.y} s={1.7 * srv} t={t} fume={prog(t, Q.SERVEURS, 0.4)} /> : null}
      <FenetreErreur t={t} />
      {t > T_ECHELLE && t < T_CASSE + 0.75 ? (
        <g transform={`rotate(${-82 * (1 - lance)} ${ECH.x0 - 20} ${ECH.y})`}>
          <Echelle x0={ECH.x0} x1={ECH.x1} y={ECH.y} bug={echBug} casse={echCasse} t={t} />
        </g>
      ) : null}
      <Corde t={t} hx={hx} />
      <MurInvisible t={t} />
      {cptS > 0.01 ? (
        <g transform={`translate(${tremble} 0)`}>
          {coupDOr > 0.01 ? <circle cx={CPT.x} cy={CPT.y} r={140 + 220 * (1 - coupDOr)} fill="none" stroke={C.goldHi} strokeWidth={10 * coupDOr} opacity={coupDOr} /> : null}
          <Compteur x={CPT.x} y={CPT.y} s={cptS * (1 + 0.25 * coupDOr)} val="1" rouge={rouge} />
        </g>
      ) : null}
      <GrillePotes t={t} />
    </g>
  );
};

// ═════════════ SECTION 2 : LA FIN DE L'EVENT (16,8 → 23,7 s) ═════════════
const CARTE = {x: -5, y: -150};              // la grande carte, dans ses mains
const HORLOGE = {x: HX, y: -540, r: 175};    // l'horloge (au-dessus du trou)
const T_GLISSE = Q.DEGOUTE + 0.05;           // la carte lui échappe…
const T_VISAGE = Q.DEGOUTE + 0.62;           // gros plan sur son visage
const POSE_CARTE: PoseSet = {la: [118, 62], ra: [112, 66], ll: [6, 0], rl: [-6, 0], nod: 12};
const POSE_LACHE: PoseSet = {la: [70, 20], ra: [64, 24], ll: [8, 2], rl: [-8, 2], nod: 4, lean: 6};

// la grande carte des routes : les pointillés dorés se tracent, les coffres se cochent un par un
const CarteGrande: React.FC<{t: number; x: number; y: number; s: number; rot?: number}> = ({t, x, y, s, rot = 0}) => {
  if (s <= 0.01) return null;
  const trace = prog(t, Q.SEMAINES - 0.1, Q.ROUTES + 0.3 - Q.SEMAINES);
  const route = 'M-140 70 C-110 20 -80 60 -50 20 S0 -40 30 -10 S90 30 110 -20 S140 -70 150 -80';
  const coffres: [number, number, number][] = [[-50, 20, Q.SEMAINES], [30, -10, S.PREPARER0], [110, -20, Q.ROUTES]];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-175 -105 L-60 -120 L60 -98 L175 -115 L175 105 L60 122 L-60 100 L-175 118 Z" fill="#141008" stroke={C.goldHi} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-60 -120 V100 M60 -98 V122" stroke={C.gold} strokeWidth={2.5} opacity={0.55} />
      <path d={route} fill="none" stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" strokeDasharray="14 12" pathLength={1000} style={{strokeDasharray: `14 12`}} opacity={0.25} />
      <path d={route} fill="none" stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" pathLength={1000} strokeDasharray={`${1000 * trace} 1000`} />
      <circle cx={-140} cy={70} r={10} fill={C.goldHi} />
      {/* les flèches */}
      <path d="M-120 -60 h40 l-12 -10 m12 10 l-12 10" stroke="#F2F2F2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      <path d="M100 70 h-40 l12 -10 m-12 10 l12 10" stroke="#F2F2F2" strokeWidth={4} fill="none" strokeLinecap="round" opacity={0.7} />
      {coffres.map(([cx, cy, t0], k) => {
        const c = pop(t, t0 - 0.05, 0.3), v = pop(t, t0 + 0.12, 0.25);
        return (
          <g key={k} transform={`translate(${cx} ${cy - 34}) scale(${c})`}>
            <rect x={-26} y={-18} width={52} height={36} rx={6} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={4} />
            <path d="M-26 -4 H26" stroke={C.goldHi} strokeWidth={3} />
            <rect x={-6} y={-8} width={12} height={10} rx={2} fill={C.goldHi} />
            <g transform={`translate(24 -22) scale(${v})`}><circle r={16} fill={VERT} /><path d="M-8 0 l5 6 l10 -12" stroke="#0B0B0B" strokeWidth={4.5} fill="none" strokeLinecap="round" strokeLinejoin="round" /></g>
          </g>
        );
      })}
    </g>
  );
};

// l'horloge plate : cercle noir, contour doré, deux aiguilles qui filent jusqu'à 19:20… clac
const Horloge: React.FC<{t: number}> = ({t}) => {
  const s = pop(t, S.ET1920 - 0.08, 0.28) * (1 - prog(t, Q.JETON1 - 0.3, 0.2));
  if (s <= 0.01) return null;
  const p = eOut(prog(t, S.ET1920, Q.H1920 + 0.04 - S.ET1920));
  const clac = t > Q.H1920 + 0.04 ? Math.sin((t - Q.H1920 - 0.04) * 40) * Math.exp(-(t - Q.H1920 - 0.04) * 9) : 0;
  const mins = lerp(15 * 60 + 5, 19 * 60 + 20, p);       // de 15:05 à 19:20
  const aM = ((mins % 60) / 60) * 360 + 5 * clac, aH = (((mins / 60) % 12) / 12) * 360 + 2 * clac;
  const {x, y, r} = HORLOGE;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle r={r} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={10} filter={fx('glowS')} />
      {Array.from({length: 12}).map((_, k) => {
        const an = (k / 12) * Math.PI * 2;
        return <path key={k} d={`M${Math.sin(an) * r * 0.78} ${-Math.cos(an) * r * 0.78} L${Math.sin(an) * r * 0.9} ${-Math.cos(an) * r * 0.9}`} stroke={k % 3 ? '#9A9A9A' : '#F2F2F2'} strokeWidth={k % 3 ? 5 : 9} strokeLinecap="round" />;
      })}
      <path d={`M0 0 L${Math.sin((aH * Math.PI) / 180) * r * 0.5} ${-Math.cos((aH * Math.PI) / 180) * r * 0.5}`} stroke="#F2F2F2" strokeWidth={14} strokeLinecap="round" />
      <path d={`M0 0 L${Math.sin((aM * Math.PI) / 180) * r * 0.74} ${-Math.cos((aM * Math.PI) / 180) * r * 0.74}`} stroke={C.goldHi} strokeWidth={9} strokeLinecap="round" />
      <circle r={14} fill={C.goldHi} />
      <text y={r + 70} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={64} fill={t > Q.H1920 ? ROUGE : '#F2F2F2'}>{String(Math.floor(mins / 60)).padStart(2, '0')}:{String(Math.floor(mins % 60)).padStart(2, '0')}</text>
    </g>
  );
};

// « RIEN » : les lettres claquent, puis tombent une par une dans le trou
const MotRien: React.FC<{t: number}> = ({t}) => {
  if (t < Q.RIEN - 0.03 || t > S.ET1920 + 99 && false) return null;
  const s = pop(t, Q.RIEN - 0.03, 0.22);
  if (t > Q.FINAL) return null;
  return (
    <g>
      {['R', 'I', 'E', 'N'].map((l, k) => {
        const f = prog(t, Q.RIEN + 0.45 + 0.12 * k, 0.9);
        const x = 20 + 95 * k + 40 * f * (k - 1.5), y = -40 + 700 * f * f;
        return <text key={k} x={x} y={y} transform={`rotate(${f * (k % 2 ? 260 : -220)} ${x} ${y - 40}) scale(${s}) `} style={{transformOrigin: `${x}px ${y}px`}} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={150} fill="#D8D8D8" opacity={1 - clamp((f - 0.7) / 0.3)} filter={fx('glowS')}>{l}</text>;
      })}
    </g>
  );
};

const CarteDevant: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  if (t < Q.SEMAINES - 0.4 || t > Q.FINAL) return null;
  const vol = prog(t, T_GLISSE, 0.75);
  const enMain = t < T_GLISSE;
  const cx = enMain ? h.x + 212 : lerp(h.x + 212, HX + 40, eOut(vol));
  const cy = enMain ? h.y - 150 : lerp(-150, 520, vol * vol) - 160 * Math.sin(Math.PI * Math.min(1, vol * 1.4));
  const cs = (t < S.JETAIS - 0.1 ? pop(t, Q.SEMAINES - 0.3, 0.25) : 1) * (1 - 0.6 * vol);
  const visCarte = (t < Q.H1920 - 0.3 || t > S.JETAIS - 0.15) && vol < 1;
  return visCarte ? <CarteGrande t={t} x={cx} y={cy} s={cs * 0.9} rot={enMain ? -4 : 900 * vol} /> : null;
};
const Section2: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  if (t < Q.SEMAINES - 0.4 || t > Q.FINAL) return null;
  return (
    <g>
      <Horloge t={t} />
      <MotRien t={t} />
    </g>
  );
};

// ═════════════ SECTION 3 : LE CONCERT, LE CADEAU, CAPITAINE X, MIKU (23,7 → 32,8 s) ═════════════
const SC = {x: HX + 60, y: -1150};           // la scène géante de l'event final, dans le ciel au-dessus du trou
const TRAV = {w: 560, h: 519};               // l'image de Travis (740 × 686) : jamais affichée à plus de 740 px de large
const GATEAU = {x: -360, y: 0};
const CAP = {x: -360, y: -500, w: 370, h: 505}; // la carte Capitaine X (image 740 × 1010)
const MIKU = {x: 250, y: -560, w: 136, h: 320}; // la carte Miku (image 204 × 480 : affichée au plus à sa taille d'origine)
const T_OUVRE = Q.CAPITAINE - 0.12;
const POSE_CRIE: PoseSet = {la: [150, 30], ra: [160, 24], ll: [14, 4], rl: [-12, 4], lean: -10, nod: -24};
const POSE_BAILLE: PoseSet = {la: [168, 40], ra: [176, 36], ll: [4, 0], rl: [-4, 0], nod: -14};

// la scène : cadre, rideau rouge qui s'ouvre, projecteurs ; la « photocopie » de Travis de travers
const Scene3: React.FC<{t: number}> = ({t}) => {
  const vis = pop(t, Q.FINAL - 0.45, 0.3) * (1 - prog(t, Q.CERISE - 0.25, 0.2));
  if (vis <= 0.01) return null;
  const rideau = eInOut(prog(t, Q.FINAL - 0.02, 0.5));
  const copie = pop(t, Q.PALE - 0.08, 0.3);
  const W = 1000, H = 640;
  // le bord en dents de scie (mal découpé)
  const dents: string[] = [];
  const n = 26;
  for (let k = 0; k <= n; k++) dents.push(`${-TRAV.w / 2 + (TRAV.w * k) / n} ${-TRAV.h / 2 + (k % 2 ? 14 : -4) + 10 * rnd(k + 300)}`);
  for (let k = 0; k <= n; k++) dents.push(`${TRAV.w / 2 + (k % 2 ? -14 : 4) - 8 * rnd(k + 330)} ${-TRAV.h / 2 + (TRAV.h * k) / n}`);
  for (let k = n; k >= 0; k--) dents.push(`${-TRAV.w / 2 + (TRAV.w * k) / n} ${TRAV.h / 2 + (k % 2 ? -12 : 4) - 10 * rnd(k + 360)}`);
  for (let k = n; k >= 0; k--) dents.push(`${-TRAV.w / 2 + (k % 2 ? 14 : -4) + 8 * rnd(k + 390)} ${-TRAV.h / 2 + (TRAV.h * k) / n}`);
  const decolle = 0.5 + 0.5 * Math.sin(t * 3);
  return (
    <g opacity={vis} transform={`translate(${SC.x} ${SC.y})`}>
      <defs>
        <clipPath id="decoupe"><polygon points={dents.join(' ')} /></clipPath>
        <filter id="photocopie"><feColorMatrix type="saturate" values="0" /><feComponentTransfer><feFuncR type="linear" slope={1.5} intercept={-0.12} /><feFuncG type="linear" slope={1.5} intercept={-0.12} /><feFuncB type="linear" slope={1.5} intercept={-0.12} /></feComponentTransfer></filter>
      </defs>
      {/* projecteurs (lumière diffuse) */}
      <Rayons x={-W / 2 + 60} y={-H / 2 - 20} r={500} op={0.5 * rideau} t={t} n={10} halo={0.5} />
      <Rayons x={W / 2 - 60} y={-H / 2 - 20} r={500} op={0.5 * rideau} t={t + 3} n={10} halo={0.5} />
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={18} fill="#070707" stroke="#F2F2F2" strokeWidth={8} filter={fx('glowS')} />
      {/* la photocopie, de travers, avec un coin qui se décolle et un double mal aligné */}
      {copie > 0.01 && IMG_TRAVIS ? (
        <g transform={`translate(0 10) rotate(-6) scale(${copie})`}>
          <image href={staticFile(IMG_TRAVIS)} x={-TRAV.w / 2 + 14} y={-TRAV.h / 2 + 9} width={TRAV.w} height={TRAV.h} opacity={0.22} filter="url(#photocopie)" clipPath="url(#decoupe)" preserveAspectRatio="xMidYMid meet" />
          <rect x={-TRAV.w / 2} y={-TRAV.h / 2} width={TRAV.w} height={TRAV.h} fill="#BDBDBD" clipPath="url(#decoupe)" />
          <image href={staticFile(IMG_TRAVIS)} x={-TRAV.w / 2} y={-TRAV.h / 2} width={TRAV.w} height={TRAV.h} filter="url(#photocopie)" clipPath="url(#decoupe)" preserveAspectRatio="xMidYMid meet" />
          <path d={`M${TRAV.w / 2 - 120} ${-TRAV.h / 2} L${TRAV.w / 2} ${-TRAV.h / 2} L${TRAV.w / 2} ${-TRAV.h / 2 + 120} Z`} fill="#070707" />
          <path d={`M${TRAV.w / 2 - 120} ${-TRAV.h / 2} L${TRAV.w / 2 - 120 + 70 * decolle} ${-TRAV.h / 2 + 120 - 40 * decolle} L${TRAV.w / 2} ${-TRAV.h / 2 + 120} Z`} fill="#E8E8E8" stroke="#9A9A9A" strokeWidth={3} />
          <path d={`M${-TRAV.w / 2 + 40} ${TRAV.h / 2 - 30} l60 0`} stroke="#9A9A9A" strokeWidth={3} />
        </g>
      ) : null}
      {/* le rideau rouge (plat) qui s'ouvre */}
      {[0, 1].map((m) => {
        const dir = m ? 1 : -1;
        const w = (W / 2) * (1 - 0.86 * rideau);
        const x0 = m ? W / 2 - w : -W / 2;
        return (
          <g key={m}>
            <rect x={x0} y={-H / 2 + 8} width={w} height={H - 16} fill="#B62A2A" />
            {Array.from({length: 5}).map((_, k) => <path key={k} d={`M${x0 + ((k + 0.5) * w) / 5} ${-H / 2 + 8} V${H / 2 - 8}`} stroke="#7E1A1A" strokeWidth={5} opacity={0.8} />)}
            <path d={`M${m ? x0 : x0 + w} ${-H / 2 + 8} V${H / 2 - 8}`} stroke="#F2B0B0" strokeWidth={4} opacity={0.6 + 0 * dir} />
          </g>
        );
      })}
      <rect x={-W / 2 - 20} y={-H / 2 - 40} width={W + 40} height={50} rx={12} fill="#B62A2A" stroke="#F2F2F2" strokeWidth={5} />
      {/* le public : un petit bonhomme bâille */}
      {[-380, -300, 300, 380].map((dx, k) => {
        const baille = k === 0 ? win(t, S.CELUI - 0.3, Q.CERISE - 0.3, 0.25, 0.2) : 0;
        return (
          <g key={k} transform={`translate(${dx} ${H / 2 + 230}) scale(0.9)`}>
            <Bonhomme x={0} y={0} s={1} pose={baille > 0.3 ? POSE_BAILLE : PZ.stand} fill="#9A9A9A" flip={dx > 0} nod={-14} id={`public${k}`} expr={baille > 0.3 ? {joie: 0.8, machoire: 1, t} : {t}} glow={false} />
            {baille > 0.3 ? <text x={40} y={-230} fontFamily="JB" fontWeight={800} fontSize={44} fill="#BDBDBD" opacity={baille}>{'z Z z'}</text> : null}
          </g>
        );
      })}
    </g>
  );
};

// la cerise qui tombe sur le gâteau, puis la boîte cadeau dorée qui tremble, s'ouvre : la carte Capitaine X claque
const Cadeau: React.FC<{t: number}> = ({t}) => {
  if (t < Q.CERISE - 0.3 || t > Q.ELLE) return null;
  const gat = pop(t, Q.CERISE - 0.25, 0.25) * (1 - prog(t, S.MA - 0.12, 0.1));
  const chute = prog(t, Q.CERISE, S.GATEAU - Q.CERISE);
  const reb = t > S.GATEAU ? Math.abs(Math.sin((t - S.GATEAU) * 14)) * 60 * Math.exp(-(t - S.GATEAU) * 5) : 0;
  const cy = chute < 1 ? lerp(-900, -228, chute * chute) : -228 - reb;
  const boite = pop(t, S.MA - 0.1, 0.25);
  const tremble = t < T_OUVRE ? (rnd(Math.floor(t * 50)) - 0.5) * 12 * prog(t, S.MA, 0.3) : 0;
  const ouvre = eOut(prog(t, T_OUVRE, 0.4));
  const carte = eOut(prog(t, Q.CAPITAINE - 0.06, 0.22));
  const fond = 1 - prog(t, Q.ELLE - 0.35, 0.3);
  const nuage = pop(t, Q.ENOR - 0.05, 0.3) * fond;
  return (
    <g>
      {gat > 0.01 ? (
        <g transform={`translate(${GATEAU.x} ${GATEAU.y}) scale(${gat})`}>
          <ellipse cx={0} cy={-6} rx={190} ry={18} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={6} />
          <rect x={-150} y={-120} width={300} height={110} rx={14} fill="#2A1A12" stroke="#F2F2F2" strokeWidth={6} />
          <rect x={-110} y={-200} width={220} height={84} rx={12} fill="#2A1A12" stroke="#F2F2F2" strokeWidth={6} />
          <path d="M-110 -196 h220 v22 q-14 22 -28 0 q-14 26 -28 0 q-14 20 -28 0 q-14 26 -28 0 q-14 20 -28 0 q-14 26 -28 0 q-14 20 -28 0 q-14 24 -24 0 Z" fill="#F2F2F2" />
          <path d="M-150 -116 h300 v20 q-16 22 -32 0 q-16 26 -32 0 q-16 20 -32 0 q-16 26 -32 0 q-16 20 -32 0 q-16 26 -32 0 q-16 20 -32 0 q-16 24 -32 0 q-16 20 -12 0 Z" fill="#F2F2F2" />
        </g>
      ) : null}
      {gat > 0.01 && t > Q.CERISE - 0.05 ? (
        <g transform={`translate(${GATEAU.x} ${cy})`}>
          <path d="M0 -26 q10 -40 40 -52" stroke="#57E389" strokeWidth={6} fill="none" strokeLinecap="round" />
          <circle cx={0} cy={0} r={30} fill="#E23B3B" stroke="#FFFFFF" strokeWidth={4} />
          <circle cx={-10} cy={-10} r={7} fill="#FFFFFF" opacity={0.7} />
        </g>
      ) : null}
      {boite > 0.01 ? <g transform={`translate(${tremble} 0)`}><GiftBox x={GATEAU.x} y={0} s={0.85 * boite} open={ouvre} t={t} lab={0} /></g> : null}
      {/* la carte Capitaine X (cadre plat, jamais plus grande que l'image d'origine) */}
      {carte > 0.01 ? <CarteImage x={GATEAU.x + (CAP.x - GATEAU.x) * carte} y={lerp(-140, CAP.y, carte)} s={lerp(0.3, 1, carte)} img="scandale/capitaine_x_or.png" w={CAP.w} h={CAP.h} rot={lerp(-20, 0, carte)} op={fond} /> : null}
      {/* la déception : un petit nuage gris et son éclair */}
      {nuage > 0.01 ? (
        <g transform={`translate(${CAP.x + 150} ${CAP.y - 360}) scale(${nuage})`}>
          <path d="M-120 20 a50 50 0 0 1 40 -70 a70 70 0 0 1 130 -10 a50 50 0 0 1 70 80 Z" fill="#5A5A5A" stroke="#BDBDBD" strokeWidth={5} />
          {Math.sin(t * 30) > -0.2 ? <path d="M10 26 l-30 70 h34 l-24 70 l60 -96 h-34 l24 -44 Z" fill={C.goldHi} opacity={0.9} /> : null}
        </g>
      ) : null}
    </g>
  );
};

// « c'est une blague… » : la mâchoire tombe jusqu'au sol (et s'écrase), l'œil tressaute
const Machoire: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  const p = prog(t, Q.BLAGUE - 0.12, 0.28);
  if (p <= 0 || t > Q.ELLE - 0.1) return null;
  const x0 = h.x + PS * 16, y0 = h.y - PS * 139;
  const L = lerp(10, -y0 - 20, eOut(p));
  const ecrase = t > Q.BLAGUE + 0.16 ? Math.exp(-(t - Q.BLAGUE - 0.16) * 7) * Math.abs(Math.sin((t - Q.BLAGUE - 0.16) * 18)) : 0;
  const w = 16 + 22 * ecrase + 10 * (p >= 1 ? 1 : 0);
  return (
    <g>
      <rect x={x0 - w / 2} y={y0} width={w} height={L * (1 - 0.15 * ecrase)} rx={w / 2} fill="#050505" stroke="#F2F2F2" strokeWidth={4} />
      <ellipse cx={x0} cy={y0 + L * (1 - 0.15 * ecrase)} rx={w * 0.9} ry={10 - 4 * ecrase} fill="#F2F2F2" />
    </g>
  );
};

// la carte Miku : une vision dorée au-dessus du trou… puis elle se dissout en paillettes qui tombent dans le vide
const Vision: React.FC<{t: number}> = ({t}) => {
  if (t < Q.ELLE - 0.2 || t > Q.ETEINT) return null;
  const s = pop(t, Q.ELLE - 0.12, 0.3);
  const fond = prog(t, Q.MIKU + 0.55, 0.45);
  return (
    <g>
      <Rayons x={MIKU.x} y={MIKU.y} r={620} op={0.9 * (1 - fond)} t={t} n={22} halo={1} />
      <CarteImage x={MIKU.x} y={MIKU.y} s={s} img="scandale/miku_or.png" w={MIKU.w} h={MIKU.h} op={1 - fond} />
      {fond > 0 ? Array.from({length: 70}).map((_, k) => {
        const u = clamp((t - (Q.MIKU + 0.5 + 0.25 * rnd(k + 500))) / 1.1);
        if (u <= 0 || u >= 1) return null;
        const x0 = MIKU.x + (rnd(k + 501) - 0.5) * (MIKU.w + 40), y0 = MIKU.y + (rnd(k + 502) - 0.5) * (MIKU.h + 40);
        const x = lerp(x0, HX + (rnd(k + 503) - 0.5) * 300, u) + 60 * Math.sin(u * 6 + k);
        const y = y0 - 120 * Math.sin(Math.PI * Math.min(1, u * 1.6)) + 900 * u * u;
        return <path key={k} d={`M${x} ${y - 9} L${x + 3} ${y - 3} L${x + 9} ${y} L${x + 3} ${y + 3} L${x} ${y + 9} L${x - 3} ${y + 3} L${x - 9} ${y} L${x - 3} ${y - 3} Z`} fill={C.goldHi} opacity={1 - u} />;
      }) : null}
    </g>
  );
};

// les traits de cri autour de sa tête
const TraitsCri: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  const f = win(t, Q.ELLE - 0.05, Q.MIKU + 0.7, 0.05, 0.2);
  if (f <= 0.01) return null;
  const cx = h.x + 10, cy = h.y - 200;
  return (
    <g opacity={f}>
      {Array.from({length: 9}).map((_, k) => {
        const an = -Math.PI * 0.85 + (k / 8) * Math.PI * 0.95;
        const r0 = 62 + 10 * Math.sin(t * 30 + k), r1 = r0 + 34 + 14 * Math.sin(t * 24 + k * 2);
        return <path key={k} d={`M${cx + Math.cos(an) * r0} ${cy + Math.sin(an) * r0} L${cx + Math.cos(an) * r1} ${cy + Math.sin(an) * r1}`} stroke="#F2F2F2" strokeWidth={7} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ═════════════ SECTION 4 : LE NOIR (32,8 → 36,3 s) ═════════════
const PWR = {x: -300, y: -260};
const TEAL = '#4FC3D0';
const T_CLIC = Q.PC + 0.02;
const noir = (t: number) => win(t, T_CLIC, Q.SERVEURS2 - 0.08, 0.22, 0.12);
// le bouton power (plat) : on appuie… clic, tout s'éteint
const BoutonPower: React.FC<{t: number}> = ({t}) => {
  const s = pop(t, Q.ETEINT - 0.3, 0.25) * (1 - prog(t, T_CLIC + 0.25, 0.2));
  if (s <= 0.01) return null;
  const appui = win(t, T_CLIC - 0.06, T_CLIC + 0.1, 0.05, 0.08);
  const allume = t < T_CLIC;
  return (
    <g transform={`translate(${PWR.x} ${PWR.y}) scale(${s * (1 - 0.08 * appui)})`}>
      <circle r={150} fill="#0B0B0B" stroke={allume ? C.goldHi : '#5A5A5A'} strokeWidth={10} filter={fx('glowS')} />
      <path d="M-52 -58 A78 78 0 1 0 52 -58" fill="none" stroke={allume ? '#F2F2F2' : '#5A5A5A'} strokeWidth={18} strokeLinecap="round" />
      <path d="M0 -96 V-10" stroke={allume ? '#F2F2F2' : '#5A5A5A'} strokeWidth={18} strokeLinecap="round" />
    </g>
  );
};
// dans le noir : les anneaux du vide qui tournent sous ses pieds (bleu froid)
const AnneauxFroids: React.FC<{t: number; op: number}> = ({t, op}) =>
  op > 0.01 ? (
    <g opacity={op}>
      {Array.from({length: 6}).map((_, k) => {
        const r = 230 - 34 * k;
        return <ellipse key={k} cx={HX - 40} cy={40 + 6 * k} rx={r} ry={r * 0.36} fill="none" stroke={TEAL} strokeWidth={3} strokeDasharray={`${40 + 10 * k} ${26 + 6 * k}`} strokeDashoffset={(k % 2 ? 1 : -1) * t * 60} opacity={0.75 - 0.08 * k} />;
      })}
    </g>
  ) : null;

const Section3et4: React.FC<{t: number; h: Etat}> = ({t, h}) => {
  if (t < Q.FINAL - 0.5 || t > Q.SERVEURS2 + 0.2) return null;
  return (
    <g>
      <Scene3 t={t} />
      <Cadeau t={t} />
      <Vision t={t} />
      <BoutonPower t={t} />
    </g>
  );
};

// ═════════════ SECTION 5 : AUCUN CONTRÔLE, IL SE LÈVE, IL S'ÉLANCE (36,3 → 45,3 s) ═════════════
const SRV2 = {x: -380, y: -330};             // le serveur fumant (devant, à gauche)
const LOIN = {srv: {x: -650, y: -900}, sc: {x: HX + 60, y: -1450}}; // où ils reculent
const T_DEBOUT = Q.LEVER - 0.05;
const T_ELAN = Q.PREPARER - 0.06;
const T_COURT = Q.CROIRE - 0.08;
const T_BORD = S.JUSQUA + 0.2;               // il arrive au bord : le pied au-dessus du vide (suspense)
const X_ELAN = -260;
const POSE_ELAN2: PoseSet = {la: [-48, 30], ra: [-56, 30], ll: [36, 70], rl: [-24, 58], lean: 18};
const POSE_BORD: PoseSet = {la: [-30, 40], ra: [-60, 30], ll: [40, 30], rl: [-20, 10], lean: 16};
// un objet qui recule au loin et pâlit, avec un tampon gris « ✕ » qui claque dessus au mot « AUCUN »
const recule = (t: number, t0: number) => eInOut(prog(t, t0 + 0.15, 0.7));
const Tampon: React.FC<{t: number; t0: number; x: number; y: number; s: number}> = ({t, t0, x, y, s}) => {
  const p = prog(t, t0 - 0.04, 0.16);
  if (p <= 0) return null;
  const k = lerp(2.2, 1, eOut(p));
  return (
    <g transform={`translate(${x} ${y}) scale(${s * k}) rotate(-12)`} opacity={0.92}>
      <rect x={-130} y={-130} width={260} height={260} rx={30} fill="none" stroke="#9A9A9A" strokeWidth={22} />
      <path d="M-70 -70 L70 70 M70 -70 L-70 70" stroke="#9A9A9A" strokeWidth={30} strokeLinecap="round" />
    </g>
  );
};
const Section5: React.FC<{t: number}> = ({t}) => {
  if (t < Q.SERVEURS2 - 0.4 || t > Q.CA + 0.3) return null;
  // 1. le serveur
  const r1 = recule(t, Q.AUCUN1);
  const sx = lerp(SRV2.x, LOIN.srv.x, r1), sy = lerp(SRV2.y + 330, LOIN.srv.y + 330, r1), ss = lerp(1.9, 0.75, r1) * pop(t, Q.SERVEURS2 - 0.12, 0.3);
  // 2. le concert (la scène revient, avec sa photocopie)
  const vis2 = pop(t, a(21, 'le') - 0.12, 0.3);
  const r2 = recule(t, Q.AUCUN2);
  const cx = lerp(SC.x, LOIN.sc.x, r2), cy = lerp(SC.y, LOIN.sc.y, r2), cs = lerp(1, 0.45, r2);
  const j = jetonVu(t);
  return (
    <g>
      {ss > 0.01 ? (
        <g>
          <Serveur x={sx} y={sy} s={ss} t={t} fume={1 - 0.6 * r1} pale={prog(t, Q.AUCUN1, 0.3)} />
          <Tampon t={t} t0={Q.AUCUN1} x={sx} y={sy - 100 * ss} s={0.9 * ss} />
        </g>
      ) : null}
      {vis2 > 0.01 ? (
        <g opacity={1 - 0.6 * prog(t, Q.AUCUN2, 0.3)}>
          <g transform={`translate(${cx} ${cy}) scale(${cs * vis2}) translate(${-SC.x} ${-SC.y})`}>
            <Scene3 t={Q.TRAVIS + 0.3} />
          </g>
          <Tampon t={t} t0={Q.AUCUN2} x={cx} y={cy} s={2.1 * cs} />
        </g>
      ) : null}
      <Tampon t={t} t0={Q.AUCUN3} x={j.x} y={j.y} s={0.95 * j.s} />
    </g>
  );
};

// ═════════════ SECTION 6 : LE PONT DORÉ, TOUS LES PONTS, « VRAIS GAGNANTS » (45,3 → 51,5 s) ═════════════
const X_FIN_PONT = 600;
const T_ARRIVEE = Q.QUE + 0.5;
const xPont = (t: number) => lerp(-40, X_FIN_PONT, eInOut(prog(t, Q.CA - 0.05, T_ARRIVEE - Q.CA)));
const BLOCS_PONT = Array.from({length: 7}).map((_, b) => -30 + 44 + b * 88);
// les blocs d'or se posent sous ses pas, un par un ; ils restent allumés ensuite
const PontDore: React.FC<{t: number}> = ({t}) => {
  if (t < Q.CA - 0.1) return null;
  const x = xPont(t);
  return (
    <g>
      {BLOCS_PONT.map((bx, b) => {
        const t0 = b === 0 ? Q.CA - 0.02 : Q.CA + (b / BLOCS_PONT.length) * (T_ARRIVEE - Q.CA) * 0.92;
        const ok = x > bx - 70 || t > t0;
        const p = ok ? eOut(prog(t, Math.min(t0, t), 0.18)) : 0;
        return <BlocOr key={b} x={bx} y={0} s={p} w={92} lum={1 + 0.6 * (1 - prog(t, t0, 0.4))} />;
      })}
    </g>
  );
};
const GrillePonts: React.FC<{t: number}> = ({t}) => {
  const vis = win(t, Q.VOUS0 - 0.6, Q.JETON3 - 0.1, 0.12, 0.2);
  if (vis <= 0.01) return null;
  const gold = eInOut(prog(t, Q.VRAIS - 0.03, 0.4));
  return (
    <g opacity={vis}>
      {GRILLE.map((g, k) => {
        const pont = prog(t, S.VOUSFAIT - 0.2 + 0.05 * k, 1.0);
        const trav = eInOut(prog(t, Q.TOUS - 0.1 + 0.04 * k, 1.1));
        return unPote(g, k, t, false, pont, trav, gold);
      })}
      {/* les étoiles à 4 branches et l'onde de choc dorée */}
      {gold > 0 ? GRILLE.map((g, k) => {
        const x = HX + GX2 * g.i + 300, y = GY2 * g.j - 400;
        const e = pop(t, Q.VRAIS + 0.02 * k, 0.3) * (1 - prog(t, Q.VRAIS + 0.9, 0.4));
        return e > 0.01 ? <path key={'e' + k} transform={`translate(${x} ${y}) scale(${e * 3})`} d="M0 -30 L7 -7 L30 0 L7 7 L0 30 L-7 7 L-30 0 L-7 -7 Z" fill={C.goldHi} /> : null;
      }) : null}
    </g>
  );
};

// ═════════════ SECTION 7 : LE MENTAL, « REGARDE-MOI », « VOUS », LE MERCI (51,5 → 62,5 s) ═════════════
const MARCHE0 = S.FORGE - 0.6, MARCHE1 = Q.REGARDE - 0.15;      // il avance sur le nouveau pont, vers l'horizon
const X_REGARDE = 1650;
const FOULE = {x0: NOUVEAU + 150, n: 12};                     // la foule dorée (tous ceux qui ont traversé)
const xMarche = (t: number) => lerp(X_FIN_PONT, X_REGARDE, eInOut(prog(t, MARCHE0, MARCHE1 - MARCHE0)));
const POSE_POING: PoseSet = {la: [12, 18], ra: [166, 6], ll: [16, 4], rl: [-14, 4], lean: -4}; // le poing levé (bras arrière : le visage reste visible)
const POSE_VOUS: PoseSet = {la: [96, 6], ra: [100, 10], ll: [12, 2], rl: [-10, 2], lean: 8};
const POSE_TOI: PoseSet = {la: [92, 4], ra: [10, 14], ll: [8, 0], rl: [-8, 0]};
// le nouveau pont : il se construit devant lui, au-delà de l'écran (vers le nouveau sol)
const NouveauPont: React.FC<{t: number}> = ({t}) => {
  if (t < MARCHE0 - 0.5) return null;
  const n = Math.ceil((NOUVEAU - FALAISE) / 88);
  const tete = xMarche(t) + 520 + 900 * prog(t, Q.TOUTE - 0.1, 0.6);   // les blocs se posent loin devant lui
  return (
    <g>
      {Array.from({length: n}).map((_, b) => {
        const bx = FALAISE + 44 + b * 88;
        return <BlocOr key={b} x={bx} y={0} s={eOut(clamp((tete - bx) / 90))} w={92} />;
      })}
    </g>
  );
};
// le flash-back : le jeton, en gris, dans une petite bulle
const FlashBack: React.FC<{t: number; hx: number; hy: number}> = ({t, hx, hy}) => {
  const s = win(t, S.JETON4 - 0.12, S.MAIS2 - 0.08, 0.1, 0.1);
  if (s <= 0.01) return null;
  const bx = hx + 230, by = hy - 380;
  return (
    <g transform={`translate(${bx} ${by}) scale(${s})`}>
      <rect x={-150} y={-150} width={300} height={300} rx={36} fill="#0B0B0B" stroke="#9A9A9A" strokeWidth={6} />
      <JetonTourne t={t} x={0} y={0} taille={0.5} eteint={1} />
      <Ruban x={0} y={0} ang={28} L={300} s={1} gris={1} />
      <Ruban x={0} y={0} ang={-28} L={300} s={1} gris={1} />
      {[0, 1, 2].map((k) => <circle key={k} cx={-150 - 40 - 26 * k} cy={120 + 30 * k} r={14 - 3 * k} fill="#0B0B0B" stroke="#9A9A9A" strokeWidth={4} />)}
    </g>
  );
};
// la foule dorée, sur le nouveau sol ; elle lève les bras au « merci »
const Foule: React.FC<{t: number}> = ({t}) => {
  if (t < MARCHE0 || t > Q.MAINTENANT + 0.5) return null;
  const bras = t > S.VOUS3 - 0.4 ? 1 : 0;
  return (
    <g opacity={1 - prog(t, Q.MAINTENANT, 0.45)}>
      {Array.from({length: FOULE.n}).map((_, k) => {
        const x = FOULE.x0 + 90 * k + 30 * rnd(k + 600), y = -10 * (k % 3);
        const saute = bras ? -Math.abs(Math.sin(t * 7 + k)) * 26 : 0;
        return <PoseFig key={k} x={x} y={y + saute} s={PS * (0.9 + 0.15 * rnd(k + 601))} pose={bras ? PZ.cheer : PZ.stand} fill="#F2F2F2" gold={1} flip id={`foule${k}`} />;
      })}
    </g>
  );
};
// le merci : des cœurs plats et des bulles de commentaires qui poppent
const COMS = ['merci frérot', 'MENTAL 🔥', 'jusqu\'au bout', 'on lâche rien'];
const Merci: React.FC<{t: number}> = ({t}) => {
  if (t < Q.MERCI - 0.1 || t > Q.MAINTENANT + 0.6) return null;
  return (
    <g>
      {Array.from({length: 9}).map((_, k) => {
        const t0 = Q.MERCI - 0.05 + 0.11 * k;
        const v = clamp((t - t0) / 1.6);
        if (v <= 0 || v >= 1) return null;
        const x = FOULE.x0 + 80 + 110 * k + 40 * Math.sin(t * 3 + k), y = -380 - 520 * v;
        return <Heart key={k} x={x} y={y} s={(0.9 + 0.4 * rnd(k + 700)) * pop(t, t0, 0.2)} col={k % 3 ? C.goldHi : '#FF6CB8'} op={1 - v * v} />;
      })}
      {COMS.map((txt, k) => {
        const t0 = Q.MERCI + 0.15 + 0.22 * k;
        const v = clamp((t - t0) / 1.5);
        if (v <= 0 || v >= 1) return null;
        return <CmtBubble key={'m' + k} x={FOULE.x0 + 120 + (k % 2) * 520} y={-520 - 300 * v - 90 * k} s={0.95 * pop(t, t0, 0.2)} txt={txt} col={['#57E389', '#4DB5FF', C.goldHi, '#FF6CB8'][k]} />;
      })}
    </g>
  );
};
// « VOUS » énorme, au centre, qui claque
const MotVous: React.FC<{t: number}> = ({t}) => {
  const s = pop(t, Q.VOUS1 - 0.03, 0.22) * (1 - prog(t, Q.MERCI + 0.4, 0.3));
  if (s <= 0.01) return null;
  return (
    <g transform={`translate(${NOUVEAU - 60} -660) scale(${s})`}>
      <text x={0} y={0} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={300} fill={C.goldHi} filter={fx('glowS')}>VOUS</text>
    </g>
  );
};

// ═════════════ SECTION 8 : LE CTA, LES 3 CHEMINS, LA BOUCLE (62,5 → fin) ═════════════
const CARREFOUR = {x: NOUVEAU + 500, y: 0};
const CHEMINS = [
  {nom: 'MOTIVATION', icone: 'eclair', x1: NOUVEAU + 1500, y1: -900, t0: Q.MOTIVATION},
  {nom: 'FORTNITE', icone: 'manette', x1: NOUVEAU + 1750, y1: -300, t0: Q.FORTNITE},
  {nom: 'CRÉATION', icone: 'clap', x1: NOUVEAU + 1500, y1: 300, t0: Q.CREE},
];
const T_BOUCLE = Q.MENTAL2 + 0.95;
const Icone: React.FC<{k: string; t: number}> = ({k, t}) => {
  if (k === 'eclair') return <path d="M8 -34 L-14 4 H2 L-6 34 L18 -6 H2 Z" fill={C.goldHi} />;
  if (k === 'manette') return <g><rect x={-30} y={-16} width={60} height={34} rx={17} fill="none" stroke={C.goldHi} strokeWidth={6} /><path d="M-16 0 h12 M-10 -6 v12" stroke={C.goldHi} strokeWidth={5} strokeLinecap="round" /><circle cx={12} cy={-2} r={4} fill={C.goldHi} /><circle cx={20} cy={6} r={4} fill={C.goldHi} /></g>;
  return <g><rect x={-28} y={-12} width={56} height={34} rx={4} fill="none" stroke={C.goldHi} strokeWidth={6} /><path d="M-28 -12 l10 -16 h46 l-10 16 M-12 -28 l-8 16 M6 -28 l-8 16" stroke={C.goldHi} strokeWidth={5} fill="none" strokeLinejoin="round" /><text x={0} y={60 - 0 * t} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={1} fill="none">.</text></g>;
};
const Chemins: React.FC<{t: number}> = ({t}) => {
  if (t < Q.MAINTENANT) return null;
  const couronne = eOut(prog(t, S.LIKE + 0.05, 0.6));
  const flash = win(t, Q.PROCHAINE - 0.05, Q.PROCHAINE + 0.5, 0.04, 0.3);
  return (
    <g>
      {CHEMINS.map((c, k) => {
        const p = eOut(prog(t, c.t0 - 0.35, 0.45));
        if (p <= 0) return null;
        const ex = lerp(CARREFOUR.x, c.x1, p), ey = lerp(CARREFOUR.y, c.y1, p);
        const panneau = pop(t, c.t0 - 0.05, 0.3);
        return (
          <g key={k}>
            <path d={`M${CARREFOUR.x} ${CARREFOUR.y} L${ex} ${ey}`} stroke={C.goldHi} strokeWidth={14} strokeDasharray="34 26" strokeLinecap="round" opacity={0.85} />
            {panneau > 0.01 ? (
              <g transform={`translate(${c.x1} ${c.y1 - 40}) scale(${panneau})`}>
                <path d="M0 0 V120" stroke="#F2F2F2" strokeWidth={10} />
                <rect x={-200} y={-90} width={400} height={96} rx={18} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={6} filter={fx('glowS')} />
                <g transform="translate(-140 -42)"><Icone k={c.icone} t={t} /></g>
                <text x={30} y={-26} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={46} fill="#F2F2F2">{c.nom}</text>
              </g>
            ) : null}
          </g>
        );
      })}
      {/* le gag du chemin « motivation » : il dort dans son lit… la botte surgit et l'éjecte */}
      <GagBotte t={t} />
      {/* le petit coffre du chemin « Fortnite » */}
      <MiniChest x={CHEMINS[1].x1 + 60} y={CHEMINS[1].y1 + 190} s={0.7} t={t} t0={Q.FORTNITE + 0.1} />
      {/* le curseur du chemin « création » */}
      {t > Q.CREE - 0.1 ? <text x={CHEMINS[2].x1 - 10} y={CHEMINS[2].y1 + 220} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={110} fill={C.goldHi}>{'>'}{Math.floor(t * 2.5) % 2 ? '_' : ' '}</text> : null}
      {/* le cœur géant traverse l'écran et pose une couronne… mais un flash cache sur quel chemin */}
      {t > Q.COMM2 - 0.2 && t < Q.NOUVEL ? (() => {
        const v = prog(t, Q.COMM2 - 0.2, Q.PROCHAINE - Q.COMM2 + 0.1);
        const hx = lerp(NOUVEAU - 400, NOUVEAU + 2100, v), hy = -700 - 220 * Math.sin(Math.PI * v);
        return (
          <g>
            {v < 1 ? <Heart x={hx} y={hy} s={6} col="#FF6CB8" /> : null}
            {couronne > 0 && flash < 0.98 ? <g opacity={1 - flash}>{/* (la couronne) */}</g> : null}
          </g>
        );
      })() : null}
    </g>
  );
};
// le gag : un bonhomme dort dans un lit plat ; une botte surgit et l'éjecte
const GagBotte: React.FC<{t: number}> = ({t}) => {
  if (t < Q.MOTIVATION - 0.2) return null;
  const lit = pop(t, S.METTRE - 0.2, 0.3);
  if (lit <= 0.01) return null;
  const x = CHEMINS[0].x1 - 420, y = CHEMINS[0].y1 + 200;
  const coup = prog(t, Q.CUL - 0.04, 0.12), vol = prog(t, Q.CUL, 0.9);
  const bx = lerp(x - 260, x - 60, eOut(coup)), by = y - 40 - 160 * (1 - eOut(prog(t, Q.COUP - 0.1, 0.25)));
  return (
    <g transform={`translate(0 0) scale(1)`}>
      <g transform={`translate(${x} ${y}) scale(${lit})`}>
        <rect x={-150} y={-40} width={300} height={40} rx={10} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={6} />
        <rect x={-150} y={-100} width={20} height={100} rx={6} fill="#F2F2F2" />
        <rect x={130} y={-70} width={20} height={70} rx={6} fill="#F2F2F2" />
        <rect x={-120} y={-66} width={70} height={30} rx={12} fill="#F2F2F2" />
      </g>
      {/* le dormeur (puis éjecté) */}
      <g transform={`translate(${x - 20 + 700 * vol} ${y - 50 - 600 * Math.sin(Math.PI * Math.min(1, vol * 1.2))}) rotate(${vol > 0 ? 540 * vol : 90})`}>
        <PoseFig x={0} y={60} s={PS * 0.9} pose={vol > 0 ? PZ.scared : PZ.stand} fill="#4DB5FF" id="dormeur" />
      </g>
      {vol <= 0 ? <text x={x + 60} y={y - 160} fontFamily="JB" fontWeight={800} fontSize={60} fill="#BDBDBD">{'z Z'}</text> : null}
      {t > Q.COUP - 0.1 && t < Q.CUL + 1 ? (
        <g transform={`translate(${bx} ${by}) rotate(${-25 + 50 * eOut(coup)})`}>
          <path d="M-40 -150 h70 v110 h70 q30 0 30 30 v30 h-170 Z" fill="#8B5A2B" stroke="#F2F2F2" strokeWidth={6} strokeLinejoin="round" />
        </g>
      ) : null}
    </g>
  );
};
// la couronne, posée par le cœur géant (cachée par le flash)
const Couronne2: React.FC<{t: number}> = ({t}) => {
  const p = eOut(prog(t, Q.PROCHAINE - 0.25, 0.3));
  if (p <= 0 || t > Q.NOUVEL + 0.4) return null;
  const c = CHEMINS[Math.floor(t * 10) % 3];
  return (
    <g transform={`translate(${c.x1} ${c.y1 - 260}) scale(${2.4 * p})`}>
      <path d="M-40 20 L-50 -30 L-20 -6 L0 -40 L20 -6 L50 -30 L40 20 Z" fill={C.goldHi} stroke="#FFF4D6" strokeWidth={3} />
    </g>
  );
};
// la squad dorée : le héros + ses potes ; un de plus la rejoint sur « même énergie »
const Squad: React.FC<{t: number}> = ({t}) => {
  if (t < Q.NOUVEL - 0.4) return null;
  const av = eInOut(prog(t, Q.NOUVEL - 0.2, T_BOUCLE - Q.NOUVEL + 0.2));
  const x0 = CARREFOUR.x - 300 + 900 * av;
  const membres = [{dx: -150, col: '#57E389'}, {dx: -290, col: '#4DB5FF'}, {dx: -430, col: '#FF6CB8'}];
  const nouveau = eOut(prog(t, Q.ENERGIE - 0.1, 0.5));
  return (
    <g>
      {membres.map((m, k) => <PoseFig key={k} x={x0 + m.dx} y={0} s={PS} pose={runPose(t * 8 + k, 0.55)} fill={m.col} gold={1} id={`sq${k}`} />)}
      {nouveau > 0.01 ? <PoseFig x={lerp(x0 - 1300, x0 - 570, nouveau)} y={0} s={PS} pose={runPose(t * 9, 1)} fill="#FFB347" gold={1} id="sq3" /> : null}
    </g>
  );
};

// ── LE BONHOMME ──
const herosS = (t: number): Etat => {
  if (t < Q.BUG) return herosHook(t);
  // section 1
  if (t < Q.SERVEURS - 0.1) return {x: -70, y: 0, pose: PZ.stand, nod: -12, expr: {colere: t > Q.CONNEXION ? 0.8 : 0.3, sueur: t > Q.CONNEXION ? 1 : 0, t}};
  if (t < T_ECHELLE) return {x: -70, y: 0, pose: mixPose(PZ.stand, PZ.scared, 0.5), flip: true, expr: {surprise: 1, machoire: 0.4, t}};
  if (t < T_PAS) return {x: -70, y: 0, pose: mixPose(PZ.hold, POSE_LANCE, eOut(prog(t, T_ECHELLE, 0.25))), expr: {colere: 0.5, t}};
  if (t < T_CASSE) {
    const p = eInOut(prog(t, T_PAS, 0.25));
    const pose = t < Q.UNE2 - 0.1 ? mixPose(runPose(t * 10, 0.6 * (1 - p)), PZ.cheer, prog(t, Q.UNE - 0.05, 0.2)) : mixPose(PZ.stand, POSE_UN, eOut(prog(t, Q.UNE2 - 0.1, 0.15)));
    return {x: lerp(-70, -6, p), y: lerp(0, ECH.y, p), pose, doigts: t > Q.UNE2 - 0.1 ? 1 : 0, expr: {joie: 0.8, t}};
  }
  if (t < T_CORDE) {
    const p = eOut(prog(t, T_CASSE + 0.05, 0.2));
    return {x: lerp(-6, -80, p), y: -70 * Math.sin(Math.PI * p), pose: PZ.scared, expr: {surprise: 1, sueur: 1, t}};
  }
  if (t < T_SAUT) return {x: -80, y: 0, pose: mixPose(PZ.hold, POSE_LANCE, eOut(prog(t, T_CORDE, 0.15))), expr: {colere: 0.7, t}};
  if (t < Q.APPELLE - 0.12) {
    // le saut : il s'élance, tape le mur invisible, rebondit et retombe au bord
    const aller = prog(t, T_SAUT, T_MUR - T_SAUT), retour = prog(t, T_MUR, 0.34);
    if (t < T_MUR) return {x: lerp(-80, MUR - 46, eInOut(aller)), y: -170 * Math.sin(Math.PI * Math.min(1, aller * 0.9)), pose: PZ.open, lean: 14, expr: {colere: 1, cri: 0.6, t}};
    if (retour < 1) return {x: lerp(MUR - 46, -78, eOut(retour)), y: -150 * Math.sin(Math.PI * retour) * (1 - retour) - 40 * (1 - retour), pose: PZ.scared, lean: -22 * (1 - retour), expr: {surprise: 1, machoire: 0.7, t}};
    return {x: -78, y: 0, pose: POSE_POINGS, expr: {colere: 1, t}};
  }
  if (t < Q.SEMAINES - 0.35) return {x: -70, y: 0, pose: POSE_TEL, expr: {tristesse: t > Q.FRERE ? 0.8 : 0.4, regardBas: t > Q.FRERE ? 0.6 : 0, t}};
  // section 2
  if (t < T_GLISSE) return {x: -70, y: 0, pose: POSE_CARTE, expr: {colere: t > S.JETAIS ? 0.4 : 0.15, tristesse: t > S.JETAIS ? 0.6 : 0, regardBas: 0.5, t}};
  if (t < T_VISAGE) return {x: -70, y: 0, pose: mixPose(POSE_CARTE, POSE_LACHE, eOut(prog(t, T_GLISSE, 0.2))), expr: {surprise: 0.6, tristesse: 0.6, t}};
  if (t < Q.FINAL - 0.3) return {x: -70, y: 0, pose: POSE_POINGS, nod: 6, expr: {colere: 0.9, tristesse: 0.5, larmes: 1, t}};
  // section 3
  if (t < Q.CERISE - 0.2) return {x: -70, y: 0, pose: PZ.stand, nod: -16, expr: {tristesse: t > Q.PALE ? 0.4 : 0, regardBas: 0, t}};
  if (t < T_OUVRE) return {x: -70, y: 0, pose: PZ.stand, flip: true, expr: {joie: t > S.MA ? 0.9 : 0.5, t}};
  if (t < Q.CESTUNE - 0.05) return {x: -70, y: 0, pose: t < Q.ENOR ? PZ.open : PZ.stand, flip: true, nod: t > Q.ENOR ? 8 : -6, expr: t < Q.ENOR ? {surprise: 0.8, joie: 0.4, t} : {tristesse: 0.9, colere: 0.2, t}};
  if (t < Q.ELLE - 0.08) return {x: -70, y: 0, pose: PZ.stand, expr: {surprise: 1, machoire: 1, t}};
  if (t < Q.ETEINT - 0.2) return {x: -70, y: 0, pose: mixPose(PZ.stand, POSE_CRIE, eOut(prog(t, Q.ELLE - 0.08, 0.15))), expr: {cri: 1, colere: 1, t}};
  // section 4 : il éteint le PC, puis il reste assis au bord, dans le noir
  if (t < T_CLIC + 0.15) return {x: -70, y: 0, pose: mixPose(PZ.stand, {la: [96, 10], ra: [20, 20], ll: [6, 0], rl: [-6, 0]}, eOut(prog(t, Q.ETEINT - 0.2, 0.25))), flip: true, expr: {tristesse: 0.8, regardBas: 0.4, t}};
  if (t < T_DEBOUT) return {x: -78, y: 62 * PS, pose: PZ.sitIdle, nod: t < Q.SERVEURS2 ? 10 : 4, expr: {tristesse: t < S.TRUC ? 0.9 : 0.3, colere: t > Q.AUCUN3 ? 0.5 : 0, regardBas: t < Q.SERVEURS2 ? 0.8 : 0.2, t}};
  // section 5 : il se lève d'un coup, recule, se met en position, s'élance jusqu'au bord
  if (t < T_ELAN) {
    const p = eOut(prog(t, T_DEBOUT, 0.22));
    return {x: lerp(-78, -70, p), y: lerp(62 * PS, 0, p), pose: mixPose(PZ.sitIdle, PZ.stand, p), expr: {colere: 0.6, t}};
  }
  if (t < T_COURT) {
    const p = eInOut(prog(t, T_ELAN, 0.4));
    return {x: lerp(-70, X_ELAN, p), y: 0, pose: mixPose(PZ.stand, POSE_ELAN2, p), expr: {colere: 0.8, t}};
  }
  if (t < T_BORD) {
    const p = eInOut(prog(t, T_COURT, T_BORD - T_COURT));
    return {x: lerp(X_ELAN, -44, p), y: 0, pose: runPose(t * 11, 1), bob: -Math.abs(Math.sin(t * 11)) * 15, expr: {colere: 1, t}};
  }
  if (t < Q.CA - 0.05) return {x: -44, y: 0, pose: POSE_BORD, lean: 4 * Math.sin(t * 7), expr: {colere: 0.9, sueur: 0.6, t}};
  // section 6 : il saute, court sur les blocs d'or qui se posent sous ses pas
  if (t < T_ARRIVEE) {
    const x = xPont(t);
    const saut = Math.sin(Math.PI * clamp((t - Q.CA + 0.05) / 0.32));
    return {x, y: -110 * saut, pose: runPose(t * 12, 1), bob: -Math.abs(Math.sin(t * 12)) * 14, expr: {joie: 0.6, colere: 0.4, t}};
  }
  const gold = eInOut(prog(t, Q.VRAIS - 0.03, 0.4));
  if (t < MARCHE0) return {x: X_FIN_PONT, y: 0, pose: t < Q.VOUS0 ? PZ.cheer : PZ.stand, gold, expr: {joie: 0.9, t}};
  // section 7 : il avance sur le nouveau pont, vers l'horizon
  if (t < MARCHE1) return {x: xMarche(t), y: 0, pose: runPose(t * 8, 0.55), bob: -Math.abs(Math.sin(t * 8)) * 8, gold, expr: {joie: 0.4, colere: 0.3, t}};
  if (t < S.MAIS2 - 0.1) return {x: X_REGARDE, y: 0, pose: PZ.stand, gold, expr: {face: 1, joie: 0.3, t}};
  if (t < S.ET_GAGNE - 0.1) return {x: X_REGARDE, y: 0, pose: mixPose(PZ.stand, POSE_POING, eOut(prog(t, S.MAIS2 - 0.1, 0.18))), gold, expr: {face: 1, colere: 0.8, t}};
  if (t < Q.MAINTENANT - 0.3) return {x: X_REGARDE, y: 0, pose: t > Q.VOUS1 - 0.1 ? POSE_VOUS : t > Q.MERCI ? PZ.cheer : PZ.stand, gold, expr: {joie: 0.9, t}};
  // section 8 : il se tourne vers toi (« c'est VOUS qui décidez »), puis il rejoint le carrefour et la squad
  const marche = eInOut(prog(t, Q.MAINTENANT - 0.3, 1.0));
  if (t < Q.NOUVEL - 0.3) return {x: lerp(X_REGARDE, CARREFOUR.x - 300, marche), y: 0, pose: marche > 0.01 && marche < 0.99 ? runPose(t * 8, 0.5) : t > Q.VOUS2 - 0.1 && t < S.SUITE + 0.3 ? POSE_TOI : PZ.stand, gold, expr: {face: marche >= 0.99 ? 1 : 0, joie: 0.7, t}};
  const av = eInOut(prog(t, Q.NOUVEL - 0.2, T_BOUCLE - Q.NOUVEL + 0.2));
  return {x: CARREFOUR.x - 300 + 900 * av, y: 0, pose: runPose(t * 8, 0.55), bob: -Math.abs(Math.sin(t * 8)) * 8, gold, expr: {joie: 0.6, colere: 0.3, t}};
};

// ── LA CAMÉRA ──
const tete = {x: -62, y: -200};
const CLES_S: Cle[] = [
  {t: T_FIN_HOOK, x: 290, y: -330, z: 0.98, r: 0},
  // « bug de connexion » : gros plan sur lui et le Wi-Fi qui bugge
  K(Q.CONNEXION - 0.02, vise(-62, -280, 540, 1150, 2.4), -1.5, EASE_WHIP),
  K(Q.SERVEURS - 0.12, vise(-62, -282, 540, 1150, 2.6), 0.5, lin),
  // « serveurs saturés » : le serveur qui fume, puis la fenêtre d'erreur claque
  K(Q.SERVEURS + 0.02, vise(-450, -280, 540, 1180, 1.6), 2.0, EASE_WHIP),
  K(Q.SATURES - 0.06, vise(-450, -282, 540, 1180, 1.7), 1.0, lin),
  K(Q.SATURES + 0.06, vise(FEN.x, FEN.y, 540, 1060, 1.75), -1.5, EASE_WHIP),
  K(T_ECHELLE - 0.06, vise(FEN.x, FEN.y, 540, 1060, 1.68), -0.5, lin),
  // « j'ai pu faire UNE game » : il jette l'échelle, fait un pas ; le compteur claque en gros plan
  K(T_ECHELLE + 0.04, vise(150, -120, 540, 1250, 1.45), 1.5, EASE_WHIP),
  K(Q.UNE - 0.12, vise(130, -130, 540, 1250, 1.6), 0.5, lin),
  K(Q.UNE + 0.02, vise(CPT.x, CPT.y, 540, 1100, 2.0), -2.0, EASE_WHIP),
  K(S.CORRECTE + 0.02, vise(CPT.x, CPT.y, 540, 1100, 2.15), -1.0, lin),
  K(S.CORRECTE + 0.14, vise(-6, -120, 480, 1250, 1.9), 1.0, EASE_WHIP),
  K(Q.UNE2 - 0.08, vise(-6, -125, 480, 1250, 2.05), 0.3, lin),
  K(Q.UNE2 + 0.04, vise(CPT.x, CPT.y, 540, 1100, 2.3), 2.0, EASE_WHIP),
  K(T_CASSE - 0.08, vise(CPT.x, CPT.y, 540, 1100, 2.4), 1.0, lin),
  // « ça trouvait AUCUNE game après » : l'échelle casse, la corde se coupe, le saut rebondit sur le mur invisible
  K(T_CASSE + 0.02, vise(220, -150, 540, 1250, 1.25), -1.0, EASE_WHIP),
  K(T_CORDE, vise(230, -160, 540, 1250, 1.35), 0, lin),
  K(T_MUR - 0.02, vise(MUR, -160, 540, 1200, 1.7), 2.5, EASE_WHIP),
  K(T_MUR + 0.3, vise(MUR - 40, -150, 540, 1200, 1.75), 1.0, lin),
  K(T_MUR + 0.38, vise(CPT.x, CPT.y, 540, 1100, 2.1), -1.5, EASE_WHIP),
  K(Q.APPELLE - 0.1, vise(CPT.x, CPT.y, 540, 1100, 2.2), -0.5, lin),
  // « j'appelle tous mes potes » : gros plan sur le téléphone qui sonne
  K(Q.APPELLE + 0.02, vise(-48, -205, 540, 1150, 4.2), 1.5, EASE_WHIP),
  K(Q.FRERE - 0.14, vise(-48, -205, 540, 1150, 4.4), 0.5, lin),
  // « frère, moi aussi je suis bloqué » : la bulle sort du téléphone
  K(Q.FRERE + 0.02, vise(40, -290, 540, 1150, 2.3), -1.0, EASE_WHIP),
  K(Q.BLOQUE - 0.06, vise(40, -292, 540, 1150, 2.45), 0, lin),
  K(Q.BLOQUE + 0.06, vise(40, -292, 540, 1150, 2.75), 1.0, EASE_WHIP),
  K(Q.TOUTLEMONDE - 0.14, vise(40, -292, 540, 1150, 2.8), 0.5, lin),
  // « TOUT LE MONDE pareil » : grand dézoom sur tous les trous
  K(Q.TOUTLEMONDE + 0.02, vise(HX, -565, 540, 1230, 0.22), -2.0, EASE_WHIP),
  K(Q.SEMAINES - 0.15, vise(HX, -565, 540, 1230, 0.235), -1.0, lin),
  // « des semaines à préparer mes routes » : gros plan sur la carte, les routes se tracent, les coffres se cochent
  K(Q.SEMAINES - 0.2, vise(50, -160, 540, 1180, 2.25), 1.5, EASE_WHIP),
  K(Q.ROUTES - 0.08, vise(60, -160, 540, 1180, 2.45), 0.3, lin),
  K(Q.ROUTES + 0.04, vise(90, -160, 540, 1180, 2.75), -1.5, EASE_WHIP),
  K(S.ET1920 - 0.1, vise(90, -160, 540, 1180, 2.8), -0.5, lin),
  // « et à 19h20 » : l'horloge en gros plan, les aiguilles filent… clac
  K(S.ET1920 + 0.02, vise(HORLOGE.x, HORLOGE.y + 40, 540, 1150, 2.2), 2.0, EASE_WHIP),
  K(Q.H1920 + 0.02, vise(HORLOGE.x, HORLOGE.y + 40, 540, 1150, 2.5), -1.0, EASE_WHIP),
  K(Q.JETON1 - 0.3, vise(HORLOGE.x, HORLOGE.y + 40, 540, 1150, 2.6), 0, lin),
  // « pas de jeton, l'event se termine » : le jeton s'éteint derrière ses rubans
  K(Q.JETON1 - 0.12, vise(640, -430, 540, 1150, 2.5), -2.0, EASE_WHIP),
  K(Q.EVENT, vise(640, -430, 540, 1150, 2.35), -1.0, lin),
  K(S.TERMINE + 0.1, vise(640, -425, 540, 1150, 2.1), 0, lin),
  K(S.JETAIS - 0.18, vise(640, -425, 540, 1150, 2.0), 0.5, lin),
  // « j'étais dégoûté » : la carte lui échappe et tombe dans le trou
  K(S.JETAIS - 0.06, vise(40, -170, 540, 1220, 2.3), 1.5, EASE_WHIP),
  K(T_GLISSE, vise(40, -170, 540, 1220, 2.4), 0.5, lin),
  K(T_GLISSE + 0.14, vise(110, -60, 540, 1150, 1.6), -2.0, EASE_WHIP),
  K(T_VISAGE - 0.08, vise(170, 40, 540, 1150, 1.45), -1.0, lin),
  // gros plan sur son visage (sourcils froncés, une larme, poings serrés)… « RIEN »
  K(T_VISAGE, vise(-62, -195, 540, 1150, 4.0), 1.0, EASE_WHIP),
  K(Q.RIEN - 0.05, vise(-62, -195, 540, 1150, 4.2), 0.3, lin),
  K(Q.RIEN + 0.04, vise(140, -120, 540, 1150, 1.65), -1.5, EASE_WHIP),
  K(Q.RIEN + 0.5, vise(150, -100, 540, 1150, 1.6), -0.5, lin),
  K(Q.FINAL - 0.45, vise(HX - 30, 60, 540, 1100, 1.5), 0, EASE_MOVE),
  // « et l'event final ? » : la scène géante dans le ciel, le rideau s'ouvre
  K(Q.FINAL - 0.3, vise(SC.x, SC.y + 40, 540, 1180, 0.92), 2.0, EASE_WHIP),
  K(Q.PALE - 0.1, vise(SC.x, SC.y + 40, 540, 1180, 0.98), 0.5, lin),
  // « une pâle copie » : coup de zoom sur la photocopie de travers (jamais plus grande que l'image d'origine)
  K(Q.PALE + 0.04, vise(SC.x, SC.y + 10, 540, 1150, 1.22), -2.0, EASE_WHIP),
  K(S.CELUI - 0.12, vise(SC.x, SC.y + 10, 540, 1150, 1.28), -1.0, lin),
  // le petit bonhomme du public qui bâille
  K(S.CELUI, vise(SC.x - 380, SC.y + 400, 540, 1250, 2.4), 1.5, EASE_WHIP),
  K(Q.TRAVIS - 0.08, vise(SC.x - 375, SC.y + 400, 540, 1250, 2.6), 0.5, lin),
  K(Q.TRAVIS + 0.04, vise(SC.x - 100, SC.y + 120, 540, 1200, 1.05), -1.5, EASE_WHIP),
  K(Q.CERISE - 0.2, vise(SC.x - 90, SC.y + 120, 540, 1200, 1.1), -0.5, lin),
  // « et cerise sur le gâteau » : la cerise tombe sur le gâteau et rebondit
  K(Q.CERISE - 0.06, vise(GATEAU.x, -200, 540, 1220, 2.2), 1.5, EASE_WHIP),
  K(S.GATEAU - 0.04, vise(GATEAU.x, -190, 540, 1220, 2.35), 0, lin),
  K(S.GATEAU + 0.06, vise(GATEAU.x, -190, 540, 1220, 2.6), -1.5, EASE_WHIP),
  K(S.MA - 0.12, vise(GATEAU.x, -190, 540, 1220, 2.65), -0.5, lin),
  // « ma récompense » : la boîte cadeau dorée en gros plan, qui tremble
  K(S.MA, vise(GATEAU.x, -140, 540, 1250, 2.5), 2.0, EASE_WHIP),
  K(T_OUVRE - 0.02, vise(GATEAU.x, -140, 540, 1250, 2.7), 0.5, lin),
  // « le Capitaine X en or » : la carte claque au centre (affichée à 629 px de large, l'image en fait 740)
  K(Q.CAPITAINE + 0.06, vise(CAP.x, CAP.y + 40, 540, 1180, 1.7), -2.0, EASE_WHIP),
  K(Q.ENOR - 0.05, vise(CAP.x, CAP.y + 40, 540, 1180, 1.75), -1.0, lin),
  K(Q.ENOR + 0.05, vise(CAP.x + 40, CAP.y - 40, 540, 1150, 1.45), 1.0, EASE_WHIP),
  K(Q.CESTUNE - 0.1, vise(CAP.x + 50, CAP.y - 40, 540, 1150, 1.4), 0.5, lin),
  // « c'est une blague… » : gros plan, sa mâchoire tombe jusqu'au sol
  K(Q.CESTUNE + 0.02, vise(-55, -190, 540, 1050, 3.4), -1.5, EASE_WHIP),
  K(Q.BLAGUE - 0.1, vise(-55, -190, 540, 1050, 3.5), 0, lin),
  K(Q.BLAGUE + 0.1, vise(-55, -95, 540, 1150, 2.2), 1.0, EASE_MOVE),
  K(Q.ELLE - 0.12, vise(-55, -95, 540, 1150, 2.25), 0.5, lin),
  // « ELLE EST OÙ MIKU PUTAIN ?! » : la vision au-dessus du trou, il hurle vers elle (secousse max)
  K(Q.ELLE + 0.02, vise(90, -380, 540, 1180, 1.35), -3.0, EASE_WHIP),
  K(Q.MIKU - 0.04, vise(100, -385, 540, 1180, 1.42), -1.0, lin),
  K(Q.MIKU + 0.06, vise(MIKU.x - 130, MIKU.y + 90, 540, 1100, 1.5), 3.0, EASE_WHIP),
  K(Q.MIKU + 0.6, vise(MIKU.x - 120, MIKU.y + 120, 540, 1100, 1.45), 1.0, lin),
  K(Q.ETEINT - 0.35, vise(HX, -150, 540, 1150, 1.1), 0, EASE_MOVE),
  // « j'ai éteint le PC » : gros plan sur le bouton power… clic, tout s'éteint
  K(Q.ETEINT - 0.2, vise(PWR.x, PWR.y, 540, 1150, 2.3), -2.0, EASE_WHIP),
  K(T_CLIC - 0.04, vise(PWR.x, PWR.y, 540, 1150, 2.6), 0, lin),
  K(T_CLIC + 0.05, vise(PWR.x, PWR.y, 540, 1150, 2.9), 1.5, EASE_WHIP),
  // dans le noir : il est assis au bord, les anneaux du vide tournent sous ses pieds ; zoom lent
  K(T_CLIC + 0.42, vise(-20, -60, 540, 1200, 2.0), 0, EASE_MOVE),
  K(Q.SERVEURS2 - 0.12, vise(-50, -90, 540, 1200, 2.7), 0, lin),
  // « les serveurs ? AUCUN contrôle » : le serveur fumant… tampon gris, il recule et pâlit
  K(Q.SERVEURS2 + 0.02, vise(SRV2.x, SRV2.y, 540, 1150, 1.9), -2.0, EASE_WHIP),
  K(Q.AUCUN1 - 0.04, vise(SRV2.x, SRV2.y, 540, 1150, 2.0), -0.5, lin),
  K(Q.AUCUN1 + 0.06, vise(SRV2.x, SRV2.y + 20, 540, 1150, 2.3), 1.5, EASE_WHIP),
  K(a(21, 'le') - 0.1, vise(-560, -700, 540, 1150, 1.0), 0.5, EASE_MOVE),
  // « le concert ? AUCUN contrôle »
  K(a(21, 'le') + 0.04, vise(SC.x, SC.y + 40, 540, 1180, 0.95), 2.0, EASE_WHIP),
  K(Q.AUCUN2 - 0.04, vise(SC.x, SC.y + 40, 540, 1180, 1.0), 0.5, lin),
  K(Q.AUCUN2 + 0.06, vise(SC.x, SC.y + 40, 540, 1180, 1.12), -1.5, EASE_WHIP),
  K(a(22, 'le') - 0.1, vise(SC.x, SC.y - 150, 540, 1180, 0.8), -0.5, EASE_MOVE),
  // « le jeton ? AUCUN contrôle ! »
  K(a(22, 'le') + 0.04, vise(640, -430, 540, 1150, 2.2), -2.0, EASE_WHIP),
  K(Q.AUCUN3 - 0.04, vise(640, -430, 540, 1150, 2.3), -0.5, lin),
  K(Q.AUCUN3 + 0.06, vise(640, -440, 540, 1150, 2.6), 2.0, EASE_WHIP),
  // les trois, au loin et ternes ; la petite lumière grandit dans sa poitrine
  K(S.CONTROLE3 + 0.12, vise(50, -600, 540, 1220, 0.5), 0, EASE_MOVE),
  K(Q.MAIS - 0.06, vise(40, -560, 540, 1220, 0.56), 0.5, lin),
  // « mais te lever » : il se lève d'un coup (contre-plongée)
  K(Q.MAIS + 0.04, vise(-70, -150, 540, 1220, 2.3), -5.0, EASE_WHIP),
  K(Q.LEVER + 0.04, vise(-70, -150, 540, 1220, 2.65), -6.0, EASE_WHIP),
  K(Q.PREPARER - 0.12, vise(-70, -150, 540, 1220, 2.7), -5.0, lin),
  // « te préparer » : il recule, en position de course
  K(Q.PREPARER + 0.02, vise(-180, -110, 540, 1250, 2.0), 1.0, EASE_WHIP),
  K(T_COURT - 0.04, vise(-200, -110, 540, 1250, 2.1), 0.5, lin),
  // « y croire jusqu'à la dernière seconde » : il s'élance… gros plan sur son pied au bord du vide (suspense)
  K(T_COURT + 0.1, {x: (t: number) => herosS(t).x + 60, y: -360, z: 1.7} as unknown as {x: number; y: number; z: number}, 1.0, EASE_WHIP),
  K(T_BORD - 0.06, {x: (t: number) => herosS(t).x + 60, y: -360, z: 1.75} as unknown as {x: number; y: number; z: number}, 0.5, lin),
  K(T_BORD + 0.06, vise(-30, -12, 540, 1150, 4.2), 2.0, EASE_WHIP),
  K(Q.CA - 0.06, vise(-30, -12, 540, 1150, 4.7), 0, lin),
  // « ÇA, ça dépendait QUE de toi ! » : il saute, les blocs d'or se posent ; travelling au-dessus du vide
  K(Q.CA + 0.08, {x: (t: number) => herosS(t).x + 90, y: -330, z: 1.6} as unknown as {x: number; y: number; z: number}, -2.0, EASE_WHIP),
  K(Q.QUE - 0.04, {x: (t: number) => herosS(t).x + 90, y: -320, z: 1.7} as unknown as {x: number; y: number; z: number}, -1.0, lin),
  K(Q.QUE + 0.06, {x: (t: number) => herosS(t).x + 80, y: -300, z: 2.0} as unknown as {x: number; y: number; z: number}, 1.5, EASE_WHIP),
  K(S.TOI + 0.2, vise(X_FIN_PONT - 100, -200, 540, 1250, 1.6), 0.5, lin),
  // « et ça, vous l'avez fait » : dézoom, tous les bonshommes construisent leur pont doré
  K(S.VOUSFAIT - 0.12, vise(HX, -565, 540, 1230, 0.22), -1.5, EASE_WHIP),
  K(Q.VRAIS - 0.06, vise(HX, -565, 540, 1230, 0.245), -0.5, lin),
  // « VRAIS gagnants » : flash, tout le monde devient doré
  K(Q.VRAIS + 0.06, vise(HX, -565, 540, 1230, 0.29), 1.5, EASE_WHIP),
  K(Q.JETON3 - 0.12, vise(HX, -565, 540, 1230, 0.3), 0.5, lin),
  // « le jeton, tu l'as peut-être pas eu » : ses deux rubans vides tombent au sol
  K(Q.JETON3 - 0.02, vise(780, -420, 540, 1180, 1.05), 2.0, EASE_WHIP),
  K(S.PASEU - 0.06, vise(790, -300, 540, 1180, 1.15), 0.5, lin),
  K(S.PASEU + 0.04, vise(800, -40, 540, 1150, 2.2), -1.5, EASE_WHIP),
  K(a(30, 'mais') - 0.1, vise(800, -40, 540, 1150, 2.3), -0.5, lin),
  // « mais le mental que t'as forgé… il te suivra TOUTE ta vie » : le pont reste allumé, un nouveau se construit ; travelling vers l'horizon
  K(a(30, 'mais') + 0.04, vise(560, -150, 540, 1250, 1.0), 1.0, EASE_WHIP),
  K(MARCHE0 + 0.2, {x: (t: number) => xMarche(t) + 200, y: -300, z: 1.4} as unknown as {x: number; y: number; z: number}, 0.5, EASE_MOVE),
  K(Q.TOUTE - 0.04, {x: (t: number) => xMarche(t) + 220, y: -300, z: 1.35} as unknown as {x: number; y: number; z: number}, 0, lin),
  K(Q.TOUTE + 0.08, {x: (t: number) => xMarche(t) + 420, y: -420, z: 0.8} as unknown as {x: number; y: number; z: number}, -1.5, EASE_WHIP),
  K(Q.REGARDE - 0.12, {x: (t: number) => xMarche(t) + 380, y: -420, z: 0.85} as unknown as {x: number; y: number; z: number}, -0.5, lin),
  // « regarde-moi » : il se tourne face caméra, gros plan
  K(Q.REGARDE + 0.02, vise(X_REGARDE + 4, -195, 540, 1120, 3.8), 1.5, EASE_WHIP),
  K(S.JETON4 - 0.14, vise(X_REGARDE + 4, -195, 540, 1120, 4.0), 0.5, lin),
  // « j'ai pas eu le jeton… » : le petit flash-back du jeton en gris
  K(S.JETON4 - 0.04, vise(X_REGARDE + 120, -380, 540, 1150, 2.0), -1.5, EASE_WHIP),
  K(S.MAIS2 - 0.1, vise(X_REGARDE + 120, -380, 540, 1150, 2.1), -0.5, lin),
  // « mais j'ai pas lâché » : poing serré, contre-plongée
  K(S.MAIS2 + 0.02, vise(X_REGARDE, -200, 540, 1260, 2.6), -6.0, EASE_WHIP),
  K(S.ET_GAGNE - 0.08, vise(X_REGARDE, -200, 540, 1260, 2.75), -5.0, lin),
  // « et j'ai gagné bien plus que ça » : la foule dorée… « VOUS ! »
  K(S.ET_GAGNE + 0.04, vise(NOUVEAU - 100, -300, 540, 1250, 0.95), 1.5, EASE_WHIP),
  K(Q.VOUS1 - 0.04, vise(NOUVEAU - 80, -320, 540, 1250, 1.0), 0.5, lin),
  K(Q.VOUS1 + 0.06, vise(NOUVEAU - 60, -560, 540, 1120, 1.25), -2.0, EASE_WHIP),
  K(Q.MERCI - 0.08, vise(NOUVEAU - 60, -540, 540, 1120, 1.3), -1.0, lin),
  // « merci à vous TOUS » : cœurs et bulles, tout le monde lève les bras
  K(Q.MERCI + 0.04, vise(NOUVEAU + 380, -420, 540, 1220, 0.85), 1.5, EASE_WHIP),
  K(Q.MAINTENANT - 0.12, vise(NOUVEAU + 380, -420, 540, 1220, 0.9), 0.5, lin),
  // « alors maintenant, c'est VOUS qui décidez de la suite »
  K(Q.MAINTENANT + 0.6, vise(CARREFOUR.x - 300, -195, 540, 1120, 3.0), -1.0, EASE_MOVE),
  K(Q.VOUS2 + 0.04, vise(CARREFOUR.x - 300, -195, 540, 1120, 3.4), 1.5, EASE_WHIP),
  K(S.SUITE + 0.25, vise(CARREFOUR.x - 300, -195, 540, 1120, 3.5), 0.5, lin),
  // « dites-moi en commentaire » : l'icône commentaire, la flèche vers le bouton de TikTok
  K(Q.DITES - 0.02, vise(CARREFOUR.x - 200, -260, 540, 1200, 1.6), -1.5, EASE_WHIP),
  K(Q.MOTIVATION - 0.4, vise(CARREFOUR.x - 200, -260, 540, 1200, 1.65), -0.5, lin),
  // les 3 chemins : MOTIVATION (le gag de la botte), FORTNITE (le petit coffre), CRÉATION (le curseur)
  K(Q.MOTIVATION - 0.25, vise(CHEMINS[0].x1 - 200, CHEMINS[0].y1 + 40, 540, 1150, 0.95), 2.0, EASE_WHIP),
  K(Q.COUP - 0.06, vise(CHEMINS[0].x1 - 380, CHEMINS[0].y1 + 120, 540, 1150, 1.3), 0.5, EASE_MOVE),
  K(Q.CUL + 0.06, vise(CHEMINS[0].x1 - 200, CHEMINS[0].y1 - 40, 540, 1150, 1.1), -2.0, EASE_WHIP),
  K(Q.FORTNITE - 0.3, vise(CHEMINS[0].x1 - 150, CHEMINS[0].y1 - 40, 540, 1150, 1.05), -0.5, lin),
  K(Q.FORTNITE - 0.12, vise(CHEMINS[1].x1 - 60, CHEMINS[1].y1 + 60, 540, 1150, 1.3), 1.5, EASE_WHIP),
  K(Q.CREE - 0.35, vise(CHEMINS[1].x1 - 60, CHEMINS[1].y1 + 60, 540, 1150, 1.35), 0.5, lin),
  K(Q.CREE - 0.2, vise(CHEMINS[2].x1 - 60, CHEMINS[2].y1 + 60, 540, 1150, 1.3), -1.5, EASE_WHIP),
  K(Q.COMM2 - 0.25, vise(CHEMINS[2].x1 - 60, CHEMINS[2].y1 + 60, 540, 1150, 1.35), -0.5, lin),
  // « le commentaire le plus liké… » : le cœur géant traverse, pose la couronne… flash
  K(Q.COMM2 - 0.1, vise(NOUVEAU + 1000, -300, 540, 1220, 0.42), 1.5, EASE_WHIP),
  K(Q.NOUVEL - 0.1, vise(NOUVEAU + 1000, -300, 540, 1220, 0.46), 0.5, lin),
  // « nouvel arc ! même énergie. même MENTAL ! » : la squad dorée avance ; slam final
  K(Q.NOUVEL + 0.04, {x: (t: number) => herosS(t).x - 150, y: -330, z: 1.2} as unknown as {x: number; y: number; z: number}, -1.5, EASE_WHIP),
  K(Q.ENERGIE - 0.04, {x: (t: number) => herosS(t).x - 200, y: -330, z: 1.15} as unknown as {x: number; y: number; z: number}, -0.5, lin),
  K(Q.ENERGIE + 0.06, {x: (t: number) => herosS(t).x - 320, y: -330, z: 0.95} as unknown as {x: number; y: number; z: number}, 1.5, EASE_WHIP),
  K(Q.MENTAL2 - 0.04, {x: (t: number) => herosS(t).x - 300, y: -320, z: 1.0} as unknown as {x: number; y: number; z: number}, 0.5, lin),
  K(Q.MENTAL2 + 0.06, {x: (t: number) => herosS(t).x - 260, y: -380, z: 0.6} as unknown as {x: number; y: number; z: number}, -2.0, EASE_WHIP),
  {t: DUREE, x: (t: number) => herosS(t).x - 240, y: -380, z: 0.62, r: -1},
];
export const camSuite = camCles(CLES_S);

// ── LA SCÈNE ──
export const SceneSuite = (t: number, cam: CamState) => {
  const h = herosS(t);
  return (
    <g>
      <FondParallaxe cam={cam} t={t} ondes={ONDES_S} />
      <SceneTrou t={t} />
      <LeJeton t={t} />
      <Section1 t={t} hx={h.x} />
      <Section2 t={t} h={h} />
      <Bonhomme x={h.x} y={h.y} s={PS} pose={h.pose} flip={h.flip} lean={h.lean} nod={h.nod} gold={h.gold} bob={h.bob} id="heros" expr={h.expr ?? {t}} doigts={h.doigts ?? 0} />
      {t > Q.APPELLE - 0.12 && t < Q.SEMAINES ? <Tel x={h.x + 22} y={h.y - 205} s={1.15} t={t} /> : null}
      <CarteDevant t={t} h={h} />
      <BullePote t={t} px={h.x + 22} py={h.y - 205} />
      <Section3et4 t={t} h={h} />
      <Section5 t={t} />
      <PontDore t={t} />
      <GrillePonts t={t} />
      <NouveauPont t={t} />
      {t > Q.MAINTENANT - 1 ? <Sol y={0} x0={NOUVEAU - 40} x1={NOUVEAU + 9000} /> : t > MARCHE0 - 0.5 ? <Sol y={0} x0={NOUVEAU - 40} x1={NOUVEAU + 1800} /> : null}
      <Foule t={t} />
      <Chemins t={t} />
      <Squad t={t} />
      <Machoire t={t} h={h} />
      <FlashBack t={t} hx={h.x} hy={h.y} />
      <MotVous t={t} />
      <Merci t={t} />
      <Couronne2 t={t} />
      <TraitsCri t={t} h={h} />
      {/* le noir : tout s'éteint ; il ne reste que lui (bleu froid), les anneaux du vide, puis la petite lumière dans sa poitrine */}
      {noir(t) > 0.01 ? (
        <g>
          <Obscur cam={cam} op={0.94 * noir(t)} />
          <AnneauxFroids t={t} op={noir(t)} />
          <g opacity={noir(t)}><Bonhomme x={h.x} y={h.y} s={PS} pose={h.pose} nod={h.nod} fill={TEAL} id="herosFroid" expr={h.expr ?? {t}} glow={false} /></g>
          <PointLumiere x={h.x + PS * 8} y={h.y - PS * 98} r={4 + 5 * eOut(prog(t, Q.COMPRIS, 0.6)) + 1.5 * Math.sin(t * 9)} op={eOut(prog(t, Q.COMPRIS - 0.05, 0.3)) * noir(t)} />
        </g>
      ) : null}
      {t > Q.SERVEURS2 - 0.1 && t < Q.CA + 0.3 ? <PointLumiere x={h.x + PS * 8} y={h.y - PS * 98} r={(6 + 10 * eOut(prog(t, Q.AUCUN1, 4.0))) * (1 + 0.08 * Math.sin(t * 9))} op={1 - prog(t, Q.CA, 0.25)} /> : null}
      <Ring t={t} t0={Q.CA} x={-30} y={0} r0={60} r1={900} d={0.8} color={C.goldHi} w={10} />
      <Burst t={t} t0={Q.QUE} x={h.x} y={-120} r={260} n={20} color={C.goldHi} />
      <Ring t={t} t0={Q.QUE} x={h.x} y={-120} r0={100} r1={1100} d={0.9} color={C.goldHi} w={10} />
      {t > Q.VRAIS - 0.1 && t < Q.VRAIS + 1.4 ? <Ring t={t} t0={Q.VRAIS} x={HX} y={-300} r0={300} r1={4200} d={1.0} color={C.goldHi} w={40} /> : null}
      {t > Q.VRAIS - 0.1 && t < Q.VRAIS + 2 ? <Confetti t={t} t0={Q.VRAIS} x={HX} y={-2200} n={70} spread={6} /> : null}
      <VoileSousTitres cam={cam} />
      {/* « dites-moi en commentaire » : l'icône commentaire qui pulse + la flèche vers le bouton commentaire de TikTok (en pixels d'écran) */}
      {t > Q.DITES - 0.1 && t < Q.MOTIVATION - 0.3 ? (() => {
        const s0 = pop(t, Q.DITES - 0.05, 0.25) * (1 - prog(t, Q.MOTIVATION - 0.45, 0.15)) * (1 + 0.06 * Math.sin(t * 12));
        return (
          <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z}) rotate(${-cam.rot}) translate(-540 -960)`}>
            <g transform={`translate(610 1010) scale(${s0})`}>
              <path d="M-150 -110 h300 q40 0 40 40 v140 q0 40 -40 40 h-160 l-70 60 v-60 h-70 q-40 0 -40 -40 v-140 q0 -40 40 -40 Z" fill="#0B0B0B" stroke={C.goldHi} strokeWidth={10} filter={fx('glowS')} />
              {[-60, 0, 60].map((dx) => <circle key={dx} cx={dx} cy={0} r={18} fill={C.goldHi} />)}
            </g>
            <path d={`M${800 + 20 * Math.sin(t * 10)} 1110 Q900 1150 ${925 + 12 * Math.sin(t * 10)} 1250`} fill="none" stroke={C.goldHi} strokeWidth={12} strokeLinecap="round" opacity={s0 > 0.2 ? 1 : 0} />
            <path d={`M${925 + 12 * Math.sin(t * 10)} 1250 l-36 -14 m36 14 l4 -38`} stroke={C.goldHi} strokeWidth={12} strokeLinecap="round" opacity={s0 > 0.2 ? 1 : 0} />
          </g>
        );
      })() : null}
    </g>
  );
};

// ── LES IMPACTS ──
export const ONDES_S: Onde[] = [
  {t0: Q.TOUTE, x: 1300, y: -100, col: C.goldHi, force: 0.8},
  {t0: Q.VOUS1, x: NOUVEAU - 60, y: -660, col: C.goldHi, force: 1, saute: true},
  {t0: Q.CUL, x: CHEMINS[0].x1 - 420, y: CHEMINS[0].y1 + 150, col: '#FF7A7A', force: 0.8},
  {t0: Q.MENTAL2, x: CARREFOUR.x + 300, y: -200, col: C.goldHi, force: 1, saute: true},
  {t0: Q.AUCUN1, x: SRV2.x, y: SRV2.y, col: '#9A9A9A', force: 0.8},
  {t0: Q.AUCUN2, x: SC.x, y: SC.y, col: '#9A9A9A', force: 0.8},
  {t0: Q.AUCUN3, x: 640, y: -430, col: '#9A9A9A', force: 0.8},
  {t0: Q.CA, x: -30, y: 0, col: C.goldHi, force: 1, saute: true},
  {t0: Q.QUE, x: 300, y: -100, col: C.goldHi, force: 1},
  {t0: Q.VRAIS, x: HX, y: -300, col: C.goldHi, force: 1, saute: true},
  {t0: Q.CAPITAINE, x: CAP.x, y: CAP.y, col: C.goldHi, force: 0.9, saute: true},
  {t0: Q.MIKU, x: MIKU.x, y: MIKU.y, col: C.goldHi, force: 1, saute: true},
  {t0: S.GATEAU, x: GATEAU.x, y: -228, col: '#FF7A7A', force: 0.6},
  {t0: Q.H1920 + 0.04, x: HORLOGE.x, y: HORLOGE.y, col: C.goldHi, force: 0.8},
  {t0: Q.RIEN, x: 100, y: -60, col: '#BDBDBD', force: 1, saute: true},
  {t0: Q.CONNEXION, x: WIFI.x, y: WIFI.y, col: ROUGE, force: 0.7},
  {t0: Q.SATURES, x: FEN.x, y: FEN.y, col: ROUGE, force: 0.8},
  {t0: Q.UNE, x: CPT.x, y: CPT.y, col: C.goldHi, force: 1, saute: true},
  {t0: T_MUR, x: MUR, y: -170, col: ROUGE, force: 0.8},
  {t0: Q.TOUTLEMONDE, x: HX, y: -400, col: ROUGE, force: 1},
];
export const FLASHS_S: Flash[] = [
  {t0: Q.VOUS1, x: NOUVEAU - 60, y: -660, force: 0.45},
  {t0: Q.PROCHAINE, x: NOUVEAU + 1000, y: -300, force: 0.95, rayon: 1400},
  {t0: Q.MENTAL2, x: CARREFOUR.x + 300, y: -200, force: 0.6, rayon: 1200},
  {t0: Q.CA, x: -30, y: 0, force: 0.4, rayon: 1000},
  {t0: Q.QUE, x: 300, y: -100, force: 0.35},
  {t0: Q.VRAIS, x: HX, y: -300, force: 0.7, rayon: 1200},
  {t0: Q.CAPITAINE, x: CAP.x, y: CAP.y, force: 0.35},
  {t0: Q.MIKU, x: MIKU.x, y: MIKU.y, force: 0.45, rayon: 900},
  {t0: Q.UNE, x: CPT.x, y: CPT.y, force: 0.35},
];
export const SECOUSSES_S: Secousse[] = [
  [Q.CONNEXION, 5], [Q.SATURES, 6], [T_POSE, 4], [Q.UNE, 10], [T_CASSE + 0.1, 5], [T_MUR, 9], [Q.TOUTLEMONDE, 10],
  [Q.H1920 + 0.04, 7], [Q.RIEN, 11], [S.GATEAU, 6], [Q.CAPITAINE, 9], [Q.ENOR, 5], [Q.BLAGUE + 0.16, 7], [Q.ELLE, 16], [Q.MIKU, 22], [Q.MIKU + 0.12, 12], [T_CLIC, 5], [Q.AUCUN1, 6], [Q.AUCUN2, 6], [Q.AUCUN3, 7], [Q.LEVER, 6], [Q.CA, 16], [Q.QUE, 12], [Q.VRAIS, 16], [Q.TOUTE, 8], [S.MAIS2 + 0.3, 6], [Q.VOUS1, 12], [Q.CUL, 10], [Q.NOUVEL, 8], [Q.ENERGIE, 7], [Q.MENTAL2, 16],
];
export const VOILES_S: Voile[] = [{t0: Q.CA, couleur: 'or', force: 0.25}, {t0: Q.VRAIS, couleur: 'or', force: 0.4}, {t0: Q.MENTAL2, couleur: 'or', force: 0.35}];
export {T_BOUCLE};
// (expr inutilisée ici, gardée pour les sections suivantes)
export type {Expr};
