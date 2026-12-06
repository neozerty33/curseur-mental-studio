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
DIT = {'×10': 'fois dix', 'x10': 'fois dix', '19h20': 'dix-neuf heures vingt', 'pc': 'pécé', 'x': 'ix', 'ok': 'ok'}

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

# ── alignement forcé, bloc par bloc (fenêtre : du début du bloc à celui du bloc suivant, avec une marge) ──
debuts = {}
for bi in range(len(BLOCS)):
    tb = [x for x in toks if x['b'] == bi and x['mots']]
    if not tb:
        continue
    t0 = max(0.0, tb[0]['t'] - 0.6)
    suiv = [x for x in toks if x['b'] > bi and x['mots']]
    t1 = (suiv[0]['t'] + 0.5) if suiv else len(audio) / SRm
    seg = audio[int(t0 * SRm):int(t1 * SRm)]
    with torch.inference_mode():
        x = proc(seg, sampling_rate=SRm, return_tensors='pt').input_values
        lp = torch.log_softmax(model(x).logits, dim=-1)[0]
    # la suite de lettres attendue (avec « | » entre les mots) et, pour chaque lettre, son mot
    cible, quel = [], []
    mots = [(k, w) for k, x_ in enumerate(tb) for w in x_['mots']]
    for j, (k, w) in enumerate(mots):
        for ch in w:
            cible.append(vocab[ch]); quel.append((k, j))
        if j + 1 < len(mots) and sep is not None:
            cible.append(sep); quel.append(None)
    ali, sc = torchaudio.functional.forced_align(lp.unsqueeze(0), torch.tensor([cible], dtype=torch.int32), blank=blank)
    ali = ali[0].tolist()
    # la 1re image où chaque lettre apparaît
    pas = seg.shape[0] / SRm / lp.shape[0]  # ~0,02 s par image
    idx, prev = 0, blank
    premiere = {}
    for f, lab in enumerate(ali):
        if lab != blank and (lab != prev or f == 0):
            if idx < len(cible):
                q = quel[idx]
                if q is not None and q[1] not in premiere:
                    premiere[q[1]] = f
                idx += 1
        prev = lab
    for j, (k, w) in enumerate(mots):
        if j in premiere and (k not in [d[0] for d in debuts.get(bi, [])]):
            debuts.setdefault(bi, []).append((k, t0 + premiere[j] * pas))
    print(f'  bloc {bi:2d} : {len(tb)} mots alignés')

# ── écriture ──
lignes = ['// début de chaque mot dans la voix (secondes, temps de la VOIX), par alignement forcé lettre par lettre', '// bloc  mot  début   (Whisper)  mot']
res = []
for bi, lst in debuts.items():
    tb = [x for x in toks if x['b'] == bi and x['mots']]
    for k, ts in lst:
        x = tb[k]
        res.append((x['b'], x['i'], ts, x['t'], x['core']))
res.sort()
for b, i, ts, tw, core in res:
    lignes.append(f'{b} {i} {ts:.3f}   ({tw:.3f})  {core}')
open(os.path.join(code, 'alignement.txt'), 'w', encoding='utf-8').write('\n'.join(lignes) + '\n')
ecart = np.array([ts - tw for _, _, ts, tw, _ in res])
print(f'✅ {len(res)} mots alignés → src/videos/{nom}/alignement.txt')
print(f'   écart avec les temps actuels : médiane {np.median(ecart):+.3f} s, 90 % entre {np.percentile(ecart, 5):+.3f} et {np.percentile(ecart, 95):+.3f} s')
