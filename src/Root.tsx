// ═══════════════════════════════════════════════════════════════════════════
//  LA LISTE DE TES VIDÉOS (les « compositions »)
//  Chaque vidéo = une ligne <Composition … />. L'id est le nom que tu donnes aux commandes
//  (ex. « npm run rendu -- exemple »). « npm run nouvelle -- mon-nom » ajoute les lignes toute seule.
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {Composition} from 'remotion';
import {FPS, HAUTEUR, LARGEUR} from './theme';
import {DUREE as DUREE_EXEMPLE, VideoExemple} from './videos/exemple/Video';
import {Catalogue, DUREE_CATALOGUE} from './videos/catalogue/Catalogue';
import {DUREE as DUREE_V29, Video29} from './videos/v29/Video';
import {DUREE as DUREE_VIDEO_SCANDALE, Video_Scandale} from './videos/scandale/Video';
import {DUREE as DUREE_VIDEO_REVEILLETOI, Video_ReveilleToi} from './videos/reveille-toi/Video';
import {Couverture_ReveilleToi_A, Couverture_ReveilleToi_B} from './videos/reveille-toi/Couverture';
import {DUREE as DUREE_VIDEO_DOOMSDAY1, Video_Doomsday1} from './videos/doomsday-1/Video';
// ↑ IMPORTS (npm run nouvelle ajoute ici)

export const Racine: React.FC = () => (
  <>
    <Composition id="exemple" component={VideoExemple} durationInFrames={Math.round(DUREE_EXEMPLE * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="catalogue" component={Catalogue} durationInFrames={Math.round(DUREE_CATALOGUE * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="v29" component={Video29} durationInFrames={Math.round(DUREE_V29 * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="scandale" component={Video_Scandale} durationInFrames={Math.round(DUREE_VIDEO_SCANDALE * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="reveille-toi" component={Video_ReveilleToi} durationInFrames={Math.round(DUREE_VIDEO_REVEILLETOI * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="couverture-reveille-toi-a" component={Couverture_ReveilleToi_A} durationInFrames={1} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="couverture-reveille-toi-b" component={Couverture_ReveilleToi_B} durationInFrames={1} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    <Composition id="doomsday-1" component={Video_Doomsday1} durationInFrames={Math.round(DUREE_VIDEO_DOOMSDAY1 * FPS)} fps={FPS} width={LARGEUR} height={HAUTEUR} />
    {/* ↑ VIDÉOS (npm run nouvelle ajoute ici) */}
  </>
);
