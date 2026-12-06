# ═══════════════════════════════════════════════════════════════════════════
#  Outils partagés par les scripts de l'atelier (chemins, lecture des mots, audio)
# ═══════════════════════════════════════════════════════════════════════════
import json, os, re, subprocess, sys, unicodedata, wave
import numpy as np

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
VO = 0.25  # la voix commence 0,25 s après le début de la vidéo (comme dans src/theme.ts)
SR = 48000

def dossier_code(nom):  # le code de la vidéo
    return os.path.join(RACINE, 'src', 'videos', nom)

def dossier_medias(nom):  # les fichiers lourds de la vidéo (voix, sons, images, vidéo finale)
    d = os.path.join(RACINE, 'medias', nom)
    os.makedirs(d, exist_ok=True)
    return d

def nom_video():
    noms = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('-') and not (sys.argv[i - 1] in ('--modele', '--plan', '--sortie', '--de', '--a', '--seuil', '--bruitages'))]
    if not noms:
        sys.exit("❌ Indique le nom de la vidéo, par exemple :  npm run " + os.path.basename(sys.argv[0]).replace('.py', '').replace('_', '-') + " -- exemple")
    nom = noms[0]
    if not os.path.isdir(dossier_code(nom)):
        sys.exit(f"Je ne trouve pas le dossier src/videos/{nom}/. Vérifie le nom (sans accents ni espaces).")
    return nom

def norm(s):  # « Écoute-moi » → « ecoutemoi »
    s = unicodedata.normalize('NFD', s.lower()).replace('œ', 'oe')
    s = ''.join(c for c in s if unicodedata.category(c) != 'Mn')
    return re.sub(r'[^a-z0-9]', '', s)

def lire_blocs_ts(nom):  # lit src/videos/<nom>/mots.ts
    s = open(os.path.join(dossier_code(nom), 'mots.ts'), encoding='utf-8').read()
    return json.loads(s.split('export const BLOCS: Blocs = ')[1].split(';\n')[0])

def ancres(blocs):
    """ancre(bloc, 'mot', n) → moment du mot (secondes de la VIDÉO), comme dans le code Remotion."""
    def a(bloc, mot, n=1):
        c = 0
        for ligne in blocs[bloc]:
            for tk in ligne:
                if norm(tk['core']) == norm(mot):
                    c += 1
                    if c == n:
                        return tk['t'] + VO
        sys.exit(f"Ancre introuvable : « {mot} » dans le bloc {bloc}.")
    return a

def duree_video(blocs, minimum=61.6):
    dernier = [tk for b in blocs for l in b for tk in l][-1]
    return round(max(minimum, dernier['t'] + VO + 2.4) * 60) / 60

def lire_wav(path):  # → (tableau float32 [n, canaux], fréquence)
    w = wave.open(path)
    n, ch, sw, sr = w.getnframes(), w.getnchannels(), w.getsampwidth(), w.getframerate()
    raw = w.readframes(n)
    if sw == 2:
        a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
    elif sw == 3:
        b = np.frombuffer(raw, np.uint8).reshape(-1, 3)
        x = (b[:, 0].astype(np.int32) | (b[:, 1].astype(np.int32) << 8) | (b[:, 2].astype(np.int32) << 16))
        a = np.where(x >= 2 ** 23, x - 2 ** 24, x).astype(np.float32) / 2 ** 23
    else:
        a = np.frombuffer(raw, np.int32).astype(np.float32) / 2 ** 31
    return a.reshape(-1, ch), sr

def ecrire_wav(path, a, sr=SR):
    a = np.asarray(a, np.float32)
    if a.ndim == 1:
        a = a[:, None]
    w = wave.open(path, 'wb'); w.setnchannels(a.shape[1]); w.setsampwidth(2); w.setframerate(sr)
    w.writeframes((np.clip(a, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()

def ffmpeg(*args):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-y', *args], capture_output=True, text=True)
    if r.returncode:
        sys.exit('FFmpeg a échoué :\n' + r.stderr[-1500:])

def lufs(path):  # mesure le volume perçu (norme des plateformes : LUFS)
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); P = re.findall(r'Peak:\s+(-?[\d.]+)', r)
    return I, (float(P[-1]) if P else None)
