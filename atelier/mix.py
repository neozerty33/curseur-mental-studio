# ═══════════════════════════════════════════════════════════════════════════
#  LE MIXAGE : voix + musique + bruitages → une seule bande-son, au bon volume pour TikTok.
#
#  npm run mix -- <nom>          (ou : python3 atelier/mix.py <nom>)
#
#  Il utilise ce qu'il trouve dans medias/<nom>/ :
#    voix.wav        (fait par « npm run voix »)        → toujours au premier plan
#    bruitages.wav   (fait par « npm run bruitages »)   → environ 19 dB sous la voix
#    musique.mp3     (ou musique.wav : TA musique, à poser toi-même) → sous la voix, facultative
#  Et les réglages de la musique dans src/videos/<nom>/musique.txt (facultatif) :
#    drop = 0 demain        le mot où doit tomber le « drop » (le moment fort) de la musique
#    drop_musique = 12.4    la seconde du fichier musique où se trouve ce drop (écoute-le dans un lecteur)
#    volume = 0.27          le volume de la musique sous la voix (0.27 = le réglage de la série)
#    fort = 16 entier       facultatif, plusieurs lignes possibles : la musique remonte un instant sur ce mot
#
#  Les règles appliquées automatiquement :
#   • la musique est jouée UNE SEULE FOIS, sans jamais repartir du début ;
#   • la voix reste toujours au-dessus de la musique : là où un mot est « couvert », la musique se creuse un instant ;
#   • le tout est réglé à −14 LUFS (le volume des vidéos TikTok), sans saturer.
#  Résultat : medias/<nom>/mix.wav, mix_sans_musique.wav et le dossier stems/ (chaque piste séparée).
# ═══════════════════════════════════════════════════════════════════════════
import glob, os, sys
import numpy as np
RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
from commun import SR, VO, ancres, dossier_code, dossier_medias, duree_video, ecrire_wav, ffmpeg, lire_blocs_ts, lire_wav, lufs, nom_video, norm

nom = nom_video()
med = dossier_medias(nom)
BLOCS = lire_blocs_ts(nom)
DUREE = duree_video(BLOCS)
a = ancres(BLOCS)
MOTS = [tk for b in BLOCS for l in b for tk in l if norm(tk['core'])]  # (sans les signes seuls, comme « ! »)
N = int(round(DUREE * SR))
tt = np.arange(N) / SR

def ajuste(x):  # → stéréo, longueur exacte de la vidéo
    x = x if x.ndim == 2 else x[:, None]
    if x.shape[1] == 1:
        x = np.repeat(x, 2, 1)
    out = np.zeros((N, 2), np.float32); n = min(N, len(x)); out[:n] = x[:n]
    return out

def gain_lufs(x, cible):  # le gain (en facteur) qui amène x à « cible » LUFS
    p = os.path.join(med, '_mesure.wav'); ecrire_wav(p, np.clip(x, -1, 1)); I, _ = lufs(p); os.remove(p)
    return 10 ** ((cible - I) / 20)

# ── la voix ──────────────────────────────────────────────────────────────────
pv = os.path.join(med, 'voix.wav')
if os.path.exists(pv):
    tmp = os.path.join(med, '_voix_c.wav')
    # un compresseur doux égalise les mots appuyés (au lieu de laisser le limiteur final les écraser)
    ffmpeg('-i', pv, '-af', 'aresample=48000,acompressor=threshold=0.07:ratio=4:attack=5:release=200:knee=6', '-ac', '1', '-c:a', 'pcm_s16le', tmp)
    v, _ = lire_wav(tmp); os.remove(tmp)
    v = np.concatenate([np.zeros((int(VO * SR), 1), np.float32), v])  # la voix démarre à 0,25 s
    voix = ajuste(v)
    voix *= gain_lufs(voix, -17.5)
else:
    print('⚠️  Pas de voix (medias/' + nom + '/voix.wav) : je mixe sans. C\'est normal en mode maquette.')
    voix = np.zeros((N, 2), np.float32)

# ── les bruitages ────────────────────────────────────────────────────────────
pb = os.path.join(med, 'bruitages.wav')
bruit = ajuste(lire_wav(pb)[0]) if os.path.exists(pb) else np.zeros((N, 2), np.float32)
if not os.path.exists(pb):
    print('ℹ️  Pas de bruitages (medias/' + nom + '/bruitages.wav).')

# ── la musique ───────────────────────────────────────────────────────────────
fm = [f for f in glob.glob(os.path.join(med, 'musique.*')) if f.endswith(('.mp3', '.wav', '.m4a', '.ogg', '.flac'))]
musique = np.zeros((N, 2), np.float32)
infos = ''
if fm:
    reglages = {}
    pr = os.path.join(dossier_code(nom), 'musique.txt')
    forts = []
    if os.path.exists(pr):
        for l in open(pr, encoding='utf-8'):
            l = l.split('//')[0].strip()
            if '=' in l:
                k, v_ = [x.strip() for x in l.split('=', 1)]
                if k == 'fort':
                    forts.append(v_)
                else:
                    reglages[k] = v_
    tmp = os.path.join(med, '_musique.wav')
    ffmpeg('-i', fm[0], '-ac', '2', '-ar', str(SR), '-c:a', 'pcm_s16le', tmp)
    src, _ = lire_wav(tmp); os.remove(tmp)
    src *= gain_lufs(src, -16)
    def mot(txt):
        b, m = txt.split(); n = 1
        if ':' in m:
            m, n = m.split(':'); n = int(n)
        return a(int(b), m, n)
    # où commence la musique ? Si un drop est demandé, on la décale pour qu'il tombe pile sur le mot.
    T_DROP = mot(reglages['drop']) if 'drop' in reglages else None
    decalage = (T_DROP - float(reglages.get('drop_musique', 0))) if T_DROP is not None else -float(reglages.get('debut', 0))
    idx = ((tt - decalage) * SR).astype(np.int64)
    ok = (idx >= 0) & (idx < len(src))
    musique[ok] = src[idx[ok]]
    if ok[-1] == False and ok.any():
        print(f'⚠️  La musique est plus courte que la vidéo : elle s\'arrête à {tt[ok][-1]:.1f} s (elle ne reprend jamais du début).')
    SOUS = float(reglages.get('volume', 0.27))
    g = np.full(N, SOUS, np.float32)
    def remonte(t0, haut, queue=0.9):
        k = (tt >= t0 - 0.02) & (tt < t0 + queue + 0.1)
        g[k] = np.maximum(g[k], np.interp(tt[k], [t0 - 0.02, t0, t0 + 0.4, t0 + queue], [SOUS, haut, haut * 0.72, SOUS]))
    debut_musique = max(0.0, decalage)
    k = tt < (T_DROP if T_DROP is not None else 0.6)
    g[k] = np.interp(tt[k], [0, debut_musique + 0.12, (T_DROP or 0.6)], [0, SOUS * 0.8, SOUS * 0.8])
    if T_DROP is not None:
        remonte(T_DROP, 0.58, 1.0)
    for f in forts:
        remonte(mot(f) + 0.35, 0.42, 0.6)
    # la fin : la musique remonte après le dernier mot, puis s'éteint
    fin_voix = MOTS[-1]['t'] + VO + 0.5
    k = tt >= fin_voix - 0.2
    g[k] = np.interp(tt[k], [fin_voix - 0.2, fin_voix + 0.3, DUREE - 1.4, DUREE], [SOUS, 0.45, 0.45, 0])
    # la règle d'or : la voix au-dessus. Pour chaque mot, si la musique le couvre, on la creuse un instant.
    if os.path.exists(pv):
        db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
        creux = np.ones(N, np.float32)
        nb = 0
        for i, tk in enumerate(MOTS):
            t0 = tk['t'] + VO; t1 = min(t0 + 0.45, (MOTS[i + 1]['t'] + VO) if i + 1 < len(MOTS) else t0 + 0.45)
            if t1 - t0 < 0.08:
                continue
            i0, i1 = int(t0 * SR), int(t1 * SR)
            marge = db(voix[i0:i1]) - db(musique[i0:i1] * g[i0:i1, None])
            if marge < 6:
                f = max(0.45, 10 ** ((marge - 6) / 20))
                k = (tt >= t0 - 0.15) & (tt < t1 + 0.15)
                creux[k] = np.minimum(creux[k], np.interp(tt[k], [t0 - 0.15, t0, t1, t1 + 0.15], [1, f, f, 1]))
                nb += 1
        g *= creux
        infos = f' · {nb} creux automatiques sous la voix'
    lisse = int(0.004 * SR)
    g = np.convolve(g, np.ones(lisse) / lisse, mode='same'); g[tt < 0.02] = 0
    musique *= g[:, None]
    if T_DROP is not None:
        infos = f' · drop de la musique sur « {reglages["drop"]} » à {T_DROP:.2f} s' + infos
else:
    print('ℹ️  Pas de musique (medias/' + nom + '/musique.mp3) : je mixe voix + bruitages.')

# ── le mix final : −14 LUFS, limiteur (aucune saturation) ────────────────────
def finaliser(pistes, sortie):
    pre = os.path.join(med, '_pre.wav')
    ecrire_wav(pre, np.clip(sum(pistes), -1, 1) * 0.5)  # marge de sécurité avant le limiteur
    I, _ = lufs(pre); G = -14 - I
    if not os.path.exists(pv):  # sans voix (maquette) : on garde le niveau qu'aurait le mix avec une voix (sinon les sons seraient bien trop forts)
        G = 6.0 + 3.5
    for _ in range(3 if os.path.exists(pv) else 1):
        chaine = f'volume={G:.2f}dB,aresample=192000,alimiter=limit=0.74:level=false,aresample=48000,afade=t=out:st={DUREE - 0.05:.3f}:d=0.05'
        ffmpeg('-i', pre, '-af', chaine, '-ar', '48000', '-c:a', 'pcm_s16le', sortie)
        Io, _ = lufs(sortie); G += -14 - Io
        if abs(-14 - Io) < 0.15:
            break
    os.remove(pre)
    return chaine

chaine = finaliser([voix, musique, bruit], os.path.join(med, 'mix.wav'))
os.makedirs(os.path.join(med, 'stems'), exist_ok=True)
for n_, x in (('voix', voix), ('musique', musique), ('bruitages', bruit)):  # les pistes séparées, au même réglage que le mix
    p = os.path.join(med, '_s.wav'); ecrire_wav(p, np.clip(x, -1, 1) * 0.5)
    ffmpeg('-i', p, '-af', chaine, '-ar', '48000', '-c:a', 'pcm_s16le', os.path.join(med, 'stems', f'{n_}.wav')); os.remove(p)
if fm:
    finaliser([voix, bruit], os.path.join(med, 'mix_sans_musique.wav'))
# une copie légère du mix pour l'écouter dans le Studio (public/ecoute/<nom>.mp3)
os.makedirs(os.path.join(RACINE, 'public', 'ecoute'), exist_ok=True)
ffmpeg('-i', os.path.join(med, 'mix.wav'), '-c:a', 'libmp3lame', '-b:a', '192k', os.path.join(RACINE, 'public', 'ecoute', nom + '.mp3'))
I, P = lufs(os.path.join(med, 'mix.wav'))
print(f'✅ Mix : {I:.1f} LUFS' + (' (cible −14)' if os.path.exists(pv) else ' (sans voix : c\'est normal qu\'il soit bas)') + f', crête {P:.1f} dB · durée {DUREE:.2f} s{infos}')
print(f'   → medias/{nom}/mix.wav' + (' + mix_sans_musique.wav' if fm else '') + ' + stems/')
print(f'👉 Étape suivante :  npm run verifier -- {nom}   (puis le rendu et l\'export)')
