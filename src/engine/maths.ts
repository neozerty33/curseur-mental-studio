// ═══════════════════════════════════════════════════════════════════════════
//  LES PETITS OUTILS DE CALCUL
//  Toute l'animation repose sur ces quelques fonctions. Pense à elles comme à
//  des « robinets » qui ouvrent un effet doucement entre deux moments.
// ═══════════════════════════════════════════════════════════════════════════
import {Easing} from 'remotion';

// garde x entre a et b (par défaut entre 0 et 1)
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
// progression de 0 à 1 entre le moment t0 et t0 + d (en secondes)
export const prog = (t: number, t0: number, d: number) => clamp((t - t0) / d);
// mélange entre a et b selon p (p = 0 → a, p = 1 → b)
export const lerp = (a: number, b: number, p: number) => a + (b - a) * p;
// courbes d'accélération : « sortie douce », « entrée et sortie douces », « avec rebond »
export const eOut = (p: number) => 1 - Math.pow(1 - p, 3);
export const eInOut = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
export const eBack = (p: number) => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2);
};
// apparition avec un petit rebond, à partir du moment t0, en d secondes
export const pop = (t: number, t0: number, d = 0.5) => (t < t0 ? 0 : eBack(prog(t, t0, d)));
// fenêtre : apparaît à a (fondu fi), disparaît à b (fondu fo)
export const win = (t: number, a: number, b: number, fi = 0.3, fo = 0.3) => prog(t, a, fi) * (1 - prog(t, b, fo));
// un « hasard » qui donne toujours le même résultat pour le même nombre (indispensable en vidéo)
export const rnd = (s: number) => {
  const x = Math.sin(s * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
// mélange de deux couleurs hexadécimales
export const mixHex = (a: string, b: string, p: number) => {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], p)).toString(16).padStart(2, '0')).join('');
};
// petite « bosse » en forme de cloche autour du moment t0 (pour les éclats de lumière)
export const bosse = (t: number, t0: number, force: number, largeur = 0.16) => force * Math.exp(-Math.pow((t - t0) / largeur, 2));

// les deux courbes de la caméra (la « signature » du style)
export const EASE_MOVE = Easing.bezier(0.83, 0, 0.17, 1); // mouvement doux : lent, rapide, lent
export const EASE_WHIP = Easing.bezier(0.7, 0, 0.2, 1); // fouet : part d'un coup, freine net
