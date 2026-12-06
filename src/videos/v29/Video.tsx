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
import {bosse, clamp, EASE_MOVE, EASE_WHIP, eInOut, eOut, lerp, mixHex, pop, prog, rnd, win} from '../../engine/maths';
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
  CASSE: 0.745, OFFICIEL: 0.8, CARTE: 1.65, DEZOOM: 1.55, CONFIRME: 2.38, DECEMBRE: 3.4, RETOUR: 4.95, TOUT: 5.85, JETON: 6.62,
  DEFILE: 6.85, BULLE: 8.6, BULLE2: 9.95, CHANCES: 10.58, BOOST: 11.36, JAMAIS: 11.92, DEZOOM_J: 12.35, VOITURES: 12.65, X10A: 13.72, SKINS: 14.5,
  MIKU: 15.45, TETO: 15.95, ASAP: 16.5, X20: 17.42, SURTOUT: 17.95, FOUET_S: 18.085, CLONE: 20.45, X10B: 21.42,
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
  // l'ouverture (mesurée sur le rendu d'origine) : le coffre entier, zoom très lent (1,674 → 1,76),
  // petit coup de zoom sur « OFFICIEL » (1,867), puis retour doux (1,708)
  {s: 0, d: 0.01, e: EASE_MOVE, to: P(ZA, -722, 1.674), drift: 0.0514},
  {s: T.CASSE + 0.02, d: 0.08, e: EASE_WHIP, to: P(ZA, -721, 1.867), drift: 0},
  {s: 1.2, d: 0.22, e: EASE_MOVE, to: P(ZA, -721, 1.708), drift: 0},
  {s: T.DEZOOM, d: 0.42, e: EASE_WHIP, to: P(ZA, -1198, 0.716), drift: 0.02},
  {s: T.CONFIRME - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZA, -1190, 0.76), drift: 0},
  {s: T.CONFIRME + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZA, -1190, 0.74), drift: 0.02},
  {s: T.DECEMBRE - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZA, -1180, 0.78), drift: 0.02},
  {s: T.RETOUR, d: 0.42, e: EASE_WHIP, to: P(ZA, -667, 1.48), drift: 0.02},
  {s: T.TOUT - 0.03, d: 0.3, e: EASE_WHIP, to: P(ZA, -650, 1.67), drift: 0.02},
  {s: T.DEFILE + 0.05, d: 0.42, e: EASE_WHIP, to: P(ZC, -700, 1.0), drift: 0.02},
  {s: T.BULLE2, d: 0.45, e: EASE_MOVE, to: P(ZC, -900, 1.0), drift: 0.02},
  // la jauge : arrivée en fouet, petit coup de zoom sur « boostées », puis sur « JAMAIS » la caméra monte vers le goulot et zoome
  // (zooms et cadrages mesurés sur le rendu d'origine : 0,93 → 0,98 → 1,114 → 0,95)
  {s: T.CHANCES, d: 0.34, e: EASE_WHIP, to: P(ZD, -677, 0.93), drift: 0.015},
  {s: T.BOOST - 0.03, d: 0.08, e: EASE_WHIP, to: P(ZD, -699, 0.979), drift: 0.0215},
  {s: T.JAMAIS + 0.03, d: 0.11, e: EASE_WHIP, to: P(ZD, -808, 1.114), drift: -0.019},
  {s: T.DEZOOM_J, d: 0.17, e: EASE_MOVE, to: P(ZD, -746, 0.95), drift: 0},
  {s: T.VOITURES, d: 0.42, e: EASE_WHIP, to: P(ZE, -700, 1.0), drift: 0.02},
  {s: T.X10A - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZE, -720, 1.1), drift: 0},
  {s: T.X10A + 0.3, d: 0.4, e: EASE_MOVE, to: P(ZE, -700, 1.02), drift: 0.02},
  {s: T.SKINS + 0.05, d: 0.42, e: EASE_WHIP, to: P(ZF, -660, 1.0), drift: 0.02},
  {s: T.X20 - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZF, -800, 0.82), drift: 0},
  {s: T.X20 + 0.12, d: 0.5, e: EASE_MOVE, to: P(ZF, -760, 1.0), drift: 0.03},
  {s: T.FOUET_S, d: 0.06, e: EASE_WHIP, to: P(ZG, -700, 1.0), drift: 0.01},
  {s: T.CLONE - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZG, -690, 1.0), drift: 0},
  {s: T.X10B - 0.03, d: 0.14, e: EASE_WHIP, to: P(ZG, -700, 0.92), drift: 0.02},
];
const camera = creerCamera({x: ZA, y: -722, z: 1.674}, SEGS, DUREE);

// ── 4. LES ÉLÉMENTS « MAISON » ──────────────────────────────────────────────
// Le jeton (le PNG d'origine, détouré)
const Jeton: React.FC<{t: number; x: number; y: number; taille: number; lum?: number; tourne?: boolean; reflets?: [number, number][]; op?: number}> = (p) => (
  <Symbole t={p.t} x={p.x} y={p.y} taille={p.taille} lum={p.lum ?? 1} tourne={p.tourne} reflets={p.reflets ?? []} image="jeton.png" op={p.op ?? 1} />
);

// Le coffre-fort à barreaux, dessiné comme le rendu d'origine (formes simples, mesurées au pixel) :
//  cadre noir à contour blanc lumineux, rivets gris, 2 charnières à gauche ; la porte : cadre gris clair,
//  7 barreaux (reflet clair sur le bord gauche), 2 traverses, un volant à droite.
//  « ouvre » de 0 à 1 : la porte pivote sur sa gauche (elle se replie contre les charnières).
const CF = {W: 640, H: 742};
const Coffre: React.FC<{x: number; y: number; s: number; ouvre: number; children?: React.ReactNode}> = ({x, y, s, ouvre, children}) => {
  const {W, H} = CF;
  const bars = Array.from({length: 7}).map((_, i) => -216 + i * 72);
  const pli = Math.max(0.04, 1 - 0.96 * ouvre);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={33} fill="#0A0A0A" stroke="#F4F4F4" strokeWidth={8} filter={fx('glowS')} />
      {children}
      {/* les rivets du cadre */}
      {[-298, -148, 0, 148, 298].flatMap((rx) => [-345, 345].map((ry) => <circle key={`r${rx}_${ry}`} cx={rx} cy={ry} r={6} fill="#A8A8A8" />))}
      {[-170, 5, 180].flatMap((ry) => [-298, 298].map((rx) => <circle key={`c${rx}_${ry}`} cx={rx} cy={ry} r={6} fill="#A8A8A8" />))}
      {/* la porte : pivote sur la gauche */}
      <g transform={`translate(-278 0) scale(${pli} 1) translate(278 0)`} opacity={1 - 0.5 * ouvre}>
        <rect x={-278} y={-326} width={556} height={660} rx={18} fill="none" stroke="#D9D9D9" strokeWidth={13} />
        {bars.map((bx, i) => (
          <g key={i}>
            <rect x={bx - 8} y={-308} width={16} height={625} rx={8} fill="#C4C4C4" />
            <rect x={bx - 6} y={-304} width={6} height={617} rx={3} fill="#EEEEEE" />
          </g>
        ))}
        {[-184, 194].map((by) => <rect key={by} x={-261} y={by - 8.5} width={522} height={17} rx={8.5} fill="#B4B4B4" />)}
        <g transform="translate(216 -99)">
          <circle r={39} fill="#0A0A0A" stroke="#F2F2F2" strokeWidth={6} />
          <path d="M-39 0 H39 M0 -39 V39" stroke="#F2F2F2" strokeWidth={6} />
          <circle r={7} fill="#0A0A0A" stroke="#F2F2F2" strokeWidth={4} />
        </g>
      </g>
      {/* les charnières (par-dessus le cadre et la porte) */}
      {[[-258, -200], [210, 269]].map(([h0, h1]) => <rect key={h0} x={-305} y={h0} width={36} height={h1 - h0} rx={7} fill="#6E6E6E" stroke="#F2F2F2" strokeWidth={3} />)}
    </g>
  );
};

// Les chaînes : 4 brins de maillons en V qui tiennent le cadenas (mesurés sur le rendu d'origine).
// Sur « OFFICIEL » (t0) : le cadenas éclate en morceaux gris, les maillons tombent au fond du coffre (gravité) et sortent du cadre.
const BRINS: [number, number, number, number][] = [[-345, 82, -88, 170], [345, 82, 88, 170], [-345, 326, -96, 250], [345, 326, 96, 250]];
const Maillon: React.FC<{x: number; y: number; rot: number; large: boolean}> = ({x, y, rot, large}) => (
  <ellipse cx={x} cy={y} rx={large ? 24 : 23} ry={large ? 13 : 12} transform={`rotate(${rot} ${x} ${y})`} fill="#050505" stroke="#F2F2F2" strokeWidth={6} />
);
const Chaines: React.FC<{x: number; y: number; t: number; t0: number}> = ({x, y, t, t0}) => {
  const dt = t - t0;
  if (dt > 1.1) return null;
  const maillons: React.ReactNode[] = [];
  BRINS.forEach(([x0, y0, x1, y1], b) => {
    const L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / 41);
    const ang = (Math.atan2(y1 - y0, x1 - x0) * 180) / Math.PI;
    for (let i = 0; i <= n; i++) {
      const u = i / n, k = b * 40 + i;
      let cx = lerp(x0, x1, u), cy = lerp(y0, y1, u) + 10 * Math.sin(u * Math.PI);
      let rot = ang + (i % 2 ? 65 : 0);
      if (dt > 0) {
        const q = Math.max(0, dt - 0.01 - 0.09 * (1 - u) - 0.03 * rnd(k)); // le bout côté cadenas tombe en premier
        cx += (rnd(k + 5) - 0.5) * 120 * q - Math.sign(x0) * 40 * q;
        cy += 4600 * q * q;
        rot += (rnd(k + 9) - 0.5) * 500 * q;
      }
      maillons.push(<Maillon key={k} x={cx} y={cy} rot={rot} large={i % 2 === 0} />);
    }
  });
  return (
    <g transform={`translate(${x} ${y})`}>
      {maillons}
      {dt < 0 ? (
        <g>
          {/* le cadenas : anse blanche, corps gris foncé à bord blanc, reflet clair à gauche, serrure */}
          <path d="M-57 161 V117 A57 57 0 0 1 57 117 V161" fill="none" stroke="#F2F2F2" strokeWidth={18} />
          <rect x={-90} y={161} width={180} height={147} rx={15} fill="#48484C" stroke="#F4F4F4" strokeWidth={6} filter={fx('glowS')} />
          <rect x={-73} y={173} width={25} height={123} rx={10} fill="#65656D" />
          <circle cx={0} cy={221} r={17} fill="#050505" />
          <rect x={-7} y={221} width={14} height={42} rx={5} fill="#050505" />
        </g>
      ) : (
        // les éclats du cadenas : petits carrés gris qui s'envolent en tournant puis s'effacent
        Array.from({length: 10}).map((_, k) => {
          const a = (k / 10) * Math.PI * 2 + rnd(k + 60) * 0.6;
          const d = (190 + 160 * rnd(k + 61)) * eOut(prog(dt, 0, 0.7));
          const ex = Math.cos(a) * d, ey = 235 + Math.sin(a) * d * 0.8 - 90 * eOut(prog(dt, 0, 0.5)) + 260 * dt * dt;
          return <rect key={'e' + k} x={ex - 17} y={ey - 15} width={34} height={30} rx={6} fill="#8E8E94" stroke="#D2D2D6" strokeWidth={2.5} opacity={0.9 * (1 - prog(dt, 0.35, 0.45))} transform={`rotate(${(rnd(k + 62) - 0.5) * 420 * dt + 25 * k} ${ex} ${ey})`} />;
        })
      )}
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
// La bulle de rêve, comme le rendu d'origine : un nuage à petits festons, contour crème fin et lumineux,
// un halo gris doux derrière, le jeton qui tourne et brille au centre, « z z z » en haut à droite, 2 petites bulles en traîne.
const nuage = (a: number, b: number, n: number) => {
  const pts = Array.from({length: n}).map((_, k) => {
    const th = (k / n) * Math.PI * 2 - Math.PI / 2;
    return [a * Math.cos(th), b * Math.sin(th)];
  });
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let k = 0; k < n; k++) {
    const [x1, y1] = pts[(k + 1) % n];
    const corde = Math.hypot(x1 - pts[k][0], y1 - pts[k][1]);
    const r = corde * (0.56 + 0.1 * rnd(k + 3));
    d += ` A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  return d + ' Z';
};
const NUAGE = nuage(330, 215, 16);
const BulleReve: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => {
  if (s <= 0.01) return null;
  const id = `bulle29${FID29()}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <defs><filter id={id} x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation={16} /></filter></defs>
      <ellipse cx={0} cy={0} rx={455} ry={330} fill="#202020" filter={`url(#${id})`} />
      {[[-60, 262, 13], [-85, 302, 8]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="#050505" stroke="#EDE4C8" strokeWidth={4} />)}
      <path d={NUAGE} fill="#050505" stroke="#EDE4C8" strokeWidth={6} filter={fx('glowS')} />
      <JetonTourne t={t} x={0} y={-10} taille={0.35} vit={2.4} lum={1.7} etoile={false} />
      <text x={262} y={-150} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={30} letterSpacing={6} fill={C.goldHi}>zzz</text>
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
      <defs><filter id={`jaunir29${FID29()}`}><feColorMatrix type="matrix" values="0 0 0 0 1  0 0 0 0 0.86  0 0 0 0 0  0 0 0 1 0" /></filter></defs>
      <circle cx={x} cy={y} r={R * 1.9} fill={`url(#halo${FID29()})`} opacity={Math.min(1.4, lum)} />
      {sx < 0.35 ? <rect x={x - ep / 2 - R * sx * 0.2} y={y - R * 0.97} width={ep + R * sx * 0.4} height={R * 1.94} rx={ep / 2} fill="#FFD23F" stroke="#FFF1B8" strokeWidth={2} filter={fx('glowS')} /> : null}
      {sx > 0.04 ? (
        <g transform={`translate(${x} ${y}) scale(${sx} 1)`}>
          <image href={staticFile('jeton.png')} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" />
          {/* l'éclat : le même jeton, teinté jaune vif, posé en « écran » par-dessus (seulement sur le jeton, jamais autour) */}
          {lum > 1.01 ? <image href={staticFile('jeton.png')} x={-R} y={-R} width={2 * R} height={2 * R} preserveAspectRatio="xMidYMid meet" filter={`url(#jaunir29${FID29()})`} opacity={Math.min(0.62, (lum - 1) * 0.55)} style={{mixBlendMode: 'screen'}} /> : null}
        </g>
      ) : null}
      {etoile ? <path d={`M${x} ${y - R * 0.9} L${x + R * 0.08} ${y - R * 0.08} L${x + R * 0.9} ${y} L${x + R * 0.08} ${y + R * 0.08} L${x} ${y + R * 0.9} L${x - R * 0.08} ${y + R * 0.08} L${x - R * 0.9} ${y} L${x - R * 0.08} ${y - R * 0.08} Z`} fill="#FFFDF2" opacity={0.55 + 0.35 * Math.sin(t * 7 + phase)} transform={`rotate(${15 * Math.sin(t + phase)} ${x} ${y})`} style={{mixBlendMode: 'screen'}} /> : null}
    </g>
  );
};

// La jauge des chances : un dessin simple et net, mesuré au pixel sur le rendu d'origine.
//  · un tube-capsule : contour crème épais (blanc après « JAMAIS »), liseré noir, liquide en dégradé (blanc à la surface)
//  · un bouchon gris posé au-dessus : il saute sur « JAMAIS » et s'envole en tournant
//  · 9 graduations à droite (longues / courtes), ×10 en haut, ×5 au milieu, ×1 en bas, et « CHANCES » dessous
const TUBE = {W: 216, H: 826, BORD: 12, JEU: 8};
const LIQ_AVANT: [number, string][] = [[0, '#FEFAF0'], [0.23, '#FFF5B2'], [0.39, '#FFEF62'], [0.47, '#FFE946'], [0.75, '#FCD928'], [1, '#F5C80F']]; // or chaud
const LIQ_APRES: [number, string][] = [[0, '#FFFFFF'], [0.14, '#FFFFFF'], [0.27, '#FEFEBF'], [0.41, '#FEFF61'], [0.6, '#FCFD40'], [0.82, '#FFFB1E'], [1, '#FFF014']]; // citron lumineux
const GOULOT = -TUBE.H / 2; // le haut du tube (par rapport à son centre)
const JaugeChances: React.FC<{x: number; y: number; v: number; t: number; hot: number; vol: {dx: number; dy: number; rot: number}}> = ({x, y, v, t, hot, vol}) => {
  const {W, H, BORD, JEU} = TUBE;
  const iw = W - 2 * (BORD + JEU), ih = H - 2 * (BORD + JEU); // l'intérieur (là où coule le liquide)
  const fond = ih / 2; // le bas de l'intérieur
  const surface = fond - ih * v;
  const id = `jauge29${FID29()}`;
  const contour = mixHex('#F6ECC9', '#FFFFFF', hot);
  const grad = (nom: string, stops: [number, string][]) => (
    <linearGradient id={id + nom} x1="0" y1="0" x2="0" y2="1">{stops.map(([o, c], i) => <stop key={i} offset={o} stopColor={c} />)}</linearGradient>
  );
  const pas = (H - 2 * 86) / 8; // 9 graduations, de ×10 (en haut) à ×1 (en bas)
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs>
        {grad('a', LIQ_AVANT)}
        {grad('b', LIQ_APRES)}
        <clipPath id={id + 'c'}><rect x={-iw / 2} y={-ih / 2} width={iw} height={ih} rx={iw / 2} /></clipPath>
      </defs>
      {/* le bouchon (il s'envole sur « JAMAIS ») */}
      <g transform={`translate(${-3 + vol.dx} ${GOULOT - 40 + vol.dy}) rotate(${vol.rot})`}>
        <rect x={-78} y={-27} width={156} height={54} rx={12} fill="#434343" stroke="#F7F7F7" strokeWidth={6} />
      </g>
      {/* le tube : intérieur sombre, puis le liquide, puis le contour qui brille */}
      <rect x={-W / 2 + BORD} y={-H / 2 + BORD} width={W - 2 * BORD} height={H - 2 * BORD} rx={W / 2 - BORD} fill="#0D0D0D" />
      {v > 0.002 ? (
        <g clipPath={`url(#${id}c)`}>
          <rect x={-iw / 2} y={surface} width={iw} height={fond - surface + 2} fill={`url(#${id}a)`} />
          {hot > 0.01 ? <rect x={-iw / 2} y={surface} width={iw} height={fond - surface + 2} fill={`url(#${id}b)`} opacity={hot} /> : null}
          {Array.from({length: 8}).map((_, i) => {
            const r = 6 + 6 * rnd(i * 3 + 1);
            const by = fond - r - ((t * (45 + 50 * rnd(i * 3 + 2)) + rnd(i * 3 + 7) * ih) % ih);
            if (by < surface + r + 4) return null;
            return <circle key={i} cx={(rnd(i * 3 + 5) - 0.5) * (iw - 40)} cy={by} r={r} fill="#FFFBEA" opacity={0.62} />;
          })}
        </g>
      ) : null}
      <rect x={-W / 2 + BORD / 2} y={-H / 2 + BORD / 2} width={W - BORD} height={H - BORD} rx={(W - BORD) / 2} fill="none" stroke={contour} strokeWidth={BORD} filter={fx('glowS')} />
      {/* les graduations */}
      {Array.from({length: 9}).map((_, i) => <path key={i} d={`M${W / 2 + 1} ${-H / 2 + 86 + i * pas} h${i % 2 ? 27 : 48}`} stroke="#F2F2F2" strokeWidth={5.5} />)}
      {[['×10', 0], ['×5', 4], ['×1', 8]].map(([txt, i]) => (
        <text key={txt as string} x={W / 2 + 71} y={-H / 2 + 86 + (i as number) * pas + 14} fontFamily="SG" fontWeight={500} fontSize={40} fill={mixHex('#E4E4E4', '#FFFFFF', hot)}>{txt}</text>
      ))}
      <text x={0} y={H / 2 + 74} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={56} letterSpacing={3.5} fill="#F3EBCB">CHANCES</text>
    </g>
  );
};

// Les petites flèches grises qui montent de chaque côté de la jauge pendant le boost (elles défilent vite, en boucle)
const FlechesBoost: React.FC<{x: number; y: number; t: number; t0: number; op: number}> = ({x, y, t, t0, op}) => {
  if (op <= 0.01) return null;
  const ESP = 247, VIT = 1030, BAS = 400, HAUT = -210; // espacement, vitesse (px/s), apparition en bas, disparition en haut
  const phase = (t - t0) * VIT;
  const fl: React.ReactNode[] = [];
  for (let k = 0; k < 3; k++) {
    const yy = BAS - ((phase + k * ESP) % (3 * ESP));
    const o = op * prog(BAS - yy, 0, 50) * prog(yy - HAUT, 0, 120) * lerp(0.55, 1, prog(yy - HAUT, 0, BAS - HAUT));
    if (o <= 0.01) continue;
    for (const sx of [-1, 1]) {
      fl.push(<path key={`${k}${sx}`} d={`M${x + sx * 268} ${y + yy - 25} L${x + sx * 268 + 29} ${y + yy + 25} L${x + sx * 268 - 29} ${y + yy + 25} Z`} fill="#B9B497" stroke="#B9B497" strokeWidth={4} strokeLinejoin="round" opacity={o} />);
    }
  }
  return <g>{fl}</g>;
};

// Les faisceaux qui jaillissent du goulot quand le bouchon saute (traits épais gris clair, bouts arrondis, lueur douce)
const FAISCEAUX: [number, number, number][] = [[-40, 300, 10], [-27, 620, 12], [-16, 820, 13], [-7, 600, 11], [1, 880, 14], [9, 700, 12], [19, 840, 13], [29, 560, 11], [39, 320, 10]];
const Faisceaux: React.FC<{x: number; y: number; t: number; t0: number}> = ({x, y, t, t0}) => {
  const p = prog(t, t0, 0.5);
  if (p <= 0) return null;
  const e = eOut(p);
  return (
    <g filter={fx('glowS')}>
      {FAISCEAUX.map(([a, L, w], i) => {
        const ar = ((a + 1.5 * Math.sin(t * 1.3 + i)) * Math.PI) / 180;
        const r0 = 25, r1 = r0 + (L - r0) * eOut(prog(p, 0.04 * (i % 3), 1 - 0.08));
        return <line key={i} x1={x + Math.sin(ar) * r0} y1={y - Math.cos(ar) * r0} x2={x + Math.sin(ar) * r1} y2={y - Math.cos(ar) * r1} stroke="#DCDAD2" strokeWidth={w * 0.8} strokeLinecap="round" opacity={(0.42 + 0.14 * Math.sin(t * 5 + i * 1.7)) * Math.min(1, e * 3)} />;
      })}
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
// une courbe par points (temps, valeur), interpolée en ligne droite : pour recopier une mesure faite sur le rendu d'origine
const courbe = (t: number, pts: [number, number][]) => {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (t - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0]));
  return pts[pts.length - 1][1];
};
// le jeton du coffre (mesuré image par image sur le rendu d'origine) :
//  il tourne sur lui-même en continu, lentement (de tranche à 0,62 s, 1,93 s, 3,24 s, 4,55 s, 5,86 s : 2,4 rad/s),
//  et sur « TOUT » il fonce vers nous jusqu'à remplir l'écran
const ANG_JETON = (t: number) => 2.4 * (t + 0.034);
const TAILLE_JETON: [number, number][] = [[5.85, 0.62], [5.95, 0.85], [6.12, 0.76], [6.3, 0.99], [6.5, 1.79], [6.7, 3.2], [7.0, 5.0]];
const VOILE_OFFICIEL = (t: number) => 0.42 * (t < 0.77 ? (1 - Math.cos(Math.PI * prog(t, 0.6, 0.17))) / 2 : Math.exp(-Math.pow((t - 0.77) / 0.085, 2)));
const SceneCoffre: React.FC<{t: number}> = ({t}) => {
  if (t > T.DEFILE + 0.35) return null;
  const ouvre = eInOut(prog(t, T.TOUT + 0.03, 0.2)); // la porte s'ouvre en 0,2 s (mesuré)
  const carte = pop(t, T.CARTE, 0.4) * (1 - prog(t, T.RETOUR + 0.05, 0.25));
  const devant = t > T.TOUT + 0.2; // une fois la porte ouverte, le jeton passe devant le coffre
  const tj = courbe(t, TAILLE_JETON);
  const jeton = (
    <JetonTourne t={t} x={devant ? ZA : 0} y={devant ? VY - 50 : -50} taille={courbe(t, TAILLE_JETON)} ang={ANG_JETON(t)}
      lum={1.7 + bosse(t, T.OFFICIEL, 0.3, 0.25) + 0.3 * prog(t, 6.3, 0.4) + bosse(t, T.JETON, 0.15, 0.2)} etoile={false} />
  );
  const voile = VOILE_OFFICIEL(t);
  return (
    <g>
      <CarteOfficielle x={ZA} y={-1337} s={carte} />
      {t > T.CONFIRME - 0.03 && carte > 0.01 ? <Stamp x={ZA + 400} y={-1620} txt="CONFIRMÉ ✓" s={(1 + 2 * (1 - eOut(prog(t, T.CONFIRME - 0.03, 0.16)))) * carte} col="#57E389" rot={-8} size={56} fillBg /> : null}
      <Calendrier5 x={ZA - 470} y={-1060} s={1.15 * pop(t, T.DECEMBRE, 0.35) * carte} />
      <Coffre x={ZA} y={VY} s={1} ouvre={ouvre}>
        {/* la lueur chaude autour du jeton (plus large et plus forte que son halo) */}
        <circle cx={0} cy={-50} r={200 * tj * 2.3} fill={`url(#halo${FID29()})`} opacity={0.85} />
        {devant ? null : jeton}
      </Coffre>
      <Chaines x={ZA} y={VY} t={t} t0={T.CASSE} />
      {devant ? jeton : null}
      {/* le voile blanc qui monte juste avant « OFFICIEL » puis retombe d'un coup (mesuré sur le rendu d'origine) */}
      {voile > 0.005 ? <rect x={ZA - 3000} y={-4000} width={6000} height={7000} fill="#FFFFFF" opacity={voile} /> : null}
    </g>
  );
};

// « Des semaines à ouvrir des coffres » : le tapis de coffres file très vite (mesuré : 2 720 px/s, un coffre tous les 435 px),
// chaque coffre s'ouvre en passant le centre (« VIDE × », il pâlit, un peu de fumée) ; le compteur tourne (chiffres seuls).
// « à en rêver » : le tapis ralentit (9,4 s) et s'arrête (9,78 s) avec le dernier coffre au centre ; la bulle de rêve sort de lui.
const COMPTEUR: [number, string][] = [
  [7.18, '100'], [7.433, '200'], [7.6, '300'], [7.75, '400'], [7.9, '500'], [8.05, '600'], [8.2, '700'], [8.35, '800'], [8.5, '900'],
  [8.65, '1000'], [8.817, '2000'], [8.967, '3000'], [9.117, '4000'], [9.267, '5000'], [9.417, '6000'], [9.567, '7000'], [9.717, '8000'], [9.867, '9000'], [10.03, '10 000'],
];
const TAPIS = {V: 2720, ESP: 435, T0: 7.0, FREIN: 9.4, STOP: 9.78, X0: 520, N: 16};
const tapisD = (t: number) => {
  const {V, T0, FREIN, STOP} = TAPIS;
  if (t <= T0) return 0;
  if (t <= FREIN) return V * (t - T0);
  const dur = STOP - FREIN, q = Math.min(t, STOP) - FREIN;
  return V * (FREIN - T0) + V * (q - (q * q) / (2 * dur)); // freinage régulier jusqu'à l'arrêt
};
const BULLE_X: [number, number][] = [[9.25, 400], [9.3, 289], [9.4, 168], [9.6, 92], [9.9, -25]];
const BULLE_S: [number, number][] = [[9.22, 0], [9.25, 0.32], [9.3, 0.6], [9.4, 0.9], [9.6, 0.985], [9.9, 1]];
const SceneDefile: React.FC<{t: number}> = ({t}) => {
  if (t < T.DEFILE - 0.3 || t > T.CHANCES + 0.45) return null;
  const sol = -540;
  const D = tapisD(t);
  const vitesse = t > TAPIS.T0 && t < TAPIS.STOP ? (t < TAPIS.FREIN ? 1 : 1 - (t - TAPIS.FREIN) / (TAPIS.STOP - TAPIS.FREIN)) : 0;
  const val = COMPTEUR.filter(([t0]) => t >= t0).pop();
  const coffres = Array.from({length: TAPIS.N}).map((_, i) => {
    const x = ZC + TAPIS.X0 + i * TAPIS.ESP - D;
    if (x < ZC - 900 || x > ZC + 900) return null;
    const passe = ZC - 10 - x; // de combien il a dépassé le centre
    const dernier = i === TAPIS.N - 1; // le « rêveur » : il s'arrête au centre, s'ouvre à son tour (vide) puis pâlit
    const ouvert = dernier ? clamp((t - 9.82) / 0.1) : clamp(passe / 60);
    const gris = dernier ? 0.85 * clamp((t - 9.9) / 0.35) : 0.85 * clamp((passe - 40) / 260);
    return (
      <g key={i}>
        <NeonChest x={x} y={sol} s={1.6} open={ouvert} grey={gris} lit={1 - gris} t={t} />
        {ouvert > 0.5 ? (
          <g>
            <Lab x={x - 20} y={sol - 300} t="VIDE ×" size={48} w={800} fill="#F2F2F2" />
            {[0, 1, 2].map((k) => {
              const v = dernier ? clamp((t - 9.85) / 0.5 - k * 0.12) : clamp((passe - 30) / 500 - k * 0.12);
              return v > 0 && v < 1 ? <circle key={k} cx={x + 30 + 18 * k} cy={sol - 360 - 140 * v - 30 * k} r={9 + 5 * k} fill="#4A4A4A" opacity={0.8 * (1 - v)} /> : null;
            })}
          </g>
        ) : null}
      </g>
    );
  });
  return (
    <g>
      <defs>
        {/* la lueur forte des coffres allumés (le kit l'utilise mais ne la définit pas) */}
        <filter id={`glowStrong${FID29()}`} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="3" result="b1" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b2" />
          <feGaussianBlur in="SourceGraphic" stdDeviation="20" result="b3" />
          <feMerge><feMergeNode in="b3" /><feMergeNode in="b2" /><feMergeNode in="b2" /><feMergeNode in="b1" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <path d={`M${ZC - 1000} ${sol + 12} H${ZC + 1000}`} stroke="#3A3A3A" strokeWidth={4} />
      {/* les traits de vitesse */}
      {vitesse > 0.02 ? Array.from({length: 7}).map((_, k) => {
        const yy = sol - 60 - 330 * rnd(k + 70), L = 120 + 200 * rnd(k + 71);
        const xx = ZC + 700 - ((t * 3400 + rnd(k + 72) * 1800) % 1800);
        return <path key={k} d={`M${xx} ${yy} h${L}`} stroke="#E8E8E8" strokeWidth={3} opacity={0.55 * vitesse} />;
      }) : null}
      {coffres}
      {val ? <text x={ZC} y={-100} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={290} fill="none" stroke={C.gold} strokeWidth={5} opacity={0.5}>{val[1]}</text> : null}
      <BulleReve x={ZC + courbe(t, BULLE_X)} y={-1100} s={courbe(t, BULLE_S)} t={t} />
    </g>
  );
};

// « Les chances sont boostées comme JAMAIS » : la jauge CHANCES (déjà au tiers) se remplit d'un coup sur « boostées »,
// les flèches grises défilent ; « JAMAIS » : le bouchon saute, des faisceaux jaillissent du goulot, « BOOST MAX », pluie de pièces
const JY = -616; // le centre du tube
const SceneChances: React.FC<{t: number}> = ({t}) => {
  if (t < T.CHANCES - 0.3 || t > T.VOITURES + 0.45) return null;
  const v = 0.3 + 0.095 * eOut(prog(t, T.CHANCES + 0.25, 0.3)) + 0.605 * eInOut(prog(t, T.BOOST + 0.04, 0.36)); // mesuré sur le rendu d'origine
  const dt = Math.max(0, t - T.JAMAIS);
  const vol = {
    dx: 145 * eInOut(prog(dt, 0.1, 0.55)),
    dy: -185 * eOut(prog(dt, 0, 0.13)) - 600 * Math.max(0, dt - 0.25),
    rot: 72 * eOut(prog(dt, 0, 0.13)) + 340 * Math.max(0, dt - 0.13),
  };
  const goulot = JY + GOULOT;
  return (
    <g>
      <Rayons x={ZD} y={goulot} r={1200} op={prog(t, T.JAMAIS - 0.05, 0.2)} t={t} n={18} halo={0.45} />
      <FlechesBoost x={ZD} y={JY} t={t} t0={T.BOOST} op={prog(t, T.BOOST, 0.08)} />
      <Faisceaux x={ZD} y={goulot} t={t} t0={T.JAMAIS + 0.06} />
      <JaugeChances x={ZD} y={JY} v={v} t={t} hot={prog(t, T.JAMAIS, 0.15)} vol={vol} />
      <CoinRain t={t} t0={T.JAMAIS - 0.05} x={ZD} y0={-1750} y1={100} w={1000} n={30} />
      {t > T.JAMAIS + 0.015 ? <Stamp x={ZD} y={-1123} txt="BOOST MAX 🚀" s={2 - eInOut(prog(t, T.JAMAIS + 0.02, 0.11))} col={mixHex('#F3EBCF', '#EDEDED', prog(t, T.JAMAIS + 0.05, 0.08))} rot={-5} size={60} fillBg /> : null}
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
      <Projecteur x={ZG} y={-640} op={prog(t, T.FOUET_S, 0.04) * (1 - 0.8 * cercle)} />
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
    <Ring t={t} t0={T.CASSE} x={ZA} y={VY + 200} r0={90} r1={1000} d={0.9} color="#F2F2F2" w={6} />
    <Burst t={t} t0={T.CASSE} x={ZA} y={VY + 210} r={240} n={18} color="#F3EBCB" />
    <Ring t={t} t0={T.CONFIRME} x={ZA + 400} y={-1620} r0={60} r1={600} color="#57E389" w={7} />
    <Ring t={t} t0={T.TOUT} x={ZA} y={VY} r0={150} r1={1400} d={1.0} color="#F2F2F2" w={8} />
    <Ring t={t} t0={T.JAMAIS} x={ZD} y={-1029} r0={130} r1={1100} d={0.9} color="#F2F2F2" w={7} />
    <Burst t={t} t0={T.JAMAIS} x={ZD} y={-1029} r={230} n={18} color="#F3EBCB" />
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
  {t0: T.CASSE, x: ZA, y: VY + 200, force: 0.3},
  {t0: T.TOUT, x: ZA, y: VY, force: 0.35, rayon: 1100},
  {t0: T.JAMAIS, x: ZD, y: -1029, force: 0.4},
  {t0: T.X10A, x: ZE, y: -760, force: 0.45},
  {t0: T.X20, x: ZF, y: -700, force: 0.45},
  {t0: T.X10B, x: ZG, y: -640, force: 0.55, rayon: 1100},
];
const VOILES: Voile[] = [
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
