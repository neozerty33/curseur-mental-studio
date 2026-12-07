// ═══════════════════════════════════════════════════════════════════════════
//  LE FOND « POUSSIÈRE EN PROFONDEUR » (demande de Fabian, 07/12/2026 — remplace la grille de points fixe)
//  Des poussières fines réparties au hasard sur 3 profondeurs :
//    • loin    : nombreuses, ≈ 1 px, opacité 20–25 %, ≈ 25 % de la vitesse du décor ;
//    • milieu  : moins nombreuses, ≈ 1,5 px, opacité 35–40 %, ≈ 60 % ;
//    • devant  : rares (15 à 20 à l'écran), 2–3 px, opacité 50–60 %, ≈ 130 % (plus vite que le personnage).
//  Chaque profondeur réagit au zoom à sa propre échelle (les points proches grossissent plus que les lointains).
//  Les points proches d'une lumière (personnage doré, jeton, flash) s'allument progressivement en or champagne.
//  Répétition infinie sans bord ni motif : chaque case du plan tire ses points au hasard (graine = la case) ;
//  quand on zoome, des cases plus fines apparaissent en fondu (la densité à l'écran reste la même).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {CamState} from '../engine/camera';

export type LumierePoints = {x: number; y: number; r: number; force: number}; // en pixels d'ÉCRAN

const COUCHES = [
  {k: 0.25, e: 0.25, S: 88, taille: [0.8, 1.2], op: [0.2, 0.25], gros: 0.2},
  {k: 0.6, e: 0.6, S: 165, taille: [1.3, 1.7], op: [0.35, 0.4], gros: 0.4},
  {k: 1.3, e: 1.0, S: 360, taille: [2.0, 3.0], op: [0.5, 0.6], gros: 0.55},
];
const BASE = [207, 207, 207];   // la poussière : gris clair neutre
const ECLAIRE = [243, 226, 179]; // éclairée : or champagne #F3E2B3

// le hasard de chaque case (toujours le même pour la même case)
const h = (a: number, b: number, c: number, d: number) => {
  const x = Math.sin(a * 127.1 + b * 311.7 + c * 74.7 + d * 19.19) * 43758.5453;
  return x - Math.floor(x);
};

export const Poussiere: React.FC<{cam: CamState; t: number; lumieres?: LumierePoints[]; fond?: string}> = ({cam, t, lumieres = [], fond = '#020202'}) => {
  const rot = (cam.rot * Math.PI) / 180, co = Math.cos(rot), si = Math.sin(rot);
  const pts: React.ReactNode[] = [];
  COUCHES.forEach((L, li) => {
    const zd = Math.pow(cam.z, L.e);
    const cx = cam.x * L.k, cy = cam.y * L.k;
    const lstar = Math.log2(zd), la = Math.floor(lstar), w = lstar - la;
    const demi = 1130 / zd; // demi-diagonale de l'écran (la caméra peut tourner)
    for (const [lev, haut] of [[la, true], [la + 1, false]] as [number, boolean][]) {
      const c = L.S * Math.pow(2, -lev); // taille d'une case dans le plan
      const i0 = Math.floor((cx - demi) / c), i1 = Math.floor((cx + demi) / c);
      const j0 = Math.floor((cy - demi) / c), j1 = Math.floor((cy + demi) / c);
      for (let i = i0; i <= i1; i++) {
        for (let j = j0; j <= j1; j++) {
          // chaque point a son seuil : ceux de la case grossière disparaissent, ceux de la case fine apparaissent, en fondu
          const u = h(i, j, lev, li * 11 + 3);
          const poids = haut ? Math.min(1, Math.max(0, (u - w) / 0.08 + 0.5)) : Math.min(1, Math.max(0, (w - u) / 0.08 + 0.5));
          if (poids < 0.02) continue;
          const px = (i + h(i, j, lev, li * 11 + 1)) * c, py = (j + h(i, j, lev, li * 11 + 2)) * c;
          const ph = 6.283 * h(i, j, lev, li * 11 + 4);
          const dx = (px - cx) * zd + 3 * Math.sin(t * 0.4 + ph), dy = (py - cy) * zd + 3 * Math.cos(t * 0.33 + ph * 1.3);
          const X = 540 + co * dx - si * dy, Y = 960 + si * dx + co * dy;
          if (X < -12 || X > 1092 || Y < -12 || Y > 1932) continue;
          // la lumière reçue (0 → 1)
          let lum = 0;
          for (const s of lumieres) {
            const d2 = ((X - s.x) * (X - s.x) + (Y - s.y) * (Y - s.y)) / (s.r * s.r);
            if (d2 < 4) lum += s.force * Math.exp(-2.2 * d2);
          }
          lum = Math.min(1, lum);
          const a = L.op[0] + (L.op[1] - L.op[0]) * h(i, j, lev, li * 11 + 5);
          const scint = 0.85 + 0.15 * Math.sin(t * (0.8 + h(i, j, lev, li * 11 + 6)) + ph);
          const op = (a + (0.95 - a) * lum) * poids * scint;
          const r = 0.5 * (L.taille[0] + (L.taille[1] - L.taille[0]) * h(i, j, lev, li * 11 + 7)) * Math.min(2.2, Math.max(0.6, Math.pow(zd, L.gros))) * (1 + 0.9 * lum);
          const col = `rgb(${BASE.map((b, q) => Math.round(b + (ECLAIRE[q] - b) * Math.min(1, lum * 1.3))).join(',')})`;
          pts.push(<circle key={`${li}_${lev}_${i}_${j}`} cx={X} cy={Y} r={r} fill={col} opacity={op} />);
        }
      }
    }
  });
  return (
    <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z}) rotate(${-cam.rot}) translate(-540 -960)`}>
      <rect x={-420} y={-420} width={1920} height={2760} fill={fond} />
      {pts}
    </g>
  );
};

// la position à l'écran d'un point du décor (avec la rotation de la caméra)
export const aLEcran = (cam: CamState, x: number, y: number) => {
  const r = (cam.rot * Math.PI) / 180, dx = (x - cam.x) * cam.z, dy = (y - cam.y) * cam.z;
  return {x: 540 + Math.cos(r) * dx - Math.sin(r) * dy, y: 960 + Math.sin(r) * dx + Math.cos(r) * dy};
};
