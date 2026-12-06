// ═══════════════════════════════════════════════════════════════════════════
//  LA CAMÉRA VIRTUELLE
//  Imagine un immense décor posé à plat. La caméra survole ce décor :
//  elle se déplace (x, y), zoome (z) et penche à peine (rotation).
//  Les éléments ne bougent JAMAIS pour se recadrer : c'est la caméra qui va à eux.
//
//  Un « segment » = un mouvement de caméra :
//    { s: quand il démarre (en secondes), d: sa durée, e: sa courbe (EASE_MOVE / EASE_WHIP),
//      to: où il arrive (P(x, y, zoom)), drift: la micro-dérive pendant la pause qui suit }
//  Entre deux segments, la caméra n'est jamais figée : elle zoome très lentement (drift).
// ═══════════════════════════════════════════════════════════════════════════
import {clamp, lerp} from './maths';

export type Pose = {x: number; y: number; z: number};
export type Seg = {s: number; d: number; e: (p: number) => number; to: () => Pose; drift?: number};
export type CamState = Pose & {rot: number};

// raccourci pour écrire une destination : P(x, y, zoom)
export const P = (x: number, y: number, z: number) => () => ({x, y, z});

const tenue = (from: Pose, a: number, b: number, drift: number, t: number): Pose => {
  const q = b > a ? clamp((t - a) / (b - a)) : 0;
  return {x: from.x, y: from.y, z: from.z * (1 + drift * q)};
};

// fabrique la fonction « où est la caméra à l'instant t ? »
export const creerCamera = (depart: Pose, segments: Seg[], duree: number) => (t: number): CamState => {
  let hold = {from: depart, a: 0, drift: 0};
  for (const sg of segments) {
    const s = Math.max(sg.s, hold.a);
    if (t < s) return {...tenue(hold.from, hold.a, s, hold.drift, t), rot: Math.sin(t * 0.37) * 0.4};
    const start = tenue(hold.from, hold.a, s, hold.drift, s);
    if (t < s + sg.d) {
      const p = sg.e(clamp((t - s) / sg.d));
      const tg = sg.to();
      return {x: lerp(start.x, tg.x, p), y: lerp(start.y, tg.y, p), z: lerp(start.z, tg.z, p), rot: Math.sin(t * 0.37) * 0.4};
    }
    hold = {from: sg.to(), a: s + sg.d, drift: sg.drift ?? 0.02};
  }
  return {...tenue(hold.from, hold.a, duree, hold.drift, t), rot: Math.sin(t * 0.37) * 0.4};
};

// convertit une position du décor (monde) en position à l'écran (pixels)
export const versEcran = (c: CamState, x: number, y: number) => ({x: 540 + (x - c.x) * c.z, y: 960 + (y - c.y) * c.z});
// la transformation SVG qui applique la caméra au décor
export const camTf = (c: CamState) => `translate(540 960) rotate(${c.rot}) scale(${c.z}) translate(${-c.x} ${-c.y})`;
