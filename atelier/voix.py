# ═══════════════════════════════════════════════════════════════════════════
#  LA VOIX : prépare ta voix off et repère l'heure exacte de chaque mot.
#
#  npm run voix -- <nom>                    (ou : python3 atelier/voix.py <nom>)
#
#  Avant : pose ton fichier de voix (mp3, wav, m4a…) dans medias/<nom>/ sous le nom voix_source.mp3
#          (ou voix_source.wav, etc.).
#  Ce que fait le script, dans l'ordre :
#   1. il convertit la voix au bon format (48 000 Hz, mono) ;
#   2. il RESSERRE LES BLANCS : il raccourcit les silences trop longs entre les phrases.
#      Il ne touche JAMAIS à la vitesse de la voix (aucune accélération) ;
#   3. il règle le volume de la voix à −17,5 LUFS (le niveau idéal avant le mixage) ;
#   4. il écoute la voix avec Whisper (une IA de transcription) et note l'heure de chaque mot.
#  Après : medias/<nom>/voix.wav et medias/<nom>/mots_voix.json. Lance ensuite :  npm run sous-titres -- <nom>
#
#  Options :
#   --sans-resserrer     garde les silences tels quels
#   --serre              resserre plus fort (vidéo très rythmée)
#   --modele small       Whisper plus léger (ordinateur lent ; un peu moins précis). Défaut : medium
#   --garder 4.82 …      garde intacts les blancs qui contiennent ces instants (secondes du fichier d'origine) : les pauses voulues
# ═══════════════════════════════════════════════════════════════════════════
import glob, json, os, sys
import numpy as np
from commun import SR, dossier_medias, ecrire_wav, ffmpeg, lire_wav, lufs, nom_video

nom = nom_video()
med = dossier_medias(nom)
sources = sorted(f for f in glob.glob(os.path.join(med, 'voix_source.*')) if not f.endswith('.json'))
if not sources:
    sys.exit(f"❌ Je ne trouve pas ta voix. Pose ton fichier dans medias/{nom}/ et renomme-le voix_source.mp3 (ou .wav, .m4a).")
src = sources[0]
modele = sys.argv[sys.argv.index('--modele') + 1] if '--modele' in sys.argv else 'medium'
print(f'🎙️  Voix trouvée : {os.path.relpath(src, med)}')

# ── 1. conversion ───────────────────────────────────────────────────────────
tmp = os.path.join(med, '_voix_48k.wav')
ffmpeg('-i', src, '-ac', '1', '-ar', str(SR), '-c:a', 'pcm_s16le', tmp)
a, sr = lire_wav(tmp)
a = a.mean(1)
os.remove(tmp)

# ── 2. resserrer les blancs (on coupe uniquement DANS les silences, avec des fondus de 10 ms) ──
def energie(x):
    hop = int(0.005 * sr)
    return np.array([20 * np.log10(np.sqrt((x[i:i + hop] ** 2).mean()) + 1e-12) for i in range(0, len(x) - hop, hop)]), hop

e, hop = energie(a)
seuil = -50
parle = np.where(e >= seuil)[0]
if len(parle) == 0:
    sys.exit('❌ La voix semble vide (que du silence). Vérifie ton fichier.')
# début et fin : on garde 0,05 s avant le premier mot et 0,4 s après le dernier
debut_coupe = max(0, parle[0] * hop - int(0.05 * sr))
a = a[debut_coupe: min(len(a), parle[-1] * hop + hop + int(0.4 * sr))]
# --garder 4.82 [12.5 …] : les blancs qui contiennent ces instants (en secondes, dans le fichier d'origine) restent intacts
# (une pause VOULUE, avant une révélation ou une punchline, ne se resserre pas)
garder = []
if '--garder' in sys.argv:
    for v in sys.argv[sys.argv.index('--garder') + 1:]:
        try:
            garder.append(float(v))
        except ValueError:
            break
avant = len(a) / sr
if '--sans-resserrer' not in sys.argv:
    serre = '--serre' in sys.argv
    # silence long (≥ 0,45 s) → on garde 0,18 s ; moyen (≥ 0,25 s) → 0,12 s ; court (≥ 0,12 s) → 0,08 s
    garde_long, garde_moyen, garde_court = (0.14, 0.10, 0.07) if serre else (0.18, 0.12, 0.08)
    e, hop = energie(a)
    sil = e < seuil
    coupes, k = [], 0
    while k < len(sil):
        if sil[k]:
            j = k
            while j < len(sil) and sil[j]:
                j += 1
            s, t = k * hop, j * hop
            d = (t - s) / sr
            garde = garde_long if d >= 0.45 else garde_moyen if d >= 0.25 else garde_court if d >= 0.12 else None
            protege = any(s <= g * sr - debut_coupe <= t for g in garder)
            if s > 0 and t < len(a) - hop and garde is not None and d - garde >= 0.02 and not protege:
                m, demi = (s + t) // 2, int((t - s) / 2) - int(garde * sr / 2)
                coupes.append((m - demi, m + demi))
            k = j
        else:
            k += 1
    fondu = int(0.01 * sr)
    morceaux, pos = [], 0
    for c0, c1 in coupes + [(len(a), len(a))]:
        seg = a[pos:c0].copy()
        if len(seg) > 2 * fondu:
            if pos > 0:
                seg[:fondu] *= np.linspace(0, 1, fondu)
            if c0 < len(a):
                seg[-fondu:] *= np.linspace(1, 0, fondu)
        morceaux.append(seg)
        pos = c1
    a = np.concatenate(morceaux)
    print(f'✂️  {len(coupes)} blancs resserrés : {avant:.1f} s → {len(a) / sr:.1f} s (la vitesse de la voix n\'a pas changé).')

# ── 3. volume : −17,5 LUFS ────────────────────────────────────────────────────
sortie = os.path.join(med, 'voix.wav')
ecrire_wav(sortie, a, sr)
I, _ = lufs(sortie)
a = a * 10 ** ((-17.5 - I) / 20)
pic = np.abs(a).max()
if pic > 0.9:  # une voix très dynamique : on arrondit seulement les crêtes (le niveau moyen ne bouge pas)
    fort = np.abs(a) > 0.8
    a[fort] = np.sign(a[fort]) * (0.8 + 0.17 * np.tanh((np.abs(a[fort]) - 0.8) / 0.17))
ecrire_wav(sortie, a, sr)
print(f'🔊 Volume réglé : {lufs(sortie)[0]:.1f} LUFS (cible −17,5).')

# ── 4. transcription mot à mot (Whisper) ─────────────────────────────────────
print(f'👂 Écoute de la voix par Whisper (modèle « {modele} »). La 1re fois, il se télécharge : patiente quelques minutes…')
from faster_whisper import WhisperModel
p16 = os.path.join(med, '_voix_16k.wav')
ffmpeg('-i', sortie, '-ac', '1', '-ar', '16000', '-c:a', 'pcm_s16le', p16)
x, _ = lire_wav(p16)
os.remove(p16)
x = x[:, 0]
# On découpe la voix en morceaux de 20 s maximum, coupés dans les silences : Whisper « invente » moins sur des morceaux courts.
# (On ne lui donne PAS le texte en indice : sur une voix découpée, ça le pousse à inventer des phrases.
#  Les petites fautes d'orthographe de Whisper ne gênent pas : sous_titres.py compare lettre par lettre.)
e16, h16 = [], 80
e16 = np.array([np.sqrt((x[i:i + h16] ** 2).mean()) for i in range(0, len(x) - h16, h16)])
bornes, debut = [0], 0
while len(x) - debut > 20 * 16000:
    zone = e16[(debut + 12 * 16000) // h16:(debut + 20 * 16000) // h16]  # entre 12 et 20 s : le moment le plus calme
    debut = debut + 12 * 16000 + int(np.argmin(zone)) * h16
    bornes.append(debut)
bornes.append(len(x))
m = WhisperModel(modele, device='cpu', compute_type='int8')
mots = []
for k in range(len(bornes) - 1):
    a0, a1 = bornes[k], bornes[k + 1]
    segs, _ = m.transcribe(x[a0:a1], language='fr', word_timestamps=True, beam_size=5, condition_on_previous_text=False)
    mots += [{'w': w.word.strip(), 's': round(a0 / 16000 + w.start, 3), 'e': round(a0 / 16000 + w.end, 3)} for s in segs for w in s.words]
    print(f'   morceau {k + 1}/{len(bornes) - 1} écouté')
json.dump(mots, open(os.path.join(med, 'mots_voix.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print(f'✅ {len(mots)} mots repérés → medias/{nom}/voix.wav et medias/{nom}/mots_voix.json')
print('   Ce que Whisper a entendu :', ' '.join(w['w'] for w in mots)[:400], '…' if len(mots) > 60 else '')
print(f'👉 Étape suivante :  npm run sous-titres -- {nom}')
