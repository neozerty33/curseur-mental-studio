import React from 'react';
import {C, CG, GOLD_LT, GOLD_DK, PS, FID, fx, clamp, lerp, mixHex} from './_base';

// ── Silhouette lisible même très lumineuse (sinon on ne voit plus le personnage, juste un halo) :
//    3 passes = le glow (flouté), un LISERÉ SOMBRE de RIM px tout autour, puis la silhouette nette par-dessus.
//    Le liseré sépare la forme de son propre halo : le glow / bloom ne peut plus « manger » le personnage.
export const RIM = 9, RIM_COL = '#050505';
// bras [épaule°, coude°], jambes [cuisse°, genou°] ; 0° = vers le bas, + = vers l'avant (même trait que RunFig)
export type Limb = [number, number];
export const armD = ([u, b]: Limb) => {
  const up = (u * Math.PI) / 180, fo = ((u + b) * Math.PI) / 180;
  const ex = Math.sin(up) * 28, ey = -112 + Math.cos(up) * 28;
  return `M0 -112 L${ex} ${ey} L${ex + Math.sin(fo) * 26} ${ey + Math.cos(fo) * 26}`;
};
export const legD = ([th, kn]: Limb) => {
  const l = legPts(th, kn);
  return `M0 -62 L${l.kx} ${l.ky} L${l.fx} ${l.fy}`;
};
export type PoseSet = {la: Limb; ra: Limb; ll: Limb; rl: Limb; lean?: number; nod?: number};
export const PZ: Record<string, PoseSet> = {
  stand: {la: [10, 12], ra: [-8, 12], ll: [5, 0], rl: [-5, 0]},
  hold: {la: [28, 78], ra: [18, 88], ll: [5, 0], rl: [-5, 0]},
  cheer: {la: [160, 12], ra: [200, -12], ll: [8, 0], rl: [-8, 0]},
  sit: {la: [28, 78], ra: [18, 88], ll: [95, 95], rl: [88, 92]},
  sitIdle: {la: [12, 40], ra: [-6, 40], ll: [95, 95], rl: [88, 92]},
  scared: {la: [150, 115], ra: [135, 125], ll: [14, 28], rl: [-12, 26], lean: -6},
  show: {la: [92, 8], ra: [12, 30], ll: [95, 95], rl: [88, 92]},
  cry: {la: [140, 112], ra: [128, 118], ll: [5, 0], rl: [-5, 0], nod: 22},
  slump: {la: [4, 6], ra: [-4, 6], ll: [5, 0], rl: [-5, 0], nod: 18, lean: 4},
  open: {la: [70, 20], ra: [60, 28], ll: [18, 22], rl: [-14, 18], lean: 10},
  aim: {la: [86, 2], ra: [70, 30], ll: [12, 4], rl: [-10, 4], lean: 4},
};
export const mixPose = (a: PoseSet, b: PoseSet, p: number): PoseSet => {
  const m = (x: Limb, y: Limb): Limb => [lerp(x[0], y[0], p), lerp(x[1], y[1], p)];
  return {la: m(a.la, b.la), ra: m(a.ra, b.ra), ll: m(a.ll, b.ll), rl: m(a.rl, b.rl), lean: lerp(a.lean ?? 0, b.lean ?? 0, p), nod: lerp(a.nod ?? 0, b.nod ?? 0, p)};
};
export const PoseFig: React.FC<{x: number; y: number; s: number; pose: PoseSet; fill?: string; op?: number; glow?: 'n' | 's' | 'none'; flip?: boolean; cap?: number; lean?: number; nod?: number; fall?: number; gold?: number; id?: string; bob?: number; children?: React.ReactNode; hat?: React.ReactNode}> = ({x, y, s, pose, fill = C.fg, op = 1, glow = 'n', flip = false, cap = 0, lean = 0, nod = 0, fall = 0, gold = 0, id = 'f', bob = 0, children, hat}) => {
  if (op <= 0.01) return null;
  const filt = glow === 'none' ? undefined : glow === 's' ? `url(#glowWide${FID})` : `url(#glow${FID})`;
  const nd = (pose.nod ?? 0) + nod;
  const back = (col: string, ex: number) => (
    <>
      <path d={legD(pose.rl)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.75} />
      <path d={armD(pose.ra)} fill="none" stroke={col} strokeWidth={15 + ex} strokeLinecap="round" strokeLinejoin="round" opacity={ex ? 1 : 0.75} />
      <path d={legD(pose.ll)} fill="none" stroke={col} strokeWidth={19 + ex} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={-21 - ex / 2} y={-124 - ex / 2} width={42 + ex} height={70 + ex} rx={21 + ex / 2} fill={col} />
      <g transform={`rotate(${nd} 0 -126)`}><circle cx={4} cy={-150} r={24 + ex / 2} fill={col} /></g>
    </>
  );
  const front = (col: string, ex: number) => <path d={armD(pose.la)} fill="none" stroke={col} strokeWidth={15 + ex} strokeLinecap="round" strokeLinejoin="round" />;
  const cid = `pf${id}${FID}`;
  const H = 175 * clamp(gold);
  return (
    <g opacity={op}>
      <g transform={`translate(${x} ${y + bob}) scale(${flip ? -s : s} ${s}) rotate(${fall * 82} 0 0) rotate(${(pose.lean ?? 0) + lean} 0 -20)`}>
        <g filter={filt}>{back(gold > 0.5 ? CG : fill, 0)}{front(gold > 0.5 ? CG : fill, 0)}</g>
        {back(RIM_COL, RIM)}
        {back(fill, 0)}
        {gold > 0.01 ? (
          <>
            <clipPath id={cid}><rect x={-100} y={-H} width={200} height={H + 40} /></clipPath>
            <g clipPath={`url(#${cid})`}>{back(CG, 0)}</g>
          </>
        ) : null}
        <g transform={`rotate(${nd} 0 -126)`}>
          {cap > 0.01 ? (
            <g opacity={cap}>
              <path d="M-23 -154 A27 27 0 0 1 31 -154 Z" fill="#0B0B0B" stroke={C.gold} strokeWidth={4.5} strokeLinejoin="round" />
              <path d="M27 -156 L54 -151" stroke={C.gold} strokeWidth={7} strokeLinecap="round" />
              <circle cx={4} cy={-180} r={4} fill={C.gold} />
            </g>
          ) : null}
          {hat}
        </g>
        {children}
        {front(RIM_COL, RIM)}
        {front(fill, 0)}
        {gold > 0.01 ? <g clipPath={`url(#${cid})`}>{front(CG, 0)}</g> : null}
      </g>
    </g>
  );
};
// toi : grand, blanc (gris quand tu perds) ; fall = il tombe ; gold = il se remplit d'or ; bob = rebond de course
export const Me: React.FC<{x: number; y: number; pose: PoseSet; grey?: number; op?: number; flip?: boolean; lean?: number; nod?: number; fall?: number; gold?: number; bob?: number; id?: string; children?: React.ReactNode; hat?: React.ReactNode}> = ({x, y, pose, grey = 0, op = 1, flip, lean, nod, fall, gold, bob, id = 'me', children, hat}) => (
  <PoseFig x={x} y={y} s={PS} pose={pose} fill={grey > 0.01 ? mixHex('#FFFFFF', '#7A7A7A', grey) : C.fg} op={op} flip={flip} lean={lean} nod={nod} fall={fall} gold={gold} bob={bob} id={id} hat={hat}>{children}</PoseFig>
);
export const legPts = (thigh: number, knee: number) => {
  const a = (thigh * Math.PI) / 180, b = ((thigh - knee) * Math.PI) / 180;
  const kx = Math.sin(a) * 36, ky = -62 + Math.cos(a) * 36;
  return {kx, ky, fx: kx + Math.sin(b) * 36, fy: ky + Math.cos(b) * 36};
};
export const RunFig: React.FC<{x: number; y: number; s: number; ph: number; run: number; fall?: number; lean?: number; fill?: string; op?: number; glow?: 'n' | 's' | 'none'}> = ({x, y, s, ph, run, fall = 0, lean = 14, fill = C.fg, op = 1, glow = 'n'}) => {
  if (op <= 0.01) return null;
  const A = 42 * run;
  const legs = [0, Math.PI].map((o) => {
    const p = ph + o;
    const thigh = A * Math.sin(p) + (1 - run) * (o ? -5 : 5);
    const knee = run * (12 + 70 * Math.max(0, -Math.cos(p)));
    return legPts(thigh, knee);
  });
  const arms = [0, Math.PI].map((o) => {
    const p = ph + o;
    const up = ((-A * 1.15 * Math.sin(p) + (1 - run) * (o ? -8 : 8) - fall * 120) * Math.PI) / 180;
    const fore = up - ((75 * run + 8) * Math.PI) / 180;
    const sx = 0, sy = -112;
    const ex = sx + Math.sin(up) * 28, ey = sy + Math.cos(up) * 28;
    return {ex, ey, hx: ex + Math.sin(fore) * 26, hy: ey + Math.cos(fore) * 26, sx, sy};
  });
  const bob = -Math.abs(Math.sin(ph)) * 12 * run;
  const ang = lean * run + fall * 82;
  const filt = glow === 'none' ? undefined : glow === 's' ? `url(#glowWide${FID})` : `url(#glow${FID})`;
  return (
    <g opacity={op} filter={filt}>
      <g transform={`translate(${x} ${y + bob * s}) scale(${s}) rotate(${ang} 0 ${fall > 0 ? 0 : -62})`}>
        {legs.map((l, i) => (
          <path key={'l' + i} d={`M0 -62 L${l.kx} ${l.ky} L${l.fx} ${l.fy}`} fill="none" stroke={fill} strokeWidth={19} strokeLinecap="round" strokeLinejoin="round" opacity={i ? 0.75 : 1} />
        ))}
        <rect x={-21} y={-124} width={42} height={70} rx={21} fill={fill} />
        <circle cx={4} cy={-150} r={24} fill={fill} />
        {arms.map((a, i) => (
          <path key={'a' + i} d={`M${a.sx} ${a.sy} L${a.ex} ${a.ey} L${a.hx} ${a.hy}`} fill="none" stroke={fill} strokeWidth={15} strokeLinecap="round" strokeLinejoin="round" opacity={i ? 0.75 : 1} />
        ))}
      </g>
    </g>
  );
};
// pose de course (mêmes angles que RunFig)
export const runPose = (ph: number, run: number): PoseSet => {
  const A = 42 * run;
  const leg = (o: number): Limb => {
    const p = ph + o;
    return [A * Math.sin(p) + (1 - run) * (o ? -5 : 5), run * (12 + 70 * Math.max(0, -Math.cos(p)))];
  };
  const arm = (o: number): Limb => {
    const p = ph + o;
    return [-A * 1.15 * Math.sin(p) + (1 - run) * (o ? -8 : 8), -(75 * run + 8)];
  };
  return {la: arm(0), ra: arm(Math.PI), ll: leg(0), rl: leg(Math.PI), lean: 14 * run};
};
export const FillFig: React.FC<{id: string; x: number; y: number; s: number; ph: number; run: number; fill: number; bow?: number; grey?: number; fall?: number; op?: number; flip?: boolean}> = ({id, x, y, s, ph, run, fill, bow = 0, grey = 0, fall = 0, op = 1, flip = false}) => {
  if (op <= 0.01) return null;
  const col = grey > 0.01 ? mixHex('#FFFFFF', '#8A8A8A', grey) : C.fg;
  const H = 175 * s;
  const cid = `cf${id}${FID}`;
  const tf = `translate(${x} ${y}) rotate(${10 * bow}) scale(${flip ? -1 : 1} ${1 - 0.16 * bow}) translate(${-x} ${-y})`;
  return (
    <g opacity={op} transform={tf}>
      <RunFig x={x} y={y} s={s} ph={ph} run={run} fall={fall} fill={col} />
      {fill > 0.01 ? (
        <>
          <clipPath id={cid}>
            <rect x={x - 90 * s} y={y - H * fill} width={180 * s} height={H * fill + 30} />
          </clipPath>
          <g clipPath={`url(#${cid})`}>
            <RunFig x={x} y={y} s={s} ph={ph} run={run} fall={fall} fill={C.goldHi} glow="s" />
          </g>
          {fill < 0.98 ? <line x1={x - 32 * s} x2={x + 32 * s} y1={y - H * fill} y2={y - H * fill} stroke={C.goldHi} strokeWidth={3} opacity={0.8} /> : null}
        </>
      ) : null}
    </g>
  );
};
export const CapBack = () => <g><path d="M-22 -156 A27 27 0 0 1 30 -156 Z" fill={GOLD_LT} stroke={GOLD_DK} strokeWidth={3} /><path d="M-20 -158 L-46 -152" stroke={GOLD_LT} strokeWidth={7} strokeLinecap="round" /></g>;
export const Beanie = () => <path d="M-22 -160 Q-20 -186 4 -188 Q28 -186 30 -160 Z" fill={GOLD_LT} stroke={GOLD_DK} strokeWidth={3} />;
export const Spikes = () => <path d="M-20 -164 L-16 -190 L-6 -170 L2 -196 L10 -170 L20 -192 L22 -166 L32 -180 L30 -158" fill="none" stroke={GOLD_LT} strokeWidth={6} strokeLinejoin="round" strokeLinecap="round" />;
export const Headset = () => (
  <g>
    <path d="M-22 -150 Q4 -192 30 -150" fill="none" stroke="#DADADA" strokeWidth={6} />
    <rect x={-30} y={-160} width={12} height={22} rx={5} fill="#0B0B0B" stroke="#DADADA" strokeWidth={4} />
    <rect x={26} y={-160} width={12} height={22} rx={5} fill="#0B0B0B" stroke="#DADADA" strokeWidth={4} />
    <path d="M32 -140 Q40 -124 22 -122" fill="none" stroke="#DADADA" strokeWidth={4} />
    <circle cx={20} cy={-122} r={4} fill={C.goldHi} />
  </g>
);
// coiffures / accessoires (dessinés dans la tête de PoseFig, repère : tête en (4, -150), rayon 24)
export const TwinTails = () => (
  <g>
    <path d="M-18 -168 Q-52 -150 -50 -96 Q-46 -70 -58 -48" fill="none" stroke={GOLD_LT} strokeWidth={11} strokeLinecap="round" />
    <path d="M26 -168 Q60 -150 58 -96 Q54 -70 66 -48" fill="none" stroke={GOLD_LT} strokeWidth={11} strokeLinecap="round" />
    <path d="M-18 -170 Q4 -186 28 -170" fill="none" stroke={GOLD_LT} strokeWidth={8} strokeLinecap="round" />
  </g>
);
// un casque de soldat (pour « soldat »)
export const Helmet = () => (
  <g>
    <path d="M-34 -150 Q-34 -196 4 -198 Q42 -196 42 -150 Z" fill="#3E4A2A" stroke={C.goldHi} strokeWidth={4} />
    <path d="M-44 -150 H52" stroke={C.goldHi} strokeWidth={6} strokeLinecap="round" />
  </g>
);
// tricorne du capitaine (posé sur le coffre)
export const CaptainHat: React.FC<{x: number; y: number; s: number}> = ({x, y, s}) =>
  s > 0.01 ? (
    <g transform={`translate(${x} ${y}) scale(${s})`} filter={`url(#glowS${FID})`}>
      <path d="M-160 0 Q-80 -110 0 -120 Q80 -110 160 0 Q80 -40 0 -36 Q-80 -40 -160 0 Z" fill="#0B0B0B" stroke={C.goldHi} strokeWidth={7} strokeLinejoin="round" />
      <circle cx={0} cy={-72} r={20} fill="#FFFFFF" />
      <path d="M-12 -66 L12 -50 M12 -66 L-12 -50" stroke="#0B0B0B" strokeWidth={5} />
      <circle cx={-8} cy={-78} r={4} fill="#0B0B0B" /><circle cx={8} cy={-78} r={4} fill="#0B0B0B" />
    </g>
  ) : null;
