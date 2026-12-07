// ═══════════════════════════════════════════════════════════════════════════
//  LA CHARTE (DA « noir & or, façon terminal »)
//  Change une valeur ici : toute la vidéo suit. C'est le seul fichier à toucher
//  pour adapter les couleurs ou le nom de ta série.
// ═══════════════════════════════════════════════════════════════════════════

// Format TikTok vertical, 60 images par seconde
export const LARGEUR = 1080;
export const HAUTEUR = 1920;
export const FPS = 60;

// La voix commence 0,25 s après le début de la vidéo (un mini-temps pour respirer)
export const VO = 0.25;

// LA COULEUR D'ACCENT : 'or' (le style de la série), ou 'emeraude', 'cyan', 'argent'.
// Change ce seul mot, et toute la vidéo change de teinte (sous-titres, objets, lueurs, fond…).
export const PALETTE: 'or' | 'emeraude' | 'cyan' | 'argent' = 'or';
const PALETTES = {
  // l'or premium (Fabian, 07/12/2026) : chaud, légèrement champagne, jamais jaune vif — #D4AF37 principal, #F3E2B3 champagne, #A67C2E profond
  or: {accent: '#D4AF37', clair: '#F3E2B3', plein: '#D4AF37', sombre: '#A67C2E', fonce: '#6B4F1D', lumiere: '#FFF4D6'},
  emeraude: {accent: '#6FD3A0', clair: '#B4F7D2', plein: '#3FCB86', sombre: '#1F8A57', fonce: '#0E4F31', lumiere: '#E6FFF1'},
  cyan: {accent: '#6FC2E8', clair: '#B3E8FF', plein: '#4DB5FF', sombre: '#1E6FA8', fonce: '#0B3D63', lumiere: '#E6F7FF'},
  argent: {accent: '#BFC6D0', clair: '#EEF2F7', plein: '#D7DCE3', sombre: '#8D949E', fonce: '#4B5058', lumiere: '#FFFFFF'},
};
const P = PALETTES[PALETTE];

// transforme une couleur « #RRGGBB » en version transparente : teinte('#F3E2B3', 0.5)
export const teinte = (hex: string, a: number) =>
  `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;

// Les couleurs (codes hexadécimaux)
export const C = {
  bg: '#020202', // le fond : un noir profond (pas 100 % noir, plus doux à l'œil)
  fg: '#FFFFFF', // le blanc des textes
  gold: P.accent, // l'or principal (ou ta couleur d'accent)
  goldHi: P.clair, // l'or clair, lumineux (le plus utilisé)
  goldDim: teinte(P.accent, 0.55), // l'or atténué (la petite flèche > des sous-titres)
  ink: '#040404', // le « noir d'encre » écrit SUR un fond doré
};
export const OR_PLEIN = P.plein; // l'or plein des pièces et des silhouettes dorées
export const OR_SOMBRE = P.sombre;
export const OR_LUMIERE = P.lumiere; // le cœur très clair des lueurs et des reflets
export const GOLD_LT = P.clair;
export const GOLD_DK = P.fonce;
export const ROUGE = '#FF5A5A'; // danger, tampons, « non »
export const GRIS = '#8A8A8A'; // ce qui est éteint, perdu
export const VIOLET = '#9B5CFF'; // tempête, mystère
export const SQUAD = ['#F3E2B3', '#57E389', '#4DB5FF', '#FF6CB8']; // toi (doré) + 3 amis

// Les polices (fichiers dans public/fonts/)
export const POLICE_MONO = 'JB'; // JetBrains Mono : sous-titres, HUD, étiquettes
export const POLICE_TITRE = 'SG'; // Space Grotesk : gros chiffres, tampons, horloges

// Le HUD (les repères fixes en haut de l'écran)
export const SERIE = 'TA SÉRIE'; // ex. « JETON PIRATE », « MENTAL D'ACIER »…

// Les zones sûres TikTok (en pixels) : ne mets rien d'important en dehors
export const ZONE = {
  soustitresHaut: 272, // les sous-titres commencent sous l'en-tête de TikTok
  soustitresGauche: 110,
  soustitresLargeur: 750,
  hudHaut: 192,
  basInterdit: 400, // les 400 px du bas : légende et musique de TikTok
  droiteInterdite: 120, // la colonne de droite : les icônes (j'aime, commentaires…)
};

// Le calque de contrôle des zones sûres : passe à true pour voir (en rouge) les zones que TikTok recouvre.
// Pense à le remettre à false avant le rendu final !
export const MONTRER_ZONES = false;
