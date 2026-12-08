// ═══════════════════════════════════════════════════════════════════════════
//  TEST DA « SALLE DE CINÉMA » — les objets (ce qu'on voit sur l'écran et dans la salle). Ne vaut que pour cette vidéo.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {staticFile} from 'remotion';
import {FID} from '../../engine/fid';
import {clamp, eBack, eOut, lerp, prog, rnd} from '../../engine/maths';
import {clair, rgb, RGB} from './salle';

const BC = (w = 900) => ({fontFamily: 'BC', fontWeight: w});
const ombreTexte = {filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.6))'};

// ═══ LE COMPTEUR GRAVÉ « 8 » ═══ (métal brossé, biseau, lueur verte qui pulse derrière ; il se fissure en éclairs verts, puis explose)
export const Huit: React.FC<{x: number; y: number; taille: number; t: number; fissure?: number; explose?: number; tremble?: number; lueur?: number}> = ({x, y, taille, t, fissure = 0, explose = 0, tremble = 0, lueur = 1}) => {
  if (explose >= 1) return null;
  const tx = tremble * (Math.sin(t * 71) * 5 + Math.sin(t * 113) * 3), ty = tremble * Math.sin(t * 89) * 4;
  const gid = `huitMetal${FID}`, cid = `huitClip${FID}`, lid = `huitLueur${FID}`;
  const pulse = 0.55 + 0.45 * Math.sin(t * 5.5);
  const fiss = [[-0.05, -0.35, 0.12, -0.05, -0.08, 0.2, 0.1, 0.42], [0.2, -0.3, 0.05, -0.12, 0.22, 0.08], [-0.25, 0.05, -0.05, 0.12, -0.2, 0.3]];
  const morceaux = 9;
  return (
    <g transform={`translate(${x + tx} ${y + ty})`}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#D8DBDF" /><stop offset="0.45" stopColor="#7E838A" /><stop offset="0.55" stopColor="#5A5E64" /><stop offset="1" stopColor="#A9ADB3" />
        </linearGradient>
        <radialGradient id={lid}><stop offset="0" stopColor="#7DFF5A" stopOpacity={0.75} /><stop offset="0.5" stopColor="#3DCC3A" stopOpacity={0.25} /><stop offset="1" stopColor="#3DCC3A" stopOpacity={0} /></radialGradient>
        <clipPath id={cid}><text x={0} y={taille * 0.35} textAnchor="middle" {...BC(900)} fontSize={taille}>8</text></clipPath>
      </defs>
      {/* la lueur verte qui pulse derrière */}
      <ellipse cx={0} cy={0} rx={taille * 0.75} ry={taille * 0.62} fill={`url(#${lid})`} opacity={lueur * (0.5 + 0.5 * pulse) + fissure * 0.4} />
      {explose > 0 ? (
        // l'explosion : les morceaux du 8 partent en tournoyant
        Array.from({length: morceaux}).map((_, k) => {
          const an = (k / morceaux) * Math.PI * 2 + rnd(k) * 0.5, v = taille * (0.6 + 0.8 * rnd(k + 4));
          const e = eOut(explose);
          return (
            <g key={k} transform={`translate(${Math.cos(an) * v * e} ${Math.sin(an) * v * e + 300 * explose * explose}) rotate(${(rnd(k + 9) - 0.5) * 400 * explose})`} opacity={1 - explose}>
              <path d={`M${-taille * 0.08} ${-taille * 0.06} L${taille * 0.1} ${-taille * 0.09} L${taille * 0.06} ${taille * 0.1} L${-taille * 0.09} ${taille * 0.05} Z`} fill={`url(#${gid})`} stroke="#7DFF5A" strokeWidth={2} />
            </g>
          );
        })
      ) : (
        <g>
          <text x={6} y={taille * 0.35 + 10} textAnchor="middle" {...BC(900)} fontSize={taille} fill="#000" opacity={0.6}>8</text>
          <text x={0} y={taille * 0.35} textAnchor="middle" {...BC(900)} fontSize={taille} fill={`url(#${gid})`}>8</text>
          {/* le biseau gravé : un filet intérieur et des stries de métal brossé */}
          <g clipPath={`url(#${cid})`}>
            {Array.from({length: 40}).map((_, k) => <path key={k} d={`M${-taille} ${-taille * 0.6 + k * taille * 0.032} H${taille}`} stroke="#FFFFFF" strokeWidth={1} opacity={0.07} />)}
            {/* les fissures : des éclairs verts qui se ramifient */}
            {fissure > 0 ? fiss.map((f, k) => {
              const pts: string[] = [];
              for (let i = 0; i < f.length; i += 2) pts.push(`${f[i] * taille} ${f[i + 1] * taille}`);
              return (
                <g key={k}>
                  <path d={'M' + pts.join(' L')} fill="none" stroke="#B8FF9A" strokeWidth={10} opacity={0.3 * fissure} pathLength={100} strokeDasharray={`${100 * clamp(fissure * 1.4 - k * 0.2)} 100`} />
                  <path d={'M' + pts.join(' L')} fill="none" stroke="#EFFFE8" strokeWidth={3} pathLength={100} strokeDasharray={`${100 * clamp(fissure * 1.4 - k * 0.2)} 100`} />
                </g>
              );
            }) : null}
          </g>
          <text x={0} y={taille * 0.35} textAnchor="middle" {...BC(900)} fontSize={taille} fill="none" stroke="#E8ECEF" strokeWidth={2} opacity={0.5} />
        </g>
      )}
    </g>
  );
};

// ═══ LE JETON VERT ═══ (la star : halo vert diffus, flammes qui bougent doucement ; il peut trembler, briller, arriver en slam)
export const JetonVert: React.FC<{x: number; y: number; taille: number; t: number; slam?: number; tremble?: number; brille?: number; op?: number; surgit?: boolean}> = ({x, y, taille, t, slam = 1, tremble = 0, brille = 0, op = 1, surgit = false}) => {
  if (op <= 0.01 || slam <= 0) return null;
  const s = surgit ? 0.15 + 0.85 * eBack(clamp(slam)) : lerp(2.2, 1, eBack(clamp(slam)));
  const tx = tremble * (Math.sin(t * 77) * 7 + Math.sin(t * 131) * 4), ty = tremble * Math.sin(t * 97) * 6;
  const hid = `jetonHalo${FID}`;
  const flamme = (k: number) => {
    const an = -Math.PI / 2 + (k - 3.5) * 0.36, r0 = taille * 0.47;
    const hgt = taille * (0.1 + 0.07 * Math.sin(t * 7 + k * 1.9) + 0.2 * brille);
    const bx = Math.cos(an) * r0, by = Math.sin(an) * r0, ox = Math.cos(an), oy = Math.sin(an);
    const px = -oy, py = ox, lw = taille * 0.035;
    const tipx = bx + ox * hgt + px * Math.sin(t * 9 + k) * taille * 0.02, tipy = by + oy * hgt + py * Math.sin(t * 9 + k) * taille * 0.02;
    return <path key={k} d={`M${bx + px * lw} ${by + py * lw} Q${bx + ox * hgt * 0.5 + px * lw * 1.4} ${by + oy * hgt * 0.5 + py * lw * 1.4} ${tipx} ${tipy} Q${bx + ox * hgt * 0.5 - px * lw * 1.4} ${by + oy * hgt * 0.5 - py * lw * 1.4} ${bx - px * lw} ${by - py * lw} Z`} fill="#9DFF6E" opacity={0.55 + 0.3 * Math.sin(t * 11 + k)} />;
  };
  return (
    <g transform={`translate(${x + tx} ${y + ty}) scale(${s})`} opacity={op}>
      <defs><radialGradient id={hid}><stop offset="0" stopColor="#7DFF5A" stopOpacity={0.55 + 0.3 * brille} /><stop offset="0.45" stopColor="#4BE03A" stopOpacity={0.22 + 0.2 * brille} /><stop offset="1" stopColor="#4BE03A" stopOpacity={0} /></radialGradient></defs>
      <circle r={taille * (0.95 + 0.25 * brille) * (1 + 0.04 * Math.sin(t * 4))} fill={`url(#${hid})`} />
      <g>{Array.from({length: 8}).map((_, k) => flamme(k))}</g>
      <image href={staticFile('doomsday/jeton_vert.png')} x={-taille / 2} y={-taille * 0.447} width={taille} height={taille * 0.894} />
      {brille > 0.01 ? <circle r={taille * 0.52} fill="none" stroke="#DFFFD0" strokeWidth={4} opacity={0.6 * brille} /> : null}
    </g>
  );
};

// ═══ L'ANCIEN JETON DORÉ ═══ (hook et boucle) : il brille doucement ; il tremble et des fissures vertes lumineuses le
//     traversent ; puis il explose en éclats dorés (le jeton se découpe en morceaux qui partent en tournoyant).
const RAT_DORE = 1232 / 1186;
export const JetonDore: React.FC<{x: number; y: number; taille: number; t: number; tremble?: number; fissure?: number; explose?: number}> = ({x, y, taille, t, tremble = 0, fissure = 0, explose = 0}) => {
  if (explose >= 1) return null;
  const W = taille, H = taille * RAT_DORE, R = taille * 0.4;
  const tx = tremble * (Math.sin(t * 71) * 6 + Math.sin(t * 113) * 3), ty = tremble * Math.sin(t * 89) * 5;
  const hid = `doreHalo${FID}`, did = `doreDisque${FID}`;
  const img = <image href={staticFile('jeton.png')} x={-W / 2} y={-H / 2} width={W} height={H} />;
  if (explose > 0) {
    const N = 11, e = eOut(explose);
    const angles = Array.from({length: N + 1}).map((_, k) => (k / N) * Math.PI * 2 + (k < N ? (rnd(k + 3) - 0.5) * 0.3 : 0));
    return (
      <g transform={`translate(${x} ${y})`}>
        {Array.from({length: N}).map((_, k) => {
          const a0 = angles[k], a1 = angles[k + 1], am = (a0 + a1) / 2, rr = W * 0.75;
          const d = `M0 0 L${Math.cos(a0) * rr} ${Math.sin(a0) * rr} L${Math.cos(am) * rr * 0.9 + (rnd(k) - 0.5) * 30} ${Math.sin(am) * rr * 0.9} L${Math.cos(a1) * rr} ${Math.sin(a1) * rr} Z`;
          const v = W * (1.1 + 0.8 * rnd(k + 9));
          return (
            <g key={k} transform={`translate(${Math.cos(am) * v * e} ${Math.sin(am) * v * e + 500 * explose * explose}) rotate(${(rnd(k + 5) - 0.5) * 420 * explose})`} opacity={1 - Math.pow(explose, 1.6)}>
              <defs><clipPath id={`doreMorceau${k}${FID}`}><path d={d} /></clipPath></defs>
              <g clipPath={`url(#doreMorceau${k}${FID})`}>{img}</g>
              <path d={d} fill="none" stroke="#FFE9A8" strokeWidth={2} opacity={0.7} />
            </g>
          );
        })}
        {/* les éclats dorés */}
        {Array.from({length: 18}).map((_, k) => {
          const an = rnd(k + 40) * Math.PI * 2, v = W * (1.2 + 1.4 * rnd(k + 41));
          return <path key={'e' + k} d="M-9 -5 L8 -8 L10 6 L-6 9 Z" fill="#F3C14A" stroke="#7A5A10" strokeWidth={1} transform={`translate(${Math.cos(an) * v * e} ${Math.sin(an) * v * e + 400 * explose * explose}) rotate(${600 * explose * (rnd(k) - 0.5)}) scale(${1 + rnd(k + 2)})`} opacity={1 - explose} />;
        })}
      </g>
    );
  }
  const balayage = ((t % 2.6) / 2.6) * 2.2 - 1.1;
  const fiss = [[0.02, 0.0, 0.2, -0.22, 0.31, -0.3, 0.42, -0.5], [0.0, 0.02, -0.18, 0.2, -0.36, 0.24, -0.5, 0.42], [0.03, 0.01, 0.26, 0.16, 0.5, 0.1], [-0.02, -0.02, -0.24, -0.18, -0.44, -0.12, -0.55, -0.3], [0.0, 0.0, 0.04, 0.3, 0.16, 0.48]];
  return (
    <g transform={`translate(${x + tx} ${y + ty})`}>
      <defs>
        <radialGradient id={hid}><stop offset="0" stopColor="#F3C14A" stopOpacity={0.55} /><stop offset="0.5" stopColor="#E8B84A" stopOpacity={0.2} /><stop offset="1" stopColor="#E8B84A" stopOpacity={0} /></radialGradient>
        <clipPath id={did}><circle r={R * 1.25} /></clipPath>
      </defs>
      {/* il brille doucement : un halo doré qui respire, un reflet qui glisse */}
      <circle r={W * 0.85} fill={`url(#${hid})`} opacity={(0.55 + 0.25 * Math.sin(t * 2.4)) * (1 - 0.5 * fissure)} />
      {img}
      <g clipPath={`url(#${did})`}>
        <rect x={balayage * W - W * 0.08} y={-H} width={W * 0.16} height={H * 2} fill="#FFFFFF" opacity={0.28} transform="rotate(24)" />
        {/* les fissures vertes lumineuses */}
        {fissure > 0 ? fiss.map((fz, k) => {
          const pts: string[] = [];
          for (let i = 0; i < fz.length; i += 2) pts.push(`${fz[i] * W} ${fz[i + 1] * W}`);
          const p = clamp(fissure * 1.6 - k * 0.15);
          return (
            <g key={k}>
              <path d={'M' + pts.join(' L')} fill="none" stroke="#7DFF5A" strokeWidth={14} opacity={0.35 * p} pathLength={100} strokeDasharray={`${100 * p} 100`} />
              <path d={'M' + pts.join(' L')} fill="none" stroke="#EFFFE8" strokeWidth={4} pathLength={100} strokeDasharray={`${100 * p} 100`} />
            </g>
          );
        }) : null}
      </g>
      {fissure > 0 ? <circle r={R * 0.3} fill="#7DFF5A" opacity={0.25 * fissure * (0.6 + 0.4 * Math.sin(t * 20))} style={{mixBlendMode: 'screen'}} /> : null}
    </g>
  );
};

// ═══ LE « 90 % » ROUGE ═══ et la foule grise qui tombe dans le piège
export const Nonante: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`} style={ombreTexte}>
    <text x={0} y={70} textAnchor="middle" {...BC(900)} fontSize={260} fill="#FF3A3A" stroke="#5A0000" strokeWidth={3}>90 %</text>
  </g>
));
export const PiegeFoule: React.FC<{x: number; y: number; t: number; t0: number}> = ({x, y, t, t0}) => {
  const a = t - t0;
  if (a < 0) return null;
  const ouvre = clamp((a - 0.25) / 0.12);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-420 0 H420" stroke="#55555E" strokeWidth={6} />
      {/* la trappe qui s'ouvre */}
      <rect x={-200} y={-4} width={400} height={300} fill="#000" opacity={ouvre} />
      <path d={`M-200 0 L${-200 + 170 * Math.cos(ouvre * 1.4)} ${170 * Math.sin(ouvre * 1.4)}`} stroke="#77777F" strokeWidth={8} />
      <path d={`M200 0 L${200 - 170 * Math.cos(ouvre * 1.4)} ${170 * Math.sin(ouvre * 1.4)}`} stroke="#77777F" strokeWidth={8} />
      {Array.from({length: 9}).map((_, k) => {
        const x0 = -380 + k * 95, marche = Math.min(a, 0.3) * 260;
        const xx = x0 + marche;
        const dedans = xx > -200 && xx < 200 && ouvre > 0.5;
        const tombe = dedans ? Math.max(0, a - 0.32 - k * 0.02) : 0;
        const yy = -2 + 1400 * tombe * tombe;
        if (yy > 320) return null;
        return (
          <g key={k} transform={`translate(${xx} ${yy}) rotate(${dedans ? 120 * tombe * (k % 2 ? 1 : -1) : 0})`}>
            <circle cx={0} cy={-88} r={15} fill="#8A8A92" />
            <path d="M0 -70 V-30 M0 -30 L-12 0 M0 -30 L12 0 M0 -60 L-14 -40 M0 -60 L14 -40" stroke="#8A8A92" strokeWidth={9} strokeLinecap="round" />
          </g>
        );
      })}
    </g>
  );
};

// ═══ LE CALENDRIER À DEUX PAGES ═══ (« SOIR 1 », « SOIR 2 », une coche sur chacune)
export const Calendrier2: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d, i) => {
      const coche = eOut(prog(t, t0 + 0.25 + 0.35 * i, 0.25));
      return (
        <g key={d} transform={`translate(${d * 165} 0) rotate(${d * 3})`}>
          <rect x={-140} y={-170} width={280} height={340} rx={14} fill="#F2EDE2" stroke="#1A1A1A" strokeWidth={3} />
          <rect x={-140} y={-170} width={280} height={86} rx={14} fill="#D8343A" />
          {[-80, -30, 20, 70].map((xx) => <circle key={xx} cx={xx} cy={-170} r={9} fill="#2A2A2A" />)}
          <text x={0} y={-112} textAnchor="middle" {...BC(800)} fontSize={44} fill="#FFF">SOIR {i + 1}</text>
          <text x={0} y={30} textAnchor="middle" {...BC(900)} fontSize={120} fill="#1A1A1A">{i ? 'ENDG.' : 'INF. W.'}</text>
          {coche > 0 ? <path d="M-80 90 L-20 140 L90 30" fill="none" stroke="#1FA34A" strokeWidth={26} strokeLinecap="round" strokeLinejoin="round" pathLength={100} strokeDasharray={`${100 * coche} 100`} /> : null}
        </g>
      );
    })}
  </g>
));

// ═══ L'HORLOGE MURALE ═══ (les aiguilles tournent à toute vitesse)
export const Horloge: React.FC<{x: number; y: number; s: number; t: number; vite: number; col: RGB}> = ({x, y, s, t, vite, col}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle r={150} fill="#ECE7DA" stroke="#1A1A1A" strokeWidth={10} />
    <circle r={150} fill="none" stroke={rgb(col, 0.6)} strokeWidth={3} />
    {Array.from({length: 60}).map((_, k) => { const a = (k / 60) * Math.PI * 2; const L = k % 5 ? 10 : 22; return <path key={k} d={`M${Math.cos(a) * 132} ${Math.sin(a) * 132} L${Math.cos(a) * (132 - L)} ${Math.sin(a) * (132 - L)}`} stroke="#1A1A1A" strokeWidth={k % 5 ? 2 : 5} />; })}
    {[12, 3, 6, 9].map((n, k) => { const a = (k / 4) * Math.PI * 2 - Math.PI / 2; return <text key={n} x={Math.cos(a) * 92} y={Math.sin(a) * 92 + 16} textAnchor="middle" {...BC(800)} fontSize={44} fill="#1A1A1A">{n}</text>; })}
    <g transform={`rotate(${t * 360 * 0.4 * vite + 40})`}><path d="M0 12 V-70" stroke="#1A1A1A" strokeWidth={12} strokeLinecap="round" /></g>
    <g transform={`rotate(${t * 360 * 4.8 * vite + 200})`}><path d="M0 16 V-112" stroke="#1A1A1A" strokeWidth={7} strokeLinecap="round" /></g>
    <circle r={11} fill="#D8343A" />
    {/* les traits de vitesse autour */}
    {vite > 0.5 ? [0, 1, 2].map((k) => <path key={k} d={`M${170 + 14 * k} ${-60 + 50 * k} q20 10 0 30`} fill="none" stroke="#ECE7DA" strokeWidth={4} opacity={0.6} />) : null}
  </g>
));

// ═══ L'AVALANCHE DE BOUFFE ═══ (chips, parts de pizza, canettes) qui tombe sur les fauteuils et ensevelit un personnage
const Chips: React.FC = () => <g><path d="M-38 -55 L38 -55 L44 50 L-44 50 Z" fill="#E8B020" stroke="#1A1A1A" strokeWidth={3} /><path d="M-38 -55 l6 -10 h64 l6 10" fill="#C88A10" stroke="#1A1A1A" strokeWidth={3} /><circle cx={0} cy={0} r={18} fill="#D8343A" /><text x={0} y={7} textAnchor="middle" {...BC(900)} fontSize={18} fill="#FFF">CHIPS</text></g>;
const Pizza: React.FC = () => <g><path d="M0 -60 L52 40 Q0 58 -52 40 Z" fill="#F2B54A" stroke="#1A1A1A" strokeWidth={3} /><path d="M-52 40 Q0 58 52 40" fill="none" stroke="#B8721E" strokeWidth={12} /><circle cx={-10} cy={0} r={9} fill="#C0272D" /><circle cx={14} cy={20} r={8} fill="#C0272D" /><circle cx={2} cy={-28} r={6} fill="#C0272D" /></g>;
const Canette: React.FC<{c: string}> = ({c}) => <g><rect x={-24} y={-48} width={48} height={96} rx={10} fill={c} stroke="#1A1A1A" strokeWidth={3} /><rect x={-24} y={-48} width={48} height={14} rx={6} fill="#B9BDC2" stroke="#1A1A1A" strokeWidth={2} /><path d="M-14 -20 V30" stroke="#FFF" strokeWidth={4} opacity={0.5} /></g>;
export const Avalanche: React.FC<{x: number; sol: number; t: number; t0: number; n?: number}> = ({x, sol, t, t0, n = 26}) => {
  const a = t - t0;
  if (a < 0) return null;
  return (
    <g>
      {Array.from({length: n}).map((_, k) => {
        const td = 0.035 * k, b = a - td;
        if (b < 0) return null;
        const x0 = x + (rnd(k + 1) - 0.5) * 760, cible = sol - 40 - 120 * Math.floor(k / 8) - 30 * rnd(k + 7);
        const yy = Math.min(cible, -1400 + 4200 * b * b);
        const pose = yy >= cible;
        const rot = pose ? (rnd(k + 3) - 0.5) * 70 : b * 600 * (rnd(k + 5) - 0.5);
        const genre = k % 3;
        return <g key={k} transform={`translate(${x0} ${yy}) rotate(${rot}) scale(${0.9 + 0.3 * rnd(k + 2)})`}>{genre === 0 ? <Chips /> : genre === 1 ? <Pizza /> : <Canette c={['#C0272D', '#1F6FD8', '#1FA34A'][k % 3]} />}</g>;
      })}
    </g>
  );
};

// ═══ LA SILHOUETTE COUPÉE EN DEUX ═══ et l'énorme « ??? »
export const SilhouetteCoupee: React.FC<{x: number; y: number; s: number; t: number; coupe: number}> = ({x, y, s, t, coupe}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {[-1, 1].map((d) => (
      <g key={d} transform={`translate(${d * 40 * coupe} ${d * 24 * coupe}) rotate(${d * 6 * coupe})`}>
        <defs><clipPath id={`moitie${d}${FID}`}><rect x={d < 0 ? -300 : 0} y={-400} width={300} height={800} /></clipPath></defs>
        <g clipPath={`url(#moitie${d}${FID})`}>
          <circle cx={0} cy={-170} r={70} fill="#2A2A30" stroke="#DDE" strokeWidth={4} />
          <path d="M-110 200 Q-110 -60 0 -80 Q110 -60 110 200 Z" fill="#2A2A30" stroke="#DDE" strokeWidth={4} />
        </g>
      </g>
    ))}
    <path d="M0 -300 V260" stroke="#FFF" strokeWidth={4} strokeDasharray="14 12" opacity={coupe} />
    <text x={0} y={-10} textAnchor="middle" {...BC(900)} fontSize={260} fill="#FFF" opacity={clamp(coupe * 1.5)} transform={`scale(${lerp(1.6, 1, eBack(clamp(coupe)))})`} style={ombreTexte}>???</text>
    {[0, 1, 2].map((k) => <text key={k} x={Math.cos(t * 2 + k * 2.1) * 260} y={Math.sin(t * 2 + k * 2.1) * 90 - 200} textAnchor="middle" {...BC(900)} fontSize={60} fill="#FFF" opacity={0.6 * coupe}>?</text>)}
  </g>
));

// ═══ LES SILHOUETTES DES X-MEN (dessins originaux) ═══ : un casque, un fauteuil, une silhouette bleue qui change de forme ; champ magnétique
export const XMenSil: React.FC<{x: number; y: number; s: number; t: number; casque: number; fauteuil: number; bleue: number; champ: number}> = ({x, y, s, t, casque, fauteuil, bleue, champ}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* le champ magnétique : de fines lignes de force qui ondulent */}
    {champ > 0.01 ? Array.from({length: 7}).map((_, k) => {
      const r = 120 + 40 * k;
      return <ellipse key={k} cx={-260} cy={-60} rx={r * 1.3} ry={r * 0.55} fill="none" stroke="#9FD0FF" strokeWidth={2} opacity={champ * (0.5 - 0.05 * k) * (0.6 + 0.4 * Math.sin(t * 5 - k))} transform={`rotate(${12 * Math.sin(t * 1.5 + k)} -260 -60)`} />;
    }) : null}
    {/* 1. la silhouette au casque (cape) */}
    <g opacity={casque} transform={`translate(-260 0) scale(${lerp(0.6, 1, eBack(clamp(casque)))})`}>
      <path d="M-120 200 Q-130 -40 0 -60 Q130 -40 120 200 Z" fill="#1A1A22" stroke="#CFE4FF" strokeWidth={3} />
      <path d="M-70 -110 Q-70 -200 0 -205 Q70 -200 70 -110 L60 -70 Q0 -50 -60 -70 Z" fill="#2C2C38" stroke="#CFE4FF" strokeWidth={3} />
      <path d="M-40 -120 Q0 -150 40 -120 L36 -95 Q0 -88 -36 -95 Z" fill="#000" />
      <path d="M-70 -150 L-96 -170 M70 -150 L96 -170" stroke="#CFE4FF" strokeWidth={6} strokeLinecap="round" />
    </g>
    {/* 2. la silhouette en fauteuil roulant */}
    <g opacity={fauteuil} transform={`translate(20 20) scale(${lerp(0.6, 1, eBack(clamp(fauteuil)))})`}>
      <circle cx={0} cy={-150} r={44} fill="#1A1A22" stroke="#CFE4FF" strokeWidth={3} />
      <path d="M-50 -100 Q0 -112 50 -100 L56 40 H-56 Z" fill="#1A1A22" stroke="#CFE4FF" strokeWidth={3} />
      <circle cx={-10} cy={110} r={88} fill="none" stroke="#CFE4FF" strokeWidth={8} />
      {Array.from({length: 8}).map((_, k) => { const a = (k / 8) * Math.PI * 2 + t * 0.5; return <path key={k} d={`M-10 110 L${-10 + Math.cos(a) * 84} ${110 + Math.sin(a) * 84}`} stroke="#CFE4FF" strokeWidth={2} opacity={0.6} />; })}
      <path d="M50 -10 H110 V40" fill="none" stroke="#CFE4FF" strokeWidth={8} strokeLinecap="round" />
    </g>
    {/* 3. la silhouette bleue qui change de forme */}
    <g opacity={bleue} transform={`translate(280 0) scale(${lerp(0.6, 1, eBack(clamp(bleue)))})`}>
      {(() => {
        const m = 0.5 + 0.5 * Math.sin(t * 3.2);
        const hx = lerp(44, 58, m), bw = lerp(96, 130, 1 - m);
        return (
          <g>
            <ellipse cx={0} cy={-150} rx={hx} ry={lerp(52, 44, m)} fill="#2F6BFF" stroke="#BFD6FF" strokeWidth={3} />
            <path d={`M${-bw} 200 Q${-bw - 20 * m} -40 0 -100 Q${bw + 20 * m} -40 ${bw} 200 Z`} fill="#2F6BFF" stroke="#BFD6FF" strokeWidth={3} />
            {Array.from({length: 9}).map((_, k) => <circle key={k} cx={(rnd(k) - 0.5) * 150} cy={(rnd(k + 5) - 0.5) * 260} r={6 + 6 * rnd(k + 2)} fill="#9CC0FF" opacity={0.35 + 0.35 * Math.sin(t * 4 + k)} />)}
            <ellipse cx={-16} cy={-155} rx={7} ry={5} fill="#FFD84A" /><ellipse cx={16} cy={-155} rx={7} ry={5} fill="#FFD84A" />
          </g>
        );
      })()}
    </g>
  </g>
));

// ═══ LE SABLIER LUMINEUX ET LES BRANCHES DU TEMPS ═══
export const Branches: React.FC<{x: number; y: number; s: number; t: number; p: number; col: RGB}> = ({x, y, s, t, p, col}) => {
  if (s <= 0.01 || p <= 0) return null;
  const segs: string[] = [];
  const pousse = (x0: number, y0: number, a: number, L: number, prof: number, g: number) => {
    const x1 = x0 + Math.cos(a) * L, y1 = y0 + Math.sin(a) * L;
    segs.push(`M${x0.toFixed(1)} ${y0.toFixed(1)} L${x1.toFixed(1)} ${y1.toFixed(1)}`);
    if (prof < 4) { pousse(x1, y1, a - 0.45 - 0.2 * rnd(g), L * 0.72, prof + 1, g * 2 + 1); pousse(x1, y1, a + 0.35 + 0.25 * rnd(g + 3), L * 0.7, prof + 1, g * 2 + 2); }
  };
  pousse(-600, 0, 0, 260, 0, 1);
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      {segs.map((d, k) => <path key={k} d={d} stroke={rgb(clair(col, 0.4))} strokeWidth={k < 3 ? 6 : 3} fill="none" pathLength={100} strokeDasharray={`${100 * clamp(p * 2.2 - Math.log2(k + 1) * 0.35)} 100`} opacity={0.85} />)}
      {segs.map((d, k) => (k % 3 === 0 ? <circle key={'n' + k} cx={Number(d.split(' ')[2].slice(1))} cy={Number(d.split(' ')[3])} r={6 + 3 * Math.sin(t * 6 + k)} fill={rgb(clair(col, 0.7))} opacity={clamp(p * 2 - 0.5)} /> : null))}
    </g>
  );
};
export const Sablier: React.FC<{x: number; y: number; s: number; t: number; col: RGB}> = ({x, y, s, t, col}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s}) rotate(${6 * Math.sin(t * 1.3)})`}>
    <circle r={210} fill={rgb(col, 0.18)} />
    <rect x={-120} y={-190} width={240} height={24} rx={8} fill="#C9A46A" stroke="#1A1A1A" strokeWidth={3} />
    <rect x={-120} y={166} width={240} height={24} rx={8} fill="#C9A46A" stroke="#1A1A1A" strokeWidth={3} />
    <path d="M-90 -166 Q-90 -40 -8 0 Q-90 40 -90 166 H90 Q90 40 8 0 Q90 -40 90 -166 Z" fill={rgb(clair(col, 0.75), 0.25)} stroke={rgb(clair(col, 0.6))} strokeWidth={4} />
    <path d={`M-70 ${-150 + 60 * ((t * 0.2) % 1)} Q0 -20 70 ${-150 + 60 * ((t * 0.2) % 1)} Q0 -10 -70 ${-150 + 60 * ((t * 0.2) % 1)} Z`} fill={rgb(clair(col, 0.5))} />
    <path d="M0 0 V150" stroke={rgb(clair(col, 0.6))} strokeWidth={4} strokeDasharray="6 8" strokeDashoffset={-t * 120} />
    <path d="M-76 160 Q0 100 76 160 Z" fill={rgb(clair(col, 0.5))} />
  </g>
));

// ═══ LE BUS ET LA SILHOUETTE À CORNES QUI GESTICULE ═══ (gag rapide)
export const BusCornu: React.FC<{x: number; y: number; s: number; t: number; col: RGB}> = ({x, y, s, t, col}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    {/* l'intérieur du bus : fenêtres, barres de maintien */}
    <rect x={-440} y={-240} width={880} height={430} rx={30} fill="#1C2230" stroke="#AFC0D8" strokeWidth={4} />
    {[-300, -100, 100, 300].map((xx) => <rect key={xx} x={xx - 80} y={-210} width={160} height={120} rx={10} fill={rgb(col, 0.35)} stroke="#AFC0D8" strokeWidth={3} />)}
    <path d="M-440 -60 H440" stroke="#AFC0D8" strokeWidth={6} />
    {[-220, 220].map((xx) => <path key={xx} d={`M${xx} -60 V180`} stroke="#AFC0D8" strokeWidth={6} />)}
    {/* la silhouette à cornes, bras en l'air */}
    {(() => {
      const g = Math.sin(t * 9), g2 = Math.sin(t * 11 + 1);
      return (
        <g transform={`translate(0 ${120 + 6 * Math.abs(g)})`}>
          <path d="M-60 0 Q-60 -170 0 -180 Q60 -170 60 0 Z" fill="#0E0E14" stroke={rgb(clair(col, 0.5))} strokeWidth={3} />
          <circle cx={0} cy={-220} r={44} fill="#0E0E14" stroke={rgb(clair(col, 0.5))} strokeWidth={3} />
          <path d="M-30 -255 Q-70 -320 -40 -360 Q-30 -300 -10 -262 M30 -255 Q70 -320 40 -360 Q30 -300 10 -262" fill="#C9A46A" stroke="#1A1A1A" strokeWidth={3} />
          <path d={`M-50 -150 L${-130 + 20 * g} ${-250 - 40 * g}`} stroke="#0E0E14" strokeWidth={22} strokeLinecap="round" />
          <path d={`M50 -150 L${130 + 20 * g2} ${-250 + 40 * g2}`} stroke="#0E0E14" strokeWidth={22} strokeLinecap="round" />
          <path d={`M-50 -150 L${-130 + 20 * g} ${-250 - 40 * g} M50 -150 L${130 + 20 * g2} ${-250 + 40 * g2}`} stroke={rgb(clair(col, 0.5))} strokeWidth={3} fill="none" opacity={0.7} />
        </g>
      );
    })()}
  </g>
));

// ═══ LE LIVRE DE MATHS ═══ (il se cache derrière)
export const LivreMaths: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-130} y={-170} width={260} height={340} rx={10} fill="#1F4FB8" stroke="#0A1A40" strokeWidth={5} />
    <rect x={-112} y={-150} width={224} height={300} rx={6} fill="none" stroke="#9FC0FF" strokeWidth={2} />
    <text x={0} y={-60} textAnchor="middle" {...BC(900)} fontSize={72} fill="#FFFFFF">MATHS</text>
    <text x={0} y={20} textAnchor="middle" {...BC(500)} fontSize={44} fill="#CFE0FF">x² + y² = r²</text>
    <text x={0} y={80} textAnchor="middle" {...BC(500)} fontSize={36} fill="#CFE0FF">∫ f(x) dx</text>
    <text x={0} y={130} textAnchor="middle" {...BC(800)} fontSize={30} fill="#9FC0FF">TERMINALE</text>
  </g>
));

// ═══ LE TÉLÉPHONE GÉANT ═══ (lune « ne pas déranger », notifications barrées une à une, bulle « CLASSE » en silencieux)
export const TelephoneGeant: React.FC<{x: number; y: number; s: number; t: number; lune: number; barres: number[]; classe: number}> = ({x, y, s, t, lune, barres, classe}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-380} width={380} height={760} rx={56} fill="#111317" stroke="#C8CCD2" strokeWidth={6} />
    <rect x={-172} y={-362} width={344} height={724} rx={44} fill="#1A1D24" />
    <rect x={-50} y={-350} width={100} height={26} rx={13} fill="#000" />
    {/* la lune « ne pas déranger » */}
    <g transform="translate(0 -230)">
      <circle r={62} fill={lune > 0.5 ? '#5B3FD8' : '#2A2D36'} />
      <path d="M14 -40 A44 44 0 1 0 30 30 A34 34 0 1 1 14 -40 Z" fill={lune > 0.5 ? '#FFFFFF' : '#5A5F6A'} />
      {lune > 0.5 ? <circle r={62 + 20 * (1 - clamp((lune - 0.5) * 2))} fill="none" stroke="#B8A8FF" strokeWidth={4} opacity={1 - clamp((lune - 0.5) * 2)} /> : null}
      <text x={0} y={100} textAnchor="middle" {...BC(800)} fontSize={30} fill="#E8EAF0">NE PAS DÉRANGER</text>
    </g>
    {/* les notifications, barrées une à une */}
    {['@KEVIN', 'SNAP', 'INSTA'].map((n, k) => (
      <g key={n} transform={`translate(0 ${-40 + k * 92})`}>
        <rect x={-150} y={-36} width={300} height={72} rx={16} fill="#2A2E38" />
        <circle cx={-110} cy={0} r={20} fill={['#1FA34A', '#FFD400', '#E0407A'][k]} />
        <text x={-76} y={12} {...BC(800)} fontSize={32} fill="#E8EAF0">{n} : spoil ?</text>
        {barres[k] > 0 ? <path d="M-160 0 H160" stroke="#FF3A3A" strokeWidth={10} strokeLinecap="round" pathLength={100} strokeDasharray={`${100 * barres[k]} 100`} /> : null}
      </g>
    ))}
    {/* la bulle « CLASSE » qui passe en silencieux */}
    {classe > 0.01 ? (
      <g transform={`translate(0 280) scale(${lerp(0.5, 1, eBack(clamp(classe)))})`}>
        <rect x={-130} y={-40} width={260} height={80} rx={40} fill="#3A86FF" />
        <text x={-30} y={14} textAnchor="middle" {...BC(900)} fontSize={40} fill="#FFFFFF">CLASSE</text>
        <g transform="translate(80 0)">
          <path d="M-14 -18 Q-14 -30 0 -30 Q14 -30 14 -18 V6 L20 14 H-20 L-14 6 Z" fill="#FFFFFF" />
          <path d="M-24 -28 L24 22" stroke="#FF3A3A" strokeWidth={6} strokeLinecap="round" />
        </g>
      </g>
    ) : null}
  </g>
));

// ═══ L'ÉNORME « 4 » ET LE CADENAS QUI SE DÉFAIT ═══
export const QuatreCadenas: React.FC<{x: number; y: number; s: number; ouvre: number}> = ({x, y, s, ouvre}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <text x={-60} y={150} textAnchor="middle" {...BC(900)} fontSize={520} fill="#FFFFFF" style={ombreTexte}>4</text>
    <g transform={`translate(190 90) rotate(${-10 * ouvre})`}>
      <path d={`M-46 0 V-70 Q-46 -120 0 -120 Q46 -120 46 -70 V${-10 - 60 * ouvre}`} fill="none" stroke="#C8CCD2" strokeWidth={18} strokeLinecap="round" transform={`translate(0 ${-40 * ouvre})`} />
      <rect x={-72} y={-10} width={144} height={120} rx={16} fill="#E8B020" stroke="#1A1A1A" strokeWidth={4} />
      <circle cx={0} cy={44} r={14} fill="#1A1A1A" /><rect x={-5} y={44} width={10} height={36} fill="#1A1A1A" />
    </g>
  </g>
));

// ═══ LE BOUTON « S'ABONNER » ET L'ICÔNE PARTAGE ═══
export const BoutonAbonner: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.06 * Math.sin(t * 8))})`}>
    <rect x={-190} y={-56} width={380} height={112} rx={56} fill="#FE2C55" />
    <rect x={-190} y={-56} width={380} height={112} rx={56} fill="none" stroke="#FFFFFF" strokeWidth={4} opacity={0.5} />
    <text x={0} y={20} textAnchor="middle" {...BC(900)} fontSize={60} fill="#FFFFFF">S'ABONNER</text>
  </g>
));
export const IconePartage: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) scale(${s * (1 + 0.08 * Math.sin(t * 8))})`}>
    <circle r={80} fill="#FFFFFF" opacity={0.12} />
    <path d="M-40 40 Q-40 -20 30 -24 V-56 L80 0 L30 54 V22 Q-14 20 -40 40 Z" fill="#FFFFFF" />
  </g>
));

// ═══ L'EXPLOSION VERTE ═══ (flash blanc très bref au centre, halo vert diffus qui s'étend et s'estompe, anneaux fins, éclats)
export const ExplosionVerte: React.FC<{x: number; y: number; t: number; t0: number; echelle?: number}> = ({x, y, t, t0, echelle = 1}) => {
  const a = t - t0;
  if (a < 0 || a > 1.6) return null;
  const halo = clamp(a / 0.25) * (1 - clamp((a - 0.5) / 1.1));
  const hid = `explHalo${FID}`;
  return (
    <g transform={`translate(${x} ${y}) scale(${echelle})`}>
      <defs><radialGradient id={hid}><stop offset="0" stopColor="#E9FFE0" stopOpacity={0.9} /><stop offset="0.25" stopColor="#7DFF5A" stopOpacity={0.55} /><stop offset="0.6" stopColor="#3DCC3A" stopOpacity={0.18} /><stop offset="1" stopColor="#3DCC3A" stopOpacity={0} /></radialGradient></defs>
      <circle r={300 + 1300 * eOut(clamp(a / 0.9))} fill={`url(#${hid})`} opacity={halo} />
      {a < 0.08 ? <circle r={180 + 1500 * a} fill="#FFFFFF" opacity={0.85 * (1 - a / 0.08)} /> : null}
      {[0, 1, 2].map((k) => {
        const p = prog(a, 0.04 + 0.1 * k, 0.9);
        return p > 0 && p < 1 ? <circle key={k} r={120 + 1500 * eOut(p)} fill="none" stroke={k === 1 ? '#7DFF5A' : '#E9FFE0'} strokeWidth={k ? 2 : 4} opacity={0.75 * (1 - p)} /> : null;
      })}
      {Array.from({length: 22}).map((_, k) => {
        const an = (k / 22) * Math.PI * 2 + rnd(k) * 0.3, v = 900 + 900 * rnd(k + 5), p = clamp(a / 1.2);
        return <path key={'e' + k} d={`M${Math.cos(an) * v * eOut(p)} ${Math.sin(an) * v * eOut(p)} l${Math.cos(an) * 40} ${Math.sin(an) * 40}`} stroke="#B8FF9A" strokeWidth={5} strokeLinecap="round" opacity={1 - p} />;
      })}
    </g>
  );
};

// ═══ LES POINTS D'INTERROGATION QUI TOURNENT ═══
export const QuestionsOrbite: React.FC<{x: number; y: number; t: number; op: number; r?: number}> = ({x, y, t, op, r = 120}) => (op <= 0.01 ? null : (
  <g opacity={op}>
    {[0, 1, 2].map((k) => {
      const an = t * 3 + (k * Math.PI * 2) / 3;
      return <text key={k} x={x + Math.cos(an) * r} y={y + Math.sin(an) * r * 0.35 + 20} textAnchor="middle" {...BC(900)} fontSize={70 + 16 * Math.sin(an)} fill="#FFFFFF" style={ombreTexte}>?</text>;
    })}
  </g>
));

// ═══ L'AFFICHE DU VIEUX JETON DORÉ (flashback « traumas du jeton ») ═══
export const AfficheJetonDore: React.FC<{x: number; y: number; s: number; rot: number}> = ({x, y, s, rot}) => (s <= 0.01 ? null : (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <rect x={-120} y={-180} width={240} height={360} fill="#1A1408" stroke="#E8B84A" strokeWidth={4} />
    <image href={staticFile('jeton.png')} x={-100} y={-140} width={200} height={208} />
    <text x={0} y={140} textAnchor="middle" {...BC(900)} fontSize={44} fill="#E8B84A">LE JETON</text>
  </g>
));
