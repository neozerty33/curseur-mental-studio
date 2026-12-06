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

## Méthode et style

La méthode complète (pipeline, style, caméra, impacts, sous-titres, voix, son) est celle du kit.
Fabian connaît la méthode : il n'est pas débutant, va droit au but.

@docs/CLAUDE_kit_origine.md
