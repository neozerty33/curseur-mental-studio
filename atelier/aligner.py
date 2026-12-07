# ═══════════════════════════════════════════════════════════════════════════
#  L'ALIGNEUR : le début EXACT de chaque mot dans la voix (à ~20 ms près), pour des sous-titres pile synchro.
#
#  npm run aligner -- <nom>            → écrit src/videos/<nom>/alignement.txt (début de chaque mot, temps de la voix)
#  npm run aligner -- <nom> --appliquer   → recopie ces débuts dans corrections.txt, puis relance « npm run sous-titres »
#
#  Pourquoi : Whisper place souvent les mots 0,1 à 0,5 s trop tôt (dans le silence ou le souffle d'avant).
#  Ici, un modèle de reconnaissance français (wav2vec2, celui de WhisperX pour le français) « suit » le texte
#  lettre par lettre dans la voix (alignement forcé CTC) : chaque mot reçoit l'instant où sa 1re lettre est prononcée.
#  Le texte vient de blocs.txt (les mots de Fabian) ; les nombres et sigles sont écrits comme ils se prononcent.
#
#  Il faut : torch + torchaudio (CPU) et transformers. Le modèle (~1,3 Go) se télécharge depuis huggingface.co la 1re fois.
# ═══════════════════════════════════════════════════════════════════════════
import json, os, re, subprocess, sys, unicodedata
import numpy as np
from commun import RACINE, VO, dossier_code, dossier_medias, lire_blocs_ts, nom_video, norm

MODELE = 'jonatasgrosman/wav2vec2-large-xlsr-53-french'
nom = nom_video()
code, med = dossier_code(nom), dossier_medias(nom)
BLOCS = lire_blocs_ts(nom)

# comment se prononcent les jetons spéciaux (à compléter au besoin, en minuscules)
DIT = {'×10': 'fois dix', 'x10': 'fois dix', '19h20': 'dix-neuf heures vingt', 'pc': 'pécé', 'x': 'ix', 'ok': 'ok', '2027': 'deux mille vingt-sept', '24': 'vingt-quatre', '1er': 'premier'}

import torch, torchaudio
from transformers import Wav2Vec2ForCTC, Wav2Vec2Processor

proc = Wav2Vec2Processor.from_pretrained(MODELE)
model = Wav2Vec2ForCTC.from_pretrained(MODELE).eval()
vocab = proc.tokenizer.get_vocab()
blank = proc.tokenizer.pad_token_id
sep = vocab.get('|')

def prononce(core):
    c = core.replace('\xa0', ' ').strip().lower()
    if c in DIT:
        c = DIT[c]
    else:
        c = ' '.join(DIT.get(w, w) for w in c.split())
    c = c.replace('’', "'").replace('-', ' ')
    c = unicodedata.normalize('NFC', c)
    return ''.join(ch for ch in c if ch in vocab or ch == ' ').split()

# ── la voix (16 kHz) ──
pv = os.path.join(med, 'voix.wav')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', pv, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
audio = np.frombuffer(raw, np.float32).copy()
SRm = 16000

# ── les jetons (mots) dans l'ordre, avec leur temps actuel (Whisper ou corrections) ──
toks = []
for bi, b in enumerate(BLOCS):
    n = 0
    for l in b:
        for tk in l:
            mots = prononce(tk['core'])
            toks.append({'b': bi, 'i': n, 'core': tk['core'], 'mots': mots, 't': tk['t']})
            n += 1

# ── alignement forcé sur TOUTE la voix d'un coup (pas de fenêtres : aucun mot ne peut « glisser » dans le bloc voisin) ──
# 1. les probabilités des lettres, par morceaux de 20 s qui se chevauchent de 2 s (le modèle n'aime pas les très longs fichiers)
pas_s = 0.02
morceaux = []
L, R = 20.0, 2.0
t = 0.0
total = len(audio) / SRm
while t < total:
    a_ = max(0.0, t - R); b_ = min(total, t + L + R)
    with torch.inference_mode():
        x = proc(audio[int(a_ * SRm):int(b_ * SRm)], sampling_rate=SRm, return_tensors='pt').input_values
        lp = torch.log_softmax(model(x).logits, dim=-1)[0]
    pas_reel = (b_ - a_) / lp.shape[0]
    i0 = int(round((t - a_) / pas_reel)); i1 = int(round((min(total, t + L) - a_) / pas_reel))
    morceaux.append(lp[i0:i1])
    t += L
lp = torch.cat(morceaux)
pas = total / lp.shape[0]
# 2. la suite de lettres de tout le texte (« | » entre les mots), et pour chaque lettre : son mot
cible, quel, mots = [], [], []
for k, x_ in enumerate(toks):
    for w in x_['mots']:
        mots.append((k, w))
for j, (k, w) in enumerate(mots):
    for ch in w:
        cible.append(vocab[ch]); quel.append(j)
    if j + 1 < len(mots) and sep is not None:
        cible.append(sep); quel.append(None)
ali, sc = torchaudio.functional.forced_align(lp.unsqueeze(0), torch.tensor([cible], dtype=torch.int32), blank=blank)
ali = ali[0].tolist()
idx, prev, premiere = 0, blank, {}
for f, lab in enumerate(ali):
    if lab != blank and (lab != prev or f == 0):
        if idx < len(cible):
            q = quel[idx]
            if q is not None and q not in premiere:
                premiere[q] = f
            idx += 1
    prev = lab
debuts_tok = {}
for j, (k, w) in enumerate(mots):
    if j in premiere and k not in debuts_tok:
        debuts_tok[k] = premiere[j] * pas
print(f'  {len(mots)} mots, {lp.shape[0]} images de {pas * 1000:.1f} ms')

# ── écriture ──
lignes = ['// début de chaque mot dans la voix (secondes, temps de la VOIX), par alignement forcé lettre par lettre', '// bloc  mot  début   (avant)  mot']
res = []
for k, ts in sorted(debuts_tok.items()):
    x = toks[k]
    res.append((x['b'], x['i'], ts, x['t'], x['core']))
for b_, i, ts, tw, core in res:
    lignes.append(f'{b_} {i} {ts:.3f}   ({tw:.3f})  {core}')
open(os.path.join(code, 'alignement.txt'), 'w', encoding='utf-8').write('\n'.join(lignes) + '\n')
ecart = np.array([ts - tw for _, _, ts, tw, _ in res])
print(f'✅ {len(res)} mots alignés → src/videos/{nom}/alignement.txt')
print(f'   écart avec les temps actuels : médiane {np.median(ecart):+.3f} s, 90 % entre {np.percentile(ecart, 5):+.3f} et {np.percentile(ecart, 95):+.3f} s')
