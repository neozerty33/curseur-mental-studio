// ═══════════════════════════════════════════════════════════════════════════
//  « RÉVEILLE-TOI » — les objets, en flat dessiné : aplats unis, contours nets de 4 px (épaisseur fixe à l'écran,
//  quel que soit le zoom), zéro dégradé, zéro biseau, zéro ombre, zéro image réaliste.
//  Couleurs : blanc (le héros), gris et teal (les autres), or (la réussite uniquement), rouge (l'interdit).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {clamp, eOut, lerp, prog, rnd} from '../../engine/maths';

export const COUL = {
  noir: '#0B0B0B', encre: '#050505', blanc: '#F2F2F2', gris: '#8A8A8A', grisF: '#4A4A4A', teal: '#4FC3D0',
  or: '#FFD23F', orC: '#FFE89A', rouge: '#E23B3B', rose: '#FF6CB8',
};
// le contour : 4 px à l'écran, toujours (vector-effect)
export const T = {vectorEffect: 'non-scaling-stroke' as const, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
export const etoile4 = (x: number, y: number, r: number) => `M${x} ${y - r} L${x + r * 0.26} ${y - r * 0.26} L${x + r} ${y} L${x + r * 0.26} ${y + r * 0.26} L${x} ${y + r} L${x - r * 0.26} ${y + r * 0.26} L${x - r} ${y} L${x - r * 0.26} ${y - r * 0.26} Z`;

// ── le réveil (deux cloches, marteau) ; il sonne : il saute, vibre ; il peut afficher une heure (05:59) ──
export const Reveil: React.FC<{x: number; y: number; s: number; t: number; sonne?: number; affiche?: string; aiguilles?: number}> = ({x, y, s, t, sonne = 0, affiche, aiguilles = 0}) => {
  if (s <= 0.01) return null;
  const saut = sonne * Math.abs(Math.sin(t * 34)) * 26;
  const tilt = sonne * Math.sin(t * 58) * 7;
  const cl = sonne * Math.sin(t * 90) * 14;
  return (
    <g transform={`translate(${x} ${y - saut}) rotate(${tilt}) scale(${s})`}>
      {/* les traits de vibration */}
      {sonne > 0.05 ? [-1, 1].map((d) => [0, 1, 2].map((k) => (
        <path key={`${d}${k}`} d={`M${d * (150 + 26 * k)} ${-120 + 40 * k} q${d * 18} 22 0 44`} fill="none" stroke={COUL.blanc} strokeWidth={4} {...T} opacity={sonne * (0.5 + 0.5 * Math.sin(t * 40 + k))} />
      ))) : null}
      <path d="M-70 80 L-96 124 M70 80 L96 124" stroke={COUL.blanc} strokeWidth={4} {...T} />
      {[-1, 1].map((d) => (
        <g key={d} transform={`rotate(${d * 34 + (d < 0 ? cl : -cl)} ${d * 70} -90)`}>
          <path d={`M${d * 70 - 46} -100 A46 46 0 0 1 ${d * 70 + 46} -100 Z`} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
        </g>
      ))}
      <path d={`M0 -128 L${cl * 1.4} -150`} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <circle cx={0} cy={0} r={118} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <circle cx={0} cy={0} r={96} fill="none" stroke={COUL.grisF} strokeWidth={4} {...T} />
      {Array.from({length: 12}).map((_, k) => {
        const an = (k / 12) * Math.PI * 2;
        return <path key={k} d={`M${Math.sin(an) * 80} ${-Math.cos(an) * 80} L${Math.sin(an) * 92} ${-Math.cos(an) * 92}`} stroke={COUL.blanc} strokeWidth={k % 3 ? 3 : 6} {...T} />;
      })}
      {affiche ? (
        <g>
          <rect x={-74} y={-30} width={148} height={60} rx={10} fill={COUL.encre} stroke={COUL.blanc} strokeWidth={4} {...T} />
          <text x={0} y={18} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={44} fill={COUL.blanc}>{affiche}</text>
        </g>
      ) : (
        <g>
          <path d={`M0 0 L${Math.sin(aiguilles * 0.5) * 46} ${-Math.cos(aiguilles * 0.5) * 46}`} stroke={COUL.blanc} strokeWidth={8} {...T} />
          <path d={`M0 0 L${Math.sin(aiguilles * 6 + 2) * 70} ${-Math.cos(aiguilles * 6 + 2) * 70}`} stroke={COUL.blanc} strokeWidth={5} {...T} />
          <circle r={9} fill={COUL.blanc} />
        </g>
      )}
    </g>
  );
};

// ── une table plate ──
export const Table: React.FC<{x: number; y: number; w: number}> = ({x, y, w}) => (
  <g>
    <rect x={x - w / 2} y={y} width={w} height={22} rx={6} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <path d={`M${x - w / 2 + 30} ${y + 22} V${y + 160} M${x + w / 2 - 30} ${y + 22} V${y + 160}`} stroke={COUL.blanc} strokeWidth={4} {...T} />
  </g>
);

// ── le lit (couverture, oreiller) ──
export const Lit: React.FC<{x: number; y: number; s: number; couverture?: number}> = ({x, y, s, couverture = 1}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-260} y={-170} width={26} height={170} rx={8} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <rect x={234} y={-110} width={26} height={110} rx={8} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <rect x={-240} y={-70} width={480} height={46} rx={12} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <rect x={-226} y={-112} width={110} height={44} rx={20} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
    {couverture > 0.01 ? <path d={`M${-120} -70 L-110 -116 Q40 ${-150 + 20 * (1 - couverture)} 226 -108 L230 -70 Z`} fill={COUL.teal} stroke={COUL.encre} strokeWidth={4} {...T} opacity={couverture} /> : null}
  </g>
);

// ── un grand chiffre qui claque (Space Grotesk) ──
export const GrosChiffre: React.FC<{x: number; y: number; txt: string; taille: number; s: number; col?: string; contour?: string}> = ({x, y, txt, taille, s, col = COUL.blanc, contour = COUL.encre}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <text x={0} y={taille * 0.36} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={taille} fill={col} stroke={contour} strokeWidth={4} {...T} paintOrder="stroke">{txt}</text>
    </g>
  ) : null;

// ── l'éphéméride géante (un bloc de pages vu de trois quarts) : les pages s'arrachent une à une et s'envolent ──
//    pages[k] = {n: le grand nombre, h: l'en-tête, n2: une 2e ligne, col: la couleur du nombre}. La page k s'arrache à t0 + k·dt.
export type PageEph = {n: string; h: string; n2?: string; col?: string};
export const EPH = {W: 800, H: 620, DX: 120, DY: -100};
const pageEph = (pg: PageEph) => {
  const {W, H} = EPH;
  return (
    <g>
      <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={14} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <rect x={-W / 2} y={-H / 2} width={W} height={130} rx={14} fill={COUL.rouge} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <text x={0} y={-H / 2 + 88} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={62} fill={COUL.blanc}>{pg.h}</text>
      <text x={0} y={pg.n2 ? 60 : 130} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={pg.n.length > 3 ? 250 : 380} fill={pg.col ?? COUL.blanc}>{pg.n}</text>
      {pg.n2 ? <text x={0} y={240} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={150} fill={COUL.or} stroke={COUL.encre} strokeWidth={4} {...T} paintOrder="stroke">{pg.n2}</text> : null}
    </g>
  );
};
export const Ephemeride: React.FC<{x: number; y: number; s: number; t: number; pages: PageEph[]; t0: number; dt: number}> = ({x, y, s, t, pages, t0, dt}) => {
  if (s <= 0.01) return null;
  const {W, H, DX, DY} = EPH;
  const cur = t < t0 ? 0 : Math.min(pages.length - 1, Math.floor((t - t0) / dt) + 1);
  const volantes: React.ReactNode[] = [];
  for (let j = Math.max(0, cur - 3); j < cur; j++) {
    const a = t - (t0 + j * dt);
    if (a < 0 || a > 0.45) continue;
    const dx = -900 * a - 700 * a * a, dy = -700 * a + 900 * a * a;
    volantes.push(<g key={j} opacity={1 - a / 0.45} transform={`translate(${x + dx} ${y - H / 2 + dy}) rotate(${-200 * a - (j % 3) * 6}) scale(${1 - 1.3 * a})`}>{pageEph(pages[j])}</g>);
  }
  const u = [0.25, 0.5, 0.75];
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) translate(${-x} ${-y})`}>
      {/* le dessus (les tranches des pages) et le côté droit */}
      <path d={`M${x - W / 2} ${y - H} L${x + W / 2} ${y - H} L${x + W / 2 + DX} ${y - H + DY} L${x - W / 2 + DX} ${y - H + DY} Z`} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <path d={`M${x + W / 2} ${y - H} L${x + W / 2 + DX} ${y - H + DY} L${x + W / 2 + DX} ${y + DY} L${x + W / 2} ${y} Z`} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      {u.map((k) => <path key={k} d={`M${x - W / 2 + DX * k} ${y - H + DY * k} H${x + W / 2 + DX * k} M${x + W / 2 + DX * k} ${y - H + DY * k} V${y + DY * k}`} stroke={COUL.grisF} strokeWidth={3} {...T} />)}
      <g transform={`translate(${x} ${y - H / 2})`}>{pageEph(pages[cur])}</g>
      {volantes}
    </g>
  );
};

// ── une plateforme (dalle) ──
export const Dalle: React.FC<{x0: number; x1: number; y: number; h?: number; col?: string; contour?: string}> = ({x0, x1, y, h = 40, col = COUL.noir, contour = COUL.blanc}) => (
  <rect x={x0} y={y} width={x1 - x0} height={h} rx={10} fill={col} stroke={contour} strokeWidth={4} {...T} />
);

// ── la croix rouge plate qui s'écrase ──
export const CroixRouge: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = -8}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      {[45, -45].map((a) => <rect key={a} x={-330} y={-52} width={660} height={104} rx={52} fill={COUL.rouge} stroke={COUL.encre} strokeWidth={4} {...T} transform={`rotate(${a})`} />)}
    </g>
  ) : null;

// ── la pancarte à deux directions : à gauche on lâche, à droite ça monte ──
export const Pancarte: React.FC<{x: number; y: number; s: number; t: number; choix?: number}> = ({x, y, s, t, choix = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-12} y={-330} width={24} height={330} rx={8} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <g transform="translate(0 -290)">
        <path d="M-20 -40 H-230 L-270 0 L-230 40 H-20 Z" fill={COUL.noir} stroke={COUL.gris} strokeWidth={4} {...T} />
        <text x={-130} y={14} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={40} fill={COUL.gris}>LÂCHER</text>
      </g>
      <g transform={`translate(0 -190) scale(${1 + 0.12 * choix * (0.5 + 0.5 * Math.sin(t * 10))})`}>
        <path d="M20 -40 H230 L270 0 L230 40 H20 Z" fill={choix > 0.5 ? COUL.blanc : COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
        <text x={135} y={14} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={40} fill={choix > 0.5 ? COUL.encre : COUL.blanc}>MONTER</text>
      </g>
    </g>
  ) : null;

// ── le cercle lumineux qui se dessine autour de lui (l'élément lumineux de la scène : aplats, aucun dégradé) ──
export const CercleLumiere: React.FC<{x: number; y: number; r: number; p: number; t: number}> = ({x, y, r, p, t}) =>
  p > 0.01 ? (
    <g>
      <ellipse cx={x} cy={y} rx={r * 1.25} ry={r * 0.34} fill={COUL.blanc} opacity={0.1 * p} />
      <ellipse cx={x} cy={y} rx={r} ry={r * 0.27} fill="none" stroke={COUL.blanc} strokeWidth={6} {...T} pathLength={100} strokeDasharray={`${100 * p} 100`} />
      {Array.from({length: 16}).map((_, k) => {
        const an = (k / 16) * Math.PI * 2 + t * 0.6;
        const x0 = x + Math.cos(an) * r * 1.08, y0 = y + Math.sin(an) * r * 0.29;
        return <path key={k} d={`M${x0} ${y0} L${x0} ${y0 - 60 - 40 * ((k * 7) % 3)}`} stroke={COUL.blanc} strokeWidth={3} {...T} opacity={0.5 * p * (0.6 + 0.4 * Math.sin(t * 6 + k))} />;
      })}
    </g>
  ) : null;

// ── des points d'interrogation qui tournent autour de sa tête ──
export const Questions: React.FC<{x: number; y: number; t: number; op: number}> = ({x, y, t, op}) =>
  op > 0.01 ? (
    <g opacity={op}>
      {[0, 1, 2].map((k) => {
        const an = t * 3 + (k * Math.PI * 2) / 3;
        return <text key={k} x={x + Math.cos(an) * 95} y={y + Math.sin(an) * 30} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={70 + 14 * Math.sin(an)} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} paintOrder="stroke">?</text>;
      })}
    </g>
  ) : null;

// ── l'énorme bloc qui ne bouge pas ──
export const Bloc: React.FC<{x: number; y: number; w: number; h: number; t: number}> = ({x, y, w, h, t}) => (
  <g transform={`translate(${x + Math.sin(t * 60) * 1.5} ${y})`}>
    <rect x={-w / 2} y={-h} width={w} height={h} rx={16} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <path d={`M${-w * 0.3} ${-h * 0.8} l${w * 0.12} ${h * 0.18} l-${w * 0.06} ${h * 0.14} M${w * 0.2} ${-h * 0.3} l${w * 0.1} ${-h * 0.12}`} stroke={COUL.encre} strokeWidth={4} {...T} fill="none" />
  </g>
);

// ── une gélule (doigt, avant-bras) : un trait épais arrondi, dessiné en aplat avec son contour ──
export const capsule = (x1: number, y1: number, x2: number, y2: number, r: number) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M${x1 + nx} ${y1 + ny} L${x2 + nx} ${y2 + ny} A${r} ${r} 0 0 0 ${x2 - nx} ${y2 - ny} L${x1 - nx} ${y1 - ny} A${r} ${r} 0 0 0 ${x1 + nx} ${y1 + ny} Z`;
};
// ── un doigt effilé : base de rayon r1, bout de rayon r2 ──
export const doigt = (x1: number, y1: number, x2: number, y2: number, r1: number, r2: number) => {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L;
  return `M${x1 + nx * r1} ${y1 + ny * r1} L${x2 + nx * r2} ${y2 + ny * r2} A${r2} ${r2} 0 0 0 ${x2 - nx * r2} ${y2 - ny * r2} L${x1 - nx * r1} ${y1 - ny * r1} A${r1} ${r1} 0 0 0 ${x1 + nx * r1} ${y1 + ny * r1} Z`;
};
// ── la main : l'index et le pouce presque collés (le geste « t'es à ÇA »), un mince rayon doré entre les deux ──
export const MainPince: React.FC<{x: number; y: number; s: number; t: number; ecart: number; rayon: number}> = ({x, y, s, t, ecart, rayon}) => {
  if (s <= 0.01) return null;
  const e = ecart / 2;
  const peau = {fill: COUL.blanc, stroke: COUL.encre, strokeWidth: 4, ...T};
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {rayon > 0.01 ? (
        <g opacity={rayon}>
          <path d="M-60 0 H1400" stroke={COUL.or} strokeWidth={6} {...T} />
          <rect x={-46} y={-e - 4} width={40} height={2 * e + 8} rx={6} fill={COUL.or} />
          {Array.from({length: 7}).map((_, k) => <path key={k} d={etoile4(40 + 90 * k + 20 * Math.sin(t * 4 + k), 10 * Math.sin(t * 7 + k * 2), 10 + 6 * ((k * 5) % 3))} fill={COUL.orC} opacity={0.5 + 0.5 * Math.sin(t * 9 + k)} />)}
        </g>
      ) : null}
      {/* l'avant-bras */}
      <path d={capsule(-1500, 70, -540, 20, 100)} {...peau} />
      {/* le pouce (en bas) */}
      <path d={doigt(-430, 120, -30, e + 26, 46, 26)} {...peau} />
      <path d={`M-70 ${e + 14} q14 -6 24 2`} fill="none" stroke={COUL.encre} strokeWidth={3} {...T} />
      {/* le poing */}
      <rect x={-640} y={-170} width={380} height={330} rx={120} {...peau} />
      {/* les doigts repliés (majeur, annulaire, auriculaire) */}
      {[[-40, 54], [24, 50], [82, 44]].map(([yy, r], k) => <path key={k} d={capsule(-370, yy, -280 - 12 * k, yy + 6, r * 0.62)} {...peau} />)}
      {/* l'index (en haut), tendu vers le pouce */}
      <path d={doigt(-370, -120, -30, -e - 24, 40, 24)} {...peau} />
      <path d={`M-70 ${-e - 12} q14 7 24 -1`} fill="none" stroke={COUL.encre} strokeWidth={3} {...T} />
    </g>
  );
};

// ── le mur immense, avec une petite fissure au centre ; il s'ouvre ──
export const Mur: React.FC<{x: number; y: number; w: number; h: number; ouvre: number; fissure: number; lumiere: number}> = ({x, y, w, h, ouvre, fissure, lumiere}) => {
  const zig = (dx: number) => `M${dx} ${-h} ${Array.from({length: 9}).map((_, k) => `L${dx + (k % 2 ? 26 : -22) * (0.5 + 0.5 * rnd(k + 900))} ${-h + (h * (k + 1)) / 9}`).join(' ')}`;
  const moitie = (cote: number) => (
    <g transform={`translate(${cote * ouvre * w * 0.55} 0)`}>
      <rect x={cote < 0 ? -w / 2 : 0} y={-h} width={w / 2} height={h} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} />
      {Array.from({length: 7}).map((_, r) => (
        <g key={r}>
          <path d={`M${cote < 0 ? -w / 2 : 0} ${-h + (h * (r + 1)) / 8} h${w / 2}`} stroke={COUL.encre} strokeWidth={4} {...T} />
          {[0, 1, 2].map((c) => <path key={c} d={`M${(cote < 0 ? -w / 2 : 0) + ((c + (r % 2 ? 0.5 : 0.25)) * w) / 6} ${-h + (h * r) / 8} v${h / 8}`} stroke={COUL.encre} strokeWidth={4} {...T} />)}
        </g>
      ))}
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`}>
      {ouvre > 0.01 ? (
        <g opacity={lumiere}>
          <defs><clipPath id={`ouv${Math.round(w)}`}><rect x={-w * 0.55 * ouvre} y={-h} width={w * 1.1 * ouvre} height={h} /></clipPath></defs>
          <g clipPath={`url(#ouv${Math.round(w)})`}>
            <rect x={-w * 0.55 * ouvre} y={-h} width={w * 1.1 * ouvre} height={h} fill={COUL.or} />
            {Array.from({length: 12}).map((_, k) => {
              const a0 = (k / 12) * Math.PI * 2 + ouvre * 0.6, a1 = a0 + Math.PI / 12;
              return <path key={k} d={`M0 ${-h / 2} L${Math.cos(a0) * 3000} ${-h / 2 + Math.sin(a0) * 3000} L${Math.cos(a1) * 3000} ${-h / 2 + Math.sin(a1) * 3000} Z`} fill={COUL.orC} />;
            })}
          </g>
        </g>
      ) : null}
      {moitie(-1)}
      {moitie(1)}
      {fissure > 0.01 && ouvre < 0.05 ? (
        <g>
          <path d={zig(0)} fill="none" stroke={COUL.encre} strokeWidth={8} {...T} pathLength={100} strokeDasharray={`${100 * fissure} 100`} />
          <path d={zig(0)} fill="none" stroke={COUL.or} strokeWidth={3} {...T} pathLength={100} strokeDasharray={`${100 * fissure} 100`} opacity={lumiere} />
        </g>
      ) : null}
    </g>
  );
};

// ── l'objectif doré qui flotte au loin (une cible + un fanion) ──
export const Objectif: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y + Math.sin(t * 2) * 14}) scale(${s})`}>
      {[120, 86, 52, 20].map((r, k) => <circle key={r} r={r} fill={k % 2 ? COUL.noir : COUL.or} stroke={COUL.encre} strokeWidth={4} {...T} />)}
      <path d="M0 -120 V-230" stroke={COUL.or} strokeWidth={8} {...T} />
      <path d={`M0 -230 L${80 + 8 * Math.sin(t * 6)} -206 L0 -180 Z`} fill={COUL.or} stroke={COUL.encre} strokeWidth={4} {...T} />
    </g>
  ) : null;

// ── un petit compteur plat ──
export const Compteur: React.FC<{x: number; y: number; s: number; txt: string; or?: boolean; label?: string}> = ({x, y, s, txt, or = false, label}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-130} y={-56} width={260} height={112} rx={18} fill={COUL.noir} stroke={or ? COUL.or : COUL.blanc} strokeWidth={4} {...T} />
      {label ? <text x={0} y={-70} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={30} fill={COUL.gris}>{label}</text> : null}
      <text x={0} y={26} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={74} fill={or ? COUL.or : COUL.blanc}>{txt}</text>
    </g>
  ) : null;

// ── un cadre (portail) qu'il traverse ──
export const Portail: React.FC<{x: number; y: number; w: number; h: number; col: string; s?: number}> = ({x, y, w, h, col, s = 1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-h} width={w} height={h} rx={14} fill="none" stroke={col} strokeWidth={4} {...T} />
      <rect x={-w / 2 + 14} y={-h + 14} width={w - 28} height={h - 28} rx={10} fill="none" stroke={col} strokeWidth={2} {...T} opacity={0.5} />
    </g>
  ) : null;

// ── l'explosion dorée (aplats : rayons en traits, anneau, étoiles à 4 branches) ──
export const Explosion: React.FC<{x: number; y: number; t: number; t0: number; s?: number}> = ({x, y, t, t0, s = 1}) => {
  const p = prog(t, t0, 0.9);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={1 - p * p}>
      <circle r={80 + 900 * e} fill="none" stroke={COUL.or} strokeWidth={10} {...T} />
      <circle r={40 + 600 * e} fill="none" stroke={COUL.orC} strokeWidth={4} {...T} />
      {Array.from({length: 24}).map((_, k) => {
        const an = (k / 24) * Math.PI * 2 + 0.13 * (k % 3);
        const r0 = 120 + 300 * e, r1 = r0 + 140 * (1 - p) + 40;
        return <path key={k} d={`M${Math.cos(an) * r0} ${Math.sin(an) * r0} L${Math.cos(an) * r1} ${Math.sin(an) * r1}`} stroke={k % 2 ? COUL.or : COUL.orC} strokeWidth={8} {...T} />;
      })}
      {Array.from({length: 12}).map((_, k) => {
        const an = (k / 12) * Math.PI * 2 + 0.3;
        const r = 200 + 560 * e * (0.6 + 0.4 * rnd(k + 70));
        return <path key={'e' + k} d={etoile4(Math.cos(an) * r, Math.sin(an) * r, 26 * (1 - p) + 8)} fill={COUL.or} />;
      })}
    </g>
  );
};

// ── la timeline géante (fil conducteur) : une ligne, 4 étapes sur des mâts (JOUR 1 · 7 · 14 · 24), les jours en graduations ;
//    la partie parcourue devient dorée jusqu'à px ; chaque étape s'allume (et rebondit) à l'instant où on l'atteint ──
export const Timeline: React.FC<{x0: number; x1: number; y: number; etapes: {x: number; nom: string; jour: number; t: number}[]; px: number; t: number; s?: number; mats?: number}> = ({x0, x1, y, etapes, px, t, s = 1, mats = 1}) => {
  if (s <= 0.01) return null;
  const graduations: React.ReactNode[] = [];
  for (let k = 0; k < etapes.length - 1; k++) {
    const A = etapes[k], B = etapes[k + 1];
    for (let d = A.jour + 1; d < B.jour; d++) {
      const gx = lerp(A.x, B.x, (d - A.jour) / (B.jour - A.jour));
      graduations.push(<path key={`g${d}`} d={`M${gx} ${y - 26} V${y + 26}`} stroke={gx <= px ? COUL.or : COUL.gris} strokeWidth={4} {...T} />);
    }
  }
  return (
    <g opacity={s}>
      <path d={`M${x0} ${y} H${x1}`} stroke={COUL.grisF} strokeWidth={22} {...T} />
      {px > x0 ? <path d={`M${x0} ${y} H${Math.min(px, x1)}`} stroke={COUL.or} strokeWidth={22} {...T} /> : null}
      {graduations}
      {etapes.map((e, k) => {
        const atteint = px >= e.x - 2;
        const bond = 1 + 0.35 * Math.sin(Math.PI * clamp((t - e.t) / 0.3)) * (t >= e.t ? 1 : 0);
        return (
          <g key={k}>
            <g opacity={mats}>
            <path d={`M${e.x} ${y - 60} V${y - 330}`} stroke={atteint ? COUL.or : COUL.blanc} strokeWidth={8} {...T} />
            <g transform={`translate(${e.x} ${y - 420}) scale(${bond})`}>
              <rect x={-280} y={-90} width={560} height={180} rx={24} fill={atteint ? COUL.or : COUL.noir} stroke={atteint ? COUL.encre : COUL.blanc} strokeWidth={4} {...T} />
              <text x={0} y={40} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={112} fill={atteint ? COUL.encre : COUL.blanc}>{e.nom}</text>
            </g>
            </g>
            <circle cx={e.x} cy={y} r={60 * bond} fill={atteint ? COUL.or : COUL.noir} stroke={atteint ? COUL.encre : COUL.blanc} strokeWidth={4} {...T} />
          </g>
        );
      })}
    </g>
  );
};

// ── les traits de vitesse (flat) derrière un personnage qui court ──
export const Vitesse: React.FC<{x: number; y: number; t: number; op?: number; sens?: number}> = ({x, y, t, op = 1, sens = 1}) =>
  op > 0.01 ? (
    <g opacity={op}>
      {[0, 1, 2, 3].map((k) => {
        const L = 160 + 90 * ((k * 7) % 3), dx = ((t * 1400 + k * 170) % 260);
        return <path key={k} d={`M${x - sens * (90 + dx)} ${y - 50 - 55 * k} h${-sens * L}`} stroke={COUL.blanc} strokeWidth={4} {...T} opacity={0.7} />;
      })}
    </g>
  ) : null;

// ── un crayon (dans la bouche des « résolutions ») ──
export const Crayon: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M0 -6 H46 V6 H0 Z" fill="#E8C46A" stroke={COUL.encre} strokeWidth={2} {...T} />
    <path d="M46 -6 L60 0 L46 6 Z" fill={COUL.blanc} stroke={COUL.encre} strokeWidth={2} {...T} />
    <path d="M0 -6 H-8 V6 H0 Z" fill={COUL.rose} stroke={COUL.encre} strokeWidth={2} {...T} />
  </g>
);

// ── les icônes au-dessus des 3 portes (sport, projet, révision) ──
export const IconePorte: React.FC<{x: number; y: number; s: number; k: number; t: number}> = ({x, y, s, k, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={90} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    {k === 0 ? <Haltere x={0} y={0} s={0.55} rot={-20} /> : k === 1 ? <g><rect x={-56} y={-40} width={112} height={80} rx={10} fill="none" stroke={COUL.blanc} strokeWidth={4} {...T} /><path d="M-14 -20 L22 0 L-14 20 Z" fill={COUL.blanc} /></g> : <g><path d="M0 34 L-60 24 V-40 L0 -30 Z M0 34 L60 24 V-40 L0 -30 Z" fill={COUL.blanc} stroke={COUL.encre} strokeWidth={3} {...T} /></g>}
    {t < 0 ? null : null}
  </g>
);

// ── une porte (cadre) ──
export const Porte: React.FC<{x: number; y: number; w: number; h: number; ouverte?: number}> = ({x, y, w, h, ouverte = 1}) => (
  <g>
    <rect x={x - w / 2} y={y - h} width={w} height={h} rx={10} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <path d={`M${x - w / 2} ${y - h} L${x - w / 2 + w * 0.55 * ouverte} ${y - h + 30} V${y - 20} L${x - w / 2} ${y} Z`} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} />
  </g>
);

// ── l'haltère, l'écran de montage, le livre géant, le téléphone ──
export const Haltere: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-8} width={220} height={16} rx={8} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={3} {...T} />
    {[-1, 1].map((d) => <g key={d}><rect x={d * 90 - 22} y={-50} width={44} height={100} rx={10} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} /><rect x={d * 128 - 12} y={-34} width={24} height={68} rx={8} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={4} {...T} /></g>)}
  </g>
);
export const EcranMontage: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-170} y={-230} width={340} height={210} rx={14} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <path d="M-20 -20 V20 M-70 20 H30" stroke={COUL.blanc} strokeWidth={4} {...T} />
    <path d="M-30 -170 L20 -135 L-30 -100 Z" fill={COUL.blanc} />
    {[0, 1, 2].map((k) => <rect key={k} x={-140 + 95 * k} y={-70} width={80} height={24} rx={6} fill={[COUL.teal, COUL.gris, COUL.rose][k]} />)}
    <path d={`M${-150 + ((t * 120) % 300)} -82 V-38`} stroke={COUL.rouge} strokeWidth={4} {...T} />
  </g>
);
export const LivreGeant: React.FC<{x: number; y: number; s: number; t: number; ouvert: number}> = ({x, y, s, t, ouvert}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d={`M0 0 L${-230 * ouvert - 20} -30 L${-230 * ouvert - 20} -300 L0 -270 Z`} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
    <path d="M0 0 L250 -30 L250 -300 L0 -270 Z" fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
    {Array.from({length: 6}).map((_, k) => <path key={k} d={`M30 ${-240 + 36 * k} L${220 - 30 * (k % 2)} ${-266 + 36 * k}`} stroke={COUL.gris} strokeWidth={4} {...T} />)}
    {ouvert > 0.5 ? Array.from({length: 6}).map((_, k) => <path key={'g' + k} d={`M-30 ${-240 + 36 * k} L${-200 + 30 * (k % 2)} ${-266 + 36 * k}`} stroke={COUL.gris} strokeWidth={4} {...T} />) : null}
    {t < 0 ? null : null}
  </g>
);
export const Telephone: React.FC<{x: number; y: number; s: number; rot?: number; ecran?: string; lum?: number}> = ({x, y, s, rot = 0, ecran = COUL.teal, lum = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    {lum > 0.01 ? <path d="M-30 -40 L-260 -200 L-260 160 Z" fill={ecran} opacity={0.16 * lum} /> : null}
    <rect x={-34} y={-62} width={68} height={124} rx={12} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <rect x={-25} y={-50} width={50} height={96} rx={6} fill={ecran} opacity={0.9} />
  </g>
);

// ── une bulle (texte) plate ──
export const Bulle: React.FC<{x: number; y: number; s: number; txt: string; w?: number; col?: string; fond?: string; queue?: number}> = ({x, y, s, txt, w = 220, col = COUL.blanc, fond = COUL.noir, queue = -1}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-w / 2} y={-60} width={w} height={110} rx={36} fill={fond} stroke={col} strokeWidth={4} {...T} />
      <path d={`M${queue * 40} 48 L${queue * 70} 100 L${queue * 4} 50`} fill={fond} stroke={col} strokeWidth={4} {...T} />
      <text x={0} y={18} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={54} fill={col}>{txt}</text>
    </g>
  ) : null;

// ── la ville plate, de nuit : toutes les fenêtres éteintes, sauf la sienne ──
export const Ville: React.FC<{x: number; y: number; s: number; allume: number; t: number}> = ({x, y, s, allume, t}) => {
  const imm = [[-760, 520, 300], [-440, 760, 240], [-180, 600, 260], [110, 900, 280], [420, 560, 250], [700, 700, 280]];
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={560} cy={-1150} r={70} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
      <circle cx={590} cy={-1170} r={62} fill={COUL.noir} />
      {imm.map(([bx, h, w], k) => (
        <g key={k}>
          <rect x={bx - w / 2} y={-h} width={w} height={h} fill={COUL.noir} stroke={COUL.gris} strokeWidth={4} {...T} />
          {Array.from({length: Math.floor(h / 110)}).map((_, r) => [0, 1].map((c) => {
            const lui = k === 3 && r === 4 && c === 1;
            return <rect key={`${r}${c}`} x={bx - w / 2 + 40 + c * (w - 130)} y={-h + 50 + 110 * r} width={50} height={60} rx={6} fill={lui && allume > 0.5 ? COUL.or : COUL.grisF} stroke={lui && allume > 0.5 ? COUL.encre : 'none'} strokeWidth={3} {...T} />;
          }))}
        </g>
      ))}
      {allume > 0.5 ? Array.from({length: 10}).map((_, k) => {
        const an = (k / 10) * Math.PI * 2 + t;
        const cx0 = 110 - 140 + 40 + (280 - 130) + 25, cy0 = -900 + 50 + 440 + 30;
        return <path key={k} d={`M${cx0 + Math.cos(an) * 60} ${cy0 + Math.sin(an) * 60} L${cx0 + Math.cos(an) * 90} ${cy0 + Math.sin(an) * 90}`} stroke={COUL.or} strokeWidth={4} {...T} opacity={0.8} />;
      }) : null}
    </g>
  );
};

// ── le miroir ovale (son reflet est dessiné par la scène, à l'intérieur) ──
export const Miroir: React.FC<{x: number; y: number; w: number; h: number; children?: React.ReactNode; id: string}> = ({x, y, w, h, children, id}) => (
  <g>
    <defs><clipPath id={id}><ellipse cx={x} cy={y - h / 2} rx={w / 2 - 14} ry={h / 2 - 14} /></clipPath></defs>
    <ellipse cx={x} cy={y - h / 2} rx={w / 2} ry={h / 2} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
    <ellipse cx={x} cy={y - h / 2} rx={w / 2 - 14} ry={h / 2 - 14} fill="#141820" stroke={COUL.gris} strokeWidth={3} {...T} />
    <g clipPath={`url(#${id})`}>{children}</g>
    <path d={`M${x - w * 0.22} ${y - h * 0.8} l40 -40 M${x - w * 0.16} ${y - h * 0.72} l26 -26`} stroke={COUL.blanc} strokeWidth={4} {...T} opacity={0.5} />
  </g>
);

// ── le bulletin : le 8 barré devient 16 (or), la courbe monte ──
export const Bulletin: React.FC<{x: number; y: number; s: number; p: number}> = ({x, y, s, p}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-200} y={-260} width={400} height={520} rx={16} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
      <text x={-170} y={-200} fontFamily="JB" fontWeight={800} fontSize={36} fill={COUL.encre}>BULLETIN</text>
      {[0, 1, 2].map((k) => <path key={k} d={`M-170 ${-150 + 40 * k} H${80 - 50 * k}`} stroke={COUL.gris} strokeWidth={4} {...T} />)}
      <text x={-90} y={60} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={130} fill={COUL.gris}>8</text>
      {p > 0.15 ? <path d={`M-140 ${-20} L${-140 + 110 * clamp((p - 0.15) / 0.2)} ${-20 + 90 * clamp((p - 0.15) / 0.2)}`} stroke={COUL.rouge} strokeWidth={12} {...T} /> : null}
      {p > 0.4 ? <text x={90} y={60} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={150 * eOut(clamp((p - 0.4) / 0.2))} fill={COUL.or} stroke={COUL.encre} strokeWidth={4} {...T} paintOrder="stroke">16</text> : null}
      <path d="M-170 230 L-90 200 L-20 210 L60 140 L160 90" fill="none" stroke={COUL.or} strokeWidth={8} {...T} pathLength={100} strokeDasharray={`${100 * clamp((p - 0.5) / 0.4)} 100`} />
    </g>
  ) : null;

// ── la fusée (le téléphone qui décolle) ──
export const Fusee: React.FC<{x: number; y: number; s: number; t: number; feu: number}> = ({x, y, s, t, feu}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {feu > 0.01 ? <path d={`M-26 70 Q0 ${170 + 40 * Math.sin(t * 40)} 26 70 Z`} fill={COUL.or} stroke={COUL.encre} strokeWidth={4} {...T} /> : null}
    <path d="M-40 70 L-90 110 L-60 30 Z M40 70 L90 110 L60 30 Z" fill={COUL.rouge} stroke={COUL.encre} strokeWidth={4} {...T} />
    <path d="M-40 70 V-40 Q0 -150 40 -40 V70 Z" fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
    <circle cx={0} cy={-20} r={20} fill={COUL.teal} stroke={COUL.encre} strokeWidth={4} {...T} />
  </g>
);

// ── la vignette d'un effort (pour les miniatures qui fusionnent) ──
export const Vignette: React.FC<{x: number; y: number; s: number; k: number; t: number}> = ({x, y, s, k, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-90} y={-70} width={180} height={140} rx={18} fill={COUL.noir} stroke={COUL.or} strokeWidth={4} {...T} />
      {k % 4 === 0 ? <Haltere x={0} y={0} s={0.5} /> : k % 4 === 1 ? <EcranMontage x={0} y={50} s={0.4} t={t} /> : k % 4 === 2 ? <LivreGeant x={-20} y={60} s={0.35} t={t} ouvert={1} /> : <Reveil x={0} y={0} s={0.42} t={t} affiche="05:59" />}
    </g>
  ) : null;

// ── le feu d'artifice plat ──
export const FeuArtifice: React.FC<{x: number; y: number; t: number; t0: number; col: string; s?: number}> = ({x, y, t, t0, col, s = 1}) => {
  const p = prog(t, t0, 1.0);
  if (p <= 0 || p >= 1) return null;
  const e = eOut(p);
  return (
    <g transform={`translate(${x} ${y + 60 * p * p}) scale(${s})`} opacity={1 - p * p}>
      {Array.from({length: 14}).map((_, k) => {
        const an = (k / 14) * Math.PI * 2;
        return <g key={k}><path d={`M${Math.cos(an) * 30 * e} ${Math.sin(an) * 30 * e} L${Math.cos(an) * 170 * e} ${Math.sin(an) * 170 * e}`} stroke={col} strokeWidth={6} {...T} /><circle cx={Math.cos(an) * 190 * e} cy={Math.sin(an) * 190 * e} r={9} fill={col} /></g>;
      })}
    </g>
  );
};

// ── le champ de commentaire : le curseur clignote, « GO » s'écrit ──
export const ChampCommentaire: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) => {
  if (s <= 0.01) return null;
  const n = t < t0 ? 0 : t < t0 + 0.14 ? 1 : 2;
  const cur = Math.floor(t * 3) % 2 === 0;
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-330} y={-60} width={660} height={120} rx={60} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <circle cx={-262} cy={0} r={34} fill={COUL.grisF} stroke={COUL.blanc} strokeWidth={3} {...T} />
      <text x={-200} y={22} fontFamily="JB" fontWeight={800} fontSize={64} fill={COUL.or}>{'GO'.slice(0, n)}{cur ? '_' : ' '}</text>
      <path d="M250 -26 L300 0 L250 26 Z" fill={n >= 2 ? COUL.or : COUL.gris} />
    </g>
  );
};

// ── la feuille « RÉSOLUTIONS » (gribouillis) ──
export const Feuille: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-110} y={-140} width={220} height={280} rx={10} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} />
    <text x={0} y={-96} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={26} fill={COUL.encre}>RÉSOLUTIONS</text>
    {[0, 1, 2, 3].map((k) => <path key={k} d={`M-86 ${-50 + 46 * k} q30 -14 60 0 t60 0 t40 0`} fill="none" stroke={COUL.gris} strokeWidth={4} {...T} />)}
  </g>
);

// ── le post publié : ses 3 victoires (reflet doré, copie VALIDÉE, 1M vues) ──
export const Post: React.FC<{x: number; y: number; s: number; t: number; likes: number}> = ({x, y, s, t, likes}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-260} y={-420} width={520} height={840} rx={56} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} />
      <rect x={-226} y={-360} width={452} height={600} rx={20} fill="#10141C" stroke={COUL.gris} strokeWidth={3} {...T} />
      {/* 1. le miroir au reflet doré */}
      <g transform="translate(-110 -210)"><ellipse rx={70} ry={100} fill={COUL.noir} stroke={COUL.blanc} strokeWidth={4} {...T} /><circle cy={-30} r={22} fill={COUL.or} stroke={COUL.encre} strokeWidth={3} {...T} /><rect x={-20} y={-6} width={40} height={70} rx={20} fill={COUL.or} stroke={COUL.encre} strokeWidth={3} {...T} /></g>
      {/* 2. la copie VALIDÉE */}
      <g transform="translate(110 -210)"><rect x={-80} y={-100} width={160} height={200} rx={10} fill={COUL.blanc} stroke={COUL.encre} strokeWidth={4} {...T} /><g transform="rotate(-14)"><rect x={-74} y={-22} width={148} height={44} rx={6} fill="none" stroke={COUL.or} strokeWidth={6} {...T} /><text x={0} y={12} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={28} fill={COUL.or}>VALIDÉE</text></g></g>
      {/* 3. le compteur de vues */}
      <g transform="translate(0 80)"><rect x={-180} y={-60} width={360} height={120} rx={20} fill={COUL.noir} stroke={COUL.or} strokeWidth={4} {...T} /><path d="M-130 0 q30 -34 60 0 q-30 34 -60 0 Z" fill="none" stroke={COUL.or} strokeWidth={5} {...T} /><circle cx={-100} cy={0} r={9} fill={COUL.or} /><text x={50} y={24} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={70} fill={COUL.or}>1M</text></g>
      {/* les likes */}
      <g transform="translate(0 330)"><path d="M-20 -14 a18 18 0 0 1 36 0 a18 18 0 0 1 36 0 q0 26 -36 50 q-36 -24 -36 -50 Z" transform="translate(-170 0)" fill={COUL.rose} stroke={COUL.encre} strokeWidth={3} {...T} /><text x={40} y={22} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={62} fill={COUL.blanc}>{Math.round(likes).toLocaleString('fr-FR')}</text></g>
      {t < 0 ? null : null}
    </g>
  ) : null;

// ── un cœur plat (likes qui explosent) ──
export const Coeur: React.FC<{x: number; y: number; s: number; col?: string; op?: number}> = ({x, y, s, col = COUL.rose, op = 1}) =>
  s > 0.01 && op > 0.01 ? (
    <path transform={`translate(${x} ${y}) scale(${s})`} d="M0 30 Q-60 -10 -40 -40 Q-20 -60 0 -36 Q20 -60 40 -40 Q60 -10 0 30 Z" fill={col} stroke={COUL.encre} strokeWidth={3} {...T} opacity={op} />
  ) : null;
