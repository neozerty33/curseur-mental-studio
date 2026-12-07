// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO « RÉVEILLE-TOI, 24 JOURS AVANT 2027 » (07/12/2026) — voix, script et brief de Fabian.
//  Organisation : objets.tsx (les objets flat) · scenes.tsx (ancres, personnage, scènes, caméra, impacts) · Video.tsx.
//  Pas de flashs ni de voiles du moteur (ce sont des dégradés) : les explosions de lumière sont dessinées en aplats dans scenes.tsx.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../../theme';
import {Cadre} from '../../engine/Cadre';
import {CamState} from '../../engine/camera';
import {Hud} from '../../engine/Hud';
import {BLOCS} from './mots';
import {camera as cam0, DUREE, Scene, SECOUSSES, T_BOUCLE} from './scenes';
export {DUREE};

// la boucle : après le dernier flash doré, cut sec sur le réveil du début qui sonne (le temps rejoint 0 pile à la fin)
const camera = (t: number): CamState => (t >= T_BOUCLE ? cam0(t - DUREE) : cam0(t));
const scene = (t: number, cam: CamState) => (t >= T_BOUCLE ? Scene(t - DUREE, cam) : Scene(t, cam));

export const Video_ReveilleToi: React.FC = () => {
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill>
      <Cadre blocs={BLOCS} duree={DUREE} camera={camera} scene={scene} secousses={SECOUSSES} nom="reveille-toi" flou={0.25} />
      <Hud t={t} serie="CURSEUR MENTAL" etiquette="24 JOURS" />
    </AbsoluteFill>
  );
};
