# TEST — DA « salle de cinéma » (vidéo « La meilleure méthode pour préparer Avengers Doomsday », partie 1/3)

> ⚠️ **C'est un test** (brief de Fabian du 08/12/2026). Ces notes ne valent que pour cette vidéo (`src/videos/doomsday-1/`).
> Aucun fichier de règles n'est modifié : `REGLES_VISUEL.md`, `CLAUDE.md`, la liste des décisions et les fiches restent tels quels.
> Pour ce test, on ignore les règles de `REGLES_VISUEL.md` : fond noir à points, or premium, bannière « > CURSEUR MENTAL », typo terminal.
> Fabian dira à la fin s'il garde ce style. C'est seulement s'il dit oui qu'on mettra à jour les fichiers de règles, ensemble.

## Assets

| Élément | Fichier | Remarque |
|---|---|---|
| Voix validée | `medias/doomsday-1/voix_source.mp3` (79,6 s) | Gardée telle quelle (pas de resserrage), sauf la pause après « La salle est noire. » portée à 0,5 s. |
| Musique | `medias/doomsday-1/musique.mp3` | « ttk jeton » (Synthtopia Pt. 28), « comme d'hab » (Fabian, 08/12). Plan dans `src/videos/doomsday-1/musique_fixe.txt`. |
| Jeton vert | `public/doomsday/jeton_vert.png` | Tiré de l'image envoyée (emblème vert sur fond noir) ; le noir est rendu transparent. |
| Jeton doré | `public/jeton.png` | L'ancien jeton de la série, pour le flashback. |
| Affiches | `public/doomsday/affiches/*.jpg` | 16 affiches : Doomsday + les 15 titres, recadrées en 2:3. |

- Les affiches et l'emblème appartiennent à des tiers : ils restent hors du dépôt GitHub public (`.gitignore`) et ne vont que dans l'archive privée du Drive.

## Paramètres retenus pour ce test

- **Polices** :
  - sous-titres et étiquettes : Barlow Condensed (500 pour le texte courant, 900 pour les mots clés et les cris, 800 pour les étiquettes) ;
  - phrases ironiques : Playfair Display italique.
- **Couleurs du faisceau** : vert `#7DFF5A`, rouge `#FF3A3A`, bleu `#3A8DFF`, violet `#A24DFF`, orange `#FF8A1F`. Le changement se fait en 0,3 s : le faisceau balaie la salle.
- **Repères de la vidéo** : sous-titres en haut (y 230–520) ; écran et mur d'affiches au milieu ; spectateurs de dos ; dossiers de fauteuils flous en bas (15 % de la hauteur).
- **Barre de progression** : 8 blocs de verre à gauche, un par partie (hook, lead, étape 1, rebondissement, étapes 2–3, rebondissement, étape 4, fin).
- **Caméra** : plans de 1,5 s au plus, toujours en mouvement (dérive, poussée, petit travelling le long du mur).
  - On garde le confort demandé hier : aucun roulis, coupes sur le mot, pas de balayage rapide.

## Contrôle avant le rendu complet (hook + planche, 08/12/2026)

Corrigé pendant la vérification :

- **Étiquettes** : regroupées en un tableau serré sous l'écran (3 rangées, dans ±340).
  - En plan sur le rang, elles passaient derrière les sous-titres, et en plan moyen elles étaient coupées sur les bords.
  - Cadrages de cette vidéo : plans sur le rang à un zoom de 1,1 au plus ; gros plans sur un perso à un zoom de 1,95 au moins.
  - Le tampon « AU CINÉ » ne cache plus la date.
- **« ERREUR »** : déplacée dans le coin gauche, loin de la colonne d'affiches, pour que rien de clair ne passe derrière les sous-titres en gros plan.
- **Plans** : 86 plans de 0,42 à 1,48 s, chaque coupe sur un mot. Il y en avait 8 au-dessus de 1,5 s et un de 0,1 s.
- **Sous-titres** : ombre douce plus large, sans contour, pour rester lisibles devant l'écran allumé.
- **Affiche Doomsday à l'écran** : demi-tons relevés, car elle était trop sombre en orange.
- **Lueur de l'explosion sur la squad** : dégradé doux au lieu d'une ellipse à bord net.
- **Tape dans la main finale** : le pote se tourne vers moi, les mains se lèvent l'une vers l'autre et une claque blanche part vers le haut. L'icône partage passe au-dessus d'eux.

Livré pour validation :

- `medias/doomsday-1/hook_test_DA_cinema_v2.mp4` : 5 s, 1080×1920, 60 i/s, H.264 à 18,7 Mb/s, voix et bruitages, sans musique.
- `medias/doomsday-1/planche_6couleurs_test_DA_cinema.jpg` : une image par couleur de faisceau, à 3,00, 16,80, 31,50, 39,60, 52,60 et 68,45 s.

## Retours de Fabian après le hook et la planche (08/12/2026)

- **Musique** : « ttk jeton » comme d'habitude, mixée par `npm run mix-fixe -- doomsday-1`.
  - Niveau fixe, environ 6 dB sous la voix (médiane 6,1 dB).
  - Drops sur DOOMSDAY (avec l'intro douce avant), ENDGAME, REVIENNENT et EXPLOSE, chacun précédé d'une coupure de 0,3 à 0,4 s.
  - Passage calme sur « Alors imagine », puis 0,5 s de silence total sur « La salle est noire », puis la partie douce qui monte jusqu'au drop d'EXPLOSE.
  - Bosses de +2 dB sur les mots criés. Mix final à −13,9 LUFS, crête à −1,1 dBTP.
- **Sous-titres** : « laisse le > au début des sous-titres et le _ à la fin ».
  - Le « > » ouvre chaque bloc et le « _ » clignote après le dernier mot dit.
  - Ils gardent le style des sous-titres habituels : JetBrains Mono, « > » or atténué, « _ » or. Le reste suit la typo du test.

Corrections appliquées avant le rendu complet (les points « à améliorer » de la planche) :

- **Étranglement** : ton perso se lève derrière le pote, et seul son bras passe devant, sous le menton.
- **Faisceau** : plus étroit, bords plus légers (moins de brume), cœur plus marqué.
- **Barre de progression** : de vrais blocs de verre, avec dégradé, reflet courbe, bord intérieur et éclat, un peu plus grands.
- **Phrases ironiques en serif** : un peu plus grandes.
- **Caméra** : deux dézooms qui révèlent le mur, sur « Et quinze titres » et sur « Il reste dix titres ».
