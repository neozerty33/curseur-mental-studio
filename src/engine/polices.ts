// ═══════════════════════════════════════════════════════════════════════════
//  CHARGEMENT DES POLICES
//  Remotion attend que les polices soient chargées avant de « photographier »
//  l'image (delayRender / continueRender). Sinon : texte dans une police par défaut.
// ═══════════════════════════════════════════════════════════════════════════
import {useEffect, useState} from 'react';
import {continueRender, delayRender, staticFile} from 'remotion';

export const usePolices = () => {
  const [h] = useState(() => delayRender('polices'));
  useEffect(() => {
    const liste: [string, string, FontFaceDescriptors][] = [
      ['JB', 'fonts/JetBrainsMono.woff2', {weight: '100 800'}],
      ['SG', 'fonts/SpaceGrotesk.woff2', {weight: '300 700'}],
    ];
    Promise.all(liste.map(([nom, fichier, d]) => new FontFace(nom, `url(${staticFile(fichier)})`, d).load().then((f) => {
      (document.fonts as unknown as Set<FontFace>).add(f);
    }))).then(() => continueRender(h));
  }, [h]);
};
