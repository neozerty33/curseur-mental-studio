// ═════════════ Vidéo 34 « Les meilleures chances du jeton, c'est DEMAIN » : la map de nuit, le planning de mission, la mission de ce soir, les excuses, le coffre, le CTA ═════════════
const crash = (t: number, t0: number, from = 3, d = 0.16) => (t < t0 ? 0 : 1 + (from - 1) * (1 - eOut(prog(t, t0, d))));
const gl = (t: number, t0: number, a: number, w = 0.16) => a * Math.exp(-Math.pow((t - t0) / w, 2));
const outAt = (t: number, t1: number, d = 0.25) => 1 - prog(t, t1, d);
const win = (t: number, a: number, b: number, din = 0.3, dout = 0.3) => prog(t, a, din) * outAt(t, b, dout);
const keyAt = (ks: [number, number, Node['ease']?][], t: number) => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) {
    const [ta, va] = ks[i - 1], [tb, vb, e] = ks[i];
    if (t <= tb) return lerp(va, vb, easeOf(e ?? 'io', clamp((t - ta) / Math.max(1e-6, tb - ta))));
  }
  return ks[ks.length - 1][1];
};
// une oscillation qui boucle exactement sur la durée (n tours entiers)
const loopSin = (t: number, n: number, ph = 0) => Math.sin((2 * Math.PI * n * t) / DUR19 + ph);
const MAP_X0 = -MW / 2, MAP_Y0 = -MH / 2;
const GREEN = '#57E389';
const CX = 620;   // le centre de la zone de contenu (à droite de la timeline, hors des boutons TikTok)
// ═════════════ La map de nuit (hors filtre « pop ») ═════════════
const mapDim = (t: number) =>
  keyAt([
    [0, 0.42], [Q.FOISDIX3 - 0.06, 0.42], [Q.FOISDIX3 + 0.05, 0.0, 'out'], [Q.FOISDIX3 + 0.9, 0.3], [Q.PLANNING4 - 0.2, 0.3], [Q.PLANNING4 + 0.3, 0.62],
    [Q.EVENT12 - 0.1, 0.62], [Q.EVENT12 + 0.3, 0.5], [Q.SOIR14 - 0.25, 0.5], [Q.SOIR14 + 0.45, 0.0], [Q.MERE19 - 0.3, 0.0], [Q.MERE19 + 0.2, 0.45],
    [Q.IMAGINE25 - 0.2, 0.45], [Q.IMAGINE25 + 0.8, 0.12], [Q.LACHE31 - 0.2, 0.12], [Q.LACHE31 + 0.3, 0.5], [Q.TERMINE35 - 0.2, 0.5], [DUR19 - 0.3, 0.42], [DUR19, 0.42],
  ], t);
const MapLayer34: React.FC<{t: number}> = ({t}) => {
  const dim = mapDim(t);
  return (
    <g>
      <defs>
        <linearGradient id={`fT${FID}`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={NIGHT} stopOpacity="1" /><stop offset="1" stopColor={NIGHT} stopOpacity="0" /></linearGradient>
        <linearGradient id={`fB${FID}`} x1="0" y1="1" x2="0" y2="0"><stop offset="0" stopColor={NIGHT} stopOpacity="1" /><stop offset="1" stopColor={NIGHT} stopOpacity="0" /></linearGradient>
        <linearGradient id={`fL${FID}`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor={NIGHT} stopOpacity="1" /><stop offset="1" stopColor={NIGHT} stopOpacity="0" /></linearGradient>
        <linearGradient id={`fR${FID}`} x1="1" y1="0" x2="0" y2="0"><stop offset="0" stopColor={NIGHT} stopOpacity="1" /><stop offset="1" stopColor={NIGHT} stopOpacity="0" /></linearGradient>
        <radialGradient id={`lant${FID}`}><stop offset="0" stopColor="#FFE7A8" stopOpacity="0.9" /><stop offset="0.35" stopColor="#FFB948" stopOpacity="0.35" /><stop offset="1" stopColor="#FFB948" stopOpacity="0" /></radialGradient>
        <radialGradient id={`sky${FID}`} cx="0.5" cy="0.5" r="0.7"><stop offset="0" stopColor="#0A2150" /><stop offset="1" stopColor="#010714" /></radialGradient>
      </defs>
      <rect x={MAP_X0 - 3000} y={MAP_Y0 - 3200} width={MW + 6000} height={MH + 6400} fill={`url(#sky${FID})`} />
      {/* le ciel étoilé autour de l'île (scintille en boucle) */}
      {Array.from({length: 150}).map((_, i) => {
        const x = MAP_X0 - 900 + rnd(i * 1.7) * (MW + 1800);
        const y = rnd(i * 2.9) > 0.5 ? MAP_Y0 - 60 - rnd(i * 3.3) * 1300 : MAP_Y0 + MH + 60 + rnd(i * 3.3) * 1300;
        const tw = 0.5 + 0.5 * loopSin(t, 3 + (i % 5), i * 1.3);
        return <circle key={'s' + i} cx={x} cy={y} r={1.6 + rnd(i * 5.1) * 2.4} fill="#FFFFFF" opacity={0.25 + 0.6 * tw} />;
      })}
      <image href={staticFile('mapnuit34.webp')} x={MAP_X0} y={MAP_Y0} width={MW} height={MH} preserveAspectRatio="none" />
      <rect x={MAP_X0 - 2} y={MAP_Y0 - 2} width={MW + 4} height={150} fill={`url(#fT${FID})`} />
      <rect x={MAP_X0 - 2} y={MAP_Y0 + MH - 148} width={MW + 4} height={150} fill={`url(#fB${FID})`} />
      <rect x={MAP_X0 - 2} y={MAP_Y0 - 2} width={160} height={MH + 4} fill={`url(#fL${FID})`} />
      <rect x={MAP_X0 + MW - 158} y={MAP_Y0 - 2} width={160} height={MH + 4} fill={`url(#fR${FID})`} />
      {/* les lanternes et les villages : un halo doux qui respire */}
      {LANTERNS.map(([px, py], i) => {
        const p = mp(px, py);
        const b = 0.5 + 0.5 * loopSin(t, 4 + (i % 4), i * 2.1);
        return <circle key={'l' + i} cx={p.x} cy={p.y} r={16 + 6 * b} fill={`url(#lant${FID})`} opacity={0.25 + 0.55 * b} />;
      })}
      {dim > 0.01 ? <rect x={MAP_X0 - 3000} y={MAP_Y0 - 3200} width={MW + 6000} height={MH + 6400} fill="#000610" opacity={dim} /> : null}
    </g>
  );
};
// ═════════════ Les éléments posés sur la map (filtre « pop ») : l'onde de choc du ×10, l'explosion du coffre ═════════════
const Scene34: React.FC<{t: number}> = ({t}) => (
  <g>
    <Ring t={t} t0={Q.FOISDIX3 - 0.03} x={ISLE.x} y={ISLE.y} r0={40} r1={1300} d={0.9} color={C.goldHi} w={14} />
    <Ring t={t} t0={Q.FOISDIX3 + 0.08} x={ISLE.x} y={ISLE.y} r0={20} r1={900} d={0.8} color="#FFFFFF" w={6} />
    <Ring t={t} t0={Q.EXPLOSE29 - 0.02} x={VILLAGE.x} y={VILLAGE.y} r0={40} r1={1100} d={0.9} color={C.goldHi} w={14} />
    <Ring t={t} t0={Q.ENSEMBLE35 - 0.02} x={ISLE.x} y={ISLE.y} r0={40} r1={1200} d={0.9} color={C.goldHi} w={12} />
  </g>
);
const Rays: React.FC<{x: number; y: number; r: number; t: number; op: number; n?: number; col?: string}> = ({x, y, r, t, op, n = 16, col = C.goldHi}) =>
  op > 0.01 ? (
    <g opacity={op} transform={`rotate(${t * 18} ${x} ${y})`}>
      {Array.from({length: n}).map((_, i) => {
        const a = (i / n) * Math.PI * 2, b = a + (Math.PI / n) * 0.55;
        return <path key={i} d={`M${x} ${y} L${x + Math.cos(a) * r} ${y + Math.sin(a) * r} L${x + Math.cos(b) * r} ${y + Math.sin(b) * r} Z`} fill={col} opacity={0.16} />;
      })}
    </g>
  ) : null;
// ═════════════ Les nuages de nuit (au premier plan : le hook ; la fin = même image) ═════════════
const CLOUDS = [
  {x: -380, y: -620, w: 620, o: 0.95}, {x: 420, y: -760, w: 560, o: 0.9}, {x: -300, y: 640, w: 640, o: 0.95}, {x: 380, y: 760, w: 600, o: 0.9},
  {x: -560, y: 60, w: 420, o: 0.8}, {x: 580, y: 120, w: 440, o: 0.8}, {x: 0, y: -900, w: 700, o: 0.9}, {x: 0, y: 900, w: 720, o: 0.9},
];
const Clouds34: React.FC<{t: number; z: number}> = ({t, z}) => {
  const k = t < Q.FOISDIX3 ? 1 - eInOut(prog(t, Q.DEMAIN0 - 0.3, 0.9)) : t > Q.TERMINE35 - 0.4 ? eInOut(prog(t, Q.TERMINE35 - 0.4, 2.0)) : 0;
  if (k <= 0.01) return null;
  const spread = Math.pow(z / Z_SKY, 1.7) * (1 + 0.5 * (1 - k));
  const ph = (2 * Math.PI * t) / DUR19;
  return (
    <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
      {CLOUDS.map((c, i) => {
        const w = c.w * spread * 1.2, h = w * 0.42;
        const x = 540 + c.x * spread + 30 * Math.sin(ph + i), y = 960 + c.y * spread + 12 * Math.cos(ph + i * 1.3);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 45%, rgba(120,140,190,0.85) 0%, rgba(70,90,140,0.6) 45%, rgba(40,55,95,0) 72%)', opacity: c.o * k, filter: 'blur(6px)'}} />
            <div style={{position: 'absolute', left: x - w * 0.35 + w * 0.18, top: y - h * 0.6, width: w * 0.55, height: h * 0.8, borderRadius: '50%', background: 'radial-gradient(ellipse at 50% 40%, rgba(190,205,240,0.7) 0%, rgba(190,205,240,0) 70%)', opacity: c.o * k, filter: 'blur(4px)'}} />
          </React.Fragment>
        );
      })}
    </div>
  );
};
// ═════════════ Le jeton + ∞ au premier plan : au centre (hook, carrousel, le jeton sort, fin), dans le coin pendant les infos ═════════════
const TCEN = {x: 540, y: 1020, d: 236}, TCOR = {x: 975, y: 318, d: 96}, TCAR = {x: 540, y: 1030, d: 190}, TCH = {x: 540, y: 1200, d: 60}, TBIG = {x: 540, y: 1010, d: 330};
const TK_KEYS = (t: number) => {
  type K = {x: number; y: number; d: number};
  const seq: [number, K, Node['ease']?][] = [
    [0, TCEN], [Q.ECOUTE4 - 0.1, TCEN], [Q.ECOUTE4 + 0.4, TCOR], [Q.SKIN13 - 0.3, TCOR], [Q.SKIN13 + 0.15, TCAR], [Q.SOIR14 - 0.2, TCAR], [Q.SOIR14 + 0.25, TCOR],
    [Q.EXPLOSE29 - 0.1, TCOR], [Q.EXPLOSE29 + 0.2, TCH, 'in'], [Q.FAIT30 - 0.08, TCH], [Q.FAIT30 + 0.45, TBIG, 'out'], [Q.LACHE31 - 0.25, TBIG], [Q.LACHE31 + 0.2, TCOR],
    [Q.TERMINE35 - 0.3, TCOR], [Q.TERMINE35 + 0.9, TCEN],
  ];
  const ks = (f: (p: K) => number): [number, number, Node['ease']?][] => seq.map(([a, p, e]) => [a, f(p), e]);
  return {x: keyAt(ks((p) => p.x), t), y: keyAt(ks((p) => p.y), t), d: keyAt(ks((p) => p.d), t)};
};
const ORB_N = Math.max(1, Math.round((2.4 * DUR19) / (2 * Math.PI)));
// le battement de cœur (hook, et la fin : même image à la 1re et à la dernière image)
const heart = (t: number) => {
  const env = prog(t, 0.05, 0.3) * outAt(t, Q.DEMAIN0 - 0.15, 0.2) + prog(t, Q.ENSEMBLE35 + 0.8, 0.3) * outAt(t, DUR19 - 0.35, 0.3);
  const ph = (t % 0.92) / 0.92;
  return env * (Math.exp(-Math.pow((ph - 0.1) / 0.05, 2)) + 0.6 * Math.exp(-Math.pow((ph - 0.3) / 0.05, 2)));
};
const Tokens34: React.FC<{t: number}> = ({t}) => {
  const k = TK_KEYS(t);
  const pulse = 1 + 0.07 * heart(t) + gl(t, Q.DEMAIN0 + 0.03, 0.1, 0.12) + gl(t, Q.FOISDIX3 + 0.03, 0.16, 0.12) + gl(t, Q.GARANTI13 + 0.03, 0.08, 0.12) + gl(t, Q.ENSEMBLE35 + 0.03, 0.1, 0.12);
  const cx = k.x, cy = k.y, d = k.d * pulse;
  const glow = 1 + 0.6 * heart(t) + gl(t, Q.FOISDIX3 + 0.05, 1.0, 0.25) + gl(t, Q.FAIT30 + 0.3, 1.2, 0.4) + gl(t, Q.ENSEMBLE35, 0.6, 0.25);
  const infS = (d / 236) * 0.95;
  const big = clamp((k.d - TCH.d) / (TCEN.d - TCH.d));
  const ph = (2 * Math.PI * ORB_N * t) / DUR19;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: cx - d / 2 + d * 0.09, top: cy - d / 2 + d * 0.16, width: d, height: d, borderRadius: '50%', background: 'rgba(0,0,0,0.62)', filter: `blur(${(d * 0.07).toFixed(1)}px)`}} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <InfSym x={cx} y={cy} s={infS} gold={0.25} t={t} op={1} glow={(0.5 + 0.3 * Math.sin(ph)) * big} w={14} />
      </svg>
      <TokGlowDiv x={cx} y={cy} r={d * 1.1 * Math.min(1.8, glow)} op={Math.min(1, 0.85 * glow)} />
      <JetonFace t={t} cx={cx} cy={cy} s={d / TOKEN_W} spin={0} op={1} />
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        {[C.goldHi, COSMO2, COSMO3].map((col, i) => {
          const [px, py] = infPt(ph + (i * 2 * Math.PI) / 3, 260);
          const front = Math.sin(ph * 2 + i) > -0.2 || Math.abs(px) > 140;
          return front ? <circle key={i} cx={cx + px * infS} cy={cy + py * infS} r={11 * (d / 236) + 3} fill={col} stroke="#FFFFFF" strokeWidth={3} filter={`url(#glowS${FID})`} /> : null;
        })}
      </svg>
    </div>
  );
};
const TokGlowDiv: React.FC<{x: number; y: number; r: number; op: number}> = ({x, y, r, op}) =>
  op > 0.01 ? <div style={{position: 'absolute', left: x - r, top: y - r, width: 2 * r, height: 2 * r, borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,214,120,0.34) 0%, rgba(233,199,123,0.10) 40%, rgba(0,0,0,0) 62%)', opacity: op}} /> : null;
// ═════════════ Les briques d'interface (espace écran) ═════════════
const TS = '#050505';
const Big: React.FC<{x: number; y: number; txt: string; size: number; s: number; op?: number; col?: string; rot?: number; sw?: number; font?: string; ls?: number}> = ({x, y, txt, size, s, op = 1, col = C.goldHi, rot = 0, sw = 0.12, font = 'SG', ls = 0}) =>
  s > 0.01 && op > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <g filter={`url(#glowS${FID})`}><text x={0} y={size * 0.36} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={size} letterSpacing={ls} fill={col} stroke={TS} strokeWidth={size * sw} paintOrder="stroke" strokeLinejoin="round">{txt}</text></g>
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily={font} fontWeight={800} fontSize={size} letterSpacing={ls} fill={col}>{txt}</text>
    </g>
  ) : null;
const Pill: React.FC<{x: number; y: number; txt: string; size: number; s: number; op?: number; col?: string; fg?: string; solid?: boolean; rot?: number}> = ({x, y, txt, size, s, op = 1, col = C.goldHi, fg = '#FFFFFF', solid = false, rot = 0}) => {
  if (s <= 0.01 || op <= 0.01) return null;
  const w = [...txt].length * size * 0.62 + size * 1.4, h = size * 1.7;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={h / 2} fill={solid ? col : '#070707'} fillOpacity={solid ? 1 : 0.88} stroke={col} strokeWidth={4} filter={`url(#glowS${FID})`} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={size} fill={solid ? C.ink : fg}>{txt}</text>
    </g>
  );
};
// un texte d'info : vectoriel, contour sombre net (5 px), sans halo
const Txt: React.FC<{x: number; y: number; txt: string; size: number; col?: string; anchor?: 'start' | 'middle' | 'end'; op?: number; font?: string; w?: number}> = ({x, y, txt, size, col = '#FFFFFF', anchor = 'middle', op = 1, font = 'SG', w = 700}) =>
  op > 0.01 ? <text x={x} y={y} textAnchor={anchor} fontFamily={font} fontWeight={w} fontSize={size} fill={col} stroke={TS} strokeWidth={10} paintOrder="stroke" strokeLinejoin="round" opacity={op}>{txt}</text> : null;
// un tampon (GARANTI, INTERDIT) : cadre épais, légèrement penché, qui claque
const Stamp: React.FC<{x: number; y: number; txt: string; size: number; s: number; col: string; rot?: number; op?: number}> = ({x, y, txt, size, s, col, rot = -8, op = 1}) => {
  if (s <= 0.01 || op <= 0.01) return null;
  const w = [...txt].length * size * 0.64 + size * 1.2, h = size * 1.7;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`} opacity={op}>
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="#070707" fillOpacity={0.9} stroke={TS} strokeWidth={22} />
      <rect x={-w / 2} y={-h / 2} width={w} height={h} rx={18} fill="none" stroke={col} strokeWidth={12} />
      <text x={0} y={size * 0.36} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={size} fill={col} letterSpacing={3}>{txt}</text>
    </g>
  );
};
// la case à cocher de la checklist
const CheckBox: React.FC<{x: number; y: number; on: number; t: number; t0: number}> = ({x, y, on, t, t0}) => (
  <g transform={`translate(${x} ${y})`}>
    <rect x={-32} y={-32} width={64} height={64} rx={12} fill="#0B0B0B" stroke={on > 0 ? GREEN : '#6A6A6A'} strokeWidth={5} />
    {on > 0 ? <path d="M-18 2 L-5 16 L20 -16" fill="none" stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={`${eOut(prog(t, t0, 0.22))} 1`} /> : null}
  </g>
);
// le sablier qui se retourne (le sable s'écoule ensuite)
const HourG: React.FC<{x: number; y: number; s: number; t: number; t0: number}> = ({x, y, s, t, t0}) => {
  if (s <= 0.01) return null;
  const f = eInOut(prog(t, t0, 0.55));
  const flipped = f >= 1;
  const rot = flipped ? 0 : 180 * f;
  const a = flipped ? 1 - clamp((t - t0 - 0.55) / 4) : 0;   // la part de sable en haut
  const top = a, bot = 1 - a;
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d={`M-48 -100 Q-48 -30 -6 0 H6 Q48 -30 48 -100 Z`} fill="none" />
      {top > 0.01 ? <path d={`M${-44 * top} ${-14 - 80 * top} Q0 ${-8 - 80 * top} ${44 * top} ${-14 - 80 * top} L6 -6 H-6 Z`} fill={C.goldHi} opacity={0.95} /> : null}
      {bot > 0.01 ? <path d={`M-52 100 Q0 ${100 - 90 * bot} 52 100 Z`} fill={C.goldHi} opacity={0.95} /> : null}
      {flipped && a > 0.02 ? <line x1={0} y1={-4} x2={0} y2={96} stroke={C.goldHi} strokeWidth={4} strokeDasharray="8 6" strokeDashoffset={-t * 120} /> : null}
      <path d="M-70 -110 H70 M-70 110 H70" stroke={C.goldHi} strokeWidth={12} strokeLinecap="round" />
      <path d="M-56 -104 Q-56 -30 -8 0 Q-56 30 -56 104 H56 Q56 30 8 0 Q56 -30 56 -104 Z" fill="rgba(255,227,163,0.06)" stroke={C.goldHi} strokeWidth={7} strokeLinejoin="round" />
    </g>
  );
};
// le caddie
const Cart: React.FC<{x: number; y: number; s: number; rot?: number}> = ({x, y, s, rot = 0}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M-170 -110 H-130 L-100 60 H120 L150 -70 H-118" fill="none" stroke={TS} strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" />
      <path d="M-170 -110 H-130 L-100 60 H120 L150 -70 H-118" fill="rgba(255,227,163,0.12)" stroke={C.goldHi} strokeWidth={12} strokeLinejoin="round" strokeLinecap="round" />
      {[-60, 0, 60].map((dx) => <line key={dx} x1={dx} y1={-66} x2={dx + 6} y2={56} stroke={C.goldHi} strokeWidth={6} />)}
      <line x1={-110} y1={-4} x2={135} y2={-4} stroke={C.goldHi} strokeWidth={6} />
      {[-70, 90].map((dx) => <circle key={dx} cx={dx} cy={100} r={22} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={9} />)}
    </g>
  ) : null;
// le scooter de livraison (le sac sur le dos)
const Scooter: React.FC<{x: number; y: number; s: number; t: number}> = ({x, y, s, t}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${-4 + 2 * Math.sin(t * 30)})`}>
      {[-95, 95].map((dx) => <g key={dx}><circle cx={dx} cy={70} r={42} fill="#0B0B0B" stroke={TS} strokeWidth={14} /><circle cx={dx} cy={70} r={42} fill="#0B0B0B" stroke="#FFFFFF" strokeWidth={9} /></g>)}
      <path d="M-120 40 Q-60 -10 20 30 L110 30 L130 -60 L160 -60" fill="none" stroke={TS} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M-120 40 Q-60 -10 20 30 L110 30 L130 -60 L160 -60" fill="none" stroke="#FFFFFF" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={-10} cy={-120} r={30} fill={C.goldHi} stroke={TS} strokeWidth={6} />
      <path d="M-10 -90 L10 -20 L70 -30" fill="none" stroke={C.goldHi} strokeWidth={16} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-120} y={-150} width={110} height={100} rx={10} fill={C.goldHi} stroke={TS} strokeWidth={7} />
      <path d="M-100 -150 Q-65 -185 -30 -150" fill="none" stroke={TS} strokeWidth={7} />
    </g>
  ) : null;
// l'icône commentaire de TikTok (dessinée)
const CommentIcon: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-46 -34 Q-46 -46 -34 -46 H34 Q46 -46 46 -34 V20 Q46 32 34 32 H-6 L-24 50 L-20 32 H-34 Q-46 32 -46 20 Z" fill="#FFFFFF" stroke={TS} strokeWidth={6} strokeLinejoin="round" />
      {[-20, 0, 20].map((dx) => <circle key={dx} cx={dx} cy={-7} r={6} fill={TS} />)}
    </g>
  ) : null;
// le canapé (celui qui a lâché)
const Couch: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-190} y={-150} width={380} height={130} rx={34} fill="#3A3A3A" stroke={TS} strokeWidth={6} />
    <rect x={-210} y={-40} width={420} height={80} rx={24} fill="#4A4A4A" stroke={TS} strokeWidth={6} />
    <rect x={-236} y={-110} width={56} height={150} rx={24} fill="#3A3A3A" stroke={TS} strokeWidth={6} />
    <rect x={180} y={-110} width={56} height={150} rx={24} fill="#3A3A3A" stroke={TS} strokeWidth={6} />
  </g>
);
// le portail de l'event (le ciel étoilé se déchire) : violet / doré, des arcs qui tournent
const Portal: React.FC<{x: number; y: number; p: number; t: number}> = ({x, y, p, t}) => {
  if (p <= 0.01) return null;
  const rx = 330 * p, ry = 400 * Math.min(1, p * 1.3);
  const jag = Array.from({length: 28}).map((_, i) => {
    const a = (i / 28) * Math.PI * 2, r = 1 + 0.08 * (i % 2 ? 1 : -1) + 0.04 * Math.sin(t * 9 + i);
    return `${(x + Math.cos(a) * rx * r).toFixed(1)},${(y + Math.sin(a) * ry * r).toFixed(1)}`;
  }).join(' ');
  return (
    <g>
      <defs>
        <radialGradient id={`pt${FID}`}><stop offset="0" stopColor="#FFF1CF" /><stop offset="0.25" stopColor="#FFC84A" /><stop offset="0.6" stopColor="#9B5CFF" /><stop offset="1" stopColor="#2A0A55" /></radialGradient>
      </defs>
      <polygon points={jag} fill={`url(#pt${FID})`} stroke={C.goldHi} strokeWidth={8} filter={`url(#glowS${FID})`} opacity={0.95} />
      {[0, 1, 2, 3].map((i) => (
        <ellipse key={i} cx={x} cy={y} rx={rx * (0.85 - i * 0.18)} ry={ry * (0.85 - i * 0.18)} fill="none" stroke={i % 2 ? COSMO2 : '#FFFFFF'} strokeWidth={5} strokeDasharray="60 40" transform={`rotate(${(i % 2 ? -1 : 1) * t * 70} ${x} ${y})`} opacity={0.55} />
      ))}
    </g>
  );
};
// ── le carrousel 3D des skins en or autour du jeton (deux passes : derrière / devant le jeton)
const SKINS: {img?: string; name: string}[] = [{img: 'miku34.png', name: 'MIKU'}, {img: 'teto34.png', name: 'TETO'}, {img: 'asap34.png', name: 'A$AP ROCKY'}, {name: "LIL' UZI"}, {name: 'CAPITAINE X'}];
const CAR_A = Q.SKIN13 - 0.05, CAR_B = Q.SOIR14 - 0.25;
const Carousel: React.FC<{t: number; front: boolean}> = ({t, front}) => {
  if (t < CAR_A || t > CAR_B + 0.45) return null;
  const grow = eOut(prog(t, CAR_A, 0.6)), shrink = eInOut(prog(t, CAR_B, 0.4));
  const R = 380 * grow * (1 - shrink), op = prog(t, CAR_A, 0.2) * (1 - shrink);
  const items = SKINS.map((sk, i) => {
    const a = (t - CAR_A) * 1.6 + (i * 2 * Math.PI) / SKINS.length;
    const depth = (Math.sin(a) + 1) / 2;   // 1 = devant
    return {sk, i, x: 540 + R * Math.cos(a), y: 1150 + 70 * Math.sin(a) * grow, sc: 0.55 + 0.45 * depth, depth, isFront: Math.sin(a) > 0};
  }).filter((o) => o.isFront === front).sort((a, b) => a.depth - b.depth);
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {items.map(({sk, i, x, y, sc, depth}) => {
        const h = 300 * sc;   // ≤ la taille d'origine des PNG (414–485 px)
        return (
          <g key={i} opacity={op * (0.55 + 0.45 * depth)}>
            <ellipse cx={x} cy={y + 4} rx={70 * sc} ry={14 * sc} fill="rgba(255,214,120,0.35)" />
            {sk.img ? <ImgFig name={sk.img} x={x} y={y} h={h} id={'car' + i} /> : <PoseFig x={x} y={y} s={1.28 * sc} pose={i === 3 ? PZ.cheer : PZ.hold} fill={C.goldHi} glow="s" id={'cs' + i} gold={1} />}
            {depth > 0.55 ? <Txt x={x} y={y + 58} txt={sk.name} size={40} col={C.goldHi} op={clamp((depth - 0.55) / 0.25)} /> : null}
          </g>
        );
      })}
    </svg>
  );
};
// ═════════════ L'interface (espace écran) ═════════════
// la timeline de briefing : 15H → 17H20 → 20H
const TL = {x: 150, ys: [760, 1080, 1400], lab: ['15H', '17H20', '20H']};
const PL_A = Q.PLANNING4 - 0.2, PL_B = Q.SKIN13 - 0.1;
const STEP_ON = [Q.H15_5 - 0.06, Q.H1720_9 - 0.06, Q.H20_12 - 0.06];
const DAYS = [...Array.from({length: 29}, (_, i) => ({d: i + 2, m: 11})), ...Array.from({length: 6}, (_, i) => ({d: i + 1, m: 12}))];   // du lun 2 nov au dim 6 déc
const UI34: React.FC<{t: number}> = ({t}) => {
  const els: React.ReactNode[] = [];
  // ── HOOK : MEILLEURES CHANCES DU JETON → DEMAIN ; le calendrier ; 23:59:59 ; ×10
  if (t < Q.PLANNING4 + 0.2) {
    const o = outAt(t, Q.ECOUTE4 - 0.05, 0.3);
    if (t > Q.MEILLEURES0 - 0.15) els.push(<Txt key="mc" x={540} y={650} txt="LES MEILLEURES CHANCES DU JETON" size={46} op={o * prog(t, Q.MEILLEURES0 - 0.1, 0.25)} />);
    if (t > Q.DEMAIN0 - 0.1) els.push(<Big key="dem" x={540} y={770} txt="DEMAIN" size={190} s={crash(t, Q.DEMAIN0 - 0.04, 3) * (1 + gl(t, Q.FOISDIX3, 0.05, 0.1))} op={o} rot={-3} />);
    // le calendrier : les jours se barrent en rouge à toute vitesse jusqu'à SAM 5 (entouré en or)
    if (t > Q.SEMAINES1 - 0.2 && t < Q.H24_2 + 0.2) {
      const co = win(t, Q.SEMAINES1 - 0.15, Q.MOINS2 - 0.05, 0.2, 0.25);
      const cw = 96, ch = 62, x0 = 540 - 3.5 * cw, y0 = 1330;
      const nX = Math.floor(33 * clamp((t - Q.SEMAINES1 + 0.05) / 1.25));
      const dec = nX >= 29;
      els.push(
        <g key="cal" opacity={co} transform={`translate(0 ${20 * (1 - co)})`}>
          <rect x={x0 - 24} y={y0 - 84} width={7 * cw + 48} height={5 * ch + 112} rx={24} fill="#070707" fillOpacity={0.9} stroke={C.goldHi} strokeWidth={4} />
          <text x={540} y={y0 - 28} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={44} fill="#FFFFFF" letterSpacing={4}>{dec ? 'DÉCEMBRE' : 'NOVEMBRE'}</text>
          {DAYS.map((dd, i) => {
            const x = x0 + (i % 7) * cw + cw / 2, y = y0 + Math.floor(i / 7) * ch + ch / 2;
            const is5 = dd.m === 12 && dd.d === 5;
            const crossed = i < nX && !is5 && i < 33;
            return (
              <g key={i}>
                <text x={x} y={y + 14} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={40} fill={dd.m === 12 ? '#FFFFFF' : '#9A9A9A'}>{dd.d}</text>
                {crossed ? <path d={`M${x - 24} ${y - 20} L${x + 24} ${y + 20} M${x + 24} ${y - 20} L${x - 24} ${y + 20}`} stroke={RED} strokeWidth={7} strokeLinecap="round" /> : null}
                {is5 && nX >= 33 ? <circle cx={x} cy={y} r={36 * pop(t, Q.SEMAINES1 + 1.25, 0.35) + 0.01} fill="none" stroke={C.goldHi} strokeWidth={7} filter={`url(#glowS${FID})`} /> : null}
              </g>
            );
          })}
          {nX >= 33 ? <Pill x={x0 + 5.5 * cw} y={y0 + 5 * ch + 50} txt="SAM 5" size={40} s={pop(t, Q.SEMAINES1 + 1.3, 0.35)} solid /> : null}
        </g>,
      );
    }
    // dans moins de 24 heures : le compte à rebours qui défile sous le jeton
    if (t > Q.MOINS2 - 0.1) {
      const left = 86399 - Math.floor(Math.max(0, t - Q.MOINS2) * 9);
      const txt = `${String(Math.floor(left / 3600)).padStart(2, '0')}:${String(Math.floor((left % 3600) / 60)).padStart(2, '0')}:${String(left % 60).padStart(2, '0')}`;
      els.push(
        <g key="cd" opacity={o} transform={`translate(540 1300) scale(${pop(t, Q.MOINS2 - 0.05, 0.35) * (1 + gl(t, Q.H24_2 + 0.02, 0.08, 0.1))})`}>
          <rect x={-230} y={-52} width={460} height={104} rx={52} fill="#070707" fillOpacity={0.9} stroke={C.goldHi} strokeWidth={5} filter={`url(#glowS${FID})`} />
          <text x={-160} y={16} textAnchor="middle" fontSize={46}>⏳</text>
          <text x={40} y={22} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={64} fill={C.goldHi}>{txt}</text>
        </g>,
      );
    }
    if (t > Q.FOISDIX3 - 0.1) els.push(<Big key="x10" x={540} y={1520} txt="×10" size={250} s={crash(t, Q.FOISDIX3 - 0.04, 3.2, 0.18) * (1 + 0.03 * Math.sin(t * 9))} op={o} rot={-6} />);
  }
  // ── LE PLANNING : la timeline verticale (grisée → chaque étape s'allume en or)
  if (t > PL_A - 0.1 && t < PL_B + 0.5) {
    const o = prog(t, PL_A, 0.3) * outAt(t, PL_B, 0.35) * (t > Q.EVENT12 ? 1 - 0.55 * prog(t, Q.EVENT12, 0.3) : 1);
    els.push(<Pill key="plh" x={540} y={620} txt="PLANNING · SAM 5 DÉC 📋" size={42} s={pop(t, PL_A, 0.4)} op={o} />);
    const fillTo = (k: number) => (t < STEP_ON[k] ? 0 : 1);
    const lineP = STEP_ON.reduce((acc, s0, k) => (k === 0 ? acc : acc + eInOut(prog(t, s0 - 0.35, 0.35))), 0) / 2;
    els.push(
      <g key="tl" opacity={o}>
        <line x1={TL.x} y1={TL.ys[0]} x2={TL.x} y2={TL.ys[2]} stroke="#3A3A3A" strokeWidth={10} strokeLinecap="round" />
        <line x1={TL.x} y1={TL.ys[0]} x2={TL.x} y2={lerp(TL.ys[0], TL.ys[2], lineP)} stroke={C.goldHi} strokeWidth={10} strokeLinecap="round" filter={`url(#glowS${FID})`} />
        {TL.ys.map((y, k) => {
          const s = pop(t, PL_A + 0.15 * k, 0.35);
          const on = fillTo(k);
          const strong = k === 1 && on ? 1 : 0;
          const hal = strong ? 1 + 0.12 * Math.sin((t - STEP_ON[1]) * 7) : 1;
          return (
            <g key={k} transform={`translate(${TL.x} ${y}) scale(${s * (1 + gl(t, STEP_ON[k] + 0.05, 0.25, 0.12))})`}>
              {strong ? <circle r={60 * hal} fill="none" stroke={C.goldHi} strokeWidth={6} opacity={0.6} filter={`url(#glowS${FID})`} /> : null}
              {strong ? <circle r={82 * hal} fill="none" stroke={C.goldHi} strokeWidth={3} opacity={0.35} /> : null}
              <circle r={38} fill={on ? C.goldHi : '#1A1A1A'} stroke={on ? C.goldHi : '#5A5A5A'} strokeWidth={6} filter={on ? `url(#glowS${FID})` : undefined} />
              {on && t > STEP_ON[k + 1] ? <path d="M-15 1 L-4 13 L17 -13" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" /> : null}
              <text x={0} y={92} textAnchor="middle" fontFamily="JB" fontWeight={800} fontSize={44} fill={on ? C.goldHi : '#8A8A8A'} stroke={TS} strokeWidth={8} paintOrder="stroke">{TL.lab[k]}</text>
            </g>
          );
        })}
      </g>,
    );
  }
  // ── 15H : CONNEXION ✓ ; le parapluie en or s'ouvre (GRATUIT) ; Twitch + DROPS ON ; Jonesy en or parachuté
  if (t > Q.H15_5 - 0.1 && t < Q.H1720_9 + 0.3) {
    const o = outAt(t, Q.H1720_9 - 0.12, 0.3);
    els.push(<Pill key="cx" x={CX - 30} y={760} txt="CONNEXION ✓" size={44} s={pop(t, Q.CONNECTES5 - 0.08, 0.35)} op={o} col={C.goldHi} />);
    if (t > Q.PARAPLUIE6 - 0.1) {
      const op1 = eOut(prog(t, Q.PARAPLUIE6 - 0.05, 0.28));
      const mv = eInOut(prog(t, Q.LANCES7 - 0.15, 0.4));
      const ux = lerp(CX, CX + 270, mv), uy = lerp(1010, 760, mv), uh = lerp(300, 110, mv);
      els.push(
        <g key="umb" opacity={o}>
          {mv < 0.99 ? Array.from({length: 22}).map((_, i) => {
            const life = ((t - Q.PARAPLUIE6) * 0.8 + rnd(i * 4.1)) % 1;
            return t > Q.PARAPLUIE6 ? <path key={i} d="M0 -9 L3 0 L0 9 L-3 0 Z" transform={`translate(${CX - 170 + rnd(i * 2.3) * 340} ${880 + life * 420}) rotate(${life * 200})`} fill={C.goldHi} opacity={(1 - life) * (1 - mv)} /> : null;
          }) : null}
          <g transform={`translate(${ux} ${uy}) rotate(${lerp(-25, -8, op1)}) scale(${lerp(0.15, 1, op1)} ${lerp(0.55, 1, op1)})`}>
            <ImgFig name="parapluie34.png" x={0} y={uh / 2} h={uh} id="umb" />
          </g>
        </g>,
      );
      if (t > Q.GRATUIT6 - 0.1) els.push(<Stamp key="gr" x={CX + 150} y={1180} txt="GRATUIT" size={52} s={crash(t, Q.GRATUIT6 - 0.04, 2.6)} col={C.goldHi} rot={-10} op={o * outAt(t, Q.LANCES7 - 0.15, 0.3)} />);
    }
    if (t > Q.TWITCH7 - 0.3) {
      const s = pop(t, Q.TWITCH7 - 0.2, 0.45);
      const on = t > Q.DROPS7 + 0.05 ? eOut(prog(t, Q.DROPS7 + 0.05, 0.2)) : 0;
      els.push(
        <g key="tw" opacity={o}>
          <Pill x={CX - 150} y={890} txt="● LIVE" size={40} s={pop(t, Q.LANCES7 - 0.05, 0.35)} col={RED} fg={RED} />
          <g transform={`translate(${CX - 150} 1040) scale(${s})`}>
            <defs><clipPath id={`twc${FID}`}><rect x={-85} y={-85} width={170} height={170} rx={34} /></clipPath></defs>
            <rect x={-89} y={-89} width={178} height={178} rx={36} fill={TS} />
            <image href={staticFile('twitch30.png')} x={-85} y={-85} width={170} height={170} clipPath={`url(#twc${FID})`} />
          </g>
          <g transform={`translate(${CX + 150} 1040) scale(${pop(t, Q.TWITCH7 + 0.05, 0.4)})`}>
            <text x={0} y={-72} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={44} fill="#FFFFFF" stroke={TS} strokeWidth={9} paintOrder="stroke">DROPS</text>
            <rect x={-100} y={-45} width={200} height={90} rx={45} fill={on > 0.5 ? TWITCH : '#2A2A2A'} stroke={on > 0.5 ? '#FFFFFF' : '#6A6A6A'} strokeWidth={5} filter={on > 0.5 ? `url(#glowS${FID})` : undefined} />
            <text x={lerp(30, -30, on)} y={15} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={40} fill="#FFFFFF">{on > 0.5 ? 'ON' : 'OFF'}</text>
            <circle cx={lerp(-55, 55, on)} cy={0} r={34} fill="#FFFFFF" stroke={TS} strokeWidth={4} />
          </g>
        </g>,
      );
    }
    // Jonesy en or tombe du ciel sous un parachute, atterrit à côté de la timeline
    if (t > Q.JONESY8 - 0.15) {
      const land = Q.JONESY8 + 0.5;
      const f = prog(t, Q.JONESY8 - 0.15, land - Q.JONESY8 + 0.15);
      const y = lerp(-80, 1560, eInOut(f));
      const sway = (1 - f) * 10 * Math.sin(t * 7);
      const chute = outAt(t, land, 0.35), chY = -(t > land ? (t - land) * 500 : 0);
      els.push(
        <g key="jon" opacity={o}>
          {chute > 0.01 ? (
            <g transform={`translate(${CX} ${y - 300 + chY}) rotate(${sway})`} opacity={chute}>
              <path d="M-170 -60 Q0 -230 170 -60 Q85 -95 0 -60 Q-85 -95 -170 -60 Z" fill={C.goldHi} stroke={TS} strokeWidth={8} strokeLinejoin="round" />
              {[-170, -60, 60, 170].map((dx) => <line key={dx} x1={dx} y1={-60} x2={dx * 0.25} y2={80} stroke={C.goldHi} strokeWidth={4} />)}
            </g>
          ) : null}
          <g transform={`rotate(${sway} ${CX} ${y})`}>
            <ImgFig name="jonesy34.png" x={CX} y={y + 6 * Math.max(0, Math.sin((t - land) * 18)) * Math.exp(-Math.max(0, t - land) * 6)} h={300} id="jon" />
          </g>
          {t > land ? <Pill x={CX} y={1610} txt="DROP TWITCH ✓" size={40} s={pop(t, land + 0.05, 0.35)} /> : null}
        </g>,
      );
    }
  }
  // ── 17H20 : DERNIÈRE HEURE DU TRÉSOR ; le sablier se retourne ; 2H → ×10 → 1 SEULE FOIS ; les skins en or ×20
  if (t > Q.H1720_9 - 0.1 && t < Q.H20_12 + 0.3) {
    const o = outAt(t, Q.H20_12 - 0.12, 0.3);
    const sk = prog(t, Q.SKINS11 - 0.1, 0.3);
    els.push(<Pill key="dh" x={CX} y={760} txt="DERNIÈRE HEURE DU TRÉSOR" size={40} s={pop(t, Q.DERNIERE9 - 0.1, 0.35)} op={o} />);
    els.push(<g key="hg" opacity={o * (1 - sk)}><HourG x={CX} y={1000} s={pop(t, Q.H1720_9 - 0.05, 0.35)} t={t} t0={Q.H1720_9 + 0.15} /></g>);
    if (t > Q.H2_10 - 0.1) els.push(<Big key="2h" x={CX - 200} y={1260} txt="2H" size={150} s={crash(t, Q.H2_10 - 0.04, 2.8)} op={o * (1 - sk)} />);
    if (t > Q.FOISDIX10 - 0.1) {
      const mv = eInOut(prog(t, Q.SKINS11 - 0.1, 0.4));
      els.push(<Big key="x10b" x={lerp(CX + 110, CX - 150, mv)} y={1260} txt="×10" size={lerp(190, 150, mv)} s={crash(t, Q.FOISDIX10 - 0.04, 3)} op={o} rot={-5} />);
    }
    if (t > Q.UNE10 - 0.1) els.push(<Big key="1sf" x={CX} y={1440} txt="1 SEULE FOIS" size={86} s={crash(t, Q.UNE10 - 0.04, 2.6)} op={o * (1 - sk)} col="#FFFFFF" />);
    if (t > Q.SKINS11 - 0.2) {
      // les silhouettes dorées qui défilent derrière
      const names = ['miku34.png', 'asap34.png', 'teto34.png', 'jonesy34.png', 'miku34.png', 'asap34.png'];
      els.push(
        <g key="sil" opacity={o * sk * 0.6}>
          {names.map((n, i) => {
            const x = mod(i * 230 - (t - Q.SKINS11) * 260, 1380) - 150;
            return <ImgFig key={i} name={n} x={x} y={1650} h={n === 'jonesy34.png' ? 240 : 270} id={'sl' + i} glow={false} />;
          })}
        </g>,
      );
      els.push(<Pill key="sko" x={CX} y={1000} txt="SKINS EN OR ⭐" size={44} s={pop(t, Q.SKINS11 + 0.05, 0.35)} op={o} />);
    }
    if (t > Q.FOISVINGT11 - 0.1) els.push(<Big key="x20" x={CX + 170} y={1260} txt="×20" size={210} s={crash(t, Q.FOISVINGT11 - 0.04, 3.2, 0.18) * (1 + 0.03 * Math.sin(t * 9))} op={o} rot={-7} />);
  }
  // ── 20H : L'EVENT (le ciel se déchire : portail) ; le carrousel (dans h_main) ; GARANTI ✅
  if (t > Q.H20_12 - 0.1 && t < Q.SOIR14 + 0.3) {
    const o = outAt(t, Q.SOIR14 - 0.25, 0.35);
    els.push(<Pill key="ev" x={540} y={760} txt="L'EVENT 🎆" size={46} s={pop(t, Q.EVENT12 - 0.1, 0.35)} op={o * outAt(t, Q.SKIN13 - 0.1, 0.25)} />);
    if (t > Q.GARANTI13 - 0.1) els.push(<Stamp key="gar" x={540} y={1470} txt="GARANTI ✅" size={70} s={crash(t, Q.GARANTI13 - 0.04, 2.8)} col={GREEN} rot={-7} op={o} />);
    if (t > Q.TOUS13 - 0.1) els.push(<Txt key="tous" x={540} y={1610} txt="POUR TOUS CEUX QUI SONT LÀ" size={44} op={o * prog(t, Q.TOUS13 - 0.05, 0.25)} />);
  }
  // ── LA MISSION DE CE SOIR : la checklist ; FATIGUÉ ? INTERDIT ❌
  if (t > Q.SOIR14 - 0.1 && t < Q.MERE19 + 0.2) {
    const o = outAt(t, Q.MERE19 - 0.15, 0.3);
    els.push(<Big key="mis" x={540} y={650} txt="MISSION : CE SOIR 🌙" size={76} s={crash(t, Q.MISSION14 - 0.04, 2.4)} op={o} />);
    // la lune qui brille
    const mo = o * prog(t, Q.SOIR14, 0.4);
    els.push(
      <g key="moon" opacity={mo}>
        <circle cx={880} cy={790} r={90} fill="rgba(255,240,200,0.12)" />
        <circle cx={880} cy={790} r={56} fill="#FFF3D0" filter={`url(#glowS${FID})`} />
        <circle cx={902} cy={776} r={50} fill="#0A1A3A" opacity={0.0} />
      </g>,
    );
    const ROWS: [string, number][] = [['PRÉVIENS TA SQUAD', Q.PREVIENS15], ['ENTRAÎNEZ LES ROUTES', Q.ENTRAINEZ16], ['DORS BIEN', Q.DORS17]];
    const dimL = 1 - 0.65 * prog(t, Q.DEMAIN18 - 0.1, 0.3);
    els.push(
      <g key="chk" opacity={o * dimL} transform={`translate(0 ${30 * (1 - prog(t, Q.MISSION14, 0.3))})`}>
        <rect x={110} y={890} width={860} height={470} rx={30} fill="#070707" fillOpacity={0.86 * prog(t, Q.MISSION14 - 0.05, 0.3)} stroke={C.goldHi} strokeWidth={4} />
        {ROWS.map(([lab, t0], k) => {
          const y = 980 + k * 145, ap = prog(t, Q.MISSION14 + 0.1 * k, 0.3), on = t > t0 - 0.05 ? 1 : 0;
          return (
            <g key={k} opacity={ap} transform={`translate(${40 * (1 - ap)} 0)`}>
              {on ? <rect x={126} y={y - 58} width={828} height={116} rx={20} fill={GREEN} opacity={gl(t, t0 + 0.08, 0.35, 0.18)} /> : null}
              <CheckBox x={190} y={y} on={on} t={t} t0={t0 - 0.05} />
              <text x={250} y={y + 16} fontFamily="SG" fontWeight={800} fontSize={46} fill={on ? '#FFFFFF' : '#9A9A9A'}>{lab}</text>
            </g>
          );
        })}
        {/* les icônes de chaque ligne */}
        {t > Q.PREVIENS15 - 0.05 ? (
          <g transform={`translate(880 980) scale(${pop(t, Q.PREVIENS15, 0.35)})`}>
            <rect x={-60} y={-36} width={120} height={72} rx={18} fill="#2B7BFF" stroke={TS} strokeWidth={5} />
            <path d="M-20 36 L-34 54 L0 36 Z" fill="#2B7BFF" />
            <text x={0} y={14} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={40} fill="#FFFFFF">✓✓</text>
          </g>
        ) : null}
        {t > Q.ENTRAINEZ16 - 0.05 ? (() => {
          const p = prog(t, Q.ENTRAINEZ16 - 0.05, 0.9);
          const pts = 'M-55 25 Q-35 -35 0 0 T55 -25';
          return (
            <g transform="translate(880 1125)">
              <path d={pts} fill="none" stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" strokeDasharray="12 10" opacity={0.5} />
              <path d={pts} fill="none" stroke={C.goldHi} strokeWidth={8} strokeLinecap="round" pathLength={1} strokeDasharray={`${p} 1`} />
              <circle cx={lerp(-55, 55, p)} cy={lerp(25, -25, p) + 18 * Math.sin(p * Math.PI * 2)} r={11} fill="#FFFFFF" stroke={TS} strokeWidth={3} />
            </g>
          );
        })() : null}
        {t > Q.DORS17 - 0.05 ? (
          <g transform={`translate(870 1270) scale(${pop(t, Q.DORS17, 0.35)})`}>
            <path d="M10 -40 A42 42 0 1 0 40 30 A34 34 0 1 1 10 -40 Z" fill="#FFF3D0" stroke={TS} strokeWidth={5} />
            {[0, 1, 2].map((i) => {
              const l = ((t - Q.DORS17) * 0.9 + i / 3) % 1;
              return <text key={i} x={30 + l * 40} y={-20 - l * 70} fontFamily="SG" fontWeight={800} fontSize={40} fill="#FFFFFF" opacity={1 - l}>z</text>;
            })}
          </g>
        ) : null}
      </g>,
    );
    // t'as pas le droit d'arriver fatigué : la silhouette qui bâille → INTERDIT ❌
    if (t > Q.DEMAIN18 - 0.15) {
      const s = pop(t, Q.DEMAIN18 - 0.1, 0.4);
      els.push(
        <g key="yawn" opacity={o}>
          <PoseFig x={540} y={1560} s={1.5 * s} pose={PZ.slump} fill="#9C9C9C" glow="none" id="yawn" lean={4 * Math.sin(t * 2)} />
          <text x={630} y={1230} fontSize={84} opacity={s}>🥱</text>
          {t > Q.FATIGUE18 - 0.08 ? <Stamp x={540} y={1360} txt="INTERDIT ❌" size={84} s={crash(t, Q.FATIGUE18 - 0.04, 2.8)} col={RED} rot={-9} /> : null}
        </g>,
      );
    }
  }
  // ── LES SITUATIONS WTF : le caddie et la liste infinie → Uber ; « peut-être… » qui explose ; RECRUTEMENT SQUAD dans les commentaires
  if (t > Q.MERE19 - 0.15 && t < Q.POTE21) {
    const o = outAt(t, Q.POTE21 - 0.15, 0.3);
    const poof = t > Q.UBER20 - 0.05;
    const cs = poof ? 1 - eInOut(prog(t, Q.UBER20 - 0.05, 0.18)) : pop(t, Q.MERE19 - 0.1, 0.4);
    const L = 900 * eInOut(prog(t, Q.COURSES19 - 0.1, Q.UBER20 - Q.COURSES19 - 0.1));
    const ITEMS = ['PAIN', 'LAIT', 'ŒUFS', 'PÂTES', 'RIZ', 'CAFÉ', 'JUS', 'BEURRE', 'SUCRE', 'FARINE', 'POMMES', 'YAOURTS', 'FROMAGE', 'LESSIVE', 'SAVON', 'THÉ'];
    const scroll = Math.max(0, t - Q.COURSES19) * 160;
    els.push(
      <g key="cart" opacity={o}>
        {L > 2 && cs > 0.01 ? (
          <g opacity={cs}>
            <defs><clipPath id={`lst${FID}`}><rect x={560} y={1010} width={330} height={L} /></clipPath></defs>
            <rect x={560} y={1010} width={330} height={L} fill="#F3EBD6" stroke={TS} strokeWidth={5} />
            <g clipPath={`url(#lst${FID})`}>
              {ITEMS.concat(ITEMS).map((it, i) => <text key={i} x={590} y={1070 + i * 62 - (scroll % (ITEMS.length * 62))} fontFamily="SG" fontWeight={700} fontSize={40} fill="#1A1A1A">☐ {it}</text>)}
            </g>
          </g>
        ) : null}
        <Cart x={360} y={1060} s={1.15 * cs} rot={-3 + 3 * Math.sin(t * 6)} />
      </g>,
    );
    if (poof) {
      const sx = lerp(420, 1500, eIn3(prog(t, Q.UBER20 + 0.25, 0.75)));
      els.push(
        <g key="ub" opacity={o}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const pp = prog(t, Q.UBER20 - 0.05 + i * 0.02, 0.6);
            return pp > 0 && pp < 1 ? <circle key={i} cx={360 + (rnd(i) - 0.5) * 220 * pp} cy={1060 + (rnd(i + 5) - 0.5) * 160 * pp} r={50 + 60 * pp} fill="#E8E8E8" opacity={0.7 * (1 - pp)} /> : null;
          })}
          {[0, 1, 2, 3].map((i) => {
            const pp = prog(t, Q.UBER20 + 0.3 + i * 0.1, 0.5);
            return pp > 0 && pp < 1 ? <circle key={'p' + i} cx={sx - 200 - i * 60} cy={1140 - pp * 40} r={30 + 40 * pp} fill="#CFCFCF" opacity={0.6 * (1 - pp)} /> : null;
          })}
          <Scooter x={sx} y={1100} s={pop(t, Q.UBER20, 0.3) * 1.1} t={t} />
          <Pill x={540} y={1380} txt="LIVRÉ À LA MAISON 🛵" size={44} s={pop(t, Q.UBER20 + 0.15, 0.35)} />
        </g>,
      );
    }
  }
  if (t > Q.POTE21 - 0.15 && t < Q.IMAGINE25 + 0.2) {
    const o = outAt(t, Q.IMAGINE25 - 0.15, 0.3);
    const gone = prog(t, Q.PEUT22 + 0.05, 0.35);
    // la silhouette hésitante + la bulle « peut-être… 🤔 » qui tremble, puis explose
    if (t < Q.PEUT22 + 0.8) {
      const s = pop(t, Q.POTE21 - 0.1, 0.4);
      els.push(<g key="hes" opacity={o * (1 - gone)}><PoseFig x={540} y={1560} s={1.5 * s} pose={PZ.stand} fill="#9C9C9C" glow="none" id="hes" lean={8 * Math.sin(t * 3)} /></g>);
      [0, 1, 2, 3, 4].forEach((i) => {
        const pp = prog(t, Q.PEUT22 + 0.05 + i * 0.03, 0.6);
        if (pp > 0 && pp < 1) els.push(<circle key={'sm' + i} cx={540 + (rnd(i + 2) - 0.5) * 260 * pp} cy={1400 + (rnd(i + 9) - 0.5) * 280 * pp} r={60 + 70 * pp} fill="#BDBDBD" opacity={0.65 * (1 - pp)} />);
      });
      if (t > Q.PEUT21 - 0.15) {
        const bs = t < Q.PEUT22 - 0.04 ? pop(t, Q.PEUT21 - 0.1, 0.35) : 1 + 0.6 * eOut(prog(t, Q.PEUT22 - 0.04, 0.2));
        const bo = t < Q.PEUT22 - 0.04 ? 1 : 1 - prog(t, Q.PEUT22, 0.12);
        const jit = 5 * Math.sin(t * 55);
        els.push(
          <g key="bub" opacity={o * bo} transform={`translate(${540 + jit} ${1090}) scale(${bs})`}>
            <rect x={-260} y={-80} width={520} height={160} rx={40} fill="#FFFFFF" stroke={TS} strokeWidth={6} />
            <path d="M-30 78 L-10 130 L30 78 Z" fill="#FFFFFF" stroke={TS} strokeWidth={6} strokeLinejoin="round" />
            <rect x={-40} y={70} width={80} height={12} fill="#FFFFFF" />
            <text x={0} y={22} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={60} fill="#1A1A1A">peut-être… 🤔</text>
          </g>,
        );
        if (t > Q.PEUT22 - 0.04) {
          const pp = prog(t, Q.PEUT22 - 0.04, 0.45);
          els.push(
            <g key="boom" opacity={o * (1 - pp)}>
              {Array.from({length: 16}).map((_, i) => {
                const a = (i / 16) * Math.PI * 2;
                return <line key={i} x1={540 + Math.cos(a) * (80 + 200 * pp)} y1={1090 + Math.sin(a) * (60 + 160 * pp)} x2={540 + Math.cos(a) * (150 + 330 * pp)} y2={1090 + Math.sin(a) * (110 + 260 * pp)} stroke={i % 2 ? RED : '#FFFFFF'} strokeWidth={12} strokeLinecap="round" />;
              })}
            </g>,
          );
        }
      }
      if (t > Q.PEUT22 - 0.08) els.push(<Big key="pex" x={540} y={1400} txt="❌" size={190} s={crash(t, Q.PEUT22 - 0.04, 2.6)} op={o * outAt(t, Q.LA23 - 0.2, 0.3)} />);
    }
    // il est là… ou tu trouves quelqu'un dans les commentaires : RECRUTEMENT SQUAD 📢 → la flèche vers l'icône commentaire
    if (t > Q.LA23 - 0.15) {
      els.push(<Pill key="rec" x={470} y={960} txt="RECRUTEMENT SQUAD 📢" size={44} s={pop(t, Q.TROUVES23 - 0.1, 0.4)} op={o} />);
      const ap = eInOut(prog(t, Q.TROUVES23, 0.55));
      const path = 'M470 1060 Q560 1330 905 1290';
      els.push(
        <g key="arr" opacity={o}>
          <path d={path} fill="none" stroke={TS} strokeWidth={30} strokeLinecap="round" pathLength={1} strokeDasharray={`${ap} 1`} />
          <path d={path} fill="none" stroke={C.goldHi} strokeWidth={18} strokeLinecap="round" pathLength={1} strokeDasharray={`${ap} 1`} filter={`url(#glowS${FID})`} />
          {ap > 0.97 ? <path d="M880 1240 L935 1292 L872 1330 Z" fill={C.goldHi} stroke={TS} strokeWidth={6} strokeLinejoin="round" /> : null}
          <CommentIcon x={1005} y={1290} s={pop(t, Q.COMMENTAIRES23 - 0.25, 0.35) * (1 + 0.14 * Math.max(0, Math.sin((t - Q.COMMENTAIRES23) * 8)))} />
        </g>,
      );
      // … qui, lui, sera là : une nouvelle silhouette dorée arrive en courant
      if (t > Q.LUI24 - 0.4) {
        const rp = prog(t, Q.LUI24 - 0.35, 0.6);
        const x = lerp(-120, 360, eOut(rp));
        const arrived = rp >= 1;
        els.push(
          <g key="new" opacity={o}>
            {arrived ? <PoseFig x={x} y={1640} s={1.35} pose={PZ.cheer} fill={C.goldHi} glow="s" id="newg" gold={1} bob={-8 * Math.abs(Math.sin(t * 6))} /> : <RunFig x={x} y={1640} s={1.35} ph={t * 14} run={1} fill={C.goldHi} glow="s" />}
            {t > Q.SERA24 - 0.08 ? <Pill x={x + 10} y={1270} txt="✓ SERA LÀ" size={40} s={pop(t, Q.SERA24 - 0.05, 0.35)} col={GREEN} /> : null}
          </g>,
        );
      }
    }
  }
  // ── VISUALISATION : DEMAIN SOIR ; la squad hurle en vocal (ondes) ; le coffre tremble, brille, explose
  if (t > Q.SOIR25 - 0.15 && t < Q.LACHE31 + 0.2) {
    const o = outAt(t, Q.LACHE31 - 0.15, 0.3);
    els.push(<Pill key="ds" x={540} y={650} txt="DEMAIN SOIR 🌙" size={46} s={pop(t, Q.SOIR25 - 0.1, 0.35)} op={o * outAt(t, Q.FAIT30 - 0.1, 0.3)} />);
    if (t > Q.SQUAD26 - 0.1) {
      const wo = o * prog(t, Q.SQUAD26 - 0.05, 0.25) * outAt(t, Q.EXPLOSE29 + 0.2, 0.4);
      els.push(
        <g key="waves" opacity={wo}>
          {[0, 1, 2, 3, 4, 5].map((i) => {
            const l = ((t - Q.SQUAD26) * 1.5 + i / 6) % 1;
            const amp = 1 + 0.6 * gl(t, Q.HURLE26 + 0.1, 1, 0.3);
            return (
              <g key={i} opacity={(1 - l) * 0.85}>
                <path d={`M${-40 + l * 260 * amp} ${780 - l * 140} Q${60 + l * 300 * amp} 1060 ${-40 + l * 260 * amp} ${1340 + l * 140}`} fill="none" stroke={i % 2 ? C.goldHi : '#FFFFFF'} strokeWidth={9} strokeLinecap="round" />
                <path d={`M${1120 - l * 260 * amp} ${780 - l * 140} Q${1020 - l * 300 * amp} 1060 ${1120 - l * 260 * amp} ${1340 + l * 140}`} fill="none" stroke={i % 2 ? C.goldHi : '#FFFFFF'} strokeWidth={9} strokeLinecap="round" />
              </g>
            );
          })}
          <Pill x={540} y={800} txt="🎧 LA SQUAD EN VOCAL" size={42} s={pop(t, Q.HURLE26 - 0.1, 0.35)} op={outAt(t, Q.COFFRE27 - 0.1, 0.3)} />
        </g>,
      );
    }
    if (t > Q.COFFRE27 - 0.15) {
      const tr = clamp((t - Q.COFFRE27) / (Q.EXPLOSE29 - Q.COFFRE27));
      const ex = t > Q.EXPLOSE29 - 0.04;
      const amp = ex ? 0 : 2 + 16 * tr * tr;
      const sx = amp * Math.sin(t * 61), sy = amp * 0.6 * Math.cos(t * 47);
      const leak = prog(t, Q.BRILLE28 - 0.1, 0.5);
      const co = o * outAt(t, Q.FAIT30 + 0.5, 0.4);
      els.push(
        <g key="chest" opacity={co}>
          <Rays x={540} y={1180} r={900} t={t} op={ex ? 1.2 * outAt(t, Q.FAIT30 + 0.8, 0.5) : 0.5 * leak} n={20} />
          <NeonChest x={540 + sx} y={1300 + sy} s={1.7 * pop(t, Q.COFFRE27 - 0.12, 0.4)} open={ex ? eOut(prog(t, Q.EXPLOSE29 - 0.04, 0.2)) : 0} lit={leak} rays={ex ? 1 : leak} leak={leak} t={t} rot={ex ? 0 : amp * 0.4 * Math.sin(t * 37)} />
          {ex ? <Confetti t={t} t0={Q.EXPLOSE29} x={540} y={1180} n={44} spread={1.4} seed={3} /> : null}
          {t > Q.FAIT30 - 0.05 ? <Confetti t={t} t0={Q.FAIT30} x={540} y={1010} n={44} spread={1.6} seed={7} /> : null}
        </g>,
      );
    }
  }
  // ── LA FIN : split screen (le canapé gris / TOI en or) ; partage + réveil 17:20 ; DEMAIN 17H20 ; ENSEMBLE
  if (t > Q.LACHE31 - 0.15 && t < Q.ENVOIE33 + 0.2) {
    const o = outAt(t, Q.ENVOIE33 - 0.15, 0.3);
    const inL = eOut(prog(t, Q.LACHE31 - 0.1, 0.4)), inR = eOut(prog(t, Q.LACHE31 + 0.05, 0.4));
    const off = prog(t, Q.TOI32 - 0.02, 0.25);
    const tv = off > 0 ? Math.max(0.02, 1 - off) : 1;
    els.push(
      <g key="split" opacity={o}>
        <g transform={`translate(${-560 * (1 - inL)} 0)`} opacity={1 - 0.75 * off}>
          <g transform={`translate(285 1130) scale(1 ${tv}) translate(-285 -1130)`}>
            <rect x={40} y={780} width={490} height={700} rx={26} fill="#151515" stroke="#6A6A6A" strokeWidth={4} />
            <Txt x={285} y={860} txt="ILS REGARDENT 📱" size={40} col="#BDBDBD" />
            <Couch x={285} y={1380} s={0.95} />
            <PoseFig x={285} y={1360} s={1.05} pose={PZ.sitIdle} fill="#8A8A8A" glow="none" id="couch" nod={10} />
            <rect x={300} y={1180} width={44} height={72} rx={8} fill="#7CC8FF" stroke={TS} strokeWidth={4} opacity={0.6 + 0.3 * Math.sin(t * 9)} />
          </g>
        </g>
        <g transform={`translate(${560 * (1 - inR)} 0)`}>
          <rect x={550} y={780} width={490} height={700} rx={26} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={5} filter={off > 0 ? `url(#glowS${FID})` : undefined} />
          <Txt x={795} y={860} txt={off > 0 ? 'TOI 🏆' : 'TOI ?'} size={46} col={C.goldHi} />
          {off > 0 ? (
            <g>
              <Rays x={795} y={1180} r={420} t={t} op={0.8 * off} n={14} />
              <PoseFig x={795} y={1430} s={1.35 * pop(t, Q.TOI32 - 0.05, 0.4)} pose={PZ.cheer} fill={C.goldHi} glow="s" id="toi" gold={1} bob={-8 * Math.abs(Math.sin(t * 6))} />
            </g>
          ) : <PoseFig x={795} y={1430} s={1.35} pose={PZ.stand} fill="#3A3A3A" glow="none" id="toi0" />}
        </g>
      </g>,
    );
  }
  const endOut = outAt(t, Q.TERMINE35 + 0.1, 0.35);
  if (t > Q.ENVOIE33 - 0.2 && endOut > 0.01) {
    els.push(<g key="sh" opacity={endOut}><ShareIconC x={330} y={1180} s={0.95 * pop(t, Q.ENVOIE33 - 0.12, 0.35) * (1 + 0.1 * Math.max(0, Math.sin((t - Q.ENVOIE33) * 8)))} col={C.goldHi} /></g>);
    els.push(<Txt key="shl" x={330} y={1330} txt="À TA SQUAD" size={42} col="#FFFFFF" op={endOut * prog(t, Q.SQUAD33 - 0.1, 0.25)} />);
  }
  if (t > Q.METS33 - 0.2 && endOut > 0.01) {
    const ring = t > Q.ALARME33 - 0.05 ? 1 : 0;
    els.push(
      <g key="al" opacity={endOut}>
        <AlarmClockM x={760} y={1170} s={0.95 * pop(t, Q.METS33 - 0.12, 0.35)} t={t} h={17} m={20} ring={ring} />
        <Txt x={760} y={1330} txt="17:20" size={56} col={C.goldHi} font="JB" w={800} op={prog(t, Q.ALARME33 - 0.1, 0.25)} />
      </g>,
    );
  }
  if (t > Q.DEMAIN34 - 0.15 && endOut > 0.01) {
    const s = crash(t, Q.H1720_34 - 0.04, 2.6) || pop(t, Q.DEMAIN34 - 0.1, 0.3) * 0.9;
    els.push(
      <g key="clk" opacity={endOut} transform={`translate(540 680) scale(${s})`}>
        <rect x={-380} y={-80} width={760} height={160} rx={30} fill="#070707" fillOpacity={0.9} stroke={C.goldHi} strokeWidth={6} filter={`url(#glowS${FID})`} />
        <circle cx={-295} cy={0} r={50} fill="none" stroke={C.goldHi} strokeWidth={7} />
        <line x1={-295} y1={0} x2={-295 + 30 * Math.sin(((17 + 20 / 60) * Math.PI) / 6)} y2={-30 * Math.cos(((17 + 20 / 60) * Math.PI) / 6)} stroke={C.goldHi} strokeWidth={7} strokeLinecap="round" />
        <line x1={-295} y1={0} x2={-295 + 40 * Math.sin((20 / 60) * 2 * Math.PI)} y2={-40 * Math.cos((20 / 60) * 2 * Math.PI)} stroke="#FFFFFF" strokeWidth={5} strokeLinecap="round" />
        <text x={45} y={30} textAnchor="middle" fontFamily="SG" fontWeight={800} fontSize={80} fill={C.goldHi} stroke={TS} strokeWidth={8} paintOrder="stroke">DEMAIN 17H20</text>
      </g>,
    );
  }
  if (t > Q.ENSEMBLE35 - 0.1) els.push(<Big key="ens" x={540} y={1420} txt="ENSEMBLE !" size={150} s={crash(t, Q.ENSEMBLE35 - 0.04, 3)} op={outAt(t, DUR19 - 1.0, 0.4)} rot={-4} />);
  if (t > Q.ENSEMBLE35 + 0.55) els.push(<Big key="dem2" x={540} y={770} txt="DEMAIN" size={190} s={pop(t, Q.ENSEMBLE35 + 0.6, 0.4)} op={outAt(t, DUR19 - 0.55, 0.4)} rot={-3} />);
  if (t > Q.ENSEMBLE35 - 0.05) els.push(<Confetti key="cf" t={t} t0={Q.ENSEMBLE35} x={540} y={1100} n={40} spread={1.5} seed={11} />);
  return <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>{els}</svg>;
};
// le portail en espace écran (derrière le jeton)
const PortalLayer: React.FC<{t: number}> = ({t}) => {
  if (t < Q.EVENT12 - 0.1 || t > Q.SOIR14 + 0.3) return null;
  const p = eOut(prog(t, Q.EVENT12 - 0.05, 0.5)) * (1 - eInOut(prog(t, Q.SOIR14 - 0.25, 0.4)));
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      {t > Q.EVENT12 - 0.05 && t < Q.EVENT12 + 0.6 ? Array.from({length: 8}).map((_, i) => {
        const a = (i / 8) * Math.PI * 2 + 0.3, pp = prog(t, Q.EVENT12 - 0.05, 0.5);
        return <path key={i} d={`M540 1060 L${540 + Math.cos(a) * 160 * pp} ${1060 + Math.sin(a) * 200 * pp} L${540 + Math.cos(a + 0.2) * 420 * pp} ${1060 + Math.sin(a + 0.2) * 520 * pp}`} fill="none" stroke="#FFFFFF" strokeWidth={6} opacity={1 - pp} />;
      }) : null}
      <Portal x={540} y={1060} p={p} t={t} />
    </svg>
  );
};
// ═════════════ L'encart « guide » (écran seulement, pas dans la voix) : les 4–5 dernières secondes ═════════════
const GUIDE_A = DUR19 - 4.6;
const GuideInset: React.FC<{t: number}> = ({t}) => {
  if (t < GUIDE_A - 0.05) return null;
  const pin = prog(t, GUIDE_A, 0.5), pout = prog(t, DUR19 - 0.4, 0.3);
  const y = 1920 - (1920 - 1560) * (pin < 1 ? 1 - Math.pow(1 - pin, 3) * Math.cos(pin * 6) : 1) + 400 * eInOut(pout);
  const hand = 1 + 0.18 * Math.max(0, Math.sin((t - GUIDE_A) * 7));
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: y, height: 190, borderRadius: 28, background: 'rgba(8,8,8,0.78)', border: '3px solid #E9C77B', boxShadow: '0 0 18px rgba(233,199,123,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 30px'}}>
      <div style={{fontFamily: 'SG', fontWeight: 700, fontSize: 46, lineHeight: 1.3, color: '#FFFFFF'}}>
        🎬 Tu veux faire des vidéos comme ça ?<br />
        Le guide est <span style={{color: '#FFE3A3'}}>dans ma bio</span> <span style={{display: 'inline-block', transform: `scale(${hand.toFixed(3)}) translateY(${(-6 * (hand - 1) / 0.18).toFixed(1)}px)`}}>👆</span>
      </div>
    </div>
  );
};
// ═════════════ Le bandeau du haut : JETON PIRATE · la partie · 5 DÉC ═════════════
const STEPS: [number, string][] = [[Q.ECOUTE4 - 0.05, 'PLANNING'], [Q.SOIR14 - 0.05, 'CE SOIR'], [Q.MERE19 - 0.1, 'LES EXCUSES'], [Q.IMAGINE25 - 0.1, 'DEMAIN SOIR']];
const Hud34: React.FC<{t: number}> = ({t}) => {
  const cur = STEPS.filter(([a]) => t >= a).pop();
  const op = prog(t, Q.ECOUTE4 - 0.05, 0.3) * outAt(t, Q.LACHE31 - 0.2, 0.3);
  const bump = cur ? 1 + gl(t, cur[0] + 0.06, 0.2, 0.12) : 1;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
      <text x={60} y={206} fontFamily="JB" fontWeight={800} fontSize={40} fill={C.goldDim} stroke={TS} strokeWidth={8} paintOrder="stroke">&gt;</text>
      <text x={92} y={206} fontFamily="JB" fontWeight={800} fontSize={40} fill="#DCDCDC" stroke={TS} strokeWidth={8} paintOrder="stroke">JETON PIRATE</text>
      <g transform="translate(930 192)">
        <rect x={-92} y={-30} width={184} height={60} rx={12} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={3} />
        <text x={0} y={14} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={40} fill={C.goldHi}>5 DÉC</text>
      </g>
      {cur && op > 0.01 ? (
        <g opacity={op} transform={`translate(600 192) scale(${bump})`}>
          <rect x={-170} y={-34} width={340} height={68} rx={34} fill="#0B0B0B" stroke={C.goldHi} strokeWidth={3} />
          <text x={0} y={14} textAnchor="middle" fontFamily="SG" fontWeight={700} fontSize={40} fill={C.goldHi}>{cur[1]}</text>
        </g>
      ) : null}
    </svg>
  );
};
