// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO 29 « Boost officiel ×10 » — reconstruction sur le moteur d'origine (kit)
//  Modèle : le rendu d'origine (medias/v29-ref) et le brief de Fabian du 02/12.
//  Fil conducteur : le jeton est enfermé au début → il se libère → il finit dans la main du joueur.
//  ÉTAPE 2 : le hook (0 → 21,7 s).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {staticFile} from 'remotion';
import {C, GRIS, ROUGE, SQUAD} from '../../theme';
import {Cadre, Flash, Secousse} from '../../engine/Cadre';
import {CamState, creerCamera, P, Seg} from '../../engine/camera';
import {bosse, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, pop, prog, rnd, win} from '../../engine/maths';
import {creerAncres, dureeVideo} from '../../engine/mots';
import {Symbole} from '../../engine/Symbole';
import {Voile} from '../../engine/Lumiere';
import {fx, FID} from '../../engine/fid';
const FID29 = () => FID;
import {BigNum, GoldTag, Lab, Stamp} from '../../components/texte';
import {Burst, CoinRain, Confetti, Ring} from '../../components/impacts';
import {NeonChest} from '../../components/objets';
import {DropGauge} from '../../components/donnees';
import {BLOCS} from './mots';

// ── 1. LES ANCRES ────────────────────────────────────────────────────────────
const a = creerAncres(BLOCS);
export const DUREE = dureeVideo(BLOCS);
const Q = {
  OFFICIEL: a(0, 'officiel'),
  FORTNITE: a(1, 'fortnite'), CONFIRMER: a(1, 'confirmer'), BOOSTS: a(1, 'boosts'), DECEMBRE: a(1, '5decembre'),
  ETCA: a(2, 'et'), LITT: a(2, 'litteralement'), TOUT: a(2, 'tout'), JETON: a(2, 'jeton'),
  SEM1: a(3, 'semaines'), COFFRES: a(3, 'coffres'), SEM2: a(4, 'semaines'), REVER: a(4, 'rever'),
  CHANCES: a(5, 'chances'), BOOSTEES: a(5, 'boostees'), JAMAIS: a(5, 'jamais'),
  VOITURES: a(6, 'voitures'), X10A: a(6, '10'),
  SKINS: a(7, 'skins'), MIKU: a(7, 'miku'), TETO: a(7, 'teto'), ASAP: a(7, 'aaprocky'),
  X20: a(8, '20'), SURTOUT: a(9, 'surtout'), CHANCES2: a(10, 'chances'), JETON2: a(10, 'jeton'), X10B: a(11, '10'),
};
// Les instants des grands mouvements, relevés image par image sur le rendu d'origine (pics de mouvement).
// La caméra et les impacts sont calés dessus : c'est ce qui redonne exactement le rythme de la vidéo 29.
const T = {
  OFFICIEL: 0.8, CARTE: 1.2, DEZOOM: 1.55, CONFIRME: 2.38, DECEMBRE: 3.4, RETOUR: 4.95, TOUT: 5.85, JETON: 6.62,
  DEFILE: 6.85, BULLE: 8.6, BULLE2: 9.95, CHANCES: 10.7, JAMAIS: 11.92, VOITURES: 12.55, X10A: 13.72, SKINS: 14.5,
  MIKU: 15.45, TETO: 15.95, ASAP: 16.5, X20: 17.42, SURTOUT: 17.95, CLONE: 20.45, X10B: 21.42,
};
const FIN_HOOK = T.X10B + 0.9;

// ── 2. LE MONDE : un décor par idée ─────────────────────────────────────────
const ZA = 0;      // le coffre-fort (et la carte officielle au-dessus)
const ZC = 4200;   // le défilé de coffres vides + la bulle de rêve
const ZD = 8400;   // la jauge des chances
const ZE = 12600;  // les voitures en or ×10
const ZF = 16800;  // les skins en or (cartes) + ×20
const ZG = 21000;  // le projecteur : le jeton seul, puis ×10 (10 jetons en cercle)
const VY = -620;   // le centre du coffre-fort

// ── 3. LA CAMÉRA ────────────────────────────────────────────────────────────
const SEGS: Seg[] = [
  {s: T.OFFICIEL - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZA, -716, 2.05), drift: 0},
  {s: T.OFFICIEL + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZA, -716, 1.86), drift: 0.02},
  {s: T.DEZOOM, d: 0.42, e: EASE_WHIP, to: P(ZA, -1198, 0.716), drift: 0.02},
  {s: T.CONFIRME - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZA, -1190, 0.76), drift: 0},
  {s: T.CONFIRME + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZA, -1190, 0.74), drift: 0.02},
  {s: T.DECEMBRE - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZA, -1180, 0.78), drift: 0.02},
  {s: T.RETOUR, d: 0.42, e: EASE_WHIP, to: P(ZA, -667, 1.48), drift: 0.02},
  {s: T.TOUT - 0.03, d: 0.3, e: EASE_WHIP, to: P(ZA, VY - 20, 1.75), drift: 0.02},
  {s: T.DEFILE, d: 0.42, e: EASE_WHIP, to: P(ZC, -700, 1.0), drift: 0.02},
  {s: T.BULLE2, d: 0.45, e: EASE_MOVE, to: P(ZC, -900, 1.0), drift: 0.02},
  {s: T.CHANCES, d: 0.42, e: EASE_WHIP, to: P(ZD, -700, 1.0), drift: 0.02},
  {s: T.JAMAIS - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZD, -720, 1.08), drift: 0},
  {s: T.JAMAIS + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZD, -700, 1.02), drift: 0.02},
  {s: T.VOITURES, d: 0.42, e: EASE_WHIP, to: P(ZE, -700, 1.0), drift: 0.02},
  {s: T.X10A - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZE, -720, 1.1), drift: 0},
  {s: T.X10A + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZE, -700, 1.02), drift: 0.02},
  {s: T.SKINS, d: 0.42, e: EASE_WHIP, to: P(ZF, -660, 1.0), drift: 0.02},
  {s: T.X20 - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZF, -800, 0.82), drift: 0},
  {s: T.X20 + 0.12, d: 0.5, e: EASE_MOVE, to: P(ZF, -760, 1.0), drift: 0.03},
  {s: T.SURTOUT, d: 0.42, e: EASE_WHIP, to: P(ZG, -700, 1.0), drift: 0.01},
  {s: T.CLONE - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZG, -690, 1.0), drift: 0},
  {s: T.X10B - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZG, -700, 0.92), drift: 0.02},
];
const camera = creerCamera({x: ZA, y: -716, z: 1.82}, SEGS, DUREE);

// ── 4. LES ÉLÉMENTS « MAISON » ──────────────────────────────────────────────
// Le jeton (le PNG d'origine, détouré)
const Jeton: React.FC<{t: number; x: number; y: number; taille: number; lum?: number; tourne?: boolean; reflets?: [number, number][]; op?: number}> = (p) => (
  <Symbole t={p.t} x={p.x} y={p.y} taille={p.taille} lum={p.lum ?? 1} tourne={p.tourne} reflets={p.reflets ?? []} image="jeton.png" op={p.op ?? 1} />
);

// Le coffre-fort à barreaux (porte qui pivote sur la gauche quand « ouvre » va de 0 à 1)
const Coffre: React.FC<{x: number; y: number; s: number; ouvre: number; children?: React.ReactNode}> = ({x, y, s, ouvre, children}) => {
  const W = 640, H = 700;
  const bars = Array.from({length: 7}).map((_, i) => -232 + i * 77.3);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={42} fill="#0A0A0A" stroke="#E8E8E8" strokeWidth={12} filter={fx('glowS')} />
      <rect x={-W / 2 + 34} y={-H / 2 + 34} width={W - 68} height={H - 68} rx={24} fill="#050505" stroke="#9C9C9C" strokeWidth={5} />
      {children}
      {/* les rivets du haut */}
      {[-200, -100, 0, 100, 200].map((rx) => <circle key={rx} cx={rx} cy={-H / 2 + 17} r={7} fill="#DADADA" />)}
      {/* les charnières à gauche */}
      {[-210, 170].map((hy) => <rect key={hy} x={-W / 2 - 16} y={hy} width={24} height={64} rx={6} fill="#BDBDBD" stroke="#050505" strokeWidth={4} />)}
      {/* la porte à barreaux : pivote sur la charnière gauche */}
      <g transform={`translate(${-W / 2 + 40} 0) scale(${Math.max(0.04, 1 - 0.96 * ouvre)} 1) translate(${W / 2 - 40} 0)`} opacity={1 - 0.5 * ouvre}>
        {bars.map((bx, i) => <rect key={i} x={bx - 13} y={-282} width={26} height={564} rx={13} fill="#DADADA" stroke="#050505" strokeWidth={4} />)}
        {[-150, 150].map((by) => <rect key={by} x={-262} y={by - 12} width={524} height={24} rx={10} fill="#BDBDBD" stroke="#050505" strokeWidth={4} />)}
        {/* la poignée-volant */}
        <g transform="translate(250 -40)">
          <circle r={50} fill="#0A0A0A" stroke="#E8E8E8" strokeWidth={9} />
          <path d="M-30 -30 L30 30 M30 -30 L-30 30" stroke="#E8E8E8" strokeWidth={8} strokeLinecap="round" />
          <circle r={10} fill="#E8E8E8" />
        </g>
      </g>
    </g>
  );
};

// Les chaînes (maillons blancs) + le gros cadenas ; « casse » de 0 à 1 : tout explose et tombe
const Chaines: React.FC<{x: number; y: number; s: number; casse: number; t: number}> = ({x, y, s, casse, t}) => {
  if (casse >= 1) return null;
  const maillon = (cx: number, cy: number, rot: number, k: number) => {
    const fall = casse * casse;
    const dx = (rnd(k) - 0.5) * 900 * casse, dy = 1200 * fall + (rnd(k + 3) - 0.5) * 300 * casse;
    return <ellipse key={k} cx={cx + dx} cy={cy + dy} rx={38} ry={20} transform={`rotate(${rot + 300 * casse * (rnd(k + 7) - 0.5)} ${cx + dx} ${cy + dy})`} fill="none" stroke="#F2F2F2" strokeWidth={9} />;
  };
  const links: React.ReactNode[] = [];
  for (let i = 0; i < 9; i++) {
    const u = i / 8;
    links.push(maillon(lerp(-330, 330, u), lerp(-40, 200, u) + 30 * Math.sin(u * Math.PI), lerp(15, 25, u) + (i % 2 ? 70 : 0), i));
    links.push(maillon(lerp(330, -330, u), lerp(-40, 200, u) + 30 * Math.sin(u * Math.PI), -lerp(15, 25, u) + (i % 2 ? 70 : 0), 40 + i));
  }
  const lock = 1 - prog(casse, 0, 0.35);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - prog(casse, 0.6, 0.4)}>
      {links}
      {lock > 0.01 ? (
        <g transform={`translate(0 ${120 + 400 * casse}) scale(${1 + 0.6 * casse}) rotate(${40 * casse})`} opacity={lock}>
          <path d="M-62 -60 L-62 -120 A62 62 0 0 1 62 -120 L62 -60" fill="none" stroke="#E8E8E8" strokeWidth={22} />
          <rect x={-110} y={-70} width={220} height={190} rx={34} fill="#3A3A3A" stroke="#050505" strokeWidth={6} />
          <circle cx={0} cy={10} r={20} fill="#050505" /><rect x={-9} y={20} width={18} height={50} rx={6} fill="#050505" />
        </g>
      ) : null}
      {/* les éclats du cadenas */}
      {casse > 0 ? Array.from({length: 10}).map((_, k) => (
        <rect key={'e' + k} x={(rnd(k + 20) - 0.5) * 700 * casse} y={120 - 300 * casse + 900 * casse * casse * rnd(k + 30)} width={34} height={28} rx={4} fill="#9C9C9C" opacity={1 - casse} transform={`rotate(${400 * rnd(k + 40) * casse})`} />
      )) : null}
    </g>
  );
};

// La carte officielle (l'image Treasure Hours 10X), bordure dorée
const CarteOfficielle: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => {
  if (s <= 0.01) return null;
  const w = 1170, h = 658;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id="clipTH"><rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} /></clipPath></defs>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={8} filter={fx('glowS')} />
      <image href={staticFile('treasure29.webp')} x={-w / 2} y={-h / 2} width={w} height={h} clipPath="url(#clipTH)" preserveAspectRatio="xMidYMid slice" />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={22} fill="none" stroke={C.goldHi} strokeWidth={8} />
    </g>
  );
};

// Le petit calendrier « DÉCEMBRE 5 »
const Calendrier5: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(-4)`}>
      <rect x={-105} y={-105} width={210} height={210} rx={18} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={6} />
      <path d="M-105 -50 V-87 A18 18 0 0 1 -87 -105 H87 A18 18 0 0 1 105 -87 V-50 Z" fill="#E5484D" />
      <Lab x={0} y={-68} t="DÉCEMBRE" size={26} w={800} fill="#FFFFFF" font="SG" />
      <Lab x={0} y={72} t="5" size={120} w={700} fill="#FFFFFF" font="SG" />
      {[-60, 60].map((rx) => <rect key={rx} x={rx - 7} y={-122} width={14} height={34} rx={7} fill="#F2F2F2" />)}
    </g>
  ) : null;

// La bulle de rêve (nuage blanc) avec le jeton dedans
const BulleReve: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  if (s <= 0.01) return null;
  const d = 'M-240 60 Q-300 -20 -220 -80 Q-210 -170 -110 -160 Q-60 -240 40 -200 Q120 -250 190 -170 Q290 -150 270 -60 Q330 20 250 90 Q230 170 130 150 Q60 210 -40 160 Q-130 200 -180 130 Q-270 130 -240 60 Z';
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d={d} fill="#050505" stroke="#F2F2F2" strokeWidth={10} filter={fx('glowS')} />
      <JetonTourne t={t} x={0} y={-10} taille={0.32} vit={4} lum={1.2} etoile={false} />
      <Lab x={190} y={110} t="z z z" size={34} w={700} fill={C.goldHi} />
      {[[-200, 230, 26], [-250, 300, 16]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="#050505" stroke="#F2F2F2" strokeWidth={7} />)}
    </g>
  );
};

// Les rayons de lumière en éventail (derrière un objet)
// La lumière du rendu d'origine : un HALO DIFFUS (dégradé radial doux) + de FINS traits de lumière qui traversent l'écran.
//  style 'fin'       : seulement les fins traits (explosion de lumière, comme les 10 jetons)
//  style 'faisceaux' : en plus, de larges faisceaux FLOUS et transparents (×10, ×20), jamais des triangles nets
let RID = 0;
const Rayons: React.FC<{x: number; y: number; r: number; op: number; t: number; n?: number; style?: 'fin' | 'faisceaux'; halo?: number}> = ({x, y, r, op, t, n = 26, style = 'fin', halo = 1}) => {
  if (op <= 0.01) return null;
  const id = `ray29_${Math.round(x)}_${Math.round(y)}_${RID++ % 1000}`;
  return (
    <g opacity={op} style={{mixBlendMode: 'screen'}}>
      <defs>
        <radialGradient id={id + 'h'}>
          <stop offset="0" stopColor="#FFF8E6" stopOpacity={0.6} />
          <stop offset="0.3" stopColor="#FFE7A3" stopOpacity={0.28} />
          <stop offset="0.65" stopColor="#E9C77B" stopOpacity={0.09} />
          <stop offset="1" stopColor="#E9C77B" stopOpacity={0} />
        </radialGradient>
        <filter id={id + 'f'} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={22} /></filter>
      </defs>
      {halo > 0 ? <circle cx={x} cy={y} r={r * 0.62} fill={`url(#${id}h)`} opacity={halo} /> : null}
      {style === 'faisceaux' ? (
        <g filter={`url(#${id}f)`}>
          {Array.from({length: 12}).map((_, i) => {
            const a0 = (i / 12) * Math.PI * 2 + t * 0.12 + 0.13;
            const w = 0.05 + 0.025 * Math.sin(i * 1.7);
            return <path key={i} d={`M${x} ${y} L${x + Math.cos(a0 - w) * r} ${y + Math.sin(a0 - w) * r} L${x + Math.cos(a0 + w) * r} ${y + Math.sin(a0 + w) * r} Z`} fill="#FFF4D6" opacity={0.2} />;
          })}
        </g>
      ) : null}
      {Array.from({length: n}).map((_, i) => {
        const a0 = (i / n) * Math.PI * 2 + t * 0.05 + 0.31 * Math.sin(i * 2.3);
        return <line key={i} x1={x + Math.cos(a0) * 60} y1={y + Math.sin(a0) * 60} x2={x + Math.cos(a0) * r * 1.4} y2={y + Math.sin(a0) * r * 1.4} stroke="#FFF6E0" strokeWidth={2.2} opacity={0.16 + 0.14 * (0.5 + 0.5 * Math.sin(i * 1.3 + t * 2))} />;
      })}
    </g>
  );
};

// Un jeton qui TOURNE sur lui-même (comme une vraie pièce) : la face se rétrécit, puis on voit sa tranche dorée.
const JetonTourne: React.FC<{t: number; x: number; y: number; taille: number; vit?: number; phase?: number; ang?: number; lum?: number; op?: number; etoile?: boolean}> = ({t, x, y, taille, vit = 5, phase = 0, ang: angImpose, lum = 1.2, op = 1, etoile = true}) => {
  if (taille <= 0.005 || op <= 0.01) return null;
  const R = 200 * taille;
  const ang = angImpose ?? vit * t + phase;
  const sx = Math.abs(Math.cos(ang));
  const ep = R * 0.11; // l'épaisseur de la pièce
  return (
    <g opacity={op}>
      <circle cx={x} cy={y} r={R * 1.9} fill={`url(#halo${FID29()})`} opacity={Math.min(1.4, lum)} />
      {sx < 0.35 ? <rect x={x - ep / 2 - R * sx * 0.2} y={y - R * 0.97} width={ep + R * sx * 0.4} height={R * 1.94} rx={ep / 2} fill="#FFD23F" stroke="#FFF1B8" strokeWidth={2} filter={fx('glowS')} /> : null}
      {sx > 0.04 ? (
        <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
          <image href={staticFile('jeton.png')} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" />
          {lum > 1.01 ? <circle r={R * 0.95} fill={lum > 1.5 ? '#FFE14D' : '#FFF4D6'} opacity={Math.min(0.62, (lum - 1) * 0.55)} style={{mixBlendMode: 'screen'}} /> : null}
        </g>
      ) : null}
      {etoile ? <path d={`M${x} ${y - R * 0.9} L${x + R * 0.08} ${y - R * 0.08} L${x + R * 0.9} ${y} L${x + R * 0.08} ${y + R * 0.08} L${x} ${y + R * 0.9} L${x - R * 0.08} ${y + R * 0.08} L${x - R * 0.9} ${y} L${x - R * 0.08} ${y - R * 0.08} Z`} fill="#FFFDF2" opacity={0.55 + 0.35 * Math.sin(t * 7 + phase)} transform={`rotate(${15 * Math.sin(t + phase)} ${x} ${y})`} style={{mixBlendMode: 'screen'}} /> : null}
    </g>
  );
};

// La jauge des chances (comme le rendu d'origine) : un tube en verre blanc, un bulbe en bas, le liquide doré qui monte
const JaugeChances: React.FC<{x: number; y: number; s: number; v: number; t: number; hot: number}> = ({x, y, s, v, t, hot}) => {
  if (s <= 0.01) return null;
  const H = 640, W = 118, top = -H / 2 - 40, bas = H / 2 - 40; // le tube va de top à bas ; le bulbe est centré sur bas + 60
  const niveau = lerp(bas + 60, top + 20, v);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><clipPath id="tubeCh"><rect x={-W / 2 + 12} y={top + 12} width={W - 24} height={H} rx={(W - 24) / 2} /><circle cx={0} cy={bas + 60} r={80} /></clipPath></defs>
      <g clipPath="url(#tubeCh)">
        <rect x={-W} y={niveau} width={2 * W} height={H + 200} fill="#FFE14D" filter={fx('glowS')} />
        {Array.from({length: 6}).map((_, i) => <circle key={i} cx={(rnd(i) - 0.5) * 50} cy={bas + 40 - ((t * 120 + rnd(i + 9) * 600) % (bas + 40 - niveau + 1))} r={6 + 6 * rnd(i + 3)} fill="#FFF7C2" opacity={0.7} />)}
      </g>
      <rect x={-W / 2} y={top} width={W} height={H + 24} rx={W / 2} fill="none" stroke="#F2F2F2" strokeWidth={10} filter={fx('glowS')} />
      <circle cx={0} cy={bas + 60} r={92} fill="none" stroke="#F2F2F2" strokeWidth={10} />
      {[0, 0.25, 0.5, 0.75, 1].map((k, i) => <path key={i} d={`M${W / 2 + 18} ${lerp(bas, top + 30, k)} h${i % 2 ? 22 : 36}`} stroke="#F2F2F2" strokeWidth={5} />)}
      <Lab x={W / 2 + 92} y={top + 42} t="×10" size={34} w={800} fill="#F2F2F2" />
      <Lab x={W / 2 + 80} y={lerp(bas, top + 30, 0.5) + 12} t="×5" size={34} w={800} fill="#F2F2F2" />
      <Lab x={W / 2 + 80} y={bas + 12} t="×1" size={34} w={800} fill="#F2F2F2" />
      <Lab x={0} y={bas + 230} t="CHANCES" size={46} w={800} fill="#F2F2F2" />
      {hot > 0.01 ? <circle cx={0} cy={top} r={120} fill={C.goldHi} opacity={0.35 * hot} filter={fx('glowS')} /> : null}
    </g>
  );
};

// Un gros chiffre doré PLEIN et lumineux (×10, ×20 du rendu d'origine)
const OrPlein: React.FC<{x: number; y: number; t: string; size: number; s: number; op?: number}> = ({x, y, t, size, s, op = 1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={size} fill="#FFE14D" filter={fx('glowS')}>{t}</text>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={size} fill="#FFE14D" stroke="#FFF4C2" strokeWidth={3}>{t}</text>
    </g>
  ) : null;

// Une carte de skin (image dorée) qui tombe et s'écrase
const CarteSkin: React.FC<{x: number; y: number; s: number; img: string; nom: string}> = ({x, y, s, img, nom}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-205} width={260} height={410} rx={20} fill="#1A1406" stroke={C.goldHi} strokeWidth={6} filter={fx('glowS')} />
      <image href={staticFile(img)} x={-112} y={-185} width={224} height={330} preserveAspectRatio="xMidYMax meet" />
      <rect x={-88} y={150} width={176} height={38} rx={8} fill={C.goldHi} />
      <Lab x={0} y={178} t={nom} size={24} w={800} fill="#040404" />
    </g>
  ) : null;

// Le projecteur (cône de lumière grise du haut de l'écran)
const Projecteur: React.FC<{x: number; y: number; op: number}> = ({x, y, op}) =>
  op > 0.01 ? (
    <g opacity={op}>
      <defs>
        <linearGradient id="cone29" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFFFF" stopOpacity={0.05} />
          <stop offset="1" stopColor="#FFFFFF" stopOpacity={0.32} />
        </linearGradient>
      </defs>
      <path d={`M${x - 120} ${y - 1100} L${x + 120} ${y - 1100} L${x + 420} ${y + 260} L${x - 420} ${y + 260} Z`} fill="url(#cone29)" />
      <ellipse cx={x} cy={y + 260} rx={420} ry={70} fill="#FFFFFF" opacity={0.28} />
    </g>
  ) : null;

// ── 5. LES SCÈNES ───────────────────────────────────────────────────────────
// HOOK : le jeton enfermé (chaînes + cadenas) ; « OFFICIEL » : le cadenas explose ; la carte officielle ; « TOUT » : la porte s'ouvre, le jeton fonce
const SceneCoffre: React.FC<{t: number}> = ({t}) => {
  if (t > T.DEFILE + 0.35) return null;
  const casse = prog(t, T.OFFICIEL - 0.02, 0.9);
  const ouvre = eOut(prog(t, T.TOUT, 0.35));
  const fonce = eInOut(prog(t, T.TOUT + 0.05, 0.7));
  const carte = pop(t, T.CARTE, 0.4) * (1 - prog(t, T.RETOUR + 0.05, 0.25));
  return (
    <g>
      <CarteOfficielle x={ZA} y={-1356} s={carte} />
      {t > T.CONFIRME - 0.03 && carte > 0.01 ? <Stamp x={ZA + 400} y={-1620} txt="CONFIRMÉ ✓" s={(1 + 2 * (1 - eOut(prog(t, T.CONFIRME - 0.03, 0.16)))) * carte} col="#57E389" rot={-8} size={56} fillBg /> : null}
      <Calendrier5 x={ZA - 470} y={-1060} s={1.15 * pop(t, T.DECEMBRE, 0.35) * carte} />
      <Coffre x={ZA} y={VY} s={1} ouvre={ouvre}>
        <Jeton t={t} x={0} y={-20} taille={0.62 + 0.95 * fonce} lum={1 + 0.12 * fonce + bosse(t, T.OFFICIEL, 0.3, 0.25) + bosse(t, T.JETON, 0.15, 0.2)} reflets={[[0.4, 0.6], [T.TOUT, 0.5]]} />
      </Coffre>
      <Chaines x={ZA} y={VY} s={1} casse={casse} t={t} />
    </g>
  );
};

// « Des semaines à ouvrir des coffres » : défilé ultra rapide de coffres vides + compteur (chiffres seulement) ; « à en rêver » : la bulle
const COMPTEUR: [number, string][] = [
  [7.15, '100'], [7.31, '200'], [7.47, '300'], [7.63, '400'], [7.79, '500'], [7.95, '600'], [8.11, '700'], [8.27, '800'], [8.43, '900'],
  [8.75, '1 000'], [8.9, '2 000'], [9.05, '3 000'], [9.2, '4 000'], [9.35, '5 000'], [9.5, '6 000'], [9.6, '7 000'], [9.75, '8 000'], [9.9, '9 000'], [10.15, '10 000'],
];
const SceneDefile: React.FC<{t: number}> = ({t}) => {
  if (t < T.DEFILE - 0.3 || t > T.CHANCES + 0.45) return null;
  const t0 = T.DEFILE - 0.3;
  const sol = -520;
  const vit = 1000; // le tapis file vers la gauche
  const val = COMPTEUR.filter(([t0]) => t >= t0).pop();
  const coffres = Array.from({length: 14}).map((_, i) => {
    const x = ZC + 760 + i * 480 - vit * Math.max(0, t - t0);
    if (x < ZC - 1000 || x > ZC + 1000) return null;
    const ouvert = x < ZC + 60 ? 1 : 0; // il s'ouvre en passant au centre
    return (
      <g key={i}>
        <NeonChest x={x} y={sol} s={1.6} open={ouvert} grey={ouvert} lit={1 - ouvert} t={t} />
        {ouvert ? <Lab x={x - 20} y={sol - 315} t="VIDE ×" size={48} w={800} fill="#F2F2F2" /> : null}
      </g>
    );
  });
  return (
    <g>
      <path d={`M${ZC - 1000} ${sol + 12} H${ZC + 1000}`} stroke="#3A3A3A" strokeWidth={4} />
      {[-380, -330].map((yy, i) => <path key={i} d={`M${ZC - 260 + i * 300} ${sol + yy} h${220 - i * 60}`} stroke="#5A5A5A" strokeWidth={4} />)}
      {coffres}
      {val ? <text x={ZC} y={-60} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={250} fill="none" stroke={C.gold} strokeWidth={5} opacity={0.8}>{val[1]}</text> : null}
      <BulleReve x={ZC} y={-1060} s={1.4 * pop(t, T.BULLE, 0.4)} t={t} />
    </g>
  );
};

// « Les chances sont boostées comme JAMAIS » : la jauge CHANCES monte au max, « BOOST MAX », pièces qui volent
const SceneChances: React.FC<{t: number}> = ({t}) => {
  if (t < T.CHANCES - 0.3 || t > T.VOITURES + 0.45) return null;
  const v = lerp(0.12, 1, eOut(prog(t, T.CHANCES + 0.35, T.JAMAIS - T.CHANCES - 0.35)));
  return (
    <g>
      <Rayons x={ZD} y={-960} r={1200} op={prog(t, T.JAMAIS - 0.05, 0.2)} t={t} n={18} halo={0.45} />
      <JaugeChances x={ZD} y={-600} s={pop(t, T.CHANCES + 0.1, 0.35)} v={v} t={t} hot={prog(t, T.JAMAIS, 0.2)} />
      <CoinRain t={t} t0={T.JAMAIS - 0.05} x={ZD} y0={-1400} y1={-150} w={1000} n={30} />
      {t > T.JAMAIS - 0.03 ? <Stamp x={ZD} y={-1060} txt="BOOST MAX 🚀" s={1 + 2 * (1 - eOut(prog(t, T.JAMAIS - 0.03, 0.16)))} col="#F2F2F2" rot={-8} size={54} fillBg /> : null}
    </g>
  );
};

// « Les voitures en or, ×10 ! » : un simple ×10 doré qui slam (pas de voiture)
const SceneVoitures: React.FC<{t: number}> = ({t}) => {
  if (t < T.VOITURES - 0.3 || t > T.SKINS + 0.45) return null;
  return (
    <g>
      <Rayons x={ZE} y={-560} r={1300} op={prog(t, T.X10A - 0.03, 0.2)} t={t} style="faisceaux" />
      <GoldTag x={ZE} y={-1034} t="VOITURES EN OR" size={50} s={pop(t, T.VOITURES + 0.15, 0.35)} />
      <OrPlein x={ZE} y={-560} t="×10" size={450} s={t > T.X10A - 0.03 ? 1 + 2 * (1 - eOut(prog(t, T.X10A - 0.03, 0.16))) : 0} />
    </g>
  );
};

// « Les skins en or, Miku, Teto, A$AP Rocky… ×20 ! » : les cartes tombent une par une, puis ×20 géant derrière
const SKINS: [number, string, string][] = [[-318, 'skins/miku.png', 'MIKU'], [0, 'skins/teto.png', 'TETO'], [318, 'skins/asap.png', 'A$AP ROCKY']];
const SceneSkins: React.FC<{t: number}> = ({t}) => {
  if (t < T.SKINS - 0.3 || t > T.SURTOUT + 0.45) return null;
  const tombe = [T.MIKU, T.TETO, T.ASAP];
  return (
    <g>
      <circle cx={ZF} cy={-640} r={720} fill="none" stroke="#DADADA" strokeWidth={4} opacity={0.35 * prog(t, T.SKINS + 0.2, 0.4)} />
      <Rayons x={ZF} y={-700} r={1400} op={prog(t, T.X20 - 0.03, 0.2)} t={t} style="faisceaux" />
      <OrPlein x={ZF} y={-940} t="×20" size={600} s={t > T.X20 - 0.03 ? 1 + 2 * (1 - eOut(prog(t, T.X20 - 0.03, 0.16))) : 0} />
      {SKINS.map(([dx], i) => <rect key={'v' + i} x={ZF + dx - 130} y={-520 - 205} width={260} height={410} rx={20} fill="none" stroke="#8A8A8A" strokeWidth={4} strokeDasharray="14 12" opacity={prog(t, T.SKINS + 0.2, 0.3) * (1 - prog(t, tombe[i], 0.1))} />)}
      {SKINS.map(([dx, img, nom], i) => {
        const p = prog(t, tombe[i] - 0.12, 0.22);
        if (p <= 0) return null;
        const y = -520 - 1100 * (1 - eOut(p));
        return <CarteSkin key={i} x={ZF + dx} y={y} s={1 + 0.15 * bosse(t, tombe[i] + 0.1, 1, 0.08)} img={img} nom={nom} />;
      })}
    </g>
  );
};

// « Mais surtout… » : tout s'éteint, seul le jeton sous un projecteur ; « ×10 ! » : 10 jetons en cercle
const SceneProjecteur: React.FC<{t: number}> = ({t}) => {
  if (t < T.SURTOUT - 0.3) return null;
  const cercle = eOut(prog(t, T.CLONE - 0.03, 0.4));
  const boum = prog(t, T.X10B - 0.03, 0.7); // les 10 clones explosent en même temps
  const tourne = prog(t, T.SURTOUT + 1.3, 0.3); // il se met à tourner sur lui-même
  const RC = 330;
  const angC = (i: number) => (i / 10) * Math.PI * 2 + 0.5 * (t - T.CLONE) - Math.PI / 2;
  return (
    <g>
      <Projecteur x={ZG} y={-640} op={prog(t, T.SURTOUT + 0.1, 0.25) * (1 - 0.8 * cercle)} />
      <Rayons x={ZG} y={-660} r={1300} op={0.95 * cercle} t={t} halo={1.2} />
      {/* le grand cercle très fin autour */}
      {cercle > 0.01 ? <circle cx={ZG} cy={-660} r={1050} fill="none" stroke="#F2F2F2" strokeWidth={3} opacity={0.35 * cercle * (1 - boum)} /> : null}
      {/* le cercle en pointillés qui relie les clones */}
      {cercle > 0.01 && boum < 0.3 ? <circle cx={ZG} cy={-660} r={RC * cercle} fill="none" stroke="#EDEDED" strokeWidth={5} strokeDasharray="12 16" opacity={0.85 * cercle * (1 - boum / 0.3)} /> : null}
      <JetonTourne t={t} x={ZG} y={-660} taille={0.8 - 0.3 * cercle} ang={5 * Math.max(0, t - T.SURTOUT - 1.3) * tourne} lum={1.25 + 0.3 * cercle} etoile={tourne > 0.5} />
      {cercle > 0.01 && boum < 1 ? Array.from({length: 10}).map((_, i) => (
        <JetonTourne key={i} t={t} x={ZG + Math.cos(angC(i)) * RC * cercle} y={-660 + Math.sin(angC(i)) * RC * cercle} taille={0.34 * (1 - boum)} ang={5 * (t - T.CLONE) + i * 0.9} lum={2.1} op={1 - boum} />
      )) : null}
      {/* l'explosion : chaque clone devient un anneau gradué qui s'agrandit (la « fleur » du rendu d'origine) */}
      {boum > 0 ? Array.from({length: 10}).map((_, i) => {
        const a0 = (i / 10) * Math.PI * 2 + 0.5 * (T.X10B - T.CLONE) - Math.PI / 2;
        const cx = ZG + Math.cos(a0) * RC, cy = -660 + Math.sin(a0) * RC, rr = 40 + 190 * eOut(boum);
        return (
          <g key={'b' + i} opacity={0.85 * (1 - 0.5 * prog(t, T.X10B + 0.6, 0.6))}>
            <circle cx={cx} cy={cy} r={rr} fill="none" stroke="#EDEDED" strokeWidth={4} />
            {Array.from({length: 14}).map((_, k) => {
              const g = (k / 14) * Math.PI * 2;
              return <line key={k} x1={cx + Math.cos(g) * (rr - 9)} y1={cy + Math.sin(g) * (rr - 9)} x2={cx + Math.cos(g) * (rr + 9)} y2={cy + Math.sin(g) * (rr + 9)} stroke="#EDEDED" strokeWidth={4} />;
            })}
          </g>
        );
      }) : null}
    </g>
  );
};

const Scene = (t: number, _cam: CamState) => (
  <g>
    <SceneCoffre t={t} />
    <SceneDefile t={t} />
    <SceneChances t={t} />
    <SceneVoitures t={t} />
    <SceneSkins t={t} />
    <SceneProjecteur t={t} />
    <Ring t={t} t0={T.OFFICIEL} x={ZA} y={VY} r0={120} r1={1300} d={1.0} color={C.goldHi} w={12} />
    <Burst t={t} t0={T.OFFICIEL} x={ZA} y={VY + 120} r={320} n={22} color={C.goldHi} />
    <Ring t={t} t0={T.CONFIRME} x={ZA + 400} y={-1620} r0={60} r1={600} color="#57E389" w={7} />
    <Ring t={t} t0={T.TOUT} x={ZA} y={VY} r0={150} r1={1400} d={1.0} color={C.goldHi} w={12} />
    <Ring t={t} t0={T.JAMAIS} x={ZD} y={-1080} r0={100} r1={1000} color={C.goldHi} w={9} />
    <Ring t={t} t0={T.X10A} x={ZE} y={-760} r0={120} r1={1100} color={C.goldHi} w={10} />
    <Burst t={t} t0={T.X10A} x={ZE} y={-760} r={300} n={20} color={C.goldHi} />
    {[T.MIKU, T.TETO, T.ASAP].map((t0, i) => <Ring key={i} t={t} t0={t0 + 0.1} x={ZF + SKINS[i][0]} y={-520} r0={60} r1={420} color={C.goldHi} w={6} />)}
    <Ring t={t} t0={T.X20} x={ZF} y={-700} r0={150} r1={1300} d={1.0} color={C.goldHi} w={12} />
    <Ring t={t} t0={T.CLONE} x={ZG} y={-660} r0={300} r1={1300} d={1.1} color="#F2F2F2" w={7} />
    <Ring t={t} t0={T.X10B} x={ZG} y={-660} r0={150} r1={1300} d={1.0} color={C.goldHi} w={12} />
    <Burst t={t} t0={T.X10B} x={ZG} y={-640} r={340} n={24} color={C.goldHi} />
    <Confetti t={t} t0={T.X10B} x={ZG} y={-760} n={40} />
  </g>
);

// ── 6. LES IMPACTS ──────────────────────────────────────────────────────────
const FLASHS: Flash[] = [
  {t0: T.OFFICIEL, x: ZA, y: VY, force: 0.5},
  {t0: T.TOUT, x: ZA, y: VY, force: 0.35, rayon: 1100},
  {t0: T.JAMAIS, x: ZD, y: -900, force: 0.4},
  {t0: T.X10A, x: ZE, y: -760, force: 0.45},
  {t0: T.X20, x: ZF, y: -700, force: 0.45},
  {t0: T.X10B, x: ZG, y: -640, force: 0.55, rayon: 1100},
];
const VOILES: Voile[] = [
  {t0: T.OFFICIEL, couleur: 'or', force: 0.2},
  {t0: T.TOUT, couleur: 'or', force: 0.2},
  {t0: T.X10B, couleur: 'or', force: 0.4},
];
const SECOUSSES: Secousse[] = [
  [T.OFFICIEL, 14], [T.CONFIRME, 6], [T.DECEMBRE, 4], [T.TOUT, 13], [T.JETON, 6], [T.JAMAIS, 12], [T.X10A, 11], [T.MIKU, 4], [T.TETO, 4], [T.ASAP, 5], [T.X20, 12], [T.X10B, 14],
];

// « Mais surtout… » : tout s'éteint d'un coup (pénombre), puis la lumière revient sur « ×10 »
// (pas d'assombrissement global : dans le rendu d'origine, le projecteur seul fait le noir)

// ── 7. LA VIDÉO ─────────────────────────────────────────────────────────────
export const DUREE_HOOK = FIN_HOOK;
export const Video29: React.FC = () => (
  <Cadre
    blocs={BLOCS}
    duree={DUREE}
    camera={camera}
    scene={Scene}
    flashs={FLASHS}
    voiles={VOILES}
    secousses={SECOUSSES}
    nom="v29"
    hud={{serie: 'JETON PIRATE', etiquette: '5 DÉC', bosses: [T.DECEMBRE]}}
  />
);
