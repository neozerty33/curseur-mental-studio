# Règles visuelles — Curseur Mental

## Recette du flash (référence : capture des téléphones 10K€)

Référence : `docs/references/flash_telephones_10K.png` (capture de Fabian, 07/12/2026).
Demandé par Fabian après « Réveille-toi » : les flashs en aplats (écran jaune plein, soleil de rayons en parts de tarte) faisaient « cartoon cheap ».
À appliquer à **chaque** flash de lumière (drops, final).

**1. Le halo**
- Dégradé radial doré-blanc : centre `#FFF4D6`, bord `#E8B84A`, puis transparent.
- Centré sur le sujet (le personnage, l'objet), jamais au centre de l'écran par défaut.
- Rayon de 250 à 750 px.
- Opacité de 0 à 0,9 en 0,25 s, tenue de 0,6 à 1 s, puis décroissance en 0,6 s.

**2. Le monde autour**
- `brightness` de 1 à 1,3 maximum (pas 1,6 : au-delà, l'image se délave).
- Le fond reste sombre sur les bords de l'écran.

**3. Les anneaux**
- 2 ou 3 anneaux concentriques fins (1 à 2 px, blancs ou dorés, semi-transparents), qui s'étendent depuis le sujet et s'estompent.

**4. Les rayons** (c'est là que ça avait dérapé)
- Traits fins de 1 à 2 px, opacité 15 à 35 %, qui partent du sujet et s'estompent vers la transparence.
- 12 à 20 rayons maximum, de longueurs variées.
- Jamais de parts de tarte pleines, jamais d'aplat jaune, jamais de sunburst : des lignes fines (voir la capture).

**5. Les particules**
- 5 à 10 petites particules dorées fines, qui montent doucement et disparaissent.

**6. Les objets**
- Les objets proches de la lumière prennent un léger glow doré sur leurs contours (comme les téléphones de la capture).
- Les objets loin restent sombres.

**Contrôle avant export**
- Sur chaque image, au moins 60 % des pixels restent sombres, et aucune zone n'est pleine de jaune.
  - « Sombre » = luminance < 80/255 (la capture de référence est à 61 %).
  - « Jaune » = teinte 35–70°, saturation > 0,5, valeur > 0,7. La capture en contient 0,07 %.
- Comparer côte à côte, avec la capture, les images des drops et du final.

## Fond : poussières en profondeur (remplace la grille de points fixe)

Demandé par Fabian le 07/12/2026. Composant partagé : `src/components/poussiere.tsx` (`<Poussiere cam t lumieres />`).

- Plus de grille de points régulière : des points répartis au hasard sur 3 profondeurs, comme des poussières fines dans l'espace.

| Profondeur | Densité | Taille | Opacité | Vitesse (par rapport au personnage) |
|---|---|---|---|---|
| Loin | nombreux | ≈ 1 px | 20–25 % | ≈ 25 % |
| Milieu | moins nombreux | ≈ 1,5 px | 35–40 % | ≈ 60 % |
| Devant | rares (15–20 à l'écran) | 2–3 px | 50–60 % | ≈ 130 % |

- Chaque profondeur réagit au zoom à sa propre échelle : les points proches grossissent plus que les points lointains.
- Les points proches d'une source de lumière (personnage doré, jeton, flash) s'allument progressivement en or champagne, comme éclairés.
- Répétition infinie, sans bord ni motif répété :
  - chaque case du plan tire ses points au hasard (la graine est la case) ;
  - quand on zoome, des cases plus fines apparaissent en fondu, et la densité à l'écran reste la même.

## Couleurs : un or premium, jamais jaune

Demandé par Fabian le 07/12/2026. L'or doit être luxueux, chaud, légèrement champagne, comme un bijou ou une montre haut de gamme.

| Rôle | Couleur |
|---|---|
| Or principal (personnage doré, mots clés, contours) | `#D4AF37` |
| Or clair, champagne (reflets, points éclairés, centre des halos) | `#F3E2B3` |
| Or profond (ombres des objets dorés, bords des halos) | `#A67C2E` |
| Centre des flashs | `#FFF4D6` (blanc chaud) → `#E8B84A` → transparent |

- Interdit : les jaunes saturés comme `#FFD700`, `#FFC107`, `#F5C542`, `#FFEB3B`, et tout jaune « citron » ou « fluo ».
- Le doré doit toujours paraître chaud et légèrement doux, jamais criard. En cas de doute, choisir la teinte la plus sobre.
- Appliqué dans `src/theme.ts` (palette « or » : accent et plein `#D4AF37`, clair `#F3E2B3`, sombre `#A67C2E`).
- La luminosité des flashs passe par une courbe douce : ×1,3 dans les tons sombres, compressée dans les clairs. Une simple multiplication fait saturer le rouge de l'or, qui vire alors au jaune vif.

## Objets : style « montre de luxe / billet gravé »

Demandé par Fabian le 07/12/2026 (v3 de « Réveille-toi »). Briques réutilisables : `src/components/luxe.tsx`
(engrenage, guilloché, graduations, hachures, moletage, grain de papier, reflet qui glisse, chiffres à rouleaux, texte gravé).
Exemples complets : `src/videos/reveille-toi/objets.tsx`.

**Trois niveaux de détail pour chaque objet**
1. Une forme forte, lisible de loin (la silhouette reste simple).
2. Des détails intérieurs : gravures, graduations, chiffres, motifs.
3. Des micro-textures fines : guilloché, hachures, moletage, grain, reflets.
- Les traits fins restent fins à tous les zooms (`vectorEffect: non-scaling-stroke`, 0,8 à 2 px).

**Toujours vivant** : chaque objet a au moins une micro-animation continue (aiguille, engrenage, reflet qui glisse, rouleau, vibration). Aucun objet statique.

**Une idée originale par objet** (un mécanisme, une transformation, une surprise), pas seulement l'idée la plus évidente. Exemples :
- le « 24 » est fait de petits engrenages qui tournent ; il jaillit vers l'écran et le brise (fissures en coordonnées d'écran, éclats qui tombent) ;
- la timeline est un rail lumineux avec des stations gravées (médaillons à lunette graduée) ;
- le réveil a une fenêtre « squelette » dont les engrenages s'emballent quand il sonne ;
- la cible a 7 anneaux qui tournent en sens opposés, et une flèche s'y plante avec une onde de choc ;
- les pages de l'éphéméride s'arrachent, tournoient et se dissolvent en poussière d'or ;
- les compteurs (heures, vues, efforts) sont des chiffres mécaniques qui roulent, entourés de graduations ;
- le téléphone a une vraie interface, et ses notifications poppent et s'empilent ;
- la lumière filtre par l'entrebâillement des portes ; le mur se fissure en éclairs d'or.

**Taille et cadrage** : l'élément principal occupe 50 à 80 % de l'écran, avec beaucoup de gros plans. Il reste sous les sous-titres et hors des zones TikTok.

**Couleurs des surfaces** : les grandes surfaces restent sombres (noir, ardoise) ou en or profond (`#8C6626`, `#A67C2E`). L'or clair et le champagne sont réservés aux traits, aux gravures et aux reflets. Le contrôle « 60 % sombre, pas de zone jaune » reste valable.

**Personnage** : sweat à capuche détaillé (encolure, cordons, poche kangourou, ourlet, poignets, baskets). Quand il devient doré, des motifs gravés lumineux se dessinent sur lui : points gravés le long des membres, étoiles aux articulations, chevrons et rosace sur le torse, arcs sur la tête.

**La lumière la plus intense naît d'un événement** : dans « Réveille-toi », c'est la fusion avec sa meilleure version, pile sur « PUTAIN ». Le flash démarre au contact, pas après.

## Typographie

- **Sous-titres : ceux du moteur du kit, inchangés** (terminal JetBrains Mono, chevron doré, curseur, mots clés du kit).
  - Fabian a demandé le 07/12/2026, après la v3 de « Réveille-toi », de les remettre « comme ils étaient avant ».
  - Le style « premium » testé dans la v3 est écarté : dégradé doré, lettres qui tombent, balayage lumineux. Le code reste dans `src/components/SousTitresPremium.tsx`, mais il n'est plus utilisé.
- **Textes affichés dans la scène** (chiffres géants, étiquettes, cadrans, pancartes, notifications) : **Anton**, une police très grasse et serrée comme le logo « THE POLICE » envoyé par Fabian.
  - Avec une ombre douce (flou 8 à 12 px, noir 40 %), jamais de contour épais.
  - Cinzel et Montserrat ExtraBold ont été testés, puis écartés.

## Caméra : dynamique mais fluide (jamais le mal de mer)

Demandé par Fabian le 07/12/2026, après la v3 : « ça donne le tourni, ça bouge trop de droite à gauche ; ça doit être dynamique mais fluide, smooth, et ne pas donner le mal de mer ».
Outil : `adoucir()` dans `src/components/cles.ts`, appliqué à la liste des clés, et `camCles(…, derive 0.6, zlog true)`.

- **Aucun roulis** : l'image ne penche jamais. C'est le roulis gauche-droite qui donne le mal de mer (la v3 roulait jusqu'à ±10°, 396° cumulés).
- **Pas de fouet qui traverse l'écran** : pour changer de sujet, une coupe franche une image avant le mot.
  - Le dynamisme vient des coupes sur le mot, pas des balayages.
- **Coups de zoom doux** sur le même sujet : la courbe part vite et freine longuement, sans arrêt sec.
- **Pas de travelling rapide** : quand le personnage court ou saute, la caméra reste fixe et c'est lui qui traverse le plan. Le décor ne défile pas.
- **Grands mouvements** (révélation, zoom arrière) : lents, avec une courbe douce et un zoom interpolé en échelle logarithmique.
- **Pas de plan de moins de 0,3 s.**
- **Secousses** : seulement sur les gros impacts, et légères (5 à 12 px, une dizaine par vidéo au plus).
- **Contrôle** (mesuré sur la courbe de la caméra, image par image) :
  - roulis ≈ 0 ;
  - vitesse latérale moyenne ≤ 2 px par image (v3 : 7,7 ; v4 : 1,4) ;
  - aucun plan de moins de 0,3 s.

## Couverture (image de couverture TikTok) — nouvelle DA

Demandé par Fabian le 07/12/2026 : « je change de DA : avant je mettais le fond noir avec le jeton, là il me faut autre chose ».
Modèle : `src/components/couverture.tsx`. Exemple : `src/videos/reveille-toi/Couverture.tsx` (compositions `couverture-reveille-toi-a` et `-b`).
Rendu en PNG 1080 × 1920 : `IDS=<id> OUT=<dossier> node scripts/couverture.mjs`.

- **Fond** : noir et poussières en profondeur, qui s'allument en or champagne près de la lumière. Un léger vignettage sur les bords.
- **Lumière** : la recette 10K€, centrée sur le visuel (halo radial doux, rayons fins, anneaux fins, quelques particules).
- **En haut** : « > CURSEUR MENTAL » (police du terminal, chevron doré) et une étiquette à droite (ex. « 24 JOURS »).
- **Le titre** : le mot du hook, en Anton très gros (≈ 170 px), en dégradé or premium, avec un liseré clair d'1 px et une ombre douce.
- **Au centre** : LE visuel gravé de la vidéo (pour « Réveille-toi » : le 24 en engrenages qui brise l'écran, ou lui en or sur son piédestal).
- **En bas** : une ligne de sous-titre en Anton crème (≈ 110 px).
- **Grille du profil** : tout ce qui compte reste dans la zone 3:4 du centre (y de 240 à 1680), car la grille recadre l'image.
