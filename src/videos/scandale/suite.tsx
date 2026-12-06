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
import {JetonTourne} from '../../components/serie';
import {Bonhomme, Expr} from './bonhomme';
import {Compteur, Echelle, FondParallaxe, Onde, Ruban, Serveur, Sol, Tel, Trou, WifiBarre} from './elements';
import {a, camCles, Cle, DUREE, HX, lin, Q, T_FIN_HOOK} from './monde';
import {Etat, herosHook, LeJeton, SceneTrou, VoileSousTitres} from './hub';

export const T_SUITE = Q.BUG - 0.3;
const VERT = '#57E389';

// placer un point du monde (wx, wy) à l'endroit (sx, sy) de l'écran avec le zoom z
const vise = (wx: number, wy: number, sx: number, sy: number, z: number) => ({x: wx - (sx - 540) / z, y: wy - (sy - 960) / z, z});
const K = (t: number, p: {x: number; y: number; z: number}, r: number, e?: (q: number) => number): Cle => ({t, x: p.x, y: p.y, z: p.z, r, e});

// ── LES MOTS DE LA SUITE (en plus de Q) ──
const S = {
  JAI: a(3, 'jai'), FAIRE: a(3, 'faire'), GAME1: a(3, 'game'), CORRECTE: a(3, 'correcte'),
  TROUVAIT: a(4, 'trouvait'), GAME2: a(4, 'game'),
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
const unPote = (g: {i: number; j: number; col: string}, k: number, t: number, tel: boolean) => {
  const hx = HX + GX2 * g.i, gy = GY2 * g.j;
  const fx0 = hx - 265 - 60;
  return (
    <g key={k}>
      <Sol y={gy} x0={hx - 640} x1={hx + 600} trous={[[hx - 265, hx + 265]]} col="#BDBDBD" w={7} />
      <Trou x={hx} y={gy} rx={265} t={t + k} ouvert={1} chaud={0.2} seed={k + 2} debris={0} />
      <g transform={`translate(${hx + 420} ${gy - 330})`}>
        <JetonTourne t={t + k * 0.37} x={0} y={0} taille={0.34} lum={1.3} />
        <Ruban x={0} y={0} ang={28} L={300} s={1} />
        <Ruban x={0} y={0} ang={-28} L={300} s={1} />
      </g>
      <PoseFig x={fx0} y={gy} s={PS * 1.25} pose={tel ? POSE_TEL : PZ.stand} fill={g.col} id={`pote${k}`} />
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
  return {x: -70, y: 0, pose: POSE_TEL, expr: {tristesse: t > Q.FRERE ? 0.8 : 0.4, regardBas: t > Q.FRERE ? 0.6 : 0, t}};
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
  // (la suite des sections à venir)
  {t: Q.SEMAINES + 0.2, x: tete.x, y: tete.y, z: 1.6, r: 0, e: EASE_MOVE},
  {t: DUREE, x: tete.x, y: tete.y, z: 1.7, r: 0},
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
      <Bonhomme x={h.x} y={h.y} s={PS} pose={h.pose} flip={h.flip} lean={h.lean} nod={h.nod} gold={h.gold} bob={h.bob} id="heros" expr={h.expr ?? {t}} doigts={h.doigts ?? 0} />
      {t > Q.APPELLE - 0.12 && t < Q.SEMAINES ? <Tel x={h.x + 22} y={h.y - 205} s={1.15} t={t} /> : null}
      <BullePote t={t} px={h.x + 22} py={h.y - 205} />
      <VoileSousTitres cam={cam} />
    </g>
  );
};

// ── LES IMPACTS ──
export const ONDES_S: Onde[] = [
  {t0: Q.CONNEXION, x: WIFI.x, y: WIFI.y, col: ROUGE, force: 0.7},
  {t0: Q.SATURES, x: FEN.x, y: FEN.y, col: ROUGE, force: 0.8},
  {t0: Q.UNE, x: CPT.x, y: CPT.y, col: C.goldHi, force: 1, saute: true},
  {t0: T_MUR, x: MUR, y: -170, col: ROUGE, force: 0.8},
  {t0: Q.TOUTLEMONDE, x: HX, y: -400, col: ROUGE, force: 1},
];
export const FLASHS_S: Flash[] = [
  {t0: Q.UNE, x: CPT.x, y: CPT.y, force: 0.35},
];
export const SECOUSSES_S: Secousse[] = [
  [Q.CONNEXION, 5], [Q.SATURES, 6], [T_POSE, 4], [Q.UNE, 10], [T_CASSE + 0.1, 5], [T_MUR, 9], [Q.TOUTLEMONDE, 10],
];
export const VOILES_S: Voile[] = [];
// (expr inutilisée ici, gardée pour les sections suivantes)
export type {Expr};
