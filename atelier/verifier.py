# ═══════════════════════════════════════════════════════════════════════════
#  LA VÉRIFICATION : le contrôle technique de ta vidéo avant de la publier.
#
#  npm run verifier -- <nom>          (ou : python3 atelier/verifier.py <nom>)
#
#  ✅ = bon   ⚠️ = à regarder   ❌ = à corriger. Il vérifie :
#   1. la durée (au moins 1 min 01 : la règle de la série, et le seuil de monétisation TikTok) ;
#   2. le volume du mix (−14 LUFS) et l'absence de saturation ;
#   3. que CHAQUE mot de la voix passe au-dessus de la musique ;
#   4. que toutes les images du rendu sont là ;
#   5. la vidéo finale (format, images par seconde, et aucun « flash » parasite d'une image).
# ═══════════════════════════════════════════════════════════════════════════
import json, os, re, subprocess
import numpy as np
from commun import VO, dossier_medias, duree_video, lire_blocs_ts, lire_wav, lufs, nom_video, norm

nom = nom_video()
med = dossier_medias(nom)
BLOCS = lire_blocs_ts(nom)
DUREE = duree_video(BLOCS)
MOTS = [tk for b in BLOCS for l in b for tk in l if norm(tk['core'])]  # (sans les signes seuls, comme « ! »)
bilan = {'ok': 0, 'attention': 0, 'erreur': 0}
def ok(m): bilan['ok'] += 1; print('✅', m)
def attention(m): bilan['attention'] += 1; print('⚠️ ', m)
def erreur(m): bilan['erreur'] += 1; print('❌', m)

# 1. la durée
(ok if DUREE >= 61 else erreur)(f'Durée : {DUREE:.2f} s' + ('' if DUREE >= 61 else ' → trop court, il faut au moins 61 s.'))

# 2. le volume
pm = os.path.join(med, 'mix.wav')
if os.path.exists(pm):
    I, P = lufs(pm)
    if not os.path.exists(os.path.join(med, 'voix.wav')):
        attention(f'Volume du mix : {I:.1f} LUFS, sans voix (mode maquette) : le contrôle du volume se fera avec ta voix.')
    else:
        (ok if abs(I + 14) <= 0.5 else attention)(f'Volume du mix : {I:.1f} LUFS (cible −14)')
    (ok if P is not None and P < -1 else attention)(f'Crête : {P:.1f} dB (doit rester sous −1 dB : pas de saturation)')
else:
    attention('Pas encore de mix (medias/' + nom + '/mix.wav) : lance « npm run mix -- ' + nom + ' ».')

# 3. la voix au-dessus de la musique, mot par mot
sv, sm = os.path.join(med, 'stems', 'voix.wav'), os.path.join(med, 'stems', 'musique.wav')
if os.path.exists(sv) and os.path.exists(sm):
    v, sr = lire_wav(sv); m, _ = lire_wav(sm); v, m = v.mean(1), m.mean(1)
    db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
    if db(v) < -60:
        attention('La piste voix est vide (mode maquette ?) : contrôle voix/musique sauté.')
    elif db(m) < -60:
        ok('Pas de musique : la voix est seule avec les bruitages.')
    else:
        res = []
        for i, tk in enumerate(MOTS):
            a = tk['t'] + VO; b = min(a + 0.45, (MOTS[i + 1]['t'] + VO) if i + 1 < len(MOTS) else a + 0.45)
            if b - a < 0.08:
                continue
            res.append((db(v[int(a * sr):int(b * sr)]) - db(m[int(a * sr):int(b * sr)]), a, tk['core']))
        faibles = sorted(r for r in res if r[0] < 4)
        med_ = float(np.median([r[0] for r in res]))
        if any(r[0] < 2 for r in res):
            erreur('Mots couverts par la musique (moins de 2 dB d\'avance) : ' + ' · '.join(f'« {w} » à {t:.1f} s ({mg:+.1f} dB)' for mg, t, w in faibles if mg < 2))
        elif faibles:
            attention(f'Voix au-dessus de la musique partout (médiane {med_:.1f} dB), mais de justesse sur : ' + ' · '.join(f'« {w} » ({mg:+.1f})' for mg, t, w in faibles[:8]))
        else:
            ok(f'La voix passe au-dessus de la musique sur TOUS les mots (avance médiane {med_:.1f} dB).')
else:
    attention('Pas de pistes séparées (stems/) : lance d\'abord le mix.')

# 4. les images du rendu
di = os.path.join(med, 'images')
attendu = int(round(DUREE * 60))
if os.path.isdir(di):
    n = len([f for f in os.listdir(di) if re.match(r'^f\d{5}\.jpg$', f)])
    (ok if n == attendu else erreur)(f'Images du rendu : {n} / {attendu}' + ('' if n == attendu else ' → relance « npm run rendu -- ' + nom + ' » (il reprend où il s\'est arrêté).'))
else:
    attention('Pas encore d\'images rendues (medias/' + nom + '/images).')

# 5. la vidéo finale
pf = os.path.join(med, 'finale.mp4')
if os.path.exists(pf):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=width,height,r_frame_rate,nb_read_packets', '-of', 'json', pf], capture_output=True, text=True)
    st = json.loads(r.stdout)['streams'][0]
    (ok if (st['width'], st['height']) == (1080, 1920) else erreur)(f"Format : {st['width']} × {st['height']}")
    (ok if st['r_frame_rate'] == '60/1' else attention)(f"Images par seconde : {st['r_frame_rate'].replace('/1', '')}")
    (ok if int(st['nb_read_packets']) == attendu else attention)(f"Nombre d'images de la vidéo : {st['nb_read_packets']} / {attendu}")
    # les « flashs » parasites : une ou deux images nettement plus claires (ou sombres) que leurs voisines
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', pf, '-vf', 'scale=270:480,signalstats,metadata=print:key=lavfi.signalstats.YAVG', '-f', 'null', '-'], capture_output=True, text=True).stderr
    y = [float(x) for x in re.findall(r'lavfi\.signalstats\.YAVG=([\d.]+)', r)]
    pics = []
    for i in range(1, len(y) - 2):
        for w in (1, 2):
            d1, d2 = y[i] - y[i - 1], y[i + w - 1] - y[i + w]
            if abs(d1) > 6 and abs(d2) > 6 and (d1 > 0) == (d2 > 0):
                pics.append(i / 60)
    if pics:
        attention('Changements de lumière très brefs à : ' + ', '.join(f'{t:.2f} s' for t in pics[:12]) + '. Si ce ne sont pas tes flashs voulus, regarde ces moments image par image.')
    else:
        ok('Aucun scintillement parasite.')
else:
    attention('Pas encore de vidéo finale (medias/' + nom + '/finale.mp4) : lance « npm run export -- ' + nom + ' ».')

print(f"\nBilan : {bilan['ok']} ✅ · {bilan['attention']} ⚠️ · {bilan['erreur']} ❌")
