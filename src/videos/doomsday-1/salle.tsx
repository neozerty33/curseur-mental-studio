// ═══════════════════════════════════════════════════════════════════════════
//  TEST DA « SALLE DE CINÉMA » (brief de Fabian du 08/12/2026 — ne vaut que pour cette vidéo) : le décor.
//  Une seule pièce : la salle sombre vue de l'intérieur. Au fond, le grand écran ; autour, le mur d'affiches
//  (teintées en duotone de la couleur du faisceau) ; les étiquettes en papier déchiré ; le rang des spectateurs ;
//  au premier plan, les dossiers des fauteuils, flous. Toute la couleur vient du faisceau qui tombe du plafond.
//  Repère du décor (unités du monde) : écran centré en (0, −900), mur de −1600 à +1600, rang des spectateurs vers y = 420.
// ═══════════════════════════════════════════════════════════════════════════
import React, {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';
import {FID} from '../../engine/fid';
import {clamp, eBack, eInOut, eOut, lerp, prog, rnd} from '../../engine/maths';

// ═══ les polices de cette vidéo ═══
export const usePolicesCinema = () => {
  const [h] = useState(() => delayRender('polices cinéma'));
  useEffect(() => {
    const liste: [string, string, FontFaceDescriptors][] = [
      ['BC', 'fonts/BarlowCondensed-500.woff2', {weight: '500'}],
      ['BC', 'fonts/BarlowCondensed-800.woff2', {weight: '800'}],
      ['BC', 'fonts/BarlowCondensed-900.woff2', {weight: '900'}],
      ['PF', 'fonts/PlayfairDisplay-500-italic.woff2', {weight: '500', style: 'italic'}],
    ];
    Promise.all(liste.map(([n, f, d]) => new FontFace(n, `url(${staticFile(f)})`, d).load().then((ff) => {
      (document.fonts as unknown as Set<FontFace>).add(ff);
    }))).then(() => continueRender(h));
  }, [h]);
};

// ═══ les images (affiches, jetons) : préchargées avant le rendu ═══
export const IMAGES = ['doomsday', 'avengers', 'captain-america-fa', 'deadpool-wolverine', 'infinity-war', 'endgame', 'x-men', 'x-men-2', 'loki', 'shang-chi',
  'spider-man-nwh', 'doctor-strange-mom', 'black-panther-wf', 'captain-america-bnw', 'thunderbolts', 'quatre-fantastiques'].map((n) => `doomsday/affiches/${n}.jpg`)
  .concat(['doomsday/jeton_vert.png', 'jeton.png']);
export const useImagesCinema = () => {
  const [h] = useState(() => delayRender('images cinéma'));
  useEffect(() => {
    Promise.all(IMAGES.map((f) => new Promise<void>((ok) => { const im = new Image(); im.onload = () => ok(); im.onerror = () => ok(); im.src = staticFile(f); })))
      .then(() => continueRender(h));
  }, [h]);
};

// ═══ les couleurs du faisceau ═══
export type RGB = [number, number, number];
export const COULEURS: Record<string, RGB> = {
  vert: [125, 255, 90], rouge: [255, 58, 58], bleu: [58, 141, 255], violet: [162, 77, 255], orange: [255, 138, 31], or: [232, 184, 74],
};
export const rgb = (c: RGB, a = 1) => `rgba(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])},${a})`;
export const melange = (a: RGB, b: RGB, p: number): RGB => [lerp(a[0], b[0], p), lerp(a[1], b[1], p), lerp(a[2], b[2], p)];
export const clair = (c: RGB, p: number): RGB => melange(c, [255, 255, 255], p);

export const ECRAN = {x: 0, y: -900, w: 1000, h: 560};
export const SOL = 0;            // le bas du mur
export const RANG_Y = 420;       // le sol du rang des spectateurs (leurs pieds)

// ═══ LE FAISCEAU (état à un instant) ═══
export type Faisceau = {col: RGB; force: number; balayage: number; cible: {x: number; y: number}};
export const SOURCE = {x: -1150, y: -2500};

// le mur du fond : panneaux acoustiques sombres, plinthe, scène sous l'écran
export const Mur: React.FC<{f: Faisceau}> = ({f}) => (
  <g>
    <rect x={-2400} y={-3200} width={4800} height={4600} fill="#040405" />
    {/* les panneaux acoustiques (fines rainures verticales) */}
    {Array.from({length: 33}).map((_, k) => (
      <rect key={k} x={-1600 + k * 100} y={-1700} width={96} height={1700} fill={k % 2 ? '#08080B' : '#07070A'} />
    ))}
    {Array.from({length: 34}).map((_, k) => <path key={'r' + k} d={`M${-1600 + k * 100} -1700 V0`} stroke="#101015" strokeWidth={2} />)}
    {/* la corniche en haut, la plinthe et la petite scène sous l'écran */}
    <rect x={-1700} y={-1740} width={3400} height={44} fill="#0E0E12" />
    <rect x={-1700} y={-8} width={3400} height={30} fill="#101014" />
    <path d="M-1700 -8 H1700" stroke={rgb(f.col, 0.18 * f.force)} strokeWidth={2} />
    <rect x={-1700} y={22} width={3400} height={900} fill="#050506" />
    {/* le sol de la salle : des marches éclairées par de petites veilleuses */}
    {[160, 520].map((y) => <g key={y}>{Array.from({length: 18}).map((_, k) => <circle key={k} cx={-1530 + k * 180} cy={y} r={3} fill={rgb(clair(f.col, 0.4), 0.35)} />)}</g>)}
  </g>
);

// la flaque de lumière du faisceau sur le mur et l'écran (sous les affiches), et le débord sur la salle
export const LumiereMur: React.FC<{f: Faisceau}> = ({f}) => (
  <g>
    <defs>
      <radialGradient id={`flaque${FID}`}>
        <stop offset="0" stopColor={rgb(f.col)} stopOpacity={0.24 * f.force} />
        <stop offset="0.5" stopColor={rgb(f.col)} stopOpacity={0.09 * f.force} />
        <stop offset="1" stopColor={rgb(f.col)} stopOpacity={0} />
      </radialGradient>
      <radialGradient id={`debord${FID}`}>
        <stop offset="0" stopColor={rgb(f.col)} stopOpacity={0.07 * f.force} />
        <stop offset="1" stopColor={rgb(f.col)} stopOpacity={0} />
      </radialGradient>
    </defs>
    <ellipse cx={f.cible.x} cy={f.cible.y + 40} rx={980} ry={700} fill={`url(#flaque${FID})`} />
    <ellipse cx={f.cible.x * 0.6} cy={RANG_Y - 120} rx={1300} ry={520} fill={`url(#debord${FID})`} />
  </g>
);

// le faisceau lui-même, dans l'air (cône aux bords doux) et ses poussières qui flottent
export const Rayon: React.FC<{f: Faisceau; t: number}> = ({f, t}) => {
  if (f.force <= 0.01) return null;
  const ax = f.cible.x - SOURCE.x, ay = f.cible.y - SOURCE.y, L = Math.hypot(ax, ay);
  const ux = ax / L, uy = ay / L, nx = -uy, ny = ux;
  const cone = (larg: number, ext = 1.12) => {
    const a0 = 30 * larg, a1 = 440 * larg;
    const fx = SOURCE.x + ax * ext, fy = SOURCE.y + ay * ext;
    return `M${SOURCE.x + nx * a0} ${SOURCE.y + ny * a0} L${fx + nx * a1 * ext} ${fy + ny * a1 * ext} L${fx - nx * a1 * ext} ${fy - ny * a1 * ext} L${SOURCE.x - nx * a0} ${SOURCE.y - ny * a0} Z`;
  };
  const gid = `rayon${FID}`, cid = `rayonclip${FID}`;
  return (
    <g style={{mixBlendMode: 'screen'}}>
      <defs>
        <linearGradient id={gid} gradientUnits="userSpaceOnUse" x1={SOURCE.x} y1={SOURCE.y} x2={f.cible.x + ux * 300} y2={f.cible.y + uy * 300}>
          <stop offset="0" stopColor={rgb(clair(f.col, 0.45))} stopOpacity={0.2} />
          <stop offset="0.18" stopColor={rgb(clair(f.col, 0.3))} stopOpacity={1} />
          <stop offset="0.8" stopColor={rgb(f.col)} stopOpacity={0.85} />
          <stop offset="1" stopColor={rgb(f.col)} stopOpacity={0.15} />
        </linearGradient>
        <clipPath id={cid}><path d={cone(0.8)} /></clipPath>
      </defs>
      {/* 6 couches : bords très légers (moins de brume), cœur plus marqué (un vrai rai de projecteur) */}
      {[[1, 0.018], [0.72, 0.035], [0.5, 0.06], [0.32, 0.09], [0.18, 0.12], [0.08, 0.16]].map(([w, o], k) => <path key={k} d={cone(w)} fill={`url(#${gid})`} opacity={o * f.force} />)}
      {/* les poussières dans le faisceau : elles dérivent lentement et scintillent */}
      <g clipPath={`url(#${cid})`}>
        {Array.from({length: 90}).map((_, k) => {
          const s = rnd(k + 3), d = rnd(k + 17), e = rnd(k + 29);
          const px = SOURCE.x + ax * (0.12 + 1.0 * s) + nx * (d - 0.5) * 820 * (0.1 + s) + Math.sin(t * 0.4 + k) * 30;
          const py = SOURCE.y + ay * (0.12 + 1.0 * s) + ny * (d - 0.5) * 820 * (0.1 + s) + ((t * (12 + 20 * e) + k * 37) % 160) - 80;
          return <circle key={k} cx={px} cy={py} r={1.8 + 2.8 * e} fill={rgb(clair(f.col, 0.7))} opacity={f.force * (0.35 + 0.55 * Math.max(0, Math.sin(t * (1 + e) * 2 + k)))} />;
        })}
      </g>
    </g>
  );
};

// ═══ L'ÉCRAN DE CINÉMA ═══ (le contenu est dessiné dedans, découpé à sa forme)
export const Ecran: React.FC<{f: Faisceau; allume: number; children?: React.ReactNode; eteint?: boolean}> = ({f, allume, children}) => {
  const {x, y, w, h} = ECRAN;
  const cid = `ecranclip${FID}`;
  const surf = melange([12, 12, 14], melange([26, 26, 30], f.col, 0.1 * f.force), allume);
  return (
    <g>
      {/* le cadre noir (le cache) et le liseré */}
      <rect x={x - w / 2 - 34} y={y - h / 2 - 34} width={w + 68} height={h + 68} fill="#020203" />
      <rect x={x - w / 2 - 34} y={y - h / 2 - 34} width={w + 68} height={h + 68} fill="none" stroke={rgb(f.col, 0.25 * f.force)} strokeWidth={2} />
      <defs><clipPath id={cid}><rect x={x - w / 2} y={y - h / 2} width={w} height={h} /></clipPath></defs>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={rgb(surf)} />
      <g clipPath={`url(#${cid})`}>
        {/* le grain de la toile perforée */}
        {Array.from({length: 22}).map((_, k) => <path key={k} d={`M${x - w / 2} ${y - h / 2 + k * 26} H${x + w / 2}`} stroke="#000" strokeWidth={1} opacity={0.08} />)}
        {children}
        {/* le vignettage de l'écran */}
        <rect x={x - w / 2} y={y - h / 2} width={w} height={h} fill={`url(#vignEcran${FID})`} />
      </g>
      <defs>
        <radialGradient id={`vignEcran${FID}`} cx="0.5" cy="0.5" r="0.7">
          <stop offset="0.6" stopColor="#000" stopOpacity={0} /><stop offset="1" stopColor="#000" stopOpacity={0.45} />
        </radialGradient>
      </defs>
    </g>
  );
};

// ═══ LE FILTRE DUOTONE DES AFFICHES ═══ : les zones sombres deviennent noires, les claires prennent la couleur du faisceau
export const DefsDuotone: React.FC<{col: RGB; lum?: number}> = ({col, lum = 1}) => {
  const c = col.map((v) => (v / 255) * lum);
  const tab = (v: number) => `0 ${(0.05 * v).toFixed(3)} ${(0.32 * v).toFixed(3)} ${(0.75 * v).toFixed(3)} ${v.toFixed(3)} ${Math.min(1, v * 1.08 + 0.06).toFixed(3)}`;
  const tabClair = (v: number) => `0 ${(0.2 * v).toFixed(3)} ${(0.58 * v).toFixed(3)} ${(0.9 * v).toFixed(3)} ${Math.min(1, v * 1.06 + 0.04).toFixed(3)} ${Math.min(1, v * 1.15 + 0.14).toFixed(3)}`;
  return (
    <defs>
      <filter id={`duo${FID}`} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={tab(c[0])} />
          <feFuncG type="table" tableValues={tab(c[1])} />
          <feFuncB type="table" tableValues={tab(c[2])} />
        </feComponentTransfer>
      </filter>
      {/* la même teinte, demi-tons relevés : pour une affiche sombre projetée en grand sur l'écran (Doomsday) */}
      <filter id={`duoClair${FID}`} colorInterpolationFilters="sRGB">
        <feColorMatrix type="matrix" values="0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0.2126 0.7152 0.0722 0 0 0 0 0 1 0" />
        <feComponentTransfer>
          <feFuncR type="table" tableValues={tabClair(c[0])} />
          <feFuncG type="table" tableValues={tabClair(c[1])} />
          <feFuncB type="table" tableValues={tabClair(c[2])} />
        </feComponentTransfer>
      </filter>
    </defs>
  );
};
export const urlDuo = (clair = false) => `url(#${clair ? 'duoClair' : 'duo'}${FID})`;

// ═══ UNE AFFICHE ═══ épinglée (2 bouts de scotch beige) ou suspendue à un fil avec une pince à linge ;
//     légèrement de travers ; ombre portée douce sur le mur ; elle arrive (tombe, glisse ou descend du plafond) avec un rebond.
export type Fixation = 'scotch' | 'fil' | 'aucune';
export const Affiche: React.FC<{
  img: string; x: number; y: number; w?: number; rot?: number; fix?: Fixation; t: number; t0: number; arrivee?: 'tombe' | 'glisse' | 'descend' | 'la';
  graine?: number; eteinte?: number; voile?: number; brille?: number; f: Faisceau; tremble?: number; echelle?: number; releve?: boolean;
}> = ({img, x, y, w = 150, rot = 0, fix = 'scotch', t, t0, arrivee = 'tombe', graine = 0, eteinte = 0, voile = 0, brille = 0, f, tremble = 0, echelle = 1, releve = false}) => {
  const a = t - t0;
  if (a < 0) return null;
  const h = w * 1.5;
  // l'arrivée
  let dx = 0, dy = 0, r2 = rot, s = 1;
  const p = clamp(a / 0.42);
  if (arrivee === 'tombe') { dy = -380 * (1 - eOut(p)); s = lerp(1.25, 1, eBack(p)); r2 = rot + (1 - p) * 14 * (graine % 2 ? 1 : -1); }
  else if (arrivee === 'glisse') { dx = (graine % 2 ? 1 : -1) * 420 * (1 - eOut(p)); r2 = rot + (1 - eBack(p)) * 10; }
  else if (arrivee === 'descend') { const q = clamp(a / 0.7); dy = -1500 * Math.pow(1 - eOut(q), 2) + 26 * Math.sin(q * Math.PI * 3) * (1 - q); r2 = rot + 6 * Math.sin(a * 5 + graine) * Math.exp(-a * 2.5); }
  if (tremble > 0) { dx += Math.sin(t * 61 + graine * 3) * 5 * tremble; r2 += Math.sin(t * 47 + graine) * 1.6 * tremble; }
  const X = x + dx, Y = y + dy;
  const lum = 0.55 + 0.45 * clamp(1 - Math.hypot(x - f.cible.x, y - f.cible.y) / 1500);
  return (
    <g transform={`translate(${X} ${Y}) rotate(${r2}) scale(${s * echelle})`}>
      {/* le fil et la pince */}
      {fix === 'fil' ? (
        <g>
          <path d={`M0 ${-h / 2 - 6} V${-h / 2 - 2200}`} stroke="#3A3A42" strokeWidth={1.6} />
          <rect x={-7} y={-h / 2 - 24} width={14} height={34} rx={3} fill="#B8A27A" stroke="#4A3D24" strokeWidth={1} />
          <path d={`M0 ${-h / 2 - 20} V${-h / 2 + 6}`} stroke="#4A3D24" strokeWidth={1} />
          <circle cx={0} cy={-h / 2 - 10} r={2.6} fill="#8C8C94" />
        </g>
      ) : null}
      {/* l'ombre portée douce sur le mur */}
      {[18, 11, 5].map((e, k) => <rect key={k} x={-w / 2 + 10 - e} y={-h / 2 + 14 - e} width={w + 2 * e} height={h + 2 * e} rx={e} fill="#000" opacity={0.16} />)}
      {/* l'affiche, en duotone */}
      <g opacity={lum * (1 - 0.82 * eteinte)}>
        <image href={staticFile(`doomsday/affiches/${img}.jpg`)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid slice" filter={urlDuo(releve)} />
        <rect x={-w / 2} y={-h / 2} width={w} height={h} fill="none" stroke={rgb(clair(f.col, 0.5), 0.35)} strokeWidth={1.2} />
      </g>
      {brille > 0.01 ? <rect x={-w / 2 - 6} y={-h / 2 - 6} width={w + 12} height={h + 12} fill="none" stroke={rgb(clair(f.col, 0.5))} strokeWidth={3} opacity={brille} /> : null}
      {brille > 0.01 ? <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={rgb(f.col)} opacity={0.28 * brille} style={{mixBlendMode: 'screen'}} /> : null}
      {/* le voile (titre pas encore vu) */}
      {voile > 0.01 ? (
        <g opacity={voile}>
          <rect x={-w / 2 - 4} y={-h / 2 - 4} width={w + 8} height={h + 8} rx={4} fill="#0D0D11" stroke="#2A2A33" strokeWidth={2} />
          <text x={0} y={30} textAnchor="middle" fontFamily="BC" fontWeight={900} fontSize={w * 0.62} fill="#3A3A46">?</text>
        </g>
      ) : null}
      {/* le scotch de masquage */}
      {fix === 'scotch' ? [-1, 1].map((d) => (
        <rect key={d} x={d * w * 0.36 - 22} y={-h / 2 - 12} width={44} height={22} fill="#D9C9A3" opacity={0.85} transform={`rotate(${d * (18 + 6 * rnd(graine + d))} ${d * w * 0.36} ${-h / 2 - 1})`} />
      )) : null}
    </g>
  );
};

// ═══ UNE ÉTIQUETTE EN PAPIER DÉCHIRÉ ═══ (papier crème, bords déchirés, scotch, texte condensé noir en majuscules)
const bordDechire = (w: number, h: number, graine: number) => {
  const pts: string[] = [];
  const pas = 14;
  for (let x = -w / 2; x <= w / 2; x += pas) pts.push(`${x.toFixed(1)} ${(-h / 2 + (rnd(graine + x * 0.37) - 0.5) * 7).toFixed(1)}`);
  for (let y = -h / 2; y <= h / 2; y += pas) pts.push(`${(w / 2 + (rnd(graine + y * 0.53 + 7) - 0.5) * 7).toFixed(1)} ${y.toFixed(1)}`);
  for (let x = w / 2; x >= -w / 2; x -= pas) pts.push(`${x.toFixed(1)} ${(h / 2 + (rnd(graine + x * 0.71 + 13) - 0.5) * 8).toFixed(1)}`);
  for (let y = h / 2; y >= -h / 2; y -= pas) pts.push(`${(-w / 2 + (rnd(graine + y * 0.29 + 21) - 0.5) * 7).toFixed(1)} ${y.toFixed(1)}`);
  return 'M' + pts.join(' L') + ' Z';
};
export const Etiquette: React.FC<{
  x: number; y: number; w: number; h: number; txt: string; t: number; t0: number; rot?: number; graine?: number; taille?: number;
  dos?: number; txtDos?: string; tremble?: number; couleurTxt?: string; tampon?: string; ombre?: boolean; alerteDos?: boolean;
}> = ({x, y, w, h, txt, t, t0, rot = 0, graine = 1, taille, dos = 0, txtDos, tremble = 0, couleurTxt = '#111', tampon, ombre = true, alerteDos = false}) => {
  const a = t - t0;
  if (a < 0) return null;
  const p = clamp(a / 0.3);
  const s = lerp(1.45, 1, eBack(p));
  const r = rot + (1 - eOut(p)) * 9 * (graine % 2 ? 1 : -1) + (tremble ? Math.sin(t * 55) * 3 * tremble : 0);
  // le retournement (dos = 0 : face ; 1 : on voit le dos) — l'étiquette pivote sur son axe vertical
  const fx = Math.cos(Math.PI * dos);
  const d = bordDechire(w, h, graine);
  const fs = taille ?? Math.min(h * 0.62, (w * 1.7) / Math.max(1, txt.length));
  const montre = fx >= 0 ? txt : txtDos ?? '';
  return (
    <g transform={`translate(${x + (tremble ? Math.sin(t * 43) * 4 * tremble : 0)} ${y}) rotate(${r}) scale(${s})`}>
      {ombre ? <path d={d} fill="#000" opacity={0.35} transform="translate(6 9)" /> : null}
      <g transform={`scale(${Math.max(0.04, Math.abs(fx))} 1)`}>
        <path d={d} fill={fx >= 0 ? '#EFE6D2' : '#DCD0B4'} />
        {/* le grain du papier, une fibre ou deux */}
        <path d={`M${-w / 2 + 8} ${h / 2 - 10} q${w / 3} -4 ${w * 0.6} 2`} stroke="#000" strokeWidth={1} opacity={0.06} fill="none" />
        {montre ? (
          <g>
            {fx < 0 && alerteDos ? (
              <g transform={`translate(${-w * 0.3} 0)`}>
                <path d={`M0 ${-h * 0.3} L${h * 0.3} ${h * 0.24} H${-h * 0.3} Z`} fill="#D8343A" stroke="#111" strokeWidth={2} strokeLinejoin="round" />
                <text x={0} y={h * 0.17} textAnchor="middle" fontFamily="BC" fontWeight={900} fontSize={h * 0.36} fill="#FFF">!</text>
              </g>
            ) : null}
            <text x={fx < 0 && alerteDos ? h * 0.22 : tampon ? -h * 0.4 : 0} y={fs * 0.35} textAnchor="middle" fontFamily="BC" fontWeight={800} fontSize={fs} letterSpacing="0.02em" fill={couleurTxt}>{montre}</text>
          </g>
        ) : null}
      </g>
      {tampon ? (
        <g transform={`translate(${w * 0.5 - h * 0.5} ${h * 0.08}) rotate(-14)`} opacity={0.82}>
          <circle r={h * 0.42} fill="none" stroke="#C0272D" strokeWidth={4} />
          <circle r={h * 0.34} fill="none" stroke="#C0272D" strokeWidth={1.6} />
          <text x={0} y={h * 0.07} textAnchor="middle" fontFamily="BC" fontWeight={800} fontSize={h * 0.2} fill="#C0272D">{tampon}</text>
        </g>
      ) : null}
      {/* le bout de scotch en haut */}
      <rect x={-34} y={-h / 2 - 14} width={68} height={26} fill="#D9C9A3" opacity={0.8} transform={`rotate(${-6 + 12 * rnd(graine)} 0 ${-h / 2})`} />
    </g>
  );
};

// ═══ UN FAUTEUIL DE CINÉMA ═══ (dossier arrondi en velours sombre, accoudoirs), éclairé par le faisceau sur le dessus
export const Fauteuil: React.FC<{x: number; y: number; s?: number; f: Faisceau}> = ({x, y, s = 1, f}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-112 0 V-150 Q-112 -205 -60 -208 H60 Q112 -205 112 -150 V0 Z" fill="#1C0B10" />
    <path d="M-100 -150 Q-100 -192 -58 -195 H58 Q100 -192 100 -150" fill="none" stroke={rgb(f.col, 0.35 * f.force)} strokeWidth={4} />
    <path d="M-92 -40 H92" stroke="#2A121A" strokeWidth={3} />
    {[-1, 1].map((d) => <rect key={d} x={d * 112 - 14} y={-92} width={28} height={92} rx={8} fill="#140709" />)}
  </g>
);

// ═══ LES DOSSIERS DES FAUTEUILS AU PREMIER PLAN ═══ (en coordonnées d'écran, flous, en bas de l'image ; léger parallaxe)
export const FauteuilsAvant: React.FC<{camX: number; z: number; f: Faisceau; op?: number}> = ({camX, z, f, op = 1}) => {
  if (op <= 0.01) return null;
  const dx = -((camX * 0.25) % 270);
  return (
    <g opacity={op}>
      <defs>
        <filter id={`flouAvant${FID}`} x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation={7} /></filter>
        <linearGradient id={`hautAvant${FID}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={rgb(f.col)} stopOpacity={0.5 * f.force + 0.08} /><stop offset="0.2" stopColor="#000" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g filter={`url(#flouAvant${FID})`}>
        {[-1, 0, 1, 2, 3].map((k) => {
          const cx = 140 + k * 270 + dx;
          return (
            <g key={k}>
              <path d={`M${cx - 125} 1940 V${1690 + 18 * (k % 2)} Q${cx - 125} ${1636 + 18 * (k % 2)} ${cx - 70} ${1632 + 18 * (k % 2)} H${cx + 70} Q${cx + 125} ${1636 + 18 * (k % 2)} ${cx + 125} ${1690 + 18 * (k % 2)} V1940 Z`} fill="#030304" />
              <path d={`M${cx - 125} 1940 V${1690 + 18 * (k % 2)} Q${cx - 125} ${1636 + 18 * (k % 2)} ${cx - 70} ${1632 + 18 * (k % 2)} H${cx + 70} Q${cx + 125} ${1636 + 18 * (k % 2)} ${cx + 125} ${1690 + 18 * (k % 2)} V1940 Z`} fill={`url(#hautAvant${FID})`} />
            </g>
          );
        })}
      </g>
    </g>
  );
};

// ═══ LA PORTE AU FOND ═══ (elle s'ouvre : lumière orange et silhouette de la mère)
export const PORTE = {x: 1330, y: SOL, w: 260, h: 560};
export const Porte: React.FC<{ouvre: number; t: number; children?: React.ReactNode}> = ({ouvre, children}) => {
  const {x, y, w, h} = PORTE;
  const lg = w * ouvre;
  return (
    <g>
      <rect x={x - w / 2 - 18} y={y - h - 18} width={w + 36} height={h + 18} fill="#121217" />
      <rect x={x - w / 2} y={y - h} width={w} height={h} fill="#050506" />
      {ouvre > 0.01 ? (
        <g>
          <rect x={x - w / 2} y={y - h} width={lg} height={h} fill="#FF9A3C" opacity={0.85} />
          <defs><radialGradient id={`porteLum${FID}`}><stop offset="0" stopColor="#FF9A3C" stopOpacity={0.5} /><stop offset="1" stopColor="#FF9A3C" stopOpacity={0} /></radialGradient></defs>
          <ellipse cx={x - w / 2 + lg / 2} cy={y - h / 2} rx={420} ry={520} fill={`url(#porteLum${FID})`} opacity={ouvre} />
          <path d={`M${x - w / 2} ${y} L${x - w / 2 + lg} ${y} L${x - w / 2 + lg - 260} ${y + 300} L${x - w / 2 - 300} ${y + 300} Z`} fill="#FF9A3C" opacity={0.16 * ouvre} />
          {children}
        </g>
      ) : null}
      {/* le battant (vu de profil quand il s'ouvre) */}
      <path d={`M${x - w / 2 + lg} ${y - h} L${x + w / 2} ${y - h} L${x + w / 2} ${y} L${x - w / 2 + lg} ${y} Z`} fill="#16161C" stroke="#25252E" strokeWidth={2} />
      <circle cx={x + w / 2 - 26} cy={y - h * 0.48} r={7} fill="#4A4A55" />
      <rect x={x - 60} y={y - h - 70} width={120} height={36} rx={4} fill="#0E1A10" stroke="#2EE06A" strokeWidth={1.5} opacity={0.9} />
      <text x={x} y={y - h - 44} textAnchor="middle" fontFamily="BC" fontWeight={800} fontSize={24} fill="#2EE06A">SORTIE</text>
    </g>
  );
};

// ═══ LA BARRE DE PROGRESSION ═══ (coordonnées d'écran) : une pile verticale de 8 blocs de verre colorés, à gauche
export const BarreProgression: React.FC<{t: number; debuts: number[]; couleurs: RGB[]}> = ({t, debuts, couleurs}) => (
  <g>
    {debuts.map((t0, k) => {
      const y = 556 + (7 - k) * 49;
      const on = t >= t0;
      const flash = on ? Math.exp(-(t - t0) * 6) : 0;
      const c = couleurs[k];
      const gid = `verre${k}${FID}`;
      return (
        <g key={k} transform={`translate(34 ${y}) translate(21 20) scale(${1 + 0.25 * flash}) translate(-21 -20)`}>
          <defs>
            <linearGradient id={gid} x1="0" y1="0" x2="0.35" y2="1">
              <stop offset="0" stopColor={on ? rgb(clair(c, 0.4)) : '#FFFFFF'} stopOpacity={on ? 0.85 : 0.14} />
              <stop offset="0.55" stopColor={on ? rgb(c) : '#FFFFFF'} stopOpacity={on ? 0.6 : 0.05} />
              <stop offset="1" stopColor={on ? rgb(melange(c, [0, 0, 0], 0.3)) : '#FFFFFF'} stopOpacity={on ? 0.75 : 0.08} />
            </linearGradient>
          </defs>
          {/* le halo de la couleur quand le bloc est allumé */}
          {on ? <rect x={-9} y={-9} width={60} height={58} rx={15} fill={rgb(c, 0.16 + 0.4 * flash)} /> : null}
          <rect x={0} y={0} width={42} height={40} rx={9} fill={`url(#${gid})`} stroke={on ? rgb(clair(c, 0.55), 0.95) : 'rgba(255,255,255,0.3)'} strokeWidth={2} />
          {/* le reflet courbe du verre, le bord intérieur et un petit éclat */}
          <path d="M6 7 Q21 2 36 7 L36 13 Q21 8.5 6 13 Z" fill="#FFFFFF" opacity={on ? 0.5 : 0.2} />
          <rect x={3} y={3} width={36} height={34} rx={7} fill="none" stroke="#FFFFFF" strokeWidth={1} opacity={on ? 0.3 : 0.12} />
          <circle cx={33} cy={31} r={2.2} fill="#FFFFFF" opacity={on ? 0.65 : 0.2} />
        </g>
      );
    })}
  </g>
);

export {eInOut, prog};
