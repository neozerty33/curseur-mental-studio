#!/bin/bash
# ═══════════════════════════════════════════════════════════════════════════
#  INSTALLATION DANS LE CLOUD (Claude Code sur claude.ai/code, ou l'app → Code → cloud)
#  Lancé par Claude au début d'une session cloud. Idempotent : le relancer ne casse rien.
#  Peut aussi servir de « script de configuration » de l'environnement cloud (il se relance
#  alors tout seul à chaque nouvelle session) :   cd <nom-du-depot> && bash atelier/installer_cloud.sh
# ═══════════════════════════════════════════════════════════════════════════
set -e
cd "$(dirname "$0")/.."
echo "▶ Outils de base"
command -v ffmpeg >/dev/null 2>&1 || (apt-get update -qq && apt-get install -y -qq ffmpeg) || echo "⚠️ FFmpeg absent"
echo "▶ Modules du Studio"
[ -d node_modules/remotion ] || npm install --no-fund --no-audit
echo "▶ Python du kit (Whisper)"
[ -x .venv/bin/python3 ] || python3 -m venv .venv
.venv/bin/python3 -c "import faster_whisper, numpy" 2>/dev/null || .venv/bin/python3 -m pip install --quiet numpy faster-whisper
echo "▶ Navigateur du rendu"
if ! grep -q '^NAVIGATEUR=.\+' .env 2>/dev/null; then
  NAV=$(ls -d /opt/pw-browsers/chromium_headless_shell-*/chrome-headless-shell-linux64/chrome-headless-shell 2>/dev/null | head -1)
  if [ -n "$NAV" ]; then grep -v '^NAVIGATEUR=' .env 2>/dev/null > .env.tmp || true; echo "NAVIGATEUR=$NAV" >> .env.tmp; mv .env.tmp .env; fi
fi
echo "✅ Prêt : node $(node -v), $(ffmpeg -version 2>/dev/null | head -1 | cut -d' ' -f1-3)"
