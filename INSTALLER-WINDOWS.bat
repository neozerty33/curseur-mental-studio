@echo off
chcp 65001 >nul
title Installation du kit Curseur Mental
cd /d "%~dp0"
echo.
echo  ==========================================================
echo     INSTALLATION DU KIT CURSEUR MENTAL
echo     Ne touche a rien : ca prend 5 a 15 minutes.
echo     Si Windows demande une autorisation, clique sur OUI.
echo  ==========================================================
echo.
set "WG=winget install -e --silent --accept-source-agreements --accept-package-agreements --id"
echo  [1/6] Node.js...
node -v >nul 2>nul || %WG% OpenJS.NodeJS.LTS
echo  [2/6] FFmpeg (le moteur video)...
ffmpeg -version >nul 2>nul || %WG% Gyan.FFmpeg
echo  [3/6] Python...
py -3 --version >nul 2>nul || %WG% Python.Python.3.12
echo  [4/6] Git (utile a Claude)...
git --version >nul 2>nul || %WG% Git.Git
for /f "usebackq delims=" %%p in (`powershell -NoProfile -Command "[Environment]::GetEnvironmentVariable('Path','Machine') + ';' + [Environment]::GetEnvironmentVariable('Path','User')"`) do set "PATH=%%p"
echo  [5/6] Les modules du Studio (1 a 3 minutes)...
call npm install --no-fund --no-audit
if errorlevel 1 goto erreur
echo  [6/6] La transcription de la voix (Whisper)...
if not exist ".venv\Scripts\python.exe" py -3 -m venv .venv
if errorlevel 1 goto erreur
".venv\Scripts\python.exe" -m pip install --quiet --upgrade pip
".venv\Scripts\python.exe" -m pip install --quiet numpy faster-whisper
if errorlevel 1 goto erreur
echo.
echo  ==========================================================
echo     C'EST INSTALLE !
echo     Retourne dans le guide : etape suivante, ouvrir ce dossier
echo     dans l'app Claude (onglet Code).
echo  ==========================================================
echo.
pause
exit /b 0
:erreur
echo.
echo  ** Un souci pendant l'installation. **
echo  Ferme cette fenetre et relance INSTALLER-WINDOWS.bat une 2e fois
echo  (souvent ca suffit). Sinon, fais une capture de cette fenetre et
echo  donne-la a Claude : il saura quoi faire.
echo.
pause
exit /b 1
