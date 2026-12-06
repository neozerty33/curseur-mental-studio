# Starter kit — vidéos verticales « noir & or, façon terminal »

Le projet qui accompagne le guide. Il contient :
- un **moteur** de vidéo (caméra en plan-séquence, sous-titres terminal mot par mot, lumière, objet-symbole) ;
- une **bibliothèque** de 41 éléments visuels (tampons, horloges, personnages, coffres, jauges…) ;
- une **vidéo d'exemple** complète (« 3 habitudes pour arrêter de procrastiner ») et un **catalogue** ;
- un **atelier** de scripts : voix, sous-titres, bruitages, mix, rendu, export, vérification, analyse ;
- 21 **bruitages** libres de droits (CC0) et les 2 **polices** du style (OFL).

> 👉 **Tu débutes ?** Ne lis pas ce fichier : suis **« 1 - LIS-MOI D'ABORD.pdf »**. Tu n'as rien à installer ni à taper : Claude fait tout.

## Deux façons de l'utiliser

**☁️ Dans le cloud (le chemin principal).** Ce dossier est déposé dans un dépôt GitHub privé, ouvert dans Claude Code sur claude.ai/code.
Au début de chaque session, Claude lance `bash atelier/installer_cloud.sh` (modules, Python + Whisper, navigateur du rendu) ;
il peut l'enregistrer comme script de configuration de l'environnement cloud. Il envoie la planche de contrôle et la vidéo finale
dans la conversation, et range le plan de chaque vidéo dans le dépôt.

**💻 Sur ton ordinateur (bonus, Studio en direct).**
- **Windows** : double-clic sur `INSTALLER-WINDOWS.bat` (Node.js LTS, FFmpeg, Python 3.12, Git via winget, puis les modules).
- **Mac** : clic droit sur `INSTALLER-MAC.command` → Ouvrir (Homebrew : node, ffmpeg, python@3.12, puis les modules).
- Puis ouvre ce dossier dans l'app Claude (onglet **Code**, sur ton ordinateur) et lance le Studio : http://localhost:3000.

Dans les deux cas, Claude lit `CLAUDE.md` (la méthode et le style de la série). Le Python du kit vit dans `.venv/`.
`npm run mix` copie aussi le son dans `public/ecoute/<nom>.mp3` pour l'entendre dans le Studio.

## Les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run nouvelle -- <nom>` | Crée une nouvelle vidéo (`src/videos/<nom>/` + `medias/<nom>/`) et l'ajoute au Studio. |
| `npm run maquette -- <nom>` | Sous-titres avec un minutage estimé, sans voix. |
| `npm run voix -- <nom>` | Prépare `medias/<nom>/voix_source.*` : conversion, silences resserrés (sans accélérer), −17,5 LUFS, transcription Whisper. |
| `npm run sous-titres -- <nom>` | Cale les sous-titres (`blocs.txt` → `mots.ts`) sur la vraie voix. |
| `npm run studio` | Ouvre le Studio Remotion. |
| `npm run bruitages -- <nom>` | Place les sons de `bruitages.txt` → `medias/<nom>/bruitages.wav`. |
| `npm run mix -- <nom>` | Voix + musique + bruitages → `mix.wav` à −14 LUFS (+ version sans musique, + stems). |
| `npm run rendu -- <nom>` | Rendu image par image (reprend s'il est interrompu). Options : `--images 2,10,30`, `--de 10 --a 20`, `--travailleurs 4`. |
| `npm run export -- <nom>` | MP4 final : H.264 slow crf 15, 22 Mb/s max, 1080 × 1920, 60 i/s, AAC 320k (Windows, Mac, Linux). |
| `npm run verifier -- <nom>` | Contrôle : durée, volume, voix au-dessus de la musique, images, scintillement. |
| `npm run analyse -- <video.mp4>` | Décortique une vidéo de référence (planches, mouvements, couleurs). |
| `npm run verifier-code` | Vérifie le code TypeScript. |

## L'organisation

```
src/theme.ts            la charte (couleurs, PALETTE, polices, zones sûres, MONTRER_ZONES)
src/engine/             le moteur (on n'y touche presque jamais)
src/components/         la bibliothèque d'éléments visuels
src/videos/<nom>/       le plan d'une vidéo : blocs.txt, mots.ts, Video.tsx, bruitages.txt, musique.txt
medias/<nom>/           les fichiers lourds : voix, musique, images, mix, finale.mp4
atelier/                les scripts
sons/                   les bruitages (CC0, voir sons/CREDITS.md)
public/fonts/           les polices (OFL, voir licences/OFL.txt)
```

## Réglages privés

Copie `.env.example` en `.env` si tu as besoin d'un réglage personnel (par exemple `NAVIGATEUR`).
Le fichier `.env` n'est jamais partagé. **Aucune clé API dans le code.**

## Licences

- Code du kit : réservé à l'acheteur du guide (usage personnel et commercial pour tes propres vidéos ; pas de revente du kit).
- Polices : SIL Open Font License 1.1 (`licences/OFL.txt`).
- Sons : CC0 (`sons/CREDITS.md`).
- Remotion : gratuit pour les particuliers et les petites équipes ; une licence d'entreprise est demandée au-delà d'une certaine taille. Voir https://remotion.dev/license.
