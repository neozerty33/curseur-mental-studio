# ═══════════════════════════════════════════════════════════════════════════
#  LES BRUITAGES : place chaque petit son pile sur un mot de la voix.
#
#  npm run bruitages -- <nom>          (ou : python3 atelier/bruitages.py <nom>)
#
#  Il lit src/videos/<nom>/bruitages.txt : une ligne = un son.
#     0 demain -0.05   boom        -8
#     │ │      │       │           └── le volume, en dB (0 = fort ; −20 = discret). Commence vers −16.
#     │ │      │       └── le nom du son (la liste est plus bas, et dans le dossier sons/)
#     │ │      └── facultatif : un décalage en secondes (−0.05 = un tout petit peu AVANT le mot)
#     │ └── le mot (écrit sans accent ni majuscule, comme tu veux : « demain », « Demain » ou « DEMAIN »)
#     └── le numéro du bloc (la ligne de blocs.txt, en comptant à partir de 0)
#
#   • « demain:2 » = le 2e « demain » du bloc.     • « @12.5 » à la place de « bloc mot » = à 12,5 s pile.
#   • un 5e nombre facultatif = une durée (pour « montee » : la longueur de la montée ; pour les autres : on coupe le son).
#   • une ligne qui commence par // est un commentaire.
#
#  Les sons : tous les fichiers du dossier sons/ (CC0, BigSoundBank), plus des sons fabriqués ici :
#   boom, montee, blip, ping, ding, erreur, tic, battement, grondement (monte et finit sur le mot), craquement, pas,
#   sonnerie (téléphone), disque (disque rayé), carillon (vision céleste)
#  Raccourcis : « pop » (choisit pop_1…pop_4 à tour de rôle), « piece » (piece_1 / piece_2), « whoosh » (= whoosh_fouet).
#  Calage automatique : les whoosh tombent avec leur « souffle » le plus fort SUR le mot ;
#  « aspiration » et « montee » se TERMINENT sur le mot ; tous les autres COMMENCENT sur le mot.
# ═══════════════════════════════════════════════════════════════════════════
import glob, os, sys
import numpy as np
from commun import RACINE, SR, VO, dossier_code, dossier_medias, duree_video, ecrire_wav, lire_blocs_ts, lire_wav, nom_video, norm

nom = nom_video()
BLOCS = lire_blocs_ts(nom)
DUREE = duree_video(BLOCS)
GLOBAL = -12  # le niveau général des bruitages (baisse-le à −15 si c'est « trop là » partout)

# ── les sons fabriqués (synthèse) ─────────────────────────────────────────────
def _t(d):
    return np.arange(int(d * SR)) / SR

def _env(n, att=0.004, dec=None):
    e = np.ones(n, np.float32)
    a = max(1, int(att * SR)); e[:a] = np.linspace(0, 1, a)
    if dec:
        e *= np.exp(-np.arange(n) / SR / dec)
    return e

def _note(f0, f1, d, forme='sin', att=0.004, dec=None):
    t = _t(d); f = np.geomspace(f0, f1, len(t)); ph = 2 * np.pi * np.cumsum(f) / SR
    x = np.sin(ph) if forme == 'sin' else np.sign(np.sin(ph)) * 0.5
    return (x * _env(len(t), att, dec)).astype(np.float32)

rng = np.random.default_rng(7)  # toujours le même « hasard » : le résultat est identique à chaque lancement

def synth(nom_son, duree=None):
    if nom_son == 'boom':  # un grondement grave + un claquement
        x = _note(95, 36, 1.4, dec=0.45) * 0.9
        b = rng.standard_normal(int(0.06 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.06 * SR)) / SR / 0.012)
        x[:len(b)] += 0.5 * np.convolve(b, np.ones(12) / 12, 'same')
        return x
    if nom_son == 'montee':  # une montée (souffle + note qui monte), qui finit sur le mot
        d = duree or 1.0
        t = _t(d); n = rng.standard_normal(len(t)).astype(np.float32)
        n = np.convolve(n, np.ones(6) / 6, 'same') * 0.35
        x = (n + 0.4 * _note(180, 1400, d)) * (t / d) ** 2
        return x.astype(np.float32)
    if nom_son == 'blip':
        return _note(1200, 1200, 0.06, dec=0.02) * 0.6
    if nom_son == 'ping':  # une notification
        return _note(1568, 2093, 0.12, dec=0.04) * 0.6
    if nom_son == 'ding':  # « c'est bon ! » (deux notes qui montent)
        a = _note(1319, 1319, 0.5, dec=0.15); b = _note(1760, 1760, 0.7, dec=0.22)
        x = np.zeros(int(0.8 * SR), np.float32); x[:len(a)] += a * 0.5; x[int(0.09 * SR):int(0.09 * SR) + len(b)] += b * 0.5
        return x
    if nom_son == 'erreur':  # le « buzzer » de la mauvaise réponse
        a = _note(150, 140, 0.16, forme='carre', dec=0.2)
        x = np.zeros(int(0.42 * SR), np.float32); x[:len(a)] += a; x[int(0.2 * SR):int(0.2 * SR) + len(a)] += a
        return x * 0.7
    if nom_son == 'tic':  # le tic d'une horloge
        return _note(2400, 1800, 0.02, dec=0.004) * 0.7
    if nom_son == 'battement':  # un battement de cœur (boum-boum)
        a = _note(70, 45, 0.18, dec=0.06)
        x = np.zeros(int(0.5 * SR), np.float32); x[:len(a)] += a; x[int(0.22 * SR):int(0.22 * SR) + len(a)] += a * 0.7
        return x
    if nom_son == 'grondement':  # un grondement de terre qui MONTE (se termine sur le mot) : souffle grave + basse qui vibre
        d = duree or 1.0
        t = _t(d); n = rng.standard_normal(len(t)).astype(np.float32)
        for k in (40, 40, 40):  # bruit brun très grave (trois passes de lissage)
            n = np.convolve(n, np.ones(k) / k, 'same')
        n /= np.abs(n).max() + 1e-9
        b = np.sin(2 * np.pi * np.cumsum(np.geomspace(38, 55, len(t))) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))
        x = (0.8 * n + 0.5 * b) * (t / d) ** 1.6
        x[-int(0.01 * SR):] *= np.linspace(1, 0, int(0.01 * SR))
        return x.astype(np.float32)
    if nom_son == 'craquement':  # le sol qui craque : un claquement sec + une queue de petits éclats
        d = 0.7
        x = np.zeros(int(d * SR), np.float32)
        c = rng.standard_normal(int(0.012 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.012 * SR)) / SR / 0.003)
        x[:len(c)] += c
        for k in range(26):  # les éclats, de plus en plus espacés et faibles
            i = int((0.012 + 0.6 * (k / 26) ** 1.7) * SR); L = int(0.004 * SR)
            e = rng.standard_normal(L).astype(np.float32) * np.exp(-np.arange(L) / SR / 0.0012) * 0.55 * (1 - k / 30)
            x[i:i + L] += e
        x += _note(140, 60, d, dec=0.12) * 0.35  # le corps grave du craquement
        return x / (np.abs(x).max() + 1e-9) * 0.9
    if nom_son == 'sonnerie':  # la sonnerie d'un téléphone (deux trilles)
        x = np.zeros(int(1.0 * SR), np.float32)
        for d0 in (0.0, 0.5):
            t = _t(0.38); tr = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 18 * t))
            b = (np.sin(2 * np.pi * 1320 * t) + 0.6 * np.sin(2 * np.pi * 1760 * t)) * tr * _env(len(t), 0.003, 0.5)
            i = int(d0 * SR); x[i:i + len(b)] += 0.35 * b.astype(np.float32)
        return x
    if nom_son == 'disque':  # le disque rayé (scratch : un glissando aller-retour + souffle)
        d = 0.42; t = _t(d)
        f = np.interp(t, [0, 0.14, 0.26, d], [900, 160, 700, 220])
        ph = 2 * np.pi * np.cumsum(f) / SR
        saw = 2 * ((ph / (2 * np.pi)) % 1) - 1
        n = rng.standard_normal(len(t)).astype(np.float32)
        n = np.convolve(n, np.ones(4) / 4, 'same')
        x = (0.55 * saw + 0.35 * n) * _env(len(t), 0.002, 0.25)
        return x.astype(np.float32)
    if nom_son == 'carillon':  # le carillon céleste (une vision) : des cloches aiguës en arpège + un scintillement
        x = np.zeros(int(1.8 * SR), np.float32)
        for k, f0 in enumerate((1318.5, 1661.2, 1975.5, 2637.0)):
            t = _t(1.5)
            b = (np.sin(2 * np.pi * f0 * t) + 0.35 * np.sin(2 * np.pi * f0 * 2.76 * t)) * np.exp(-t / 0.55) * _env(len(t), 0.002)
            i = int(0.09 * k * SR); x[i:i + len(b)] += 0.28 * b.astype(np.float32)
        t = _t(1.6); sh = rng.standard_normal(len(t)).astype(np.float32) * (np.sin(2 * np.pi * 7 * t) ** 2) * np.exp(-t / 0.7)
        x[:len(sh)] += 0.05 * (sh - np.convolve(sh, np.ones(3) / 3, 'same'))
        return x
    if nom_son == 'pas':  # un pas de course (petit choc sourd)
        x = _note(150, 70, 0.07, dec=0.018) * 0.8
        b = rng.standard_normal(int(0.02 * SR)).astype(np.float32) * np.exp(-np.arange(int(0.02 * SR)) / SR / 0.004) * 0.25
        x[:len(b)] += np.convolve(b, np.ones(8) / 8, 'same')
        return x
    return None

SYNTH = ['boom', 'montee', 'blip', 'ping', 'ding', 'erreur', 'tic', 'battement', 'grondement', 'craquement', 'pas', 'sonnerie', 'disque', 'carillon']
FICHIERS = {os.path.splitext(os.path.basename(f))[0]: f for f in glob.glob(os.path.join(RACINE, 'sons', '*.wav'))}
_cache, _tour = {}, {'pop': 0, 'piece': 0}

def charger(nom_son, duree=None):
    if nom_son == 'pop':
        nom_son = f"pop_{_tour['pop'] % 4 + 1}"; _tour['pop'] += 1
    elif nom_son == 'piece':
        nom_son = f"piece_{_tour['piece'] % 2 + 1}"; _tour['piece'] += 1
    elif nom_son == 'whoosh':
        nom_son = 'whoosh_fouet'
    if nom_son in SYNTH:
        x = synth(nom_son, duree)
        return nom_son, np.stack([x, x], 1)
    if nom_son not in FICHIERS:
        sys.exit(f"❌ Son inconnu : « {nom_son} ». Les sons possibles : {', '.join(sorted(list(FICHIERS) + SYNTH + ['pop', 'piece', 'whoosh']))}")
    if nom_son not in _cache:
        a, sr = lire_wav(FICHIERS[nom_son])
        if a.shape[1] == 1:
            a = np.repeat(a, 2, 1)
        _cache[nom_son] = a / (np.abs(a).max() + 1e-9) * 0.89
    return nom_son, _cache[nom_son].copy()

# ── trouver le moment d'un mot ────────────────────────────────────────────────
def moment(bloc, mot):
    n = 1
    if ':' in mot:
        mot, n = mot.split(':'); n = int(n)
    if bloc >= len(BLOCS):
        sys.exit(f"❌ Il n'y a pas de bloc {bloc} (il y en a {len(BLOCS)}, numérotés de 0 à {len(BLOCS) - 1}).")
    c = 0
    for ligne in BLOCS[bloc]:
        for tk in ligne:
            if norm(tk['core']) == norm(mot):
                c += 1
                if c == n:
                    return tk['t'] + VO
    mots = ' '.join(tk['core'] for l in BLOCS[bloc] for tk in l)
    sys.exit(f"❌ Je ne trouve pas « {mot} » dans le bloc {bloc} (ce bloc contient : {mots}).")

def nombre(s):
    try:
        float(s); return True
    except ValueError:
        return False

# ── lecture de bruitages.txt et placement ─────────────────────────────────────
# facultatif : --plan <fichier> (un autre plan de bruitages, ex. une variante) et --sortie <fichier.wav>
chemin = sys.argv[sys.argv.index('--plan') + 1] if '--plan' in sys.argv else os.path.join(dossier_code(nom), 'bruitages.txt')
if not os.path.isabs(chemin):
    chemin = os.path.join(RACINE, chemin)
if not os.path.exists(chemin):
    sys.exit(f'❌ Je ne trouve pas src/videos/{nom}/bruitages.txt (la liste des sons à placer).')
bus = np.zeros((int((DUREE + 2) * SR), 2), np.float32)
journal = []
for num, ligne in enumerate(open(chemin, encoding='utf-8'), 1):
    ligne = ligne.split('//')[0].strip() if ligne.strip().startswith('//') else ligne.strip()
    if not ligne:
        continue
    p = ligne.split()
    try:
        if p[0].startswith('@'):
            t = float(p[0][1:]); reste = p[1:]
        else:
            t = moment(int(p[0]), p[1]); reste = p[2:]
        dec = 0.0
        if nombre(reste[0]):
            dec = float(reste[0]); reste = reste[1:]
        son, vol = reste[0], float(reste[1]) if len(reste) > 1 else -16.0
        duree = float(reste[2]) if len(reste) > 2 else None
    except (ValueError, IndexError):
        sys.exit(f"❌ Ligne {num} de bruitages.txt mal écrite : « {ligne} ».\n   Modèle :  0 demain -0.05 boom -8")
    t += dec
    vrai, a = charger(son, duree)
    if duree and vrai not in ('montee', 'grondement'):
        a = a[:int(duree * SR)]
        f = min(len(a), int(0.05 * SR)); a[-f:] *= np.linspace(1, 0, f)[:, None]
    if vrai.startswith('whoosh'):  # le souffle le plus fort pile sur le mot
        hop = 480
        e = [np.sqrt((a[i:i + hop] ** 2).mean()) for i in range(0, max(1, len(a) - hop), hop)]
        debut = t - int(np.argmax(e)) * hop / SR
    elif vrai in ('aspiration', 'montee', 'grondement'):  # se termine sur le mot
        debut = t - len(a) / SR
    else:
        debut = t
    a = a * 10 ** ((vol + GLOBAL) / 20)
    i0 = int(round(debut * SR))
    if i0 < 0:
        a = a[-i0:]; i0 = 0
    i1 = min(len(bus), i0 + len(a))
    bus[i0:i1] += a[:i1 - i0]
    journal.append((t, vrai, vol))

bus = bus[:int(DUREE * SR)]
pic = np.abs(bus).max()
if pic > 0.98:
    bus *= 0.98 / pic
sortie = sys.argv[sys.argv.index('--sortie') + 1] if '--sortie' in sys.argv else os.path.join(dossier_medias(nom), 'bruitages.wav')
if not os.path.isabs(sortie):
    sortie = os.path.join(RACINE, sortie)
ecrire_wav(sortie, bus)
journal.sort()
for t, s, v in journal:
    print(f'  {t:6.2f} s  {s:<14} {v:+.0f} dB')
print(f'✅ {len(journal)} sons placés → {os.path.relpath(sortie, RACINE)}')
print(f'👉 Étape suivante :  npm run mix -- {nom}')
