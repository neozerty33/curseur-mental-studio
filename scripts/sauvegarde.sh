#!/usr/bin/env bash
# Sauvegarde complète de la source du projet : sauvegardes/AAAA-MM-JJ_HHMM_<étape>.tgz
# Usage : bash scripts/sauvegarde.sh "nom de l'étape"
set -euo pipefail
cd "$(dirname "$0")/.."
ETAPE="${1:-etape}"
SLUG=$(printf '%s' "$ETAPE" | iconv -f utf-8 -t ascii//TRANSLIT 2>/dev/null | tr -cs 'A-Za-z0-9' '-' | sed 's/^-//; s/-$//' | tr 'A-Z' 'a-z')
mkdir -p sauvegardes
NOM="sauvegardes/$(date +%Y-%m-%d_%H%M)_${SLUG:-etape}.tgz"
tar --exclude=./node_modules --exclude=./sauvegardes --exclude=./out --exclude=./.git --exclude=./public/ecoute \
    --exclude='./medias/*/*.wav' --exclude='./medias/*/*.mp3' --exclude='./medias/*/*.mp4' --exclude='./medias/*/*.mov' \
    --exclude='./medias/*/f*' --exclude='./medias/*/rendu*' --exclude='./medias/*/*.jpg' --exclude='./medias/*/*.jpeg' --exclude='./medias/*/*courbe*.png' --exclude='./medias/*/apercu' --exclude='./medias/*/couverture' --exclude='./docs/*.pdf' \
    -czf "$NOM" .
echo "$NOM $(du -h "$NOM" | cut -f1)"
