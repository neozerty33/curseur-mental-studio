// ═══════════════════════════════════════════════════════════════════════════
//  « SCANDALE » — les éléments dessinés de la vidéo (formes simples, épurées, contours nets ; rendu plat)
//  Le côté « cinéma » vient de la caméra, de la profondeur (parallaxe) et du timing, jamais d'effets réalistes.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {staticFile} from 'remotion';
import {C, OR_PLEIN, ROUGE} from '../../theme';
import {fx, FID} from '../../engine/fid';
import {clamp, eInOut, eOut, lerp, prog, rnd} from '../../engine/maths';
import {CamState} from '../../engine/camera';

export const BLANC_FROID = '#DDE6F0'; // le côté du bonhomme : froid
export const OR_CHAUD = '#FFE3A3'; // le côté du jeton : chaud

// ── Le fond en parallaxe : on recouvre la grille fixe du moteur par une grille qui bouge MOINS vite que le décor ──
export type Onde = {t0: number; x: number; y: number; col?: string; force?: number; saute?: boolean};
// vibre : la grille tremble en bloc (en pixels) ; une onde « saute » soulève les points au passage du front (ils sautent puis retombent)
export const FondParallaxe: React.FC<{cam: CamState; k?: number; t?: number; ondes?: Onde[]; vibre?: number; pt?: string}> = ({cam, k = 0.35, t = 0, ondes = [], vibre = 0, pt = C.gold}) => {
  const z = cam.z;
  const sp = 45 * Math.pow(z, 0.35); // la grille se resserre moins que le décor quand on dézoome (elle est « loin »)
  const vx = vibre * Math.sin(t * 2 * Math.PI * 21), vy = vibre * Math.cos(t * 2 * Math.PI * 17);
  const ox = -(((cam.x * k * z) % sp) + sp) % sp + vx, oy = -(((cam.y * k * z) % sp) + sp) % sp + vy;
  const id = `ptsP${FID}`, id4 = `pts4P${FID}`, idm = `ptsM${FID}`;
  // les ondes qui font sauter les points : le front (rayon r) et la bande où les points sont soulevés
  const sauts = ondes.map((o) => {
    const p = prog(t, o.t0, 0.75);
    if (!o.saute || p <= 0 || p >= 1) return null;
    return {o, p, sx: 540 + (o.x - cam.x) * z, sy: 960 + (o.y - cam.y) * z, r: 60 + 1700 * eOut(p)};
  }).filter((v): v is {o: Onde; p: number; sx: number; sy: number; r: number} => v !== null);
  const BANDE = 190;
  return (
    <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / z}) rotate(${-cam.rot}) translate(-540 -960)`}>
      <defs>
        <pattern id={id} width={sp} height={sp} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox} ${oy})`}><circle cx={sp / 2} cy={sp / 2} r={2.3} fill={pt} opacity={0.2} /></pattern>
        <pattern id={id4} width={sp * 4} height={sp * 4} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox} ${oy})`}><circle cx={sp / 2} cy={sp / 2} r={3.1} fill={pt} opacity={0.34} /></pattern>
        {sauts.length ? (
          <mask id={idm}>
            <rect x={-200} y={-200} width={1480} height={2320} fill="#FFFFFF" />
            {sauts.map((w, i) => <circle key={i} cx={w.sx} cy={w.sy} r={Math.max(1, w.r - BANDE / 2 + 30)} fill="none" stroke="#000000" strokeWidth={BANDE} />)}
          </mask>
        ) : null}
      </defs>
      <rect x={-200} y={-200} width={1480} height={2320} fill={C.bg} />
      <g mask={sauts.length ? `url(#${idm})` : undefined}>
        <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${id})`} />
        <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${id4})`} />
      </g>
      {/* les points soulevés par le front de l'onde : déplacés vers l'extérieur, plus gros, plus brillants, puis ils retombent */}
      {sauts.map((w, i) => {
        const pts: React.ReactNode[] = [];
        const i0 = Math.floor((-200 - ox) / sp) - 1, i1 = Math.ceil((1280 - ox) / sp) + 1;
        const j0 = Math.floor((-200 - oy) / sp) - 1, j1 = Math.ceil((2120 - oy) / sp) + 1;
        for (let a = i0; a <= i1; a++) {
          for (let b = j0; b <= j1; b++) {
            const px = ox + sp / 2 + a * sp, py = oy + sp / 2 + b * sp;
            const dx = px - w.sx, dy = py - w.sy, d = Math.hypot(dx, dy);
            const u = (w.r + 30 - d) / BANDE; // 0 = juste devant le front, 1 = loin derrière
            if (u < 0 || u > 1) continue;
            const saut = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - w.p * 0.6); // ils sautent au passage du front puis retombent
            const big = ((a % 4) + 4) % 4 === 0 && ((b % 4) + 4) % 4 === 0;
            const ex = d > 0 ? dx / d : 0, ey = d > 0 ? dy / d : 0;
            const amp = 26 * saut * (w.o.force ?? 1);
            pts.push(<circle key={a + '_' + b} cx={px + ex * amp} cy={py + ey * amp - 10 * saut} r={(big ? 3.1 : 2.3) * (1 + 0.9 * saut)} fill={saut > 0.35 ? w.o.col ?? C.goldHi : pt} opacity={(big ? 0.34 : 0.2) + 0.75 * saut} />);
          }
        }
        return <g key={'s' + i}>{pts}</g>;
      })}
      {ondes.map((o, i) => {
        if (o.saute) return null;
        const p = prog(t, o.t0, 0.9);
        if (p <= 0 || p >= 1) return null;
        const sx = 540 + (o.x - cam.x) * z, sy = 960 + (o.y - cam.y) * z;
        const r = 80 + 1500 * eOut(p);
        const mid = `ondeM${i}${FID}`, pid = `ondeP${i}${FID}`;
        return (
          <g key={i}>
            <defs>
              <pattern id={pid} width={sp} height={sp} patternUnits="userSpaceOnUse" patternTransform={`translate(${ox} ${oy})`}><circle cx={sp / 2} cy={sp / 2} r={3.4} fill={o.col ?? C.goldHi} /></pattern>
              <mask id={mid}><circle cx={sx} cy={sy} r={r} fill="none" stroke="#FFFFFF" strokeWidth={160 * (1 - p) + 30} /></mask>
            </defs>
            <rect x={-200} y={-200} width={1480} height={2320} fill={`url(#${pid})`} mask={`url(#${mid})`} opacity={(o.force ?? 0.9) * (1 - p)} />
          </g>
        );
      })}
    </g>
  );
};

// ── Un mot « terminal » qui claque à l'écran (en coordonnées d'écran) : > MOT_ , curseur qui clignote ──
export const MotTerminal: React.FC<{cam: CamState; t: number; t0: number; t1: number; txt: string; y?: number; taille?: number; couleur?: string}> = ({cam, t, t0, t1, txt, y = 1250, taille = 104, couleur = ROUGE}) => {
  if (t < t0 || t > t1 + 0.16) return null;
  const e = eOut(prog(t, t0, 0.12));
  const sortie = 1 - prog(t, t1, 0.16);
  const s = lerp(1.55, 1, e);
  const glitch = t - t0 < 0.1 ? (rnd(Math.floor(t * 60)) - 0.5) * 22 : 0;
  const curseur = Math.floor((t - t0) / 0.24) % 2 === 0;
  const w = (txt.length + 3.2) * taille * 0.6;
  return (
    <g transform={`translate(${cam.x} ${cam.y}) scale(${1 / cam.z}) rotate(${-cam.rot}) translate(-540 -960)`} opacity={sortie}>
      <g transform={`translate(${540 + glitch} ${y}) scale(${s})`}>
        <rect x={-w / 2} y={-taille * 0.95} width={w} height={taille * 1.42} rx={18} fill="#060606" opacity={0.82} stroke={couleur} strokeWidth={4} />
        <g filter={fx('glowS')}>
          <text x={0} y={taille * 0.18} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={taille} fill={couleur} letterSpacing="0.02em">
            <tspan>{'> '}</tspan><tspan>{txt}</tspan><tspan opacity={curseur ? 1 : 0}>_</tspan>
          </text>
        </g>
      </g>
    </g>
  );
};

// un calque de parallaxe : k > 1 = premier plan (bouge plus vite), k < 1 = arrière-plan
export const Calque: React.FC<{cam: CamState; k: number; children: React.ReactNode}> = ({cam, k, children}) => (
  <g transform={`translate(${cam.x * (1 - k)} ${cam.y * (1 - k)})`}>{children}</g>
);
// un voile sombre qui couvre tout l'écran (dans le décor : ce qui est dessiné après reste visible)
export const Obscur: React.FC<{cam: CamState; op: number}> = ({cam, op}) =>
  op > 0.005 ? <rect x={cam.x - 1400 / cam.z} y={cam.y - 2200 / cam.z} width={2800 / cam.z} height={4400 / cam.z} fill="#010101" opacity={op} /> : null;

// ── Icône Wi-Fi barrée ──
export const WifiBarre: React.FC<{x: number; y: number; s: number; col?: string; barre?: string; op?: number}> = ({x, y, s, col = '#FFFFFF', barre = col, op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={op}>
      {[12, 24, 36].map((r, i) => <path key={i} d={`M${-r * 0.74} ${12 - r * 0.62} A${r} ${r} 0 0 1 ${r * 0.74} ${12 - r * 0.62}`} fill="none" stroke={col} strokeWidth={6} strokeLinecap="round" />)}
      <circle cx={0} cy={14} r={5} fill={col} />
      <path d="M-30 26 L30 -34" stroke={barre} strokeWidth={7} strokeLinecap="round" />
    </g>
  ) : null;

// ── Un ruban rouge plat de zone interdite, avec l'icône Wi-Fi barrée répétée ──
export const Ruban: React.FC<{x: number; y: number; ang: number; L: number; s: number; op?: number; gris?: number}> = ({x, y, ang, L, s, op = 1, gris = 0}) => {
  if (s <= 0.01 || op <= 0.01) return null;
  const W = 64;
  const rouge = gris > 0.01 ? mix('#E23B3B', '#5A5A5A', gris) : '#E23B3B';
  const n = Math.floor(L / 120);
  return (
    <g transform={`translate(${x} ${y}) rotate(${ang}) scale(${s})`} opacity={op}>
      <rect x={-L / 2} y={-W / 2} width={L} height={W} fill={rouge} />
      <path d={`M${-L / 2} ${-W / 2 + 5} H${L / 2} M${-L / 2} ${W / 2 - 5} H${L / 2}`} stroke="#FFFFFF" strokeWidth={2.5} opacity={0.55} />
      {Array.from({length: n}).map((_, i) => <WifiBarre key={i} x={-L / 2 + 60 + i * 120} y={2} s={0.62} col="#FFFFFF" />)}
    </g>
  );
};
const mix = (a: string, b: string, p: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + 2 * i, 3 + 2 * i), 16);
  return '#' + [0, 1, 2].map((i) => Math.round(lerp(h(a, i), h(b, i), clamp(p))).toString(16).padStart(2, '0')).join('');
};

// ── Le sol : une ligne blanche nette, coupée là où il y a des trous ──
export const Sol: React.FC<{y: number; x0: number; x1: number; trous?: [number, number][]; col?: string; w?: number}> = ({y, x0, x1, trous = [], col = '#F2F2F2', w = 5}) => {
  const morceaux: [number, number][] = [];
  let a = x0;
  for (const [g, d] of [...trous].sort((p, q) => p[0] - q[0])) {
    if (g > a) morceaux.push([a, g]);
    a = Math.max(a, d);
  }
  if (x1 > a) morceaux.push([a, x1]);
  return <g>{morceaux.map(([p, q], i) => <path key={i} d={`M${p} ${y} H${q}`} stroke={col} strokeWidth={w} strokeLinecap="round" />)}</g>;
};

// ── Le trou : bords déchiquetés en éclats plats à contour blanc, intérieur noir profond,
//    anneaux fins qui rétrécissent vers le centre et tournent lentement (le vide « respire »), débris qui y tombent ──
export const Trou: React.FC<{x: number; y: number; rx: number; t: number; ouvert: number; chaud?: number; seed?: number; debris?: number; plonge?: number}> = ({x, y, rx, t, ouvert, chaud = 1, seed = 1, debris = 1, plonge = 0}) => {
  if (ouvert <= 0.005) return null;
  const R = rx * ouvert, ry = R * (0.38 + 0.26 * plonge);
  const n = 30;
  // les éclats du bord (irréguliers, fixes)
  const eclats = Array.from({length: n}).map((_, i) => {
    const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2;
    const r0 = 1.0, r1 = 1.1 + 0.14 * rnd(seed * 17 + i);
    const am = (a0 + a1) / 2 + (rnd(seed * 31 + i) - 0.5) * 0.12;
    const p = (a: number, r: number) => `${(x + Math.cos(a) * R * r).toFixed(1)} ${(y + Math.sin(a) * ry * r).toFixed(1)}`;
    const cote = Math.cos(am); // > 0 : côté du jeton (chaud)
    const col = cote > 0.25 ? mix('#F2F2F2', OR_CHAUD, chaud * clamp((cote - 0.25) / 0.6)) : mix('#F2F2F2', BLANC_FROID, clamp((-cote - 0.1) / 0.6));
    return <path key={i} d={`M${p(a0, r0)} L${p(am, r1)} L${p(a1, r0)} Z`} fill="#0B0B0B" stroke={col} strokeWidth={4} strokeLinejoin="round" />;
  });
  // les anneaux : ils naissent au bord et glissent vers le centre (en bas, au fond du trou), en tournant
  const N = 7, vit = 0.2;
  const anneaux = Array.from({length: N}).map((_, k) => {
    const ph = (((t * vit + k / N) % 1) + 1) % 1; // 0 = au bord, 1 = au fond
    const sc = lerp(0.92, 0.08, eInOut(ph)) * (1 + 0.03 * Math.sin(t * 1.6 + k));
    const cy = y + ry * 0.45 * ph;
    const op = 0.6 * Math.sin(Math.PI * Math.min(1, ph * 1.15));
    const per = 2 * Math.PI * R * sc;
    return <ellipse key={k} cx={x} cy={cy} rx={R * sc} ry={ry * sc} fill="none" stroke="#E8E8E8" strokeWidth={2.6} strokeDasharray={`${per * 0.16} ${per * 0.05}`} strokeDashoffset={-t * 40 * (k % 2 ? 1 : -1)} opacity={op} />;
  });
  // les débris plats qui tombent dedans en tournant et disparaissent
  const deb = debris > 0.01 ? Array.from({length: 7}).map((_, k) => {
    const ph = (((t * 0.45 + rnd(seed * 7 + k)) % 1) + 1) % 1;
    const dx = (rnd(seed * 5 + k) - 0.5) * R * 1.3 * (1 - ph);
    const dy = -ry * 1.6 + ph * ry * 2.0;
    const sz = (10 + 12 * rnd(seed * 3 + k)) * (1 - 0.8 * ph);
    return <rect key={k} x={x + dx - sz / 2} y={y + dy - sz / 2} width={sz} height={sz * 0.7} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={2.5} transform={`rotate(${(rnd(k + 9) - 0.5) * 900 * ph + 40 * k} ${x + dx} ${y + dy})`} opacity={debris * Math.sin(Math.PI * ph)} />;
  }) : null;
  return (
    <g>
      <ellipse cx={x} cy={y} rx={R * 1.02} ry={ry * 1.02} fill="#000000" />
      {anneaux}
      {deb}
      {eclats}
    </g>
  );
};

// ── La fissure au trait : elle file du pied du bonhomme vers le jeton ──
export const Fissure: React.FC<{x0: number; x1: number; y: number; p: number; seed?: number}> = ({x0, x1, y, p, seed = 3}) => {
  if (p <= 0.005) return null;
  const n = 14;
  const pts: [number, number][] = Array.from({length: n + 1}).map((_, i) => [lerp(x0, x1, i / n), y + (i === 0 ? 0 : (rnd(seed + i) - 0.5) * 22)]);
  const L = pts.reduce((acc, q, i) => (i ? acc + Math.hypot(q[0] - pts[i - 1][0], q[1] - pts[i - 1][1]) : 0), 0);
  const d = 'M' + pts.map((q) => `${q[0].toFixed(1)} ${q[1].toFixed(1)}`).join(' L');
  return (
    <g>
      <path d={d} fill="none" stroke="#FFFFFF" strokeWidth={6} strokeLinejoin="round" strokeDasharray={`${L * p} ${L}`} filter={fx('glowS')} />
      {/* petites branches */}
      {[3, 6, 9, 12].map((i) => (i / n < p ? <path key={i} d={`M${pts[i][0]} ${pts[i][1]} l${(rnd(seed * 9 + i) - 0.5) * 40} ${-14 - 14 * rnd(i)}`} stroke="#FFFFFF" strokeWidth={3} strokeLinecap="round" /> : null))}
    </g>
  );
};

// ── Les morceaux de sol qui tombent (u = temps d'animation, déjà ralenti au début) ──
export const Effondrement: React.FC<{x0: number; x1: number; y: number; u: number; seed?: number}> = ({x0, x1, y, u, seed = 5}) => {
  if (u < 0 || u > 1.6) return null;
  const n = 8;
  return (
    <g>
      {Array.from({length: n}).map((_, i) => {
        const a = lerp(x0, x1, i / n), b = lerp(x0, x1, (i + 1) / n);
        const delai = 0.03 * i + 0.04 * rnd(seed + i); // léger décalage, du pied du bonhomme vers le jeton
        const q = Math.max(0, u - delai);
        const dy = 1500 * q * q, rot = (rnd(seed * 3 + i) - 0.5) * 260 * q, dx = (rnd(seed * 5 + i) - 0.5) * 60 * q;
        const cx = (a + b) / 2;
        const h = 16 + 10 * rnd(seed * 7 + i);
        const sc = 1 - 0.55 * clamp(q / 0.8);
        return (
          <g key={i} transform={`translate(${cx + dx} ${y + dy}) rotate(${rot}) scale(${sc})`} opacity={1 - clamp((q - 0.6) / 0.5)}>
            <path d={`M${a - cx + 3} -3 L${b - cx - 3} -3 L${b - cx - 8} ${h} L${a - cx + 6} ${h - 4} Z`} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={4} strokeLinejoin="round" />
          </g>
        );
      })}
    </g>
  );
};

// ── L'onde de poussière au trait (au ras du sol) ──
export const OndePoussiere: React.FC<{x: number; y: number; t: number; t0: number}> = ({x, y, t, t0}) => {
  const p = prog(t, t0, 0.8);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g opacity={1 - p}>
      <ellipse cx={x} cy={y} rx={240 + 520 * e} ry={24 + 46 * e} fill="none" stroke="#F2F2F2" strokeWidth={3} />
      {Array.from({length: 10}).map((_, i) => {
        const s = i % 2 ? -1 : 1, d = 200 + 300 * e + 40 * i;
        return <path key={i} d={`M${x + s * d} ${y - 4} q${s * 18} ${-22 - 6 * (i % 3)} ${s * 40} ${-30 - 8 * (i % 3)}`} fill="none" stroke="#F2F2F2" strokeWidth={3} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ── Une échelle (posée en travers du trou), qui « bugge » puis casse ──
export const Echelle: React.FC<{x0: number; x1: number; y: number; bug: number; casse: number; t: number}> = ({x0, x1, y, bug, casse, t}) => {
  if (casse >= 1) return null;
  const L = x1 - x0, n = 7;
  const tranche = (k: number, decal: number) => (
    <g key={k} transform={`translate(${decal} 0)`}>
      <path d={`M${x0} ${y - 26} H${x1} M${x0} ${y + 6} H${x1}`} stroke="#F2F2F2" strokeWidth={6} strokeLinecap="round" />
      {Array.from({length: n}).map((_, i) => <path key={i} d={`M${x0 + ((i + 0.5) / n) * L} ${y - 26} V${y + 6}`} stroke="#F2F2F2" strokeWidth={5} />)}
    </g>
  );
  const g = bug > 0.01 ? Math.sin(t * 90) : 0;
  return (
    <g opacity={1 - clamp((casse - 0.6) / 0.4)}>
      {casse > 0 ? (
        // deux moitiés qui tombent en tournant
        [0, 1].map((m) => (
          <g key={m} transform={`translate(${(m ? 1 : -1) * 30 * casse} ${900 * casse * casse}) rotate(${(m ? 1 : -1) * 70 * casse} ${m ? x1 : x0} ${y})`}>
            <g clipPath={`url(#ech${m}${FID})`}>{tranche(m, 0)}</g>
          </g>
        ))
      ) : (
        <g>{tranche(9, 14 * g * bug)}{bug > 0.3 ? <g opacity={0.5}>{tranche(8, -24 * g)}</g> : null}</g>
      )}
      <defs>
        <clipPath id={`ech0${FID}`}><rect x={x0 - 40} y={y - 60} width={L / 2 + 40} height={120} /></clipPath>
        <clipPath id={`ech1${FID}`}><rect x={x0 + L / 2} y={y - 60} width={L / 2 + 40} height={120} /></clipPath>
      </defs>
    </g>
  );
};

// ── Un serveur (baie) : voyants, qui sature et fume ──
export const Serveur: React.FC<{x: number; y: number; s: number; t: number; fume: number; pale?: number}> = ({x, y, s, t, fume, pale = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - 0.72 * pale}>
      <g filter={fx('glowS')}><rect x={-60} y={-200} width={120} height={200} rx={12} fill="#0B0B0B" stroke={pale > 0.5 ? '#7A7A7A' : '#F2F2F2'} strokeWidth={5} /></g>
      {[0, 1, 2, 3].map((i) => (
        <g key={i}>
          <rect x={-44} y={-182 + i * 44} width={88} height={30} rx={5} fill="none" stroke="#9A9A9A" strokeWidth={3} />
          <circle cx={28} cy={-167 + i * 44} r={5} fill={pale > 0.5 ? '#5A5A5A' : Math.sin(t * 14 + i * 2) > 0 ? ROUGE : '#3A1A1A'} />
        </g>
      ))}
      {fume > 0.01 ? Array.from({length: 5}).map((_, k) => {
        const ph = ((t * 0.7 + k / 5) % 1);
        return <circle key={k} cx={-10 + 30 * Math.sin(k * 2 + t) * ph} cy={-210 - 160 * ph} r={14 + 26 * ph} fill="#6A6A6A" opacity={fume * 0.55 * (1 - ph)} />;
      }) : null}
    </g>
  ) : null;

// ── Le compteur « GAMES : 1 » (étiquette terminal) ──
export const Compteur: React.FC<{x: number; y: number; s: number; val: string; rouge?: number}> = ({x, y, s, val, rouge = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={fx('glowS')}><rect x={-190} y={-46} width={380} height={92} rx={14} fill="#0B0B0B" stroke={rouge > 0.5 ? ROUGE : C.goldHi} strokeWidth={5} /></g>
      <text x={-150} y={16} fontFamily="JB" fontWeight={800} fontSize={44} fill="#F2F2F2" letterSpacing={2}>GAMES :</text>
      <text x={118} y={18} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={62} fill={rouge > 0.5 ? ROUGE : C.goldHi}>{val}</text>
    </g>
  ) : null;

// ── Un téléphone (petit, dans la main) + ondes ──
export const Tel: React.FC<{x: number; y: number; s: number; t: number; ondes?: number; col?: string}> = ({x, y, s, t, ondes = 1, col = '#F2F2F2'}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-14} y={-26} width={28} height={52} rx={6} fill="#0B0B0B" stroke={col} strokeWidth={4} />
      {ondes > 0.01 ? [0, 1].map((k) => {
        const ph = (t * 1.6 + k * 0.5) % 1;
        return <path key={k} d={`M${24 + 14 * ph} -16 a${16 + 14 * ph} ${16 + 14 * ph} 0 0 1 0 32`} fill="none" stroke={col} strokeWidth={3.5} strokeLinecap="round" opacity={ondes * (1 - ph)} />;
      }) : null}
    </g>
  ) : null;

// ── La carte des routes (papier plié, tracé en pointillés, croix) ──
export const CarteRoutes: React.FC<{x: number; y: number; s: number; rot?: number; op?: number}> = ({x, y, s, rot = 0, op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <path d="M-110 -70 L-38 -82 L38 -66 L110 -78 L110 70 L38 82 L-38 66 L-110 78 Z" fill="#141008" stroke={C.goldHi} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-38 -82 V66 M38 -66 V82" stroke={C.gold} strokeWidth={2} opacity={0.6} />
      <path d="M-86 44 C-60 10 -40 40 -14 6 S30 -40 52 -18 S80 -30 88 -50" fill="none" stroke="#F2F2F2" strokeWidth={4} strokeDasharray="10 9" strokeLinecap="round" />
      <path d="M80 -58 l16 16 M96 -58 l-16 16" stroke={ROUGE} strokeWidth={5} strokeLinecap="round" />
      <circle cx={-86} cy={44} r={7} fill={C.goldHi} />
    </g>
  ) : null;

// ── La petite scène de concert (estrade + écran + 2 projecteurs) ; l'écran montre une image « photocopiée de travers » ──
export const Concert: React.FC<{x: number; y: number; s: number; t: number; img?: string; copie: number; pale?: number}> = ({x, y, s, t, img, copie, pale = 0}) => {
  if (s <= 0.01) return null;
  const vac = 0.55 + 0.25 * Math.sin(t * 7.3) * Math.sin(t * 2.1); // lumière qui vacille faiblement
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - 0.72 * pale}>
      <defs>
        <filter id={`photocopie${FID}`}><feColorMatrix type="matrix" values="0.33 0.33 0.33 0 0.18  0.33 0.33 0.33 0 0.18  0.33 0.33 0.33 0 0.18  0 0 0 1 0" /></filter>
        <clipPath id={`ecran${FID}`}><rect x={-150} y={-330} width={300} height={190} /></clipPath>
      </defs>
      {/* les 2 projecteurs : cônes gris très pâles */}
      {[-1, 1].map((k) => <path key={k} d={`M${k * 160} -360 L${k * 60} -150 L${k * 150} -150 Z`} fill="#FFFFFF" opacity={0.06 * vac} />)}
      <g filter={fx('glowS')}>
        <rect x={-160} y={-340} width={320} height={210} rx={10} fill="#0B0B0B" stroke="#BDBDBD" strokeWidth={4} />
        <rect x={-190} y={-60} width={380} height={60} rx={8} fill="#0B0B0B" stroke="#BDBDBD" strokeWidth={4} />
      </g>
      <path d="M-150 -130 V-60 M150 -130 V-60" stroke="#8A8A8A" strokeWidth={4} />
      {!img && copie > 0.01 ? (
        // en attendant l'image : une silhouette grise qui « danse », photocopiée de travers (double décalé)
        <g clipPath={`url(#ecran${FID})`} opacity={copie}>
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${k * 14} ${-150 + k * 6}) rotate(-7)`} opacity={k ? 0.35 : 0.6}>
              <circle cx={0} cy={-120} r={22} fill="#8A8A8A" />
              <rect x={-20} y={-96} width={40} height={66} rx={18} fill="#8A8A8A" />
              <path d={`M0 -88 l${-40 + 10 * Math.sin(t * 6)} -30 M0 -88 l${42 - 10 * Math.sin(t * 6)} -34 M-8 -32 l-14 56 M8 -32 l16 56`} stroke="#8A8A8A" strokeWidth={14} strokeLinecap="round" />
            </g>
          ))}
          {[0, 1, 2].map((k) => <rect key={k} x={-150} y={-320 + ((t * 60 + k * 70) % 190)} width={300} height={3} fill="#FFFFFF" opacity={0.12} />)}
        </g>
      ) : null}
      {img && copie > 0.01 ? (
        <g clipPath={`url(#ecran${FID})`} opacity={copie}>
          {/* la copie ratée : grise, de travers, un double décalé, des traînées */}
          <g transform="translate(0 -235) rotate(-7)">
            <image href={staticFile(img)} x={-95} y={-110} width={190} height={220} preserveAspectRatio="xMidYMid meet" filter={`url(#photocopie${FID})`} opacity={0.45} />
            <image href={staticFile(img)} x={-81} y={-104} width={190} height={220} preserveAspectRatio="xMidYMid meet" filter={`url(#photocopie${FID})`} opacity={0.3} />
          </g>
          {[0, 1, 2].map((k) => <rect key={k} x={-150} y={-320 + ((t * 60 + k * 70) % 190)} width={300} height={3} fill="#FFFFFF" opacity={0.12} />)}
        </g>
      ) : null}
    </g>
  );
};

// ── Une bulle de pensée (nuage à petits festons, contour crème fin) ──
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
const NUAGE = nuage(150, 120, 13);
export const BullePensee: React.FC<{x: number; y: number; s: number; children?: React.ReactNode; traine?: [number, number]}> = ({x, y, s, children, traine = [-120, 190]}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {[[traine[0] * 0.55, traine[1] * 0.62, 12], [traine[0] * 0.8, traine[1] * 0.85, 8]].map(([bx, by, r], i) => <circle key={i} cx={bx} cy={by} r={r} fill="#050505" stroke="#EDE4C8" strokeWidth={4} />)}
      <path d={NUAGE} fill="#050505" stroke="#EDE4C8" strokeWidth={5} filter={fx('glowS')} />
      {children}
    </g>
  ) : null;
// l'éclatement d'une bulle : des morceaux de contour qui partent
export const Eclatement: React.FC<{x: number; y: number; t: number; t0: number; s?: number}> = ({x, y, t, t0, s = 1}) => {
  const p = prog(t, t0, 0.55);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g opacity={1 - p} transform={`translate(${x} ${y}) scale(${s})`}>
      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2 + 0.2;
        const r = 130 + 160 * e;
        return <path key={i} d={`M${Math.cos(a) * r} ${Math.sin(a) * r * 0.8} q${Math.cos(a + 1) * 20} ${Math.sin(a + 1) * 20} ${Math.cos(a + 0.6) * 38} ${Math.sin(a + 0.6) * 38}`} fill="none" stroke="#EDE4C8" strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

// ── Un écran de PC (qui s'éteint comme un vieux tube : se réduit en trait puis en point) ──
export const Ecran: React.FC<{x: number; y: number; s: number; off: number}> = ({x, y, s, off}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-110} y={-150} width={220} height={150} rx={12} fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={5} />
      <path d="M-30 0 L-40 40 H40 L30 0" fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={5} strokeLinejoin="round" />
      {off < 1 ? (
        <rect x={-95 * (off < 0.5 ? 1 : lerp(1, 0.04, (off - 0.5) * 2))} y={-75 - 60 * (off < 0.5 ? 1 - off * 2 : 0.02)} width={190 * (off < 0.5 ? 1 : lerp(1, 0.04, (off - 0.5) * 2))} height={120 * (off < 0.5 ? lerp(1, 0.02, off * 2) : 0.02)} fill="#DDE6F0" opacity={0.85} />
      ) : null}
    </g>
  ) : null;

// ── Un bloc doré du pont ──
export const BlocOr: React.FC<{x: number; y: number; s: number; w?: number; lum?: number}> = ({x, y, s, w = 96, lum = 1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g filter={fx('glowS')}>
        <rect x={-w / 2} y={0} width={w} height={30} rx={5} fill={OR_PLEIN} stroke={OR_CHAUD} strokeWidth={4} />
      </g>
      <rect x={-w / 2 + 8} y={5} width={w - 16} height={6} rx={3} fill="#FFF4D6" opacity={0.7 * lum} />
    </g>
  ) : null;

// ── Un chemin (une route plate en perspective, avec son nom au bout) ──
export const Chemin: React.FC<{x0: number; y0: number; x1: number; y1: number; p: number; nom: string; col?: string; lum?: number}> = ({x0, y0, x1, y1, p, nom, col = '#F2F2F2', lum = 0}) => {
  if (p <= 0.005) return null;
  const xe = lerp(x0, x1, p), ye = lerp(y0, y1, p);
  const ang = Math.atan2(y1 - y0, x1 - x0);
  const nx = -Math.sin(ang), ny = Math.cos(ang);
  const w0 = 110, w1 = 48;
  const we = lerp(w0, w1, p);
  return (
    <g>
      <path d={`M${x0 + nx * w0} ${y0 + ny * w0} L${xe + nx * we} ${ye + ny * we} L${xe - nx * we} ${ye - ny * we} L${x0 - nx * w0} ${y0 - ny * w0} Z`} fill="#0B0B0B" stroke={lum > 0.5 ? C.goldHi : col} strokeWidth={4} strokeLinejoin="round" />
      <path d={`M${x0} ${y0} L${xe} ${ye}`} stroke={lum > 0.5 ? C.goldHi : col} strokeWidth={3} strokeDasharray="18 16" opacity={0.7} />
      {p > 0.85 ? (
        <g transform={`translate(${x1} ${y1 - 60})`} opacity={clamp((p - 0.85) / 0.15)}>
          <g filter={fx('glowS')}><rect x={-nom.length * 15 - 26} y={-34} width={nom.length * 30 + 52} height={68} rx={12} fill="#0B0B0B" stroke={lum > 0.5 ? C.goldHi : col} strokeWidth={4} /></g>
          <text x={0} y={13} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={40} letterSpacing={2} fill={lum > 0.5 ? C.goldHi : '#F2F2F2'}>{nom}</text>
        </g>
      ) : null}
    </g>
  );
};

// ── La botte (qui surgit pour le « coup de pied ») ──
export const Botte: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter={fx('glowS')}>
        <path d="M-40 -170 H40 V-40 Q40 -10 70 -6 L130 4 Q160 10 160 40 V60 H-40 Z" fill="#0B0B0B" stroke="#F2F2F2" strokeWidth={6} strokeLinejoin="round" />
      </g>
      <path d="M-40 -130 H40 M-40 30 H160" stroke="#F2F2F2" strokeWidth={4} opacity={0.6} />
    </g>
  ) : null;

// ── La couronne dorée ──
export const Couronne: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <g filter={fx('glowS')}>
        <path d="M-70 30 L-80 -40 L-40 -5 L0 -60 L40 -5 L80 -40 L70 30 Z" fill={OR_PLEIN} stroke={OR_CHAUD} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {[-80, 0, 80].map((cx, i) => <circle key={i} cx={cx} cy={i === 1 ? -62 : -42} r={8} fill="#FFF4D6" />)}
    </g>
  ) : null;

// ── Un point de lumière (petit, doux) ──
export const PointLumiere: React.FC<{x: number; y: number; r: number; op?: number}> = ({x, y, r, op = 1}) =>
  op > 0.01 ? (
    <g opacity={op}>
      <circle cx={x} cy={y} r={r * 5} fill={`url(#halo${FID})`} />
      <circle cx={x} cy={y} r={r} fill="#FFF4D6" filter={fx('glowS')} />
    </g>
  ) : null;

// ── Une carte plate pour une image (Capitaine X, Miku) : fond noir, contour or ou blanc (3 à 5 px), coins arrondis.
//    w × h = la taille de l'IMAGE dans le décor ; on ne l'affiche jamais plus grande que sa taille d'origine
//    (zoom de la caméra compris) : la vidéo vérifie cette règle avec tailleMaxOk().
export const CarteImage: React.FC<{x: number; y: number; s: number; img: string; w: number; h: number; bord?: string; rot?: number; op?: number}> = ({x, y, s, img, w, h, bord = C.goldHi, rot = 0, op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <rect x={-w / 2 - 22} y={-h / 2 - 22} width={w + 44} height={h + 44} rx={22} fill="#060606" stroke={bord} strokeWidth={4} />
      <image href={staticFile(img)} x={-w / 2} y={-h / 2} width={w} height={h} preserveAspectRatio="xMidYMid meet" />
    </g>
  ) : null;
// la taille affichée à l'écran (en px) d'une image de w × h unités dans le décor, au zoom z et à l'échelle s
export const tailleMaxOk = (wDecor: number, s: number, z: number, wNatif: number) => wDecor * s * z <= wNatif + 0.5;
