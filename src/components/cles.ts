// ═══════════════════════════════════════════════════════════════════════════
//  LA CAMÉRA À CLÉS (partagée) : chaque clé = instant, point visé (fixe ou qui suit un sujet), zoom, roulis (°),
//  et la courbe pour y arriver. La caméra ne s'arrête jamais : légère dérive et léger roulis en continu.
//  vise(wx, wy, sx, sy, z) : le point (wx, wy) du décor tombe à l'endroit (sx, sy) de l'écran, au zoom z.
// ═══════════════════════════════════════════════════════════════════════════
import {Easing} from 'remotion';
import {CamState} from '../engine/camera';
import {clamp, EASE_MOVE, EASE_WHIP, lerp} from '../engine/maths';

export type Num = number | ((t: number) => number);
export type Cle = {t: number; x: Num; y: Num; z: number; r: number; e?: (p: number) => number};
export const lin = (p: number) => p;
export const net = (p: number) => (p < 1 ? 0 : 1); // coupe franche (plan suivant d'un coup)
export const val = (f: Num, t: number) => (typeof f === 'function' ? f(t) : f);
export const vise = (wx: number, wy: number, sx: number, sy: number, z: number) => ({x: wx - (sx - 540) / z, y: wy - (sy - 960) / z, z});
export const K = (t: number, p: {x: Num; y: Num; z: number}, r: number, e?: (q: number) => number): Cle => ({t, x: p.x, y: p.y, z: p.z, r, e});
// zlog : le zoom s'interpole en échelle logarithmique (un zoom ×2 prend le même temps au début qu'à la fin : plus fluide)
export const camCles = (CL: Cle[], tremble: (t: number) => number = () => 0, derive = 1, zlog = false) => (t: number): CamState => {
  let k = 0;
  while (k < CL.length - 2 && t >= CL[k + 1].t) k++;
  const A = CL[k], B = CL[k + 1];
  const e = (B.e ?? EASE_MOVE)(clamp((t - A.t) / (B.t - A.t)));
  const z = zlog ? Math.exp(lerp(Math.log(A.z), Math.log(B.z), e)) : lerp(A.z, B.z, e);
  const tr = tremble(t);
  return {
    x: lerp(val(A.x, t), val(B.x, t), e) + (derive * Math.sin(t * 1.3) * 6 + tr * Math.sin(t * 2 * Math.PI * 12)) / z,
    y: lerp(val(A.y, t), val(B.y, t), e) + (derive * Math.cos(t * 1.1) * 4 + tr * Math.cos(t * 2 * Math.PI * 15)) / z,
    z,
    rot: lerp(A.r, B.r, e) + derive * Math.sin(t * 0.9) * 0.4,
  };
};

// ═══════════════════════════════════════════════════════════════════════════
//  LA CAMÉRA « FLUIDE » (Fabian, 07/12/2026, après la v3 de « Réveille-toi » : « ça donne le tourni, ça bouge trop
//  de droite à gauche ; dynamique mais fluide, smooth, sans donner le mal de mer »). Appliquée à une liste de clés :
//   • aucun roulis : l'image ne penche jamais (c'est le roulis gauche-droite qui donne le mal de mer) ;
//   • un fouet qui ferait glisser l'image de plus de `seuil` px, ou zoomer de plus de ×`zoomMax` d'un coup,
//     devient une COUPE FRANCHE, une image avant le mot le plus proche (le dynamisme vient des coupes sur le mot) ;
//   • les autres fouets (coups de zoom sur le même sujet) gardent leur durée, avec une courbe douce qui part vite
//     et freine longuement (aucun arrêt sec).
// ═══════════════════════════════════════════════════════════════════════════
export const EASE_PUNCH = Easing.bezier(0.22, 0.75, 0.3, 1);
export const EASE_DOUX = Easing.bezier(0.42, 0.05, 0.3, 1); // grand mouvement lent (révélation, zoom arrière) : sans pic de vitesse
export const adoucir = (CL: Cle[], mots: number[], o: {seuil?: number; zoomMax?: number} = {}): Cle[] => {
  const seuil = o.seuil ?? 100, zoomMax = o.zoomMax ?? 1.6;
  const out: Cle[] = CL.map((c) => ({...c, r: 0}));
  for (let i = 1; i < out.length; i++) {
    const A = out[i - 1], B = out[i];
    if (B.e !== EASE_WHIP) continue;
    const t = B.t, z = Math.min(A.z, B.z);
    const d = Math.hypot((val(B.x, t) - val(A.x, t)) * z, (val(B.y, t) - val(A.y, t)) * z);
    const ratio = Math.max(A.z, B.z) / Math.min(A.z, B.z);
    if (d > seuil || ratio > zoomMax) {
      const centre = A.t + 0.6 * (B.t - A.t);
      const m = mots.filter((w) => w >= A.t - 0.06 && w <= B.t + 0.12).sort((u, v) => Math.abs(u - centre) - Math.abs(v - centre))[0];
      const tc = m !== undefined ? m - 1 / 60 : centre;
      const suiv = i + 1 < out.length ? out[i + 1].t : Infinity;
      out[i] = {...B, t: clamp(tc, A.t + 1 / 60, suiv - 1 / 60), e: net};
    } else {
      out[i] = {...B, e: EASE_PUNCH};
    }
  }
  return out;
};
// lisser un chemin (moyenne glissante sur ±w secondes) : la caméra suit un sujet qui saute sans à-coups
export const lisse = (f: (t: number) => number, w = 0.25, n = 11) => (t: number) => {
  let s = 0;
  for (let k = 0; k < n; k++) s += f(t - w + (2 * w * k) / (n - 1));
  return s / n;
};
