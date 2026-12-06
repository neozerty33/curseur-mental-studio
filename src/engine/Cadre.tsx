// ═══════════════════════════════════════════════════════════════════════════
//  LE CADRE : assemble toutes les couches d'une vidéo, dans le bon ordre
//   1. le fond (noir + grille)
//   2. le décor vu par la caméra (avec flou de mouvement quand elle file)
//   3. la lumière des flashs
//   4. les voiles (doré / rouge / blanc)
//   5. les sous-titres
//   6. le HUD
//  Les secousses font trembler les couches 1 à 4 (jamais les sous-titres : ils restent lisibles).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, Audio, getStaticFiles, staticFile, useCurrentFrame} from 'remotion';
import {C, FPS, MONTRER_ZONES, ZONE} from '../theme';
import {camTf, CamState, versEcran} from './camera';
import {Defs} from './Defs';
import {FID, setFID} from './fid';
import {Fond} from './Fond';
import {Hud} from './Hud';
import {flashA, Lumiere, Voile, Voiles} from './Lumiere';
import {eOut, lerp, prog} from './maths';
import {Blocs} from './mots';
import {usePolices} from './polices';
import {SousTitres} from './SousTitres';

export type Flash = {t0: number; x: number; y: number; force?: number; rayon?: number};
export type Secousse = [number, number]; // [moment, intensité en pixels]

type Props = {
  blocs: Blocs;
  duree: number;
  camera: (t: number) => CamState;
  scene: (t: number, cam: CamState) => React.ReactNode; // le décor (coordonnées du monde)
  flashs?: Flash[];
  voiles?: Voile[];
  secousses?: Secousse[];
  hud?: {serie: string; etiquette: string; bosses?: number[]};
  assombrir?: (t: number) => number; // 0 → 1 : plonge l'image dans la pénombre (passages « imagine… »)
  nom?: string; // le nom de la vidéo : le Studio joue son mix (public/ecoute/<nom>.mp3, écrit par « npm run mix »)
  flou?: number; // la force du flou de mouvement des fouets (1 = celui du kit ; 0,25 = image presque toujours nette)
};

export const Cadre: React.FC<Props> = ({blocs, duree, camera, scene, flashs = [], voiles = [], secousses = [], hud, assombrir, nom, flou = 1}) => {
  // le son dans le Studio (s'il existe) : on voit ET on entend la vidéo en direct
  const ecoute = nom ? getStaticFiles().find((f) => f.name === `ecoute/${nom}.mp3`) : undefined;
  usePolices();
  const frame = useCurrentFrame();
  setFID(frame);
  const t = frame / FPS;
  const cam = camera(t);
  // flou de mouvement : calculé à partir de la vitesse de la caméra entre deux images
  const cam0 = camera(Math.max(0, t - 1 / FPS));
  const vx = (cam.x - cam0.x) * cam.z, vy = (cam.y - cam0.y) * cam.z, vz = Math.abs(cam.z - cam0.z) * 900;
  const bx = flou * Math.min(12, Math.abs(vx) * 0.3 + vz * 0.2), by = flou * Math.min(12, Math.abs(vy) * 0.3 + vz * 0.2);
  // le flash le plus fort à cet instant
  let best = {f: 0, x: 540, y: 960, r: 700};
  for (const fl of flashs) {
    const f = flashA(t, fl.t0) * (fl.force ?? 0.4);
    if (f > best.f) {
      const sp = versEcran(cam, fl.x, fl.y);
      best = {f, x: sp.x, y: sp.y, r: lerp(250, fl.rayon ?? 700, eOut(prog(t, fl.t0, 0.5)))};
    }
  }
  // la secousse : une oscillation amortie de 0,35 s
  let sh = 0;
  for (const [t0, a] of secousses) {
    const d = t - t0;
    if (d >= 0 && d < 0.35) sh += a * Math.exp(-d * 14) * Math.cos(d * 2 * Math.PI * 15);
  }
  const lum = (1 + 0.4 * best.f) * (1 - 0.55 * (assombrir ? assombrir(t) : 0));
  return (
    <AbsoluteFill style={{background: C.bg, overflow: 'hidden'}}>
      {ecoute ? <Audio src={staticFile(`ecoute/${nom}.mp3`)} /> : null}
      <div style={{position: 'absolute', inset: 0, transform: Math.abs(sh) > 0.05 ? `translate(${sh * 0.5}px, ${sh}px)` : undefined}}>
        <div style={{position: 'absolute', inset: 0, filter: `brightness(${lum.toFixed(3)})`}}>
          <Fond />
          <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
            <Defs />
            <defs>
              <filter id={`flou${FID}`} x="-10%" y="-10%" width="120%" height="120%">
                <feGaussianBlur stdDeviation={`${bx.toFixed(2)} ${by.toFixed(2)}`} />
              </filter>
            </defs>
            <g filter={bx > 1.2 || by > 1.2 ? `url(#flou${FID})` : undefined}>
              <g transform={camTf(cam)}>{scene(t, cam)}</g>
            </g>
          </svg>
          <Lumiere t={t} force={best.f} x={best.x} y={best.y} rayon={best.r} />
        </div>
        <Voiles t={t} voiles={voiles} />
      </div>
      <SousTitres blocs={blocs} t={t} duree={duree} />
      {hud ? <Hud t={t} serie={hud.serie} etiquette={hud.etiquette} bosses={hud.bosses} /> : null}
      {MONTRER_ZONES ? <ZonesSures /> : null}
    </AbsoluteFill>
  );
};

// le calque de contrôle (MONTRER_ZONES = true dans theme.ts) : ce que l'interface de TikTok recouvre
const ZonesSures: React.FC = () => (
  <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
    <rect x={0} y={0} width={1080} height={ZONE.hudHaut - 30} fill="#FF0000" opacity={0.18} />
    <rect x={0} y={1920 - ZONE.basInterdit} width={1080} height={ZONE.basInterdit} fill="#FF0000" opacity={0.25} />
    <rect x={1080 - ZONE.droiteInterdite} y={700} width={ZONE.droiteInterdite} height={1920 - 700 - ZONE.basInterdit} fill="#FF0000" opacity={0.25} />
    <rect x={ZONE.soustitresGauche} y={ZONE.soustitresHaut} width={ZONE.soustitresLargeur} height={300} fill="none" stroke="#00E5FF" strokeWidth={3} strokeDasharray="12 8" />
    <text x={ZONE.soustitresGauche + 8} y={ZONE.soustitresHaut + 290} fill="#00E5FF" fontSize={22} fontFamily="JB">ZONE DES SOUS-TITRES</text>
    <text x={20} y={1920 - ZONE.basInterdit + 40} fill="#FF8080" fontSize={26} fontFamily="JB">LÉGENDE + MUSIQUE TIKTOK : RIEN D'IMPORTANT ICI</text>
    <line x1={0} y1={960} x2={1080} y2={960} stroke="#00E5FF" strokeWidth={2} opacity={0.5} strokeDasharray="6 10" />
  </svg>
);
