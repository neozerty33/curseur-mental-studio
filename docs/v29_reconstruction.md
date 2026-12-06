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
- La transcription sur le son mixé place les mots environ 0,33 s trop tôt. On a vérifié que le son et l'image de `r7.mov` sont parfaitement synchrones : les chocs sonores tombent sur les chocs visuels.
- Tous les mots sont donc décalés de +0,33 s, sauf le premier mot (`corrections.txt`).

**Grands mouvements** (fouets, slams, explosions)
- Ils sont relevés image par image sur le rendu d'origine (pics de mouvement), puis recoupés avec les chocs sonores du mix (même instant à ±0,07 s).
- Les instants retenus sont dans `T` (`src/videos/v29/Video.tsx`) :

| Moment | Instant |
|---|---|
| OFFICIEL | 0,8 s |
| Carte officielle | 1,2 s |
| Dézoom | 1,55 s |
| Tampon CONFIRMÉ | 2,38 s |
| Calendrier | 3,4 s |
| Retour sur le coffre | 4,95 s |
| TOUT (la porte s'ouvre) | 5,85 s |
| Défilé de coffres | 6,85 s |
| Bulle de rêve | 8,6 s |
| Jauge CHANCES | 10,7 s |
| JAMAIS | 11,92 s |
| Voitures | 12,55 s |
| ×10 | 13,72 s |
| Skins | 14,5 s |
| Miku | 15,45 s |
| Teto | 15,95 s |
| A$AP Rocky | 16,5 s |
| ×20 | 17,42 s |
| Mais surtout | 17,95 s |
| 10 clones | 20,45 s |
| Les clones explosent | 21,42 s |

## Écarts connus (à combler)

- **Skins en or** : les fichiers d'origine (`miku21.png`, `teto21.png`, `asap21.png`) sont introuvables pour l'instant. Ce sont les skins recadrés le 05/12 qui servent provisoirement. La recherche se poursuit dans l'historique.
- **Le reste de la vidéo (22 s → 88 s)** : à reconstruire de la même façon, plan par plan.
