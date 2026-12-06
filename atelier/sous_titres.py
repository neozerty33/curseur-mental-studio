# ═══════════════════════════════════════════════════════════════════════════
#  SOUS-TITRES : transforme tes blocs (blocs.txt) en mots minutés (mots.ts)
#
#  Deux modes :
#   python3 atelier/sous_titres.py exemple --maquette   → minutage ESTIMÉ, sans voix (pour voir la vidéo avant d'enregistrer)
#   python3 atelier/sous_titres.py exemple              → minutage RÉEL, aligné sur ta voix (après atelier/voix.py)
#
#  Le fichier src/videos/<nom>/blocs.txt : une ligne = un bloc de sous-titres.
#    /        passe à la ligne suivante dans le bloc (3 lignes maximum)
#    *mot*    mot doré souligné            #MOT#   mot crié (gros, blanc)
#    [chiffre] chiffre en cartouche dorée   ~       espace insécable (garde deux mots ensemble : [2~minutes])
#    //       en début de ligne : commentaire (ignoré)
#  Corrections facultatives (src/videos/<nom>/corrections.txt) : « bloc mot secondes » par ligne,
#  pour forcer le début d'un mot que la transcription a mal placé (ex. « 4 0 12.35 »).
#  Équivalences facultatives (src/videos/<nom>/alias.txt) : « affiché = entendu » (ex. « miku = miscoup »).
# ═══════════════════════════════════════════════════════════════════════════
import difflib, json, os, re, sys
from commun import dossier_code, dossier_medias, lire_wav, nom_video, norm
import numpy as np

nom = nom_video()
MAQUETTE = '--maquette' in sys.argv
code = dossier_code(nom)
lignes = [l.rstrip('\n') for l in open(os.path.join(code, 'blocs.txt'), encoding='utf-8')]
BLOCS = [l.strip() for l in lignes if l.strip() and not l.strip().startswith('//')]
NB = '\u00a0'
toks = []
for b, blk in enumerate(BLOCS):
    for l, ligne in enumerate(blk.split(' / ')):
        for brut in ligne.split(' '):
            if not brut:
                continue
            brut = brut.replace('~', NB)
            m = re.match(r'^(«' + NB + r')?([\*\#\[])(.+?)([\*\#\]])(.*)$', brut)
            if m:
                pre, op, core, cl, suf = m.groups(); pre = pre or ''
                k = {'*': 'e', '#': 'h', '[': 'x'}[op]
            else:
                mm = re.match(r'^(«' + NB + r')?(.*?)((?:' + NB + r')?[.,:;?!…»]*(?:' + NB + r'[?!»]+)*)$', brut)
                pre, core, suf = mm.group(1) or '', mm.group(2), mm.group(3); k = 's'
            toks.append(dict(b=b, l=l, k=k, pre=pre, core=core, suf=suf))
    if len(blk.split(' / ')) > 3:
        print(f'⚠️  Le bloc {b} a plus de 3 lignes : il risque de déborder sur l\'image.')

if MAQUETTE:
    # minutage estimé : le rythme d'une voix off posée (environ 2,3 mots par seconde), une respiration à chaque ponctuation
    t = 0.0
    for tk in toks:
        n = len(norm(tk['core'])) or 1
        tk['t'] = round(t, 3)
        t += 0.14 + 0.04 * n
        if re.search(r'[.?!…]', tk['suf']): t += 0.45
        elif re.search(r'[,:;]', tk['suf']): t += 0.18
    print('Mode maquette : minutage estimé (aucune voix utilisée).')
else:
    medias = dossier_medias(nom)
    chemin = os.path.join(medias, 'mots_voix.json')
    if not os.path.exists(chemin):
        sys.exit('Je ne trouve pas medias/' + nom + '/mots_voix.json. Lance d\'abord :  python3 atelier/voix.py ' + nom)
    mots = json.load(open(chemin, encoding='utf-8'))
    ALIAS = {}
    pa = os.path.join(code, 'alias.txt')
    if os.path.exists(pa):
        for l in open(pa, encoding='utf-8'):
            if '=' in l:
                a, b2 = l.split('='); ALIAS[norm(a)] = norm(b2)
    cle = lambda tk: ALIAS.get(norm(tk['core']), norm(tk['core']))
    # on aligne lettre par lettre ce qui est affiché avec ce que Whisper a entendu
    sc, sidx = [], []
    for i, tk in enumerate(toks):
        for c in cle(tk): sc.append(c); sidx.append(i)
    wc, winfo = [], []
    for j, w in enumerate(mots):
        n = norm(w['w'])
        for p, c in enumerate(n): wc.append(c); winfo.append((j, p, len(n)))
    sm = difflib.SequenceMatcher(None, sc, wc, autojunk=False)
    mapc = {}
    for a, bb, size in sm.get_matching_blocks():
        for k2 in range(size): mapc[a + k2] = bb + k2
    first = {}
    for ci, ti in enumerate(sidx): first.setdefault(ti, ci)
    temps = []
    for i, tk in enumerate(toks):
        ci = first.get(i)
        if ci is None: temps.append(None); continue
        L = len(cle(tk))
        cand = [c for c in range(ci, ci + L) if c in mapc]
        if cand:
            j, p, n = winfo[mapc[cand[0]]]; w = mots[j]; off = cand[0] - ci
            temps.append(w['s'] + (w['e'] - w['s']) * max(0, p - off) / max(1, n))
        else:
            temps.append(None)
    for i in range(len(temps)):  # les mots non trouvés : au milieu de leurs voisins
        if temps[i] is None:
            prev = next((temps[j] for j in range(i - 1, -1, -1) if temps[j] is not None), 0)
            nxt = next((temps[j] for j in range(i + 1, len(temps)) if temps[j] is not None), prev + 0.3)
            temps[i] = prev + (nxt - prev) * 0.5
    # corrections à la main
    pc = os.path.join(code, 'corrections.txt'); corr = {}
    if os.path.exists(pc):
        for l in open(pc, encoding='utf-8'):
            p = l.split()
            if len(p) == 3: corr[(int(p[0]), int(p[1]))] = float(p[2])
    cnt = {}
    for i, tk in enumerate(toks):
        k2 = (tk['b'], cnt.get(tk['b'], 0)); cnt[tk['b']] = k2[1] + 1
        if k2 in corr:
            print(f"correction : bloc {k2[0]} mot {k2[1]} « {tk['core']} » {temps[i]:.3f} → {corr[k2]:.3f}"); temps[i] = corr[k2]
    for i in range(1, len(temps)):
        if temps[i] < temps[i - 1] + 0.02: temps[i] = temps[i - 1] + 0.02
    for tk, tm in zip(toks, temps): tk['t'] = round(tm, 3)
    print(f'Alignement : {round(sm.ratio() * 100)} % des lettres retrouvées dans la voix (au-dessus de 90 %, c\'est bon).')
    # vérification des attaques : le 1er mot après un silence est souvent placé trop tard par Whisper
    pv = os.path.join(medias, 'voix.wav')
    if os.path.exists(pv):
        a, sr = lire_wav(pv); a = a.mean(1); hop = int(0.005 * sr)
        db = np.array([20 * np.log10(np.sqrt((a[i:i + hop] ** 2).mean()) + 1e-9) for i in range(0, len(a) - hop, hop)])
        doutes = 0
        cnt = {}
        for i, tk in enumerate(toks):
            k2 = (tk['b'], cnt.get(tk['b'], 0)); cnt[tk['b']] = k2[1] + 1
            i0 = int((tk['t'] - 0.45) / 0.005); i1 = int((tk['t'] + 0.05) / 0.005)
            cand = [j * 0.005 for j in range(max(8, i0), min(len(db), i1)) if db[j] > -38 and (db[j - 8:j] < -45).all()]
            avant = toks[i - 1]['t'] if i > 0 else -1  # seulement le 1er mot après un silence (le mot d'avant est fini)
            if cand and tk['t'] - cand[0] > 0.12 and avant < cand[0] - 0.1 and k2 not in corr:
                doutes += 1
                print(f"  à vérifier : bloc {k2[0]} mot {k2[1]} « {tk['core']} » placé à {tk['t']:.2f} s, la voix démarre peut-être à {cand[0]:.2f} s")
        if doutes:
            print(f'{doutes} début(s) de mot à vérifier. Si c\'est confirmé, ajoute-les dans corrections.txt (« bloc mot secondes »).')

out = [[[] for _ in blk.split(' / ')] for blk in BLOCS]
for tk in toks:
    out[tk['b']][tk['l']].append({k2: tk[k2] for k2 in ('k', 'pre', 'core', 'suf', 't')})
open(os.path.join(code, 'mots.ts'), 'w', encoding='utf-8').write(
    "// Fichier généré par atelier/sous_titres.py — ne pas modifier à la main (modifie blocs.txt puis relance).\n"
    "import {Blocs} from '../../engine/mots';\n"
    'export const BLOCS: Blocs = ' + json.dumps(out, ensure_ascii=False) + ';\n')
print(f'{len(toks)} mots, {len(BLOCS)} blocs → src/videos/{nom}/mots.ts')
for b, blk in enumerate(BLOCS):
    tt = [tk['t'] for tk in toks if tk['b'] == b]
    print('  bloc %2d  %6.2f s  %s' % (b, tt[0], blk))
