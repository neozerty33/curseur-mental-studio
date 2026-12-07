// ═══════════════════════════════════════════════════════════════════════════
//  LA CAMÉRA À CLÉS (partagée) : chaque clé = instant, point visé (fixe ou qui suit un sujet), zoom, roulis (°),
//  et la courbe pour y arriver. La caméra ne s'arrête jamais : légère dérive et léger roulis en continu.
//  vise(wx, wy, sx, sy, z) : le point (wx, wy) du décor tombe à l'endroit (sx, sy) de l'écran, au zoom z.
// ═══════════════════════════════════════════════════════════════════════════
import {CamState} from '../engine/camera';
import {clamp, EASE_MOVE, lerp} from '../engine/maths';

export type Num = number | ((t: number) => number);
export type Cle = {t: number; x: Num; y: Num; z: number; r: number; e?: (p: number) => number};
export const lin = (p: number) => p;
export const net = (p: number) => (p < 1 ? 0 : 1); // coupe franche (plan suivant d'un coup)
export const val = (f: Num, t: number) => (typeof f === 'function' ? f(t) : f);
export const vise = (wx: number, wy: number, sx: number, sy: number, z: number) => ({x: wx - (sx - 540) / z, y: wy - (sy - 960) / z, z});
export const K = (t: number, p: {x: Num; y: Num; z: number}, r: number, e?: (q: number) => number): Cle => ({t, x: p.x, y: p.y, z: p.z, r, e});
export const camCles = (CL: Cle[], tremble: (t: number) => number = () => 0, derive = 1) => (t: number): CamState => {
  let k = 0;
  while (k < CL.length - 2 && t >= CL[k + 1].t) k++;
  const A = CL[k], B = CL[k + 1];
  const e = (B.e ?? EASE_MOVE)(clamp((t - A.t) / (B.t - A.t)));
  const z = lerp(A.z, B.z, e);
  const tr = tremble(t);
  return {
    x: lerp(val(A.x, t), val(B.x, t), e) + (derive * Math.sin(t * 1.3) * 6 + tr * Math.sin(t * 2 * Math.PI * 12)) / z,
    y: lerp(val(A.y, t), val(B.y, t), e) + (derive * Math.cos(t * 1.1) * 4 + tr * Math.cos(t * 2 * Math.PI * 15)) / z,
    z,
    rot: lerp(A.r, B.r, e) + derive * Math.sin(t * 0.9) * 0.4,
  };
};
