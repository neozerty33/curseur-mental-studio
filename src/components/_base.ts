// ═══════════════════════════════════════════════════════════════════════════
//  Ce que tous les composants partagent : les couleurs de la charte et les petits outils.
//  (les noms courts — C, RED, CG… — sont ceux utilisés dans tout le code des composants)
// ═══════════════════════════════════════════════════════════════════════════
import {C, GOLD_DK, GOLD_LT, GRIS, OR_LUMIERE, OR_PLEIN, OR_SOMBRE, ROUGE, SQUAD} from '../theme';
export {C, GOLD_DK, GOLD_LT, OR_LUMIERE};
export const RED = ROUGE; // le rouge (danger, tampons)
export const CG = OR_PLEIN; // l'or plein (pièces, silhouettes dorées)
export const CG2 = OR_SOMBRE;
export const CGR = '#7C7C80', CGR2 = '#4E4E53'; // gris d'un coffre ou d'un objet « éteint »
export const GREY = GRIS;
export const TEAM4 = SQUAD; // toi + ta squad (4 couleurs)
export const BS = 0.92, PS = 1.3; // tailles de base des personnages (secondaire / toi)
export const PAPER = '#E8C98A', PAPER_DIM = 'rgba(232,201,138,0.5)'; // le papier (parchemin, carte, indices)
export const WAX = '#E0322A', WAX_HI = '#FF7A6A'; // la cire rouge
export {FID, fx} from '../engine/fid';
export {clamp, prog, lerp, eOut, eInOut, eBack, pop, win, rnd, mixHex} from '../engine/maths';
