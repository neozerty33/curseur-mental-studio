// ═══════════════════════════════════════════════════════════════════════════
//  L'IDENTIFIANT D'IMAGE (FID)
//  Les lueurs sont des « filtres » SVG. Le navigateur garde parfois en mémoire
//  le filtre de l'image précédente : des lueurs fantômes apparaissent.
//  Solution : chaque image a ses propres noms de filtres (glowS-f120, glowS-f121…).
// ═══════════════════════════════════════════════════════════════════════════
export let FID = '';
export const setFID = (frame: number) => {
  FID = '-f' + frame;
};
// raccourci : fx('glowS') → 'url(#glowS-f120)'
export const fx = (nom: string) => `url(#${nom}${FID})`;
