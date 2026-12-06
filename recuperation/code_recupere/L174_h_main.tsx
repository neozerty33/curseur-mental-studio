// ═════════════ Composition — vidéo 34 ═════════════
const POP_CURVE = '0 0.22 0.58 0.82 0.95 1', POP_A = 0.85, POP_SAT = 1.25;
const SHAKES = (): [number, number][] => [
  [Q.DEMAIN0, 16], [Q.FOISDIX3, 24], [Q.JONESY8 + 0.5, 12], [Q.FOISDIX10, 14], [Q.FOISVINGT11, 18], [Q.GARANTI13, 16], [Q.FATIGUE18, 14],
  [Q.PEUT22, 16], [Q.EXPLOSE29, 26], [Q.FAIT30, 18], [Q.TOI32, 10], [Q.H1720_34, 10], [Q.ENSEMBLE35, 20],
];
export const DemainVideo: React.FC = () => {
  useFonts();
  const frame = useCurrentFrame();
  FID = '-f' + frame;
  const t = frame / FPS19;
  const T = tw(t);
  // la rotation douce de la caméra boucle exactement sur la durée (1re image = dernière image)
  const cam = {...camAt(T), rot: 0.4 * Math.sin((2 * Math.PI * T) / DUR19)};
  const cands = [
    {f: flashAt(t, Q.DEMAIN0 - 0.04) * 0.4, x: 540, y: 770, t0: Q.DEMAIN0 - 0.04},
    {f: flashAt(t, Q.FOISDIX3 - 0.04) * 0.65, x: 540, y: 1020, t0: Q.FOISDIX3 - 0.04},
    {f: flashAt(t, Q.JONESY8 + 0.46) * 0.4, x: CX, y: 1450, t0: Q.JONESY8 + 0.46},
    {f: flashAt(t, Q.FOISDIX10 - 0.04) * 0.4, x: CX + 110, y: 1260, t0: Q.FOISDIX10 - 0.04},
    {f: flashAt(t, Q.FOISVINGT11 - 0.04) * 0.5, x: CX + 170, y: 1260, t0: Q.FOISVINGT11 - 0.04},
    {f: flashAt(t, Q.EVENT12 - 0.04) * 0.45, x: 540, y: 1060, t0: Q.EVENT12 - 0.04},
    {f: flashAt(t, Q.GARANTI13 - 0.04) * 0.45, x: 540, y: 1470, t0: Q.GARANTI13 - 0.04},
    {f: flashAt(t, Q.EXPLOSE29 - 0.04) * 0.8, x: 540, y: 1200, t0: Q.EXPLOSE29 - 0.04},
    {f: flashAt(t, Q.FAIT30 - 0.04) * 0.6, x: 540, y: 1010, t0: Q.FAIT30 - 0.04},
    {f: flashAt(t, Q.TOI32 - 0.04) * 0.4, x: 795, y: 1200, t0: Q.TOI32 - 0.04},
    {f: flashAt(t, Q.ENSEMBLE35 - 0.04) * 0.55, x: 540, y: 1100, t0: Q.ENSEMBLE35 - 0.04},
  ];
  const best = cands.reduce((a, b) => (b.f > a.f ? b : a));
  const flash = best.f;
  const fr = lerp(250, 900, eOut(prog(t, best.t0, 0.5)));
  const gf = (t0: number, a: number) => (t > t0 - 0.04 ? a * Math.exp(-(t - t0 + 0.04) / 0.3) : 0);
  const goldFlash = Math.max(gf(Q.DEMAIN0, 0.25), gf(Q.FOISDIX3, 0.45), gf(Q.JONESY8 + 0.5, 0.2), gf(Q.FOISDIX10, 0.25), gf(Q.FOISVINGT11, 0.35), gf(Q.EVENT12, 0.25), gf(Q.GARANTI13, 0.3), gf(Q.FAIT30, 0.45), gf(Q.TOI32, 0.2), gf(Q.ENSEMBLE35, 0.4));
  const redFlash = Math.max(gf(Q.FATIGUE18, 0.3), gf(Q.PEUT22, 0.3));
  const whiteFlash = gf(Q.EXPLOSE29, 0.85);
  const bright = 1 + 0.35 * flash;
  let sh = 0;
  for (const [t0, a] of SHAKES()) {
    const d = t - t0;
    if (d >= 0 && d < 0.35) sh += a * Math.exp(-d * 14) * Math.cos(d * 2 * Math.PI * 15);
  }
  const topShade = 0.55;
  const tilt = 7 + 3 * clamp((cam.z - 0.9) / 1.8) + 1.2 * Math.sin(T * 0.6) * Math.sin(Math.PI * clamp(T / DUR19));
  return (
    <AbsoluteFill style={{background: NIGHT, overflow: 'hidden'}}>
      <GlitchDefs d={0} dt={3} />
      <div style={{position: 'absolute', inset: 0, transform: Math.abs(sh) > 0.05 ? `translate(${sh * 0.5}px, ${sh}px)` : undefined}}>
        <div style={{position: 'absolute', inset: 0, filter: `brightness(${bright.toFixed(3)})`}}>
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0, transformOrigin: '50% 60%', transform: `perspective(2200px) rotateX(${tilt.toFixed(3)}deg) scale(1.08)`}}>
            <Defs sumBlur={0} />
            <defs>
              <filter id={`pop${FID}`} filterUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920} colorInterpolationFilters="sRGB">
                <feComponentTransfer in="SourceGraphic" result="c">
                  <feFuncR type="table" tableValues={POP_CURVE} />
                  <feFuncG type="table" tableValues={POP_CURVE} />
                  <feFuncB type="table" tableValues={POP_CURVE} />
                  <feFuncA type="gamma" amplitude={1} exponent={POP_A} offset={0} />
                </feComponentTransfer>
                <feColorMatrix in="c" type="saturate" values={String(POP_SAT)} />
              </filter>
            </defs>
            <g transform={camTf(cam)}>
              <MapLayer34 t={T} />
            </g>
            <g filter={`url(#pop${FID})`}>
              <g transform={camTf(cam)}>
                <Scene34 t={T} />
              </g>
            </g>
          </svg>
          <Clouds34 t={T} z={cam.z} />
          <PortalLayer t={T} />
          <Carousel t={T} front={false} />
          <Tokens34 t={T} />
          <Carousel t={T} front={true} />
          <Light t={T} cam={cam} flash={flash} fx={best.x} fy={best.y} fr={fr} />
        </div>
        <div style={{position: 'absolute', inset: 0, opacity: topShade, background: 'linear-gradient(180deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.6) 14%, rgba(0,0,0,0.25) 26%, rgba(0,0,0,0) 34%)'}} />
        <UI34 t={T} />
        <GuideInset t={T} />
        {goldFlash > 0.01 ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 50%, rgba(255,226,140,0.95) 0%, rgba(233,180,70,0.75) 45%, rgba(160,110,20,0.55) 100%)', opacity: goldFlash, mixBlendMode: 'screen'}} /> : null}
        {redFlash > 0.01 ? <div style={{position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 55%, rgba(255,90,90,0.85) 0%, rgba(200,30,30,0.5) 55%, rgba(90,0,0,0.3) 100%)', opacity: redFlash, mixBlendMode: 'screen'}} /> : null}
        {whiteFlash > 0.01 ? <div style={{position: 'absolute', inset: 0, background: '#FFFFFF', opacity: whiteFlash}} /> : null}
      </div>
      <div style={{position: 'absolute', inset: 0}}>
        <TextLayer t={t} />
      </div>
      <Hud34 t={t} />
    </AbsoluteFill>
  );
};
