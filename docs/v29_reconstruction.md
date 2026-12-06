# Vidéo 29 « Boost officiel ×10 » — reconstruction sur le moteur d'origine

## Sources (rien d'inventé)

- **Brief de Fabian du 02/12/2026** : directives visuelles et script, retrouvés dans l'historique de la session sur le serveur.
- **Rendu d'origine** : `r7.mov`, 88,4 s, 1080×1920, 60 i/s. Il est dans le dossier Drive des vidéos de référence, et sur la machine dans `/home/user/work/refs/dl/r7.mov`.
  - C'est la version finale validée : Synthtopia, compteur en chiffres seuls, vrai compteur à la fin.
- **Image officielle « Treasure Hours 10X »** : le fichier joint par Fabian le 02/12, retrouvé dans l'historique → `public/treasure29.webp`.
- **Jeton** : l'image d'origine de Fabian (`jeton_original.webp`, sur le Drive), détourée → `public/jeton.png`.
- **Moteur** : le kit « Curseur Mental » (`src/engine`, `src/components`). Son rendu a été vérifié identique à l'exemple du kit.

## Minutage

**Sous-titres**
- Ils viennent de la voix transcrite (Whisper) sur le son du rendu d'origine.
- Puis chaque mot a été recalé sur le rendu d'origine : on mesure, image par image, l'instant où le mot apparaît à l'écran dans `r7.mov`, et on reporte cet instant dans `corrections.txt` (un temps par mot).
  - Avant ce calage, les mots arrivaient en moyenne 0,13 s trop tard.
  - Les mots criés (OFFICIEL, TOUT, JAMAIS, ×20) ont été vérifiés à l'œil sur des bandes d'images côte à côte.

**Grands mouvements** (fouets, slams, explosions)
- Ils sont relevés image par image sur le rendu d'origine (pics de mouvement), puis recoupés avec les chocs sonores du mix (même instant à ±0,07 s).
- Les instants retenus sont dans `T` (`src/videos/v29/Video.tsx`) :

| Moment | Instant |
|---|---|
| Le cadenas éclate (voile blanc qui monte de 0,6 s à 0,77 s) | 0,745 s |
| OFFICIEL (petit coup de zoom 1,76 → 1,867) | 0,8 s |
| Dézoom | 1,55 s |
| La carte officielle apparaît | 1,65 s |
| Tampon CONFIRMÉ | 2,38 s |
| Calendrier | 3,4 s |
| Retour sur le coffre | 4,95 s |
| TOUT (la porte s'ouvre en 0,2 s, le jeton fonce) | 5,85 s |
| Défilé de coffres (fouet à 6,9 s) | 6,85 s |
| Bulle de rêve | 8,6 s |
| Jauge CHANCES (fouet) | 10,58 s |
| Boost : la jauge se remplit, flèches grises | 11,36 s |
| JAMAIS (bouchon qui saute, faisceaux) | 11,92 s |
| Dézoom de la jauge | 12,35 s |
| Voitures (fouet) | 12,65 s |
| ×10 | 13,72 s |
| Skins (fouet à 14,55 s) | 14,5 s |
| Miku | 15,45 s |
| Teto | 15,95 s |
| A$AP Rocky | 16,5 s |
| ×20 | 17,42 s |
| Mais surtout (fouet éclair à 18,085 s) | 17,95 s |
| 10 clones | 20,45 s |
| Les clones explosent | 21,42 s |

**Le jeton du coffre** tourne sur lui-même en continu, lentement (2,4 rad/s : de tranche à 0,62 s, 1,93 s, 3,24 s, 4,55 s, 5,86 s), comme dans l'original.

**Dessins refaits au pixel sur l'original** (formes simples et nettes) :
- le coffre (640 × 742), ses chaînes en V et le cadenas ;
- la jauge CHANCES : tube-capsule, bouchon gris qui saute sur « JAMAIS », graduations ×1 / ×5 / ×10, flèches grises qui montent ;
- le défilé de coffres : le tapis file à 2 720 px/s (un coffre tous les 435 px), freine à 9,4 s et s'arrête à 9,78 s, le dernier coffre au centre ;
  chaque coffre s'ouvre en passant le centre (« VIDE × », il pâlit, un peu de fumée) ; compteur gris-or « 100 … 900, 1000 … 9000, 10 000 » aux instants mesurés ;
- la bulle de rêve : nuage à petits festons, contour crème fin, halo gris doux, jeton qui tourne et brille ; elle sort du dernier coffre à 9,25 s.

## Écarts connus (à combler)

- **Skins en or** : les fichiers d'origine (`miku21.png`, `teto21.png`, `asap21.png`) sont introuvables pour l'instant. Ce sont les skins recadrés le 05/12 qui servent provisoirement. La recherche se poursuit dans l'historique.
- **Le reste de la vidéo (22 s → 88 s)** : à reconstruire de la même façon, plan par plan.
