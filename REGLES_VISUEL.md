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
