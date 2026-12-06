#!/bin/bash
# Installation du kit Curseur Mental (Mac). Double-clic dessus (la 1re fois : clic droit → Ouvrir).
cd "$(dirname "$0")"
clear
echo "=========================================================="
echo "   INSTALLATION DU KIT CURSEUR MENTAL"
echo "   Ne touche à rien : ça prend 5 à 15 minutes."
echo "   Si le Mac demande ton mot de passe, tape-le (il ne s'affiche pas) puis Entrée."
echo "=========================================================="
echo
erreur() {
  echo; echo "** Un souci pendant l'installation. **"
  echo "Relance INSTALLER-MAC.command une 2e fois (souvent ça suffit)."
  echo "Sinon, fais une capture de cette fenêtre et donne-la à Claude : il saura quoi faire."
  read -n 1 -s -r -p "Appuie sur une touche pour fermer."; exit 1
}
if ! command -v brew >/dev/null 2>&1; then
  echo "[1/5] Homebrew (l'installateur d'outils du Mac)…"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" || erreur
fi
eval "$(/opt/homebrew/bin/brew shellenv 2>/dev/null || /usr/local/bin/brew shellenv 2>/dev/null)"
echo "[2/5] Node.js, FFmpeg, Python…"
for f in node ffmpeg python@3.12; do brew list "$f" >/dev/null 2>&1 || brew install "$f" || erreur; done
echo "[3/5] Les modules du Studio (1 à 3 minutes)…"
npm install --no-fund --no-audit || erreur
echo "[4/5] La transcription de la voix (Whisper)…"
PY="$(brew --prefix python@3.12)/bin/python3.12"
[ -x .venv/bin/python3 ] || "$PY" -m venv .venv || erreur
.venv/bin/python3 -m pip install --quiet --upgrade pip && .venv/bin/python3 -m pip install --quiet numpy faster-whisper || erreur
echo "[5/5] Vérification…"
node -v && ffmpeg -version | head -1 && .venv/bin/python3 -c "import faster_whisper; print('Whisper OK')" || erreur
echo
echo "=========================================================="
echo "   C'EST INSTALLÉ !"
echo "   Retourne dans le guide : étape suivante, ouvrir ce dossier"
echo "   dans l'app Claude (onglet Code)."
echo "=========================================================="
read -n 1 -s -r -p "Appuie sur une touche pour fermer."
