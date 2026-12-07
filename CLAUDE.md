# Curseur Mental — Studio « Jeton » (projet de Fabian)

## ⚠️ RÈGLE DE SAUVEGARDE — obligatoire, après CHAQUE étape

Après chaque étape terminée (moteur, plan, voix, sous-titres, scènes, son, rendu…), sans attendre la fin de la vidéo :

1. **GitHub** : commit, puis push du code sur le dépôt du projet (branche `main`), avec un message qui nomme l'étape.
2. **Archive** : `bash scripts/sauvegarde.sh "<étape>"` crée `sauvegardes/AAAA-MM-JJ_HHMM_<étape>.tgz`.
   - Contenu : la source complète (code, réglages, sous-titres, bruitages, polices, sons).
   - Exclus : `node_modules`, images de rendu et médias lourds.
3. **Fichiers du projet** : dépose le `.tgz` ET le rendu de l'étape dans Google Drive, dossier « Assets Curseur_mental » → « Sauvegardes ».
   - Le rendu = le MP4, ou la planche d'images s'il n'y a pas encore de vidéo.
4. Dis à Fabian, en une ligne, ce qui a été sauvegardé et où.

Pourquoi : la machine de travail peut être effacée à tout moment. C'est arrivé le 04-05/12/2026, et tout le code de l'ancien moteur a été perdu.
Ne garde jamais un travail seulement sur la machine.

## Ce qui fait foi

- **Le moteur** vient du kit « Curseur Mental » (`src/engine`, `src/components`, `src/theme.ts`). C'est l'ancien moteur des vidéos 10 à 34, nettoyé.
  - Son rendu a été vérifié identique à la vidéo d'exemple du kit.
- **Décisions validées et assets** : `docs/LISTE_decisions_et_assets.md`.
- **Code de l'ancien moteur** retrouvé dans l'historique : `recuperation/`.
- **Ne pas tenir compte** de ce qui a été réécrit le 05/12/2026 : la machine venait d'être perdue.
- **Modèle de rendu** : la vidéo 29 « Boost officiel ×10 ». Son rendu d'origine est la référence (`r7.mov`, dossier Drive des vidéos de référence).
  - Fond noir partout.
  - Un visuel de fond (map, image) seulement quand Fabian l'indique.
- **HUD** : « > JETON PIRATE » à gauche, étiquette « 5 DÉC » (ou la date indiquée) à droite.

## Règles validées par Fabian — à appliquer à CHAQUE vidéo

Le détail et les mesures sont dans `docs/LISTE_decisions_et_assets.md`, section 13.

**Dessin**
1. **Objets détaillés, style « montre de luxe / billet gravé »** (demande de Fabian du 07/12/2026, remplace « formes simples »).
   - Trois niveaux : une forme forte et lisible, des détails intérieurs (gravures, graduations, chiffres), des micro-textures fines (guilloché, hachures, grain, reflets).
   - Au moins une micro-animation continue par objet, et une idée originale (mécanisme, transformation, surprise).
   - L'élément principal occupe 50 à 80 % de l'écran. Détail, briques et typographie : **`REGLES_VISUEL.md`**.
   - Textes de la scène en Anton (ombre douce, jamais de contour épais). Sous-titres : ceux du moteur du kit, inchangés.
2. **Lumière diffuse et douce** : un halo radial doux + de fins traits de lumière.
   - Recette exacte du flash, fond « poussières en profondeur » et or premium (`#D4AF37`, jamais de jaune vif) : **`REGLES_VISUEL.md`** (référence : capture des téléphones 10K€).
   - Jamais de faisceaux en triangles nets. Les gros faisceaux éventuels sont flous et transparents.
3. **Le jeton ne reste jamais à plat.** Il tourne sur lui-même en continu, lentement : un demi-tour toutes les 1,3 s (2,4 rad/s), et on voit sa tranche dorée.
   - Son éclat est une teinte or champagne (`#F3E2B3`) posée SUR le jeton, jamais un disque autour.
4. **Fond noir partout.** Un visuel de fond seulement quand Fabian le demande.

**Méthode**
5. **Rien d'inventé.** Quand on refait une vidéo d'après un rendu, tout se mesure sur ce rendu, image par image : positions, tailles, couleurs au pixel, instants, zooms.
   - Puis on compare côte à côte (original | nouveau) et on corrige jusqu'à ce que ce soit identique.
6. **Sous-titres synchro parfaite.** Chaque mot apparaît pile quand il est dit.
   - Whisper peut se tromper de 0,1 à 0,5 s (il place souvent le mot trop TÔT, dans le silence ou le souffle d'avant) : on vérifie la synchro et on corrige mot par mot (`corrections.txt`). Écart moyen visé : 0 s.
   - Outil : `npm run aligner -- <nom>` (alignement forcé lettre par lettre, modèle wav2vec2 français), puis recopier les débuts (moins 0,046 s) dans `corrections.txt`. Validé le 06/12 contre une mesure à la main, phonème par phonème : écart ≤ 0,07 s.
7. **Caméra calée au 1/60 s.** Un fouet ou un coup de zoom 0,05 s trop tôt se voit.
   - **Dynamique mais fluide, jamais le mal de mer** (Fabian, 07/12/2026) : aucun roulis ; les changements de sujet se font par une coupe franche sur le mot, pas par un fouet qui traverse l'écran ; les coups de zoom sont doux ; pas de travelling rapide (caméra fixe, le personnage traverse le plan) ; pas de plan de moins de 0,3 s ; peu de secousses, et légères. Outil : `adoucir()` (`src/components/cles.ts`). Détail : `REGLES_VISUEL.md`.

**Son** (demandé par Fabian le 06/12/2026, validé sur la vidéo « scandale » publiée le jour même ; détail dans la section 10 de la liste)
8. **Musique à niveau fixe**, environ 6 dB sous la voix, du début à la fin : jamais de ducking, de sidechain, de compresseur ni de limiteur sur la musique.
   - Seuls changements : +2 dB pile sur chaque mot crié (avec un slam), une coupure de 0,3 à 0,5 s puis la relance sur le drop pile sur le mot fort, et un seul passage calme.
   - Voix compressée à 3:1. `loudnorm` une seule fois sur le mix final (−14 LUFS, −1 dBTP), mode linéaire. Outil : `npm run mix-fixe -- <nom>`.
   - Avant d'envoyer, vérifier la courbe de la musique seule (elle doit être plate en dehors de ces accents).

**Livraison**
9. Après chaque étape, appliquer la règle de sauvegarde ci-dessus.
   - Une vidéo de plus de 7 Mo ne passe pas dans le connecteur Drive : on y dépose une version allégée (moins de 7 Mo).
   - La version pleine qualité est envoyée dans la conversation.

## Méthode et style

La méthode complète (pipeline, style, caméra, impacts, sous-titres, voix, son) est celle du kit.
Fabian connaît la méthode : il n'est pas débutant, va droit au but.

@docs/CLAUDE_kit_origine.md
