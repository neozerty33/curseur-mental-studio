# Reconstruction du moteur « Jeton » : décisions validées et assets (relecture du 06/12/2026)

Sources relues :
- le fichier complet de la conversation depuis le 04/12 (vidéo 33 → aujourd'hui) ;
- les résumés et la liste des tâches des vidéos 10 à 33 ;
- le code de l'ancien moteur encore présent dans l'historique (dossier `code_recupere/`) ;
- le manuel technique du kit (`manuel_technique_texte.txt`) ;
- `REGLES_SCRIPT.md` et `fiche_style.md`.

Rien n'est inventé. Ce qui n'a pas été retrouvé est marqué ❓.

**Consigne de Fabian (06/12) : ne pas tenir compte de ce qui a été réécrit le 05/12.** Ce jour-là, la machine venait d'être perdue et on essayait de réparer.

On ne garde que l'état d'avant la perte (jusqu'au 04/12) : le code de l'ancien moteur, les résumés, les notes des tâches et le manuel du kit (écrit avant le 04/12).

Sont écartés :
- `REGLES_SCRIPT.md`, « reconstruites le 05/12 » ;
- la palette `#FFD43B` / `#C9A227` / `#E53935` et la police Anton ;
- `fiche_style.md` (05-06/12) ;
- le moteur refait les 05-06/12 (`/home/user/work/rm` : Boost, Guide, G37…) ;
- les fichiers retravaillés le 05/12 : le jeton détouré depuis `34.webp`, les skins recadrés, les polices re-téléchargées ;
- la correction du son du 05/12, mise de côté par défaut : le mix suit celui de la vidéo d'origine, sauf si Fabian veut la garder.

## 0. Constat

**Le code de l'ancien moteur**
- Il était sur la machine effacée entre le 04/12 au soir et le 05/12 : `Dix.tsx`, `parts11` à `parts43`, `JetonNN.tsx`, `tools/`.
- **Retrouvé en entier dans l'historique :**
  - vidéo 33 : `a_head`, `a_q`, `b_world`, `c_cam`, `h_main` ;
  - vidéo 34 : `c_cam`, `e_scenes34`, `h_main` ;
  - le script d'assemblage de la v33 ;
  - le générateur de sous-titres (`gen_words33`) ;
  - la plus grande partie du mix et des bruitages de la v33.
- **Retrouvé en partie :**
  - `e_scenes33` (environ 60 %) ;
  - des extraits de `Jeton33.tsx` : caméra, poses, calendrier, lumière.
- **Pas retrouvé :**
  - le fichier de base `Dix.tsx` : sous-titres, filtres de lueur, polices, éléments graphiques ;
  - `e_props29.tsx` (611 lignes : les objets de la vidéo 29) ;
  - `e_props30.tsx` (cartes FAQ, tampons OUI/NON) ;
  - `e_world1.tsx`.

**Le kit** `Kit-Curseur-mental studio.zip` (30 Mo, sur le Drive de Fabian) contient la bibliothèque de composants tirée de ce moteur : `src/engine`, `src/components`, `theme.ts`, `public/fonts`. Fabian doit l'envoyer ici, car le Drive me limite à 10 Mo.

**Numérotation**
- Dans mon historique, la vidéo 29 = « Boost officiel ×10 » : coffre-fort → jeton libéré → dans la poche.
- La vidéo avec la map et le travelling = la vidéo 31 « La méthode squad ×10 », reprise en 32 (trio) et 33 (duo) avec le même moteur.
- La voix de la v33 commence par « La meilleure méthode pour avoir le jeton pendant la dernière Heure du trésor… ».

## 1. Format et règles permanentes

**Format et export**
- 1080×1920, 60 i/s.
- H.264 High 4.2, 18 Mb/s (min 15, max 22, buffer 44M), yuv420p, AAC 320 kb/s, `+faststart`.

**Durée et voix**
- Durée ≥ 1:01. La voix n'est jamais accélérée : on resserre seulement les blancs.
- La voix démarre à 0,25 s.
- Durée totale = dernier mot + 0,25 s + 1,95 s (boucle et encart guide).

**Boucle et jeton**
- La 1re image est identique à la dernière.
- Le jeton est le fil rouge, présent dès la 1re image.

**Qualité (depuis la v33)**
- Zoom ≤ ×3 par rapport à la vue d'ensemble. Pour la map de 1800 px : zoom max 1,6, soit ×2,35.
- Pas de flou de mouvement sur la map.
- Textes ≥ 40 px, avec un contour net de 4 à 6 px, et pas de lueur sur les petits textes.
- Ne jamais agrandir une image au-delà de sa taille d'origine.
- Vérifier une image à 100 %.

**Zones sûres TikTok**
- Rien d'important dans les 400 px du bas ni dans les 120 px de droite.
- Sous-titres dans un cadre de 750 px de large, à partir de 272 px du haut.
- HUD vers 190 px du haut ; sujet autour de la ligne des 960 px.

**Interdits et compteurs**
- Aucun extrait d'autres créateurs. Les images de référence ne sont jamais montrées. Pas de casino.
- Compteurs : chiffres seulement, par grands paliers. « Le compteur tourne » = un vrai compteur qui défile.

## 2. Couleurs exactes (code de l'ancien moteur = `theme.ts` du kit)

**Palette de base**

| Rôle | Valeur |
|---|---|
| Fond | `#020202` |
| Texte | `#FFFFFF` |
| Or | `#E9C77B` |
| Or clair (couleur reine) | `#FFE3A3` |
| Or plein (pièce, silhouettes dorées) | `#F4C350` |
| Encre | `#040404` |
| Or atténué | `rgba(233,199,123,0.55)` |
| Contour des textes | `#050505` |
| Liseré des silhouettes | 9 px `#050505` |
| Rouge (« non », alerte, 2-3 fois par vidéo) | `#FF5A5A` (variante `#FF6A5A`) |
| Gris (éteint, perdu) | `#8A8A8A` |
| Violet (tempête, rare) | `#9B5CFF` |

**Fond** (DA d'avant la perte)
- Noir `#020202` + grille de points dorés, depuis la vidéo 16 v2 (« DA nette : fond noir + grille de points dorés », en tête du code v33).
- Plus de halo d'ambiance depuis la vidéo 16.
- Demande du 06/12 : un visuel de fond (map, image) seulement quand Fabian l'indique.

**Couleurs ponctuelles**
- Équipe :
  - squad : `#FFE3A3` (toi, doré), `#57E389`, `#4DB5FF`, `#FF6CB8` ;
  - duo (v33) : `#FFD23F` (toi), `#3FA9FF` (ton pote).
- Twitch `#9146FF`.
- ∞ « cosmique » `#B57BFF` / `#FF6CB8` / `#5BC8FF`.
- Badges : fond `#0B0B0B`, contour `#FFE3A3` 3 px.

✅ **Tranché par Fabian le 06/12 :** les valeurs du 05/12 (`#FFD43B`, `#C9A227`, `#E53935`, Anton) sont écartées. On suit le code de l'ancien moteur, ci-dessus.

## 3. Polices et tailles

**Polices**
- « JB » = JetBrains Mono, en 700 et 800 : sous-titres, HUD, étiquettes.
- « SG » = Space Grotesk, en 700 : gros chiffres, tampons, horloges, mots criés.
- L'ancien dossier contenait aussi `jbmono-i`, `inter`, `fraunces` et `playfair` pour d'autres vidéos. Pas d'Anton.

**Tailles**
- Sous-titres : 54 px (normal), 88 px (mot doré ou crié), 80 px (chiffre en cartouche).
- HUD : 25 à 32 px (manuel) ; 40 px dans la v33 (règle ≥ 40 px).
- Étiquettes : 30 à 60 px. Tampons : 40 à 96 px.

## 4. Bandeau « > JETON PIRATE » (code exact v33)

- **« > »** : x 60, y 206, JB 800, 40 px, or atténué, contour `#050505` 8 px (paint-order stroke).
- **« JETON PIRATE »** : x 92, y 206, JB 800, 40 px, `#DCDCDC`, même contour.
- **Badge date à droite** : centré en (930, 192), 184×60 px, coins de 12, fond `#0B0B0B`, contour `#FFE3A3` 3 px. Texte « 5 DÉC » en SG 700, 40 px, `#FFE3A3`.
- **Pastille d'étape au centre** :
  - centrée en (600, 192), 340×68 px, coins de 34, mêmes couleurs, SG 700, 40 px (« ÉTAPE 1/3 » … « RÈGLE DUO ») ;
  - petit rebond à chaque changement ;
  - apparaît à l'étape 1 et disparaît avant « samedi ».
- **Ombre en haut de l'écran** pour la lisibilité : dégradé noir de 0 à 34 % de la hauteur, opacité 0,55.

## 5. Sous-titres terminal

**Rendu**
- Ils commencent par un « > » doré et finissent par un curseur « _ » qui clignote.
- Ils s'écrivent mot par mot, calés sur la voix (Whisper).
- Cadre : top 272, left 110, largeur 750 px. Une ligne plus large que 730 px est réduite automatiquement.
- Contour de 10 px `#050505` (5 px visibles).
- Apparition nette, par glissé et échelle, sans flou depuis la v16. Lueur dorée réduite.

**Balises**

| Balise | Résultat |
|---|---|
| `#MOT#` | mot crié, gros, blanc |
| `*mot*` | mot doré, souligné, qui brille |
| `[12]` | chiffre dans une cartouche dorée, sans contour |
| `/` | retour à la ligne |
| `~` | espace insécable |

**Règles d'écriture** : 3 lignes maximum, environ 20 caractères par ligne, un seul mot fort par bloc.

## 6. Cartes QUESTION, tampons OUI/NON, pièce

**Cartes QUESTION et tampons OUI/NON (vidéo 30, FAQ)**
- Cartes qui se retournent, tampons OUI/NON et compteur de questions.
- Cartes posées à y −1000 dans le monde. ❓ Leur code (`e_props30`) n'est pas dans l'historique.

**Tampon (composant `Stamp`)**
- Il tombe de ×3 à ×1 en 0,16 s.
- Rouge, incliné d'environ −10°, taille 40 à 96 px.

**Pièce / jeton (composant `Symbole`)**
- Pièce d'or par défaut ; taille 1 = 400 px.
- Réglages : `lum`, `eteint` (gris), `ecrase`, `tourne`, `reflets`.
- Le jeton de la chaîne mesure environ 380 px à l'écran, avec lueur dorée, reflet qui glisse et étincelles.
- Halo radial : `rgba(255,214,120,0.34)` → `rgba(233,199,123,0.10)`.
- ∞ autour (×1,25) sur la 1re et la dernière image (v30-v33).

❓ « Mascotte pièce » : je ne trouve pas d'autre mascotte que le jeton ou la pièce `Symbole`.

## 7. Animations et caméra

**Caméra**
- Un seul plan continu : un drone au-dessus d'une « table » où les décors sont posés côte à côte.
- Les quatre gestes :

| Geste | Durée | Déclenchement |
|---|---|---|
| Fouet (`EASE_WHIP`) | 0,3 à 0,42 s | part 0,3 s avant le mot de la nouvelle idée |
| Coup de zoom ×1,06-1,12 | 0,14 s | part 0,05 s avant le mot fort |
| Mouvement doux (`EASE_MOVE`) | 0,4 à 0,8 s | — |
| Dérive | continue | `drift` 0,02 |

- Map (v31-v33) :
  - plongée depuis le ciel (z 0,62) ;
  - vue d'ensemble à z ≈ 0,68, zoom max 1,6 ;
  - rotation douce de 0,4° qui boucle sur la durée ;
  - inclinaison perspective de 7 à 10° ;
  - à la fin, la caméra remonte au ciel, sur la même image que la 1re.

**Impacts** (gros impact sur 3-4 mots par vidéo), dans cet ordre :
1. tampon ;
2. onde de choc (`Ring`) ;
3. éclats (`Burst`) ;
4. secousse de 0,35 s : forte de 12 à 15 (8 à 26 dans le code), légère de 4 à 7 ailleurs ;
5. flash ;
6. voile or, rouge ou blanc (3-4 par vidéo) ;
7. son : boom et aspiration.

Un seul flash à la fois, le plus fort, avec un rayon de 250 à 900 px. Filtre « pop » sur la scène : courbe 0 0,22 0,58 0,82 0,95 1, saturation 1,25.

**Silhouettes**
- Pictogrammes avec 11 poses : stand, hold, cheer, sit, sitIdle, scared, show, cry, slump, open, aim.
- Lueur, puis liseré sombre de 9 px, puis forme nette par-dessus.

**Encart guide en bas**
- « 🎬 Tu veux faire des vidéos comme ça ? Le guide est dans ma bio 👆 ».
- Marges de 60 px, 190 px de haut, coins de 28, fond `rgba(8,8,8,0.78)`.
- Contour 3 px `#E9C77B`, lueur `0 0 18px rgba(233,199,123,0.45)`.
- Texte SG 700, 46 px, blanc ; « dans ma bio » en `#FFE3A3` ; le doigt 👆 rebondit.

**Rythme** : un changement visuel toutes les 1 à 2 s, toujours calé sur un mot. Une idée = un décor. Le sujet est au centre.

## 8. Timings

- Toutes les animations sont calées sur des ancres = l'heure d'un mot de la voix + 0,25 s.
- Vidéo 33 : 61,48 s (3 689 images).
- Vidéo 29 : voix de 87,3 s. ❓ Ses ancres sont perdues : à recaler sur la voix.

## 9. Voix

- ElevenLabs, voix « Justin Doré – Documentary Narrator » (clone pro).
- Fabian génère les fichiers et les envoie. Ils se terminent par `…_pvc_s83_sim75_v4.mp3`.
- ❓ L'ID ElevenLabs n'apparaît nulle part dans l'historique.

## 10. Musique

**Synthtopia Pt. 28** (`ttk_jeton.mp3`)
- C'est la signature de la chaîne : toujours livrer une version Synthtopia. Si Fabian envoie un autre MP3, livrer les deux.
- Repères dans le morceau : drop 1 à 5,124 s, drop 2 à 47,94 s, coupure à 42,5 s. Le drop 1 tombe sur « FOIS DIX ».
  - Mesuré à 2 ms près le 06/12 : le coup de grosse caisse du drop 1 attaque à **5,138 s**, celui du drop 2 à **47,953 s**.
  - Structure : intro douce 1,3 → 5,0 s ; partie énergique 5,1 → 42 s ; cassure 42,5 → 43,5 s ; partie douce 44,5 → 47,9 s ; partie énergique 47,9 → 85,7 s (les deux moitiés se ressemblent, décalées de 42,8 s). Volume de la partie énergique : −14,4 LUFS.
- **Placement mesuré dans r7 (vidéo 29 d'origine)**, par corrélation avec le fichier : la vidéo démarre à la seconde 4,35 du morceau (drop à 0,77 s, sur le 1er mot fort) ; cassure presque muette à 18–19 s puis relance sur le drop à 20,45 s ; raccord à 36 s ; cassure à 67,5–71,5 s puis montée et drop à 73,1 s. Niveau de la musique ≈ −9 dB sous le fichier d'origine.
- Vidéo 29 v2 : Synthtopia en musique principale ; compteur 100 → 10 000 ; un vrai compteur à la fin.

**Autres MP3** : Killer Instinct (slowed) pour les v31-v32, crash.log (sped up) pour la v33, S0N6F0RMYD34TH pour la v35.

**Mix** : −14 LUFS, voix toujours ≥ 4 dB au-dessus de la musique.

**Mix de la vidéo d'origine** : niveau de base de la musique, petites montées sur les mots forts, creux automatiques sous la voix, limiteur. Valeurs de la v33 : niveau 0,3 pour Synthtopia, creux visés à 9 dB, plancher 0,25, limiteur 0,74.

✅ **Musique à niveau fixe (demandée par Fabian le 06/12/2026, à appliquer désormais)** : « la musique monte et descend sans arrêt, je veux le contraire ».
- Aucun ducking ni sidechain, aucun compresseur ni limiteur sur la musique, aucune automation sauf les accents ci-dessous.
- Volume fixe et présent : environ 6 dB sous la voix, le même du début à la fin. La voix reste claire grâce à SA compression (3:1).
- Sur chaque mot crié : bosse de +2 dB sur la musique pile sur l'impact (la syllabe forte), retour immédiat, + un slam.
- Drops : avant chaque grande séquence, coupure de 0,3 à 0,5 s (silence ou petit souffle), puis relance sur le drop du morceau pile sur l'attaque du mot fort.
- Un seul passage calme (le noir), puis remontée jusqu'au drop maximal.
- Les pistes sont additionnées sans normalisation ; `loudnorm` une seule fois sur le mix final (−14 LUFS, −1 dBTP), en mode linéaire.
- Avant d'envoyer : la courbe de la musique seule sur toute la durée doit être plate, sauf les bosses, les relances de drop et le creux du noir.
- Outil : `npm run mix-fixe -- <nom>` (plan dans `src/videos/<nom>/musique_fixe.txt`) ; il écrit le mix, les pistes séparées et la courbe de contrôle.
- L'ancien mix du kit (`npm run mix`, creux automatiques sous la voix) n'est plus utilisé pour la série.

## 11. Bruitages

- Très légers (niveau global −21 dB), 200 à 300 par vidéo.
- Sources : BigSoundBank (CC0, par numéro, ex. 0339/0340 pour les pièces), plus des booms et des sons de synthèse.
- Calés sur les mots. Boom et aspiration sur les gros impacts. Slam et petit whoosh pile sur la syllabe des mots criés.

## 12. Assets

**Retrouvés et utilisables** (fichiers d'origine de Fabian, non retravaillés)

| Fichier | Source |
|---|---|
| `ttk_jeton.mp3` (Synthtopia Pt. 28) | Fichier d'origine renvoyé tel quel |
| Vidéo de référence (semaine d'or) | Vidéo de la chaîne |
| Vidéo 14 HD | Vidéo de la chaîne |
| `logo_ref.jpg` | — |
| Les 2 PDF du guide | Manuel écrit avant la perte |

**Écartés**, retravaillés le 05/12 :
- `jeton.png` (1186×1232), détouré le 05/12 depuis `34.webp` ;
- les skins `skin_*.png`, recadrés le 05/12 ;
- les polices re-téléchargées le 05/12 (à remplacer par celles du kit).

**Manquants**, perdus avec l'ancienne machine :
- MP4 final de la vidéo cible.
- `Kit-Curseur-mental studio.zip`, avec ses polices (`public/fonts`).
- Voix MP3 de la vidéo cible.
- Le jeton d'origine :
  - `jeton.png`, « sans ∞ » ;
  - `jeton11.png` (800×800), utilisé par le moteur de la map.
- Pour la v29 :
  - `treasure29.jpg` (image officielle Treasure Hours 10X) ;
  - `miku21.png`, `teto21.png`, `asap21.png`.
- Pour la map :
  - `map31.jpg` (1800 px) ou la map 4K ;
  - MP3 Killer Instinct (slowed) et crash.log (sped up) ;
  - `parcours31_1` à `parcours31_4.jpg` (références de tracé, jamais montrées à l'écran).
- Autres vidéos seulement :
  - `jonesy30.png`, `twitch30.png`, `keyart27.jpg`, `carte15*.webp` ;
  - `oscar2.png`, `car21.png`, `profil_a.png`, `grain_*.png`, `jeton_dessin.png` ;
  - MP3 « feu » (v15/v28), Montagem Supersonic (v10).

## 13. Règles validées sur la reconstruction de la v29 (06/12/2026)

Fabian a validé le hook 0–22 s le 06/12 (« ok je valide, note bien toutes les règles »). Ces règles valent pour toutes les vidéos suivantes.

**Dessin**
- **Formes simples, épurées et belles par défaut**, sauf contre-indication.
  - Quelques formes de base bien proportionnées, des contours nets, des aplats, peu d'effets.
  - Fabian a refusé une jauge « thermomètre » avec bulbe et lueur en tache. Il a validé le tube-capsule simple de l'original.
- **Lumière diffuse et douce** : halo radial doux + fins traits de lumière (traits de 2 px, opacité 0,16-0,3).
  - Jamais de faisceaux en triangles nets ; un gros faisceau éventuel est flou (flou 22) et transparent (0,2).
  - Les faisceaux qui jaillissent d'un objet : traits épais à bouts ronds, gris clair translucide (0,4-0,55), qui poussent en 0,5 s.
- **Le jeton tourne toujours sur lui-même**, lentement et en continu : 2,4 rad/s, de tranche toutes les 1,31 s.
  - Sa tranche dorée est visible quand il est de profil (composant `JetonTourne`).
  - Son éclat = le jeton lui-même teinté jaune vif, posé en « écran » par-dessus (jamais un disque de couleur autour).
  - Lueur chaude derrière : halo doré de rayon 2,3 × la taille du jeton.
- **Contours** : blanc ou crème (`#F6ECC9`, `#EDE4C8`) avec la lueur `glowS`, fonds intérieurs `#0A0A0A`-`#0D0D0D`.
- **Gris** des objets : `#434343` (bouchon), `#48484C` (cadenas), `#6E6E6E` (charnières), `#A8A8A8` (rivets), `#C4C4C4` (barreaux).

**Les objets de la série, mesurés sur l'original (réutilisables, code dans `src/videos/v29/Video.tsx`)**
- **Coffre-fort** 640 × 742 :
  - le cadre : contour blanc 8, rivets, 2 charnières à gauche ;
  - la porte : 7 barreaux espacés de 72 avec un reflet clair à gauche, 2 traverses, un volant ;
  - elle s'ouvre en 0,2 s en se repliant sur la gauche.
- **Chaînes et cadenas** :
  - 4 brins de maillons en V : maillons 24 × 13, trait de 6, intérieur noir, un sur deux tourné de 65°, espacés de 41 ;
  - cadenas : anse blanche de 18, corps gris foncé à bord blanc, reflet clair à gauche, serrure noire ;
  - quand il casse : voile blanc qui monte 0,17 s avant puis retombe, anneau blanc, éclats gris qui volent, maillons qui tombent au fond.
- **Jauge** :
  - tube-capsule 216 × 826 : contour crème 12 (blanc quand elle « brûle »), liseré noir de 8 ;
  - liquide en dégradé (blanc à la surface → or chaud ; après l'impact : citron lumineux), petites bulles qui montent ;
  - bouchon gris 156 × 54 qui saute en tournant ;
  - 9 graduations longues/courtes, `×10`, `×5`, `×1` (SG 500, 40 px), « CHANCES » (SG 700, 56 px, crème) ;
  - flèches grises qui montent sur les côtés pendant le boost (1 030 px/s).
- **Coffres néon** (composant du kit `NeonChest`) : allumés = vraie lueur forte.
  - Le filtre `glowStrong` manque dans le moteur du kit : il faut le définir dans la vidéo, sinon les coffres ne brillent pas.
- **Bulle de rêve** : nuage à 16 petits festons, contour crème fin (6), halo gris doux derrière, 2 petites bulles en traîne, « zzz » doré.
- **Compteur** : chiffres seuls, contour or à 50 %, SG 700, sans espace jusqu'à 9000, puis « 10 000 ».

**Méthode de reproduction (quand on refait une vidéo d'après un rendu)**
- Tout se mesure sur le rendu d'origine, image par image (au 1/60 s) :
  - positions et tailles au pixel ;
  - couleurs (pixels échantillonnés) ;
  - instants : fouets, impacts, apparitions ;
  - zooms de caméra (écart entre barreaux, graduations…).
- On compare toujours en côte à côte (original | nouveau) sur des planches d'images, puis en vidéo.
- On corrige jusqu'à ce que ce soit identique. Ce qui n'est pas mesurable est signalé, jamais inventé.

**Sous-titres**
- Whisper sur un son mixé se trompe de 0,1 à 0,3 s selon les mots.
- On vérifie donc la synchro mot par mot, en mesurant l'instant d'apparition de chaque mot, et on corrige dans `corrections.txt`.
- Objectif : écart moyen 0 s (v29 : il était de 0,13 s, ramené à 0).

**Caméra**
- Fouets et coups de zoom calés au 1/60 s : un écart de 0,05 s se voit.
- Un fouet très court (0,06 s) peut remplacer une coupe (« mais surtout » de la v29).

## 14. Mise à jour des assets (06/12/2026)

- Le kit « Curseur Mental » a été retrouvé : c'est le moteur du projet (`src/engine`, `src/components`, polices `public/JetBrainsMono.woff2`, `public/SpaceGrotesk.woff2`).
- Le jeton : `public/jeton.png`, détouré depuis l'original de Fabian (`jeton_original.webp`, sur le Drive).
- v29 :
  - `public/treasure29.webp` (l'image officielle envoyée par Fabian le 02/12) ;
  - `public/skins/miku.png`, `teto.png`, `asap.png` (les originaux du 28/11).
- Référence de rendu de la v29 : `r7.mov` (dossier Drive des vidéos de référence).

## 15. Vidéo « C'est un SCANDALE ! » (06/12/2026)

✅ **Publiée par Fabian le 06/12/2026** : « content du rendu ». Méthode, rythme, son et outils de cette vidéo = la base des prochaines.

- Hook choisi par Fabian : la version A (0 → 6,3 s), avec le son corrigé. Consigne : « que tout soit net » → flou de mouvement des fouets réduit (`flou={0.25}` sur le Cadre).
- Code en modules : `monde.ts` (ancres, repères, caméra à clés), `hub.tsx` (sol, trou, jeton, bonhomme du hook), `Video.tsx` (le hook + la vidéo), `suite.tsx` (les 8 sections de la suite, d'après les DIRECTIVES VISUELLES de Fabian).
- Sous-titres : 244 débuts de mots calés par `npm run aligner` (Whisper était 0,1 à 0,5 s en avance).
- Images : Capitaine X affichée à 629 px de large (original 740), Miku à 480 px de haut (= sa taille d'origine, 204 × 480 : pour l'afficher plus grand, il faut une image plus grande), Travis en « photocopie » à 532–683 px (original 740).
- Son : `musique_fixe.txt` (4 drops, creux du noir à −6 dB, 13 bosses), 203 bruitages, mix −13,9 LUFS / −1,4 dBTP en loudnorm linéaire ; courbe de la musique seule vérifiée.
- Boucle : après « même MENTAL ! », cut sec sur le très gros plan du jeton de l'image 0 (le temps rejoint 0 pile à la fin).


## 16. Vidéo « Réveille-toi, 24 jours avant 2027 » (07/12/2026)

Brief complet de Fabian (voix ElevenLabs, script, DA, 10 scènes, son, 8 consignes générales). Durée 66,3 s (3 976 images).

- **DA flat obligatoire** : fond noir pur + grille de points discrète (points gris : l'or est réservé à la réussite), aplats, contours nets de 4 px à l'écran (`vectorEffect: non-scaling-stroke`), zéro dégradé, zéro biseau, zéro ombre. Bandeau « > CURSEUR MENTAL » à gauche, badge « 24 JOURS » à droite.
  - Pas de flashs ni de voiles du moteur (ce sont des dégradés radiaux) : les explosions de lumière (3 « PUTAIN » + le final) sont en aplats : flash plein écran or qui décroît, anneaux, rayons, étoiles à 4 branches. Le mur qui s'ouvre montre un soleil de rayons plats (or / or clair).
- **Personnage** : `scandale/bonhomme.tsx` enrichi (yeux fermés, mi-clos, étoiles, spirales, clin d'œil, coin de bouche, langue, dents serrées, reflets dorés, traits de choc, larmes en traits, grand sourire ouvert ; contour `rim` et `aura` dorés). Blanc et un peu voûté au début → or : vision dorée (S4), redevenu blanc au JOUR 1, or qui monte en lui au JOUR 7, à moitié doré au JOUR 14, entièrement doré au JOUR 24.
- **Code** : `objets.tsx` (tous les objets flat), `scenes.tsx` (ancres → décor → personnage → scènes → premier plan → caméra à clés → impacts), `Video.tsx`. Caméra à clés partagée : `src/components/cles.ts` (`vise`, `K`, `net` pour les coupes franches, `camCles`).
- **Timeline géante** (fil conducteur) : 4 mâts JOUR 1 · 7 · 14 · 24 + une graduation par jour ; à chaque « JOUR X », retour sur la timeline, l'or avance jusqu'à X (« 1 », réveil 05:59, « 14 », « 24 » doré). Il finit au bout de la ligne.
- **Son** : `musique_fixe.txt` (départ sur le drop 1, drops sur les 3 « PUTAIN » et « MAINTENANT », coupure 0,4 s ; « Regarde » = demi-seconde de silence total, musique ET bruitages, puis relance), 18 bosses +2 dB sur les mots criés ; 342 bruitages (slams sur chaque mot crié et chaque JOUR X, ding de cristal montant do-mi-sol-do-mi sur les plateformes et les cadres, réveil au début et à la boucle, feux d'artifice, pop sur les bulles GO). Mix −13,9 LUFS / −1,5 dBTP, loudnorm linéaire une seule fois.
- **Nouveaux outils** : bruitages `reveil` (vieux réveil mécanique, durée en 5e nombre), `feu`, `cristal1…5` ; consigne `silence @a @b` ; commentaires « // » acceptés en fin de ligne.
- **Boucle** : après le clin d'œil et le dernier flash doré, cut sec sur le réveil du début qui sonne (le temps rejoint 0 pile à la fin).
- **Retours de Fabian sur la 1re version (07/12/2026)** → `REGLES_VISUEL.md` :
  - les flashs en aplats faisaient « cartoon cheap » : place à la recette de la capture des téléphones 10K€, avec halo radial (dégradé, seule exception au « zéro dégradé »), rayons et anneaux fins, particules, lueur des contours proches et luminosité ×1,3 au maximum ;
  - le drop 1 reste dans la lumière jusqu'à 18,0 s ;
  - le flash final est sur « tes RÉSULTATS », sur le téléphone, avec les vues qui passent de 0 à 1M, puis le clin d'œil dans la lumière qui décroît ;
  - le fond devient des poussières sur 3 profondeurs (`src/components/poussiere.tsx`), éclairées en or près du personnage doré et des flashs ;
  - l'or premium : `#D4AF37`, `#F3E2B3`, `#A67C2E`, jamais de jaune vif (thème modifié, donc toute la série) ;
  - contrôle de chaque image : au moins 60 % de pixels sombres (luminance < 80) et aucune zone de jaune vif de plus de 8 %.
- **Livrée le 07/12/2026** : `medias/reveille-toi/finale.mp4` (1080 × 1920, 60 i/s, 3 976 images, 66,3 s, −13,9 LUFS, crête −1,5 dBTP) ; version allégée sur le Drive.
- **Retours de Fabian sur la v2 (07/12/2026) → v3** (détail dans `REGLES_VISUEL.md`) :
  - la pause avant « 24 jours » sonnait bizarre : 0,255 s de silence retirés dans la voix (2 coupes, fondus de 8 ms) ; sous-titres, bruitages et musique recalés ; la vidéo dure maintenant 66,0 s ;
  - le « 24 » doit « briser l'écran » : il est fait d'engrenages qui tournent, jaillit vers l'écran, le brise (fissures en étoile, verre écrasé, éclats qui tombent) puis retombe ; bruitage `verre` ;
  - la lumière intense doit arriver quand le perso fusionne : sa meilleure version le rejoint pile sur « PUTAIN » (28,47 s), le flash démarre au contact ;
  - objets plus gros, plus détaillés, plus créatifs (style montre de luxe / billet gravé) : réveil à fenêtre squelette, éphéméride à spirale (jour de la semaine, mini-calendrier), cible à 7 anneaux + flèche sur « objectifs » (bruitage `fleche`), compteurs à rouleaux (efforts, 1H/2H, +70H, vues ; bruitage `engrenage`), timeline en rail à stations gravées, portes avec la lumière qui filtre, mur aux fissures en éclairs d'or, téléphone à vraie interface et notifications empilées ;
  - personnage détaillé (sweat à capuche, baskets) avec des motifs gravés lumineux quand il devient doré ;
  - typographie premium : sous-titres en JetBrains Mono (Regular `#EDE8DC` + mots clés ExtraBold en dégradé or), textes de la scène en Anton, ombres douces, plus de contours épais.
- **Retours de Fabian sur la v3 (07/12/2026) → v4** :
  - « ça donne le tourni, ça bouge trop de droite à gauche ; dynamique mais fluide, smooth, pas le mal de mer ». Mesures de la v3 : roulis jusqu'à ±10° (396° cumulés), 30 allers-retours latéraux rapides, vitesse latérale moyenne 7,7 px par image, 36 secousses.
    - Corrections : aucun roulis ; fouets latéraux remplacés par des coupes franches sur le mot ; coups de zoom doux ; plans fixes au lieu des travellings rapides (course sur l'éphéméride, sauts, 3 cadres, 3 portes, jour 24) ; zoom en échelle logarithmique ; 9 secousses légères ; aucun plan de moins de 0,3 s.
    - Résultat : vitesse latérale moyenne 1,4 px par image, roulis ±0,2°.
  - « remets les sous-titres comme ils étaient avant » : retour aux sous-titres du moteur du kit. Le style premium est écarté ; Anton reste pour les textes de la scène.
- **Couverture (07/12/2026)** : nouvelle DA à la place du « fond noir + jeton » (modèle `src/components/couverture.tsx`, règles dans `REGLES_VISUEL.md`).
  - Deux propositions : A « le 24 en engrenages qui brise l'écran » et B « lui en or sur son piédestal, TA MEILLEURE VERSION ».
  - Fichiers : `medias/reveille-toi/couverture/*.png`.
