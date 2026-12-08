// ═══════════════════════════════════════════════════════════════════════════
//  VIDÉO « LA MEILLEURE MÉTHODE POUR PRÉPARER AVENGERS DOOMSDAY » (partie 1/3) — TEST de la DA « salle de cinéma »
//  (brief de Fabian du 08/12/2026 ; notes du test : test_DA_cinema.md ; aucune règle existante modifiée).
//  Organisation : salle.tsx (le décor) · objets.tsx · persos.tsx · scenes.tsx (ancres, faisceau, scène, caméra)
//  · SousTitresCinema.tsx · Video.tsx. Pas de HUD « > CURSEUR MENTAL » (ignoré pour ce test).
// ═══════════════════════════════════════════════════════════════════════════
import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {FPS} from '../../theme';
import {Cadre} from '../../engine/Cadre';
import {clamp, prog, win} from '../../engine/maths';
import {BLOCS} from './mots';
import {BarreProgression, COULEURS, FauteuilsAvant, rgb, useImagesCinema, usePolicesCinema} from './salle';
import {BoutonAbonner, IconePartage} from './objets';
import {camera, COULEURS_PARTIES, DUREE, faisceau, PARTIES, Q, Scene, SECOUSSES} from './scenes';
import {SousTitresCinema} from './SousTitresCinema';
export {DUREE};

// par-dessus tout, en coordonnées d'écran : fauteuils du premier plan, barre de progression, noir, appels à l'action
const Avant: React.FC<{t: number}> = ({t}) => {
  const cam = camera(t), f = faisceau(t);
  const noir = win(t, Q.LA29 - 0.05, Q.LE30 - 0.03, 0.12, 0.05);
  const flash = t >= Q.EXPLOSE - 0.02 && t < Q.EXPLOSE + 0.08 ? 0.55 * (1 - prog(t, Q.EXPLOSE - 0.02, 0.1)) : 0;
  const dore = win(t, Q.MERDE - 0.04, Q.MERDE + 0.5, 0.06, 0.12);
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{position: 'absolute', inset: 0}}>
      <FauteuilsAvant camX={cam.x} z={cam.z} f={f} op={clamp((1.25 - cam.z) / 0.4)} />
      {noir > 0 ? <rect width={1080} height={1920} fill="#000" opacity={noir} /> : null}
      {flash > 0 ? <rect width={1080} height={1920} fill="#FFFFFF" opacity={flash} /> : null}
      {dore > 0 ? <rect width={1080} height={1920} fill={rgb(COULEURS.or)} opacity={0.16 * dore} style={{mixBlendMode: 'screen'}} /> : null}
      {/* « Abonne-toi » : le bouton pulse, une flèche vers la photo de profil (colonne de droite de TikTok) */}
      {t >= Q.ABONNE - 0.05 && t < Q.ENVOIE - 0.05 ? (
        <g>
          <BoutonAbonner x={470} y={1210} s={clamp(prog(t, Q.ABONNE - 0.05, 0.2) * 1.2)} t={t} />
          <path d={`M680 1180 Q860 ${1120 - 20 * Math.sin(t * 8)} 930 1030`} fill="none" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" strokeDasharray="4 18" />
          <path d="M930 1030 l-34 6 M930 1030 l-6 34" stroke="#FFFFFF" strokeWidth={8} strokeLinecap="round" />
        </g>
      ) : null}
      {/* « envoie ça » : l'icône partage pulse */}
      {t >= Q.ENVOIE - 0.05 && t < Q.PREPARER2 + 0.7 ? <IconePartage x={540} y={t < Q.PREPARER2 - 0.4 ? 820 : 1180} s={clamp(prog(t, Q.ENVOIE - 0.05, 0.2) * 1.3)} t={t} /> : null}
      <BarreProgression t={t} debuts={PARTIES} couleurs={COULEURS_PARTIES} />
    </svg>
  );
};

export const Video_Doomsday1: React.FC = () => {
  usePolicesCinema();
  useImagesCinema();
  const t = useCurrentFrame() / FPS;
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Cadre blocs={[]} duree={DUREE} camera={camera} scene={Scene} secousses={SECOUSSES} nom="doomsday-1" flou={0.2} />
      <Avant t={t} />
      <SousTitresCinema blocs={BLOCS} t={t} duree={DUREE} />
    </AbsoluteFill>
  );
};
