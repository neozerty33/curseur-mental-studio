// ═══════════════════════════════════════════════════════════════════════════
//  LES MOTS DE LA VOIX (la « partition »)
//  Un bloc = ce qui s'affiche en même temps en haut de l'écran (1 à 3 lignes).
//  Un mot (Tok) : k = son style, pre/core/suf = ponctuation avant / le mot / ponctuation après,
//                 t = le moment (en secondes de la voix) où il est prononcé.
//  Styles : 's' normal · 'e' mot doré souligné · 'h' mot crié (gros, blanc) · 'x' chiffre en cartouche dorée
// ═══════════════════════════════════════════════════════════════════════════
import {VO} from '../theme';

export type Tok = {k: 's' | 'e' | 'h' | 'x'; pre: string; core: string; suf: string; t: number};
export type Blocs = Tok[][][];

// enlève accents et ponctuation : « Écoute-moi » → « ecoutemoi »
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

// fabrique la fonction « ancre » : ancre(n° du bloc, 'mot', n-ième fois) → le moment (en secondes de la VIDÉO)
export const creerAncres = (blocs: Blocs) => (bloc: number, mot: string, n = 1): number => {
  let c = 0;
  for (const ligne of blocs[bloc] ?? []) {
    for (const tk of ligne) {
      if (norm(tk.core) === norm(mot)) {
        c++;
        if (c === n) return tk.t + VO;
      }
    }
  }
  throw new Error(`Ancre introuvable : « ${mot} » dans le bloc ${bloc}. Vérifie l'orthographe (sans accents ni ponctuation) et le numéro du bloc.`);
};

// la durée de la vidéo : le dernier mot + 2,4 s, et au moins 61,6 s (le minimum TikTok pour la monétisation)
export const dureeVideo = (blocs: Blocs, minimum = 61.6) => {
  const dernier = blocs[blocs.length - 1].flat().slice(-1)[0];
  return Math.round(Math.max(minimum, dernier.t + VO + 2.4) * 60) / 60;
};
