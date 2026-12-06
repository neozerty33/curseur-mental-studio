// ═══════════════════════════════════════════════════════════════════════════
//  « SCANDALE » — LE DÉCOR PERMANENT : le sol, le trou, la fissure, le jeton derrière ses rubans,
//  et le bonhomme du hook (la course, la main tendue, la bascule). Le voile doux derrière les sous-titres.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {C} from '../../theme';
import {CamState} from '../../engine/camera';
import {bosse, clamp, eInOut, eOut, lerp, pop, prog, rnd, win} from '../../engine/maths';
import {mixPose, PoseSet, PZ, runPose} from '../../components/personnages';
import {PS} from '../../components/_base';
import {GoldTag} from '../../components/texte';
import {courbe, JetonTourne, Rayons} from '../../components/serie';
import {Effondrement, Fissure, OndePoussiere, Ruban, Sol, Trou} from './elements';
import {Expr} from './bonhomme';
import {
  BORD_G, bordDroit, FALAISE, glisse, GLISSE, HX, I_SCANDALE, jetonPos, plongee, Q, trouOuvert, uEffondrement, ZFIS,
} from './monde';

// ── 4. LE BONHOMME (toi) : où il est, ce qu'il fait ─────────────────────────
export type Etat = {x: number; y: number; pose: PoseSet; flip?: boolean; lean?: number; nod?: number; gold?: number; bob?: number; op?: number; expr?: Expr; doigts?: number};
export const T_ARRIVE = Q.X10 + 0.65;                // il arrive au bord, main tendue
export const T_COURSE = Q.DERNIER - 0.42;            // il entre dans le cadre en courant
export const X_ARRET = -88;                          // il s'arrête là : sa main est à un doigt du coin du ruban
export const COURSE: [number, number][] = [[T_COURSE, -1250], [T_ARRIVE, X_ARRET]];
export const SAUT0 = Q.TROUVAIT - 0.25;             // le saut (rattrapé par le « lag »)
export const ASSIS = Q.DEGOUTE - 0.2;               // il s'assoit au bord, les jambes dans le vide
export const PONT0 = Q.CROIRE - 0.2, PONT1 = Q.SECONDE + 0.1; // il court au-dessus du vide (les blocs d'or se posent)
export const MARCHE0 = Q.MENTAL1, MARCHE1 = Q.MENTAL1 + 2.1;   // il avance sur le pont qui continue
export const POSE_TEND: PoseSet = {la: [124, 4], ra: [40, 30], ll: [16, 6], rl: [-14, 4], lean: 8}; // la main à un doigt du coin du ruban (sans le toucher)
export const POSE_CRIE: PoseSet = {la: [158, 48], ra: [172, 40], ll: [10, 2], rl: [-10, 2], lean: -8, nod: -22};
export const POSE_FACEPALM: PoseSet = {la: [150, 150], ra: [6, 14], ll: [5, 0], rl: [-5, 0], nod: 16, lean: 4};
export const POSE_TEL: PoseSet = {la: [150, 140], ra: [-6, 14], ll: [5, 0], rl: [-5, 0], nod: 6};
export const POSE_ELAN: PoseSet = {la: [-48, 30], ra: [-56, 30], ll: [36, 70], rl: [-24, 58], lean: 18};
export const herosHook = (t: number): Etat => {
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
  return {x: -70, y: 0, pose: PZ.stand, expr: {t}};
};
export const xCoureur = (t: number) => courbe(t, COURSE);
export const teteHeros = (t: number) => {
  const h = herosHook(t);
  const a = (((h.pose.lean ?? 0) + (h.lean ?? 0)) * Math.PI) / 180;
  return {x: h.x + PS * (4 * Math.cos(a) + 130 * Math.sin(a)), y: h.y - PS * (20 + 130 * Math.cos(a) - 4 * Math.sin(a))};
};

// Le jeton derrière ses deux rubans ; il s'éteint à « 19h20 », pâlit à « AUCUN contrôle », puis disparaît
// où est le jeton (et à quelle échelle) : il recule au loin sur « le jeton ? AUCUN contrôle »
export const jetonVu = (t: number) => {
  const {x, y} = jetonPos(t);
  const recul = eInOut(prog(t, Q.AUCUN3 + 0.05, 0.7));
  return {x: lerp(x, x + 240, recul), y: lerp(y, y - 380, recul), s: lerp(1, 0.55, recul), recul};
};
export const LeJeton: React.FC<{t: number}> = ({t}) => {
  const slam = 1 + 0.28 * (1 - eOut(prog(t, 0, 0.2)));
  const eteint = eInOut(prog(t, Q.JETON1, 1.1));
  const pale = prog(t, Q.AUCUN3, 0.3);
  const vu = jetonVu(t);
  const vanish = prog(t, Q.VRAIS - 0.02, 0.22);            // le jeton n'est plus là…
  const chute = eInOut(prog(t, Q.JETON3 - 0.05, 0.85));      // … ses deux rubans vides tombent au sol
  const finRubans = prog(t, Q.MENTAL1 + 0.8, 0.4);
  const op = (1 - 0.55 * pale) * (1 - win(t, Q.PC, Q.SERVEURS2 - 0.5, 0.2, 0.3)) * (1 - finRubans);
  if (op <= 0.01) return null;
  const r1 = t > I_SCANDALE - 0.04 ? 1 + 0.9 * (1 - eOut(prog(t, I_SCANDALE - 0.04, 0.13))) : 0;
  const r2 = t > I_SCANDALE + 0.03 ? 1 + 0.9 * (1 - eOut(prog(t, I_SCANDALE + 0.03, 0.13))) : 0;
  const jx = vu.x, jy = vu.y;
  // les rubans qui tombent : ils glissent jusqu'au sol de l'autre côté et se couchent
  const sol = {x: 800, y: -14};
  const rx1 = lerp(jx, sol.x - 60, chute), ry1 = lerp(jy, sol.y, chute * chute), rx2 = lerp(jx, sol.x + 40, chute), ry2 = lerp(jy, sol.y - 8, chute * chute);
  return (
    <g opacity={op}>
      {vanish < 1 ? (
        <g opacity={1 - vanish}>
          <Rayons x={jx} y={jy} r={520 * vu.s} op={0.55 * (1 - eteint)} t={t} n={14} halo={0.6} />
          {/* les poussières qui flottent dans sa lumière */}
          {Array.from({length: 18}).map((_, k) => {
            const ph = (t * (0.05 + 0.04 * rnd(k + 40)) + rnd(k + 41)) % 1;
            const mx = jx + (rnd(k + 42) - 0.5) * 640 + 18 * Math.sin(t * 0.8 + k), my = jy + 260 - 560 * ph;
            return <circle key={k} cx={mx} cy={my} r={1.6 + 2.2 * rnd(k + 43)} fill="#FFF4D6" opacity={(1 - eteint) * 0.7 * Math.sin(Math.PI * ph) * (0.6 + 0.4 * Math.sin(t * 5 + k))} />;
          })}
          <JetonTourne t={t} x={jx} y={jy} taille={0.42 * slam * vu.s} lum={1.7 + bosse(t, I_SCANDALE, 0.4, 0.2) - 0.7 * eteint} eteint={eteint} />
        </g>
      ) : null}
      <Ruban x={rx1} y={ry1} ang={lerp(28 + 1.6 * Math.sin(t * 2.1) + 14 * (1 - eOut(prog(t, I_SCANDALE - 0.04, 0.13))), 4, chute)} L={560 * lerp(vu.s, 0.8, chute)} s={r1} gris={eteint} />
      <Ruban x={rx2} y={ry2} ang={lerp(-28 + 1.6 * Math.sin(t * 2.4 + 1) - 14 * (1 - eOut(prog(t, I_SCANDALE + 0.03, 0.13))), -3, chute)} L={560 * lerp(vu.s, 0.8, chute)} s={r2} gris={eteint} />
      <GoldTag x={jx} y={jy - 185} t="×10" size={48} s={pop(t, Q.X10 - 0.05, 0.35) * (1 - eteint) * (1 - prog(t, Q.SERVEURS, 0.3))} />
    </g>
  );
};

// Le décor principal : le sol, le trou (après l'effondrement), la fissure, l'autre côté, la falaise
export const SceneTrou: React.FC<{t: number}> = ({t}) => {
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

// un voile sombre très doux derrière la zone des sous-titres : ce qui passe derrière le texte ne le rend jamais illisible
export const VoileSousTitres: React.FC<{cam: CamState}> = ({cam}) => (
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

