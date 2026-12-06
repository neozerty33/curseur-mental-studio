# ═══════════════════════════════════════════════════════════════════════════
#  LE MIXAGE « MUSIQUE FIXE » (règles son de Fabian, 06/12/2026)
#
#  npm run mix-fixe -- <nom>                         toute la vidéo  → medias/<nom>/mix.wav
#  npm run mix-fixe -- <nom> --de 0 --a 7 --sortie medias/<nom>/apercu/son.wav   un extrait
#
#  Ce qui change par rapport à « npm run mix » (le mix d'origine du kit) :
#   • la musique reste au MÊME niveau du début à la fin : aucun creux automatique sous la voix
#     (pas de ducking, pas de sidechain), aucun compresseur ni limiteur sur la musique ;
#   • elle est environ 6 dB sous la voix ; la voix reste claire grâce à SA propre compression (3:1) ;
#   • les seules variations voulues de la musique :
#       – une bosse de +2 dB sur chaque mot crié, pile sur l'impact, puis retour immédiat ;
#       – avant chaque drop, une coupure de 0,3 à 0,5 s, puis la relance sur le drop du morceau pile sur le mot fort ;
#       – le passage calme (une partie douce du morceau, au même réglage de volume) ;
#   • les pistes sont simplement additionnées (comme amix normalize=0), puis « loudnorm » UNE seule fois
#     sur le mix final (−14 LUFS, −1 dBTP) en mode LINÉAIRE : un simple gain, jamais d'effet de pompe ;
#   • une courbe de contrôle (la musique seule, sur toute la durée) est enregistrée à côté du mix.
#
#  Il lit src/videos/<nom>/musique_fixe.txt (une consigne par ligne, // = commentaire) :
#     morceau = medias/<nom>/musique.mp3     le fichier de musique (par défaut : medias/<nom>/musique.*)
#     niveau = -6                             la musique, en dB sous la voix
#     reference = 5.124 42.0                  la partie du morceau qui sert à mesurer son volume (la partie énergique)
#     depart @0 5.120                         à 0 s dans la vidéo, on joue le morceau à partir de sa seconde 5,120
#     drop 1 injouable 47.940 coupure 0.40    coupure de 0,40 s, puis la seconde 47,940 du morceau (son drop) pile sur le mot
#     calme 17 eteint 0.8                     à partir du mot, une partie douce du morceau (sa seconde 0,8)
#     bosse 0 scandale +0.18                  +2 dB sur l'impact (décalage facultatif : la syllabe forte)
#   Un moment = « bloc mot » (comme dans bruitages.txt ; « mot:2 » = le 2e) ou « @12.5 » (en secondes de vidéo).
#   Les drops et les bosses se calent sur l'ATTAQUE réelle de la voix (cherchée à ±40 ms du mot).
# ═══════════════════════════════════════════════════════════════════════════
import glob, json, os, re, subprocess, sys
import numpy as np
from commun import RACINE, SR, VO, dossier_code, dossier_medias, duree_video, ffmpeg, lire_blocs_ts, lire_wav, nom_video, norm

nom = nom_video()
med = dossier_medias(nom)
code = dossier_code(nom)
BLOCS = lire_blocs_ts(nom)
DUREE = duree_video(BLOCS)
A = sys.argv
def option(k, defaut=None):
    return A[A.index(k) + 1] if k in A else defaut
T0 = float(option('--de', 0)); T1 = float(option('--a', DUREE))
sortie = option('--sortie', os.path.join(med, 'mix.wav'))
if not os.path.isabs(sortie):
    sortie = os.path.join(RACINE, sortie)
os.makedirs(os.path.dirname(sortie), exist_ok=True)
base = os.path.splitext(sortie)[0]
N = int(round((T1 - T0) * SR))
tt = T0 + np.arange(N) / SR
BOSSE_DB = 2.0
VOIX_LUFS = -17.5

def f32(path, ch):  # décode n'importe quel fichier audio en float32 48 kHz
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', str(ch), '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True)
    if r.returncode:
        sys.exit('FFmpeg n\'a pas pu lire ' + path)
    return np.frombuffer(r.stdout, np.float32).reshape(-1, ch).copy()

def ecrire_f32(path, x):  # WAV 32 bits flottants (aucun écrêtage avant le loudnorm final)
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', str(x.shape[1]), '-i', '-', '-c:a', 'pcm_f32le', path], input=np.ascontiguousarray(x, np.float32).tobytes(), capture_output=True)
    if p.returncode:
        sys.exit('FFmpeg : ' + p.stderr.decode()[-800:])

def mesure(path):  # (LUFS intégré, true peak dBTP)
    r = subprocess.run(['ffmpeg', '-v', 'info', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
    I = float(re.findall(r'I:\s+(-?[\d.]+) LUFS', r)[-1]); P = re.findall(r'Peak:\s+(-?[\d.]+)', r)
    return I, (float(P[-1]) if P else None)

def mesure_x(x):
    p = base + '_mes.wav'; ecrire_f32(p, x); m = mesure(p); os.remove(p); return m

def momentane(x):  # volume « momentané » (fenêtre 400 ms, une valeur toutes les 100 ms), en LUFS
    p = base + '_mom.wav'; ecrire_f32(p, x)
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-af', 'ebur128=metadata=1,ametadata=mode=print:key=lavfi.r128.M:file=-', '-f', 'null', '-'], capture_output=True, text=True).stdout
    os.remove(p)
    def val(v):
        try:
            x = float(v)
            return x if np.isfinite(x) else -70.0
        except ValueError:
            return -70.0
    ts = [float(v) for v in re.findall(r'pts_time:([\d.]+)', r)]; ms = [val(v) for v in re.findall(r'lavfi\.r128\.M=(\S+)', r)]
    ts = np.array(ts[:len(ms)]) + T0 - 0.1; ms = np.array([max(-70.0, m) for m in ms])  # la valeur porte sur les 400 ms qui finissent à la fin de la trame (pts + 0,1 s) : on la place au milieu
    ok = ts >= T0 + 0.2 - 1e-6
    return ts[ok], ms[ok]

# ── les mots ─────────────────────────────────────────────────────────────────
def moment(tokens):
    """« @12.5 » ou « bloc mot[:n] » → (secondes de vidéo, nombre de jetons lus)"""
    if tokens[0].startswith('@'):
        return float(tokens[0][1:]), 1
    bloc, mot = int(tokens[0]), tokens[1]; n = 1
    if ':' in mot:
        mot, n = mot.split(':'); n = int(n)
    c = 0
    for ligne in BLOCS[bloc]:
        for tk in ligne:
            if norm(tk['core']) == norm(mot):
                c += 1
                if c == n:
                    return tk['t'] + VO, 2
    sys.exit(f'❌ musique_fixe.txt : je ne trouve pas « {mot} » dans le bloc {bloc}.')

# ── la voix : filtre, présence, compression 3:1, puis −17,5 LUFS ─────────────
pv = os.path.join(med, 'voix.wav')
if not os.path.exists(pv):
    sys.exit(f'❌ Pas de voix (medias/{nom}/voix.wav) : lance d\'abord npm run voix -- {nom}')
v_brut = f32(pv, 1)[:, 0]
hop = int(0.05 * SR); nb = len(v_brut) // hop
rms = 20 * np.log10(np.sqrt((v_brut[:nb * hop].reshape(nb, hop) ** 2).mean(1)) + 1e-9)
actif = rms[rms > rms.max() - 35]
seuil = float(np.percentile(actif, float(option('--seuil', 30))))  # la compression 3:1 agit sur les 70 % les plus forts de la parole (relâche rapide : pas de « trou » après un mot fort)
tmp = base + '_voix.wav'
ffmpeg('-i', pv, '-af', f'aresample={SR},highpass=f=80:poles=2,equalizer=f=4000:t=q:w=0.9:g=2.5,'
       f'acompressor=threshold={10 ** (seuil / 20):.5f}:ratio=3:attack=5:release=60:knee=2.8:detection=rms',
       '-ac', '1', '-c:a', 'pcm_f32le', tmp)
v = f32(tmp, 1)[:, 0]; os.remove(tmp)
Iv, _ = mesure_x(np.stack([v, v], 1))
v *= 10 ** ((VOIX_LUFS - Iv) / 20)
voix_full = np.zeros(int((DUREE + 1) * SR), np.float32)
i0 = int(round(VO * SR)); voix_full[i0:i0 + len(v)] = v[:len(voix_full) - i0]

def attaque(t, w0=0.04, w1=0.06):
    """l'attaque réelle de la voix près de t (à 2 ms près) : le 1er instant où elle dépasse son maximum local − 24 dB ; sinon t"""
    a, b = int((t - w0) * SR), int((t + w1) * SR)
    h = int(0.002 * SR); seg = voix_full[max(0, a):b]
    if len(seg) < 10 * h:
        return t
    n = len(seg) // h
    e = np.maximum(-60, 20 * np.log10(np.sqrt((seg[:n * h].reshape(n, h) ** 2).mean(1)) + 1e-9))  # le silence numérique compte comme −60 dB
    if e.max() < -45 or e[0] > e.max() - 24:   # pas d'attaque franche dans la fenêtre (le mot suit un autre son sans silence)
        return t
    k = int(np.argmax(e > e.max() - 24))
    return (max(0, a) + k * h) / SR

voix = voix_full[int(T0 * SR):int(T0 * SR) + N]
voix = np.pad(voix, (0, N - len(voix)))
voix = np.stack([voix, voix], 1)

# ── les bruitages (faits par « npm run bruitages ») ──────────────────────────
pb = option('--bruitages', os.path.join(med, 'bruitages.wav'))   # facultatif : une autre piste de bruitages (ex. une variante)
if not os.path.isabs(pb):
    pb = os.path.join(RACINE, pb)
bruit = np.zeros((N, 2), np.float32)
if os.path.exists(pb):
    b_ = f32(pb, 2)[int(T0 * SR):int(T0 * SR) + N]; bruit[:len(b_)] = b_
else:
    print('ℹ️  Pas de bruitages (medias/' + nom + '/bruitages.wav).')

# ── la musique : des morceaux du fichier mis bout à bout, à niveau FIXE ──────
plan = os.path.join(code, 'musique_fixe.txt')
if not os.path.exists(plan):
    sys.exit(f'❌ Il manque src/videos/{nom}/musique_fixe.txt (le plan de la musique).')
reglages, evts, bosses = {}, [], []
for num, l in enumerate(open(plan, encoding='utf-8'), 1):
    l = l.split('//')[0].strip()
    if not l:
        continue
    if '=' in l and l.split()[0] not in ('depart', 'drop', 'calme', 'bosse'):
        k, v_ = [x.strip() for x in l.split('=', 1)]; reglages[k] = v_; continue
    p = l.split(); kind = p[0]
    t, n = moment(p[1:]); reste = p[1 + n:]
    if kind == 'bosse':
        dec = float(reste[0]) if reste else 0.0
        bosses.append((t + dec, ' '.join(p[1:1 + n]).split()[-1].upper()))
    elif kind in ('depart', 'calme', 'drop'):
        pos = float(reste[0]); coupure = 0.0; g_db = 0.0
        if 'coupure' in reste:
            coupure = float(reste[reste.index('coupure') + 1])
        if 'gain' in reste:   # seulement pour le passage calme (le « creux du noir »)
            g_db = float(reste[reste.index('gain') + 1])
        evts.append({'t': t, 'kind': kind, 'pos': pos, 'coupure': coupure, 'gain': g_db})
    else:
        sys.exit(f'❌ musique_fixe.txt, ligne {num} : « {kind} » inconnu (depart, drop, calme, bosse).')
# drops et bosses : sur l'attaque réelle de la voix
for e in evts:
    if e['kind'] == 'drop':
        a_ = attaque(e['t'])
        print(f"  drop : mot à {e['t']:.3f} s → attaque de la voix à {a_:.3f} s")
        e['t'] = a_
bosses = [(attaque(t), k) for t, k in bosses]
evts.sort(key=lambda e: e['t'])
fm = reglages.get('morceau') or next((f for f in sorted(glob.glob(os.path.join(med, 'musique.*'))) if f.endswith(('.mp3', '.wav', '.m4a', '.flac', '.ogg'))), None)
if not fm:
    sys.exit(f'❌ Pas de musique : pose le fichier dans medias/{nom}/musique.mp3')
if not os.path.isabs(fm):
    fm = os.path.join(RACINE, fm)
src = f32(fm, 2)
ref = [float(x) for x in reglages.get('reference', '5.124 42.0').split()]
Iref, _ = mesure_x(src[int(ref[0] * SR):int(ref[1] * SR)])
niveau = float(reglages.get('niveau', -6))
G = 10 ** ((VOIX_LUFS + niveau - Iref) / 20)        # LE gain de la musique : le même du début à la fin
musique = np.zeros((N, 2), np.float32)
gain_db = np.full(N, -np.inf)                       # ce qu'on applique à la musique (pour la courbe de contrôle)
segs = []
for i, e in enumerate(evts):
    debut = e['t']
    fin = T1 if i + 1 == len(evts) else evts[i + 1]['t'] - evts[i + 1]['coupure']
    segs.append((debut, fin, e['pos'], e['kind'], e.get('gain', 0.0)))
for (d0, d1, pos, kind, g_seg) in segs:
    a, b = max(T0, d0), min(T1, d1)
    if b <= a:
        continue
    i0, i1 = int(round((a - T0) * SR)), int(round((b - T0) * SR))
    p0 = int(round((pos + (a - d0)) * SR))
    x = src[p0:p0 + (i1 - i0)].copy()
    if len(x) < i1 - i0:
        print(f'⚠️  Le morceau est trop court pour le passage {a:.2f}–{b:.2f} s (il s\'arrête avant).')
        x = np.pad(x, ((0, i1 - i0 - len(x)), (0, 0)))
    fi = int((0.001 if kind == 'drop' else 0.004) * SR); fo = int(0.006 * SR)   # anti-clic seulement
    if a > T0 + 1e-6:
        x[:fi] *= np.linspace(0, 1, fi)[:, None]
    if b < T1 - 1e-6:
        x[-fo:] *= np.linspace(1, 0, fo)[:, None]
    musique[i0:i1] += x * G * 10 ** (g_seg / 20)
    gain_db[i0:i1] = g_seg
# les bosses : +2 dB pile sur l'impact (montée 10 ms, tenue 0,15 s, retour en 0,25 s)
env = np.zeros(N)
L = int(0.41 * SR); u = np.arange(L) / SR
forme = np.where(u < 0.01, u / 0.01, np.where(u < 0.16, 1.0, 0.5 * (1 + np.cos(np.pi * np.clip((u - 0.16) / 0.25, 0, 1)))))
for (tb, _) in bosses:
    i = int(round((tb - 0.004 - T0) * SR))
    if 0 <= i < N:
        j = min(N, i + L); env[i:j] = np.maximum(env[i:j], forme[:j - i])
musique *= (10 ** (BOSSE_DB * env / 20))[:, None].astype(np.float32)
gain_db = gain_db + BOSSE_DB * env

# ── garde-fou des crêtes : le gain final (loudnorm linéaire) ne doit pas faire dépasser −1 dBTP.
#    Si une crête dépasse, on baisse UNIQUEMENT les bruitages, juste à cet endroit (quelques centièmes de seconde) :
#    la musique et la voix ne sont jamais touchées.
Ipre, _ = mesure_x(voix + musique + bruit)
gain_final = -14 - Ipre
plafond = 10 ** ((-1 - 0.6 - gain_final) / 20)        # 0,6 dB de marge pour les crêtes entre les échantillons
gb = np.ones(N, np.float32)
W, R_ = int(0.035 * SR), int(0.025 * SR)
fen = np.concatenate([0.5 - 0.5 * np.cos(np.linspace(0, np.pi, R_)), np.ones(2 * W), 0.5 + 0.5 * np.cos(np.linspace(0, np.pi, R_))])
retouches = []
for _ in range(8):
    tot = voix + musique + bruit * gb[:, None]
    pk = np.abs(tot).max(1)
    if pk.max() <= plafond:
        break
    for k in np.argsort(pk)[::-1][:400]:
        if pk[k] <= plafond:
            break
        vm = np.abs((voix + musique)[k]).max(); bb = np.abs(bruit[k]).max() + 1e-9
        a0 = max(0, k - W - R_); a1 = min(N, k + W + R_)
        if bb * gb[k] < 0.08 * vm:      # la crête vient de la voix et de la musique : baisser les bruitages n'y changerait rien
            pk[a0:a1] = 0
            continue
        f = float(np.clip((plafond * 0.97 - vm) / bb, 0.32, 1.0))   # jamais plus de −10 dB
        forme = 1 - (1 - f) * fen[(a0 - (k - W - R_)):(a0 - (k - W - R_)) + (a1 - a0)]
        gb[a0:a1] = np.minimum(gb[a0:a1], forme)
        retouches.append((T0 + k / SR, 20 * np.log10(max(gb[k], 1e-9))))
        pk[a0:a1] = 0
bruit = bruit * gb[:, None]
if retouches:
    regions = {}
    for tr, db in retouches:
        regions[round(tr, 1)] = min(regions.get(round(tr, 1), 0), db)
    print('   garde-fou : bruitages baissés à ' + ', '.join(f'{tr:.1f} s ({db:+.1f} dB)' for tr, db in sorted(regions.items())))

# ── le mix : on additionne (aucune normalisation), puis loudnorm une seule fois ─
pre = base + '_pre.wav'
ecrire_f32(pre, voix + musique + bruit)
def loudnorm(ent, sor, extra):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-y', '-i', ent, '-af', 'loudnorm=I=-14:TP=-1:LRA=20:print_format=json' + extra, '-ar', str(SR)] + (['-c:a', 'pcm_s24le', sor] if sor else ['-f', 'null', '-']), capture_output=True, text=True).stderr
    return json.loads(r[r.rindex('{'):r.rindex('}') + 1])
m1 = loudnorm(pre, None, '')
m2 = loudnorm(pre, sortie, f":measured_I={m1['input_i']}:measured_TP={m1['input_tp']}:measured_LRA={m1['input_lra']}:measured_thresh={m1['input_thresh']}:offset={m1['target_offset']}:linear=true")
if m2.get('normalization_type') != 'linear':
    # diagnostic : où est la crête, et qui la fait ?
    tot = voix + musique + bruit
    up = 4
    k = int(np.argmax(np.abs(tot).max(1)))
    a0, b0 = max(0, k - 2400), min(N, k + 2400)
    def pk(x): return 20 * np.log10(np.abs(x[a0:b0]).max() + 1e-9)
    print(f"   entrée : {m1['input_i']} LUFS, crête {m1['input_tp']} dBTP → gain nécessaire {-14 - float(m1['input_i']):+.2f} dB")
    print(f"   la crête est à {T0 + k / SR:.2f} s : mix {pk(tot):.1f} dBFS · voix {pk(voix):.1f} · musique {pk(musique):.1f} · bruitages {pk(bruit):.1f}")
    sys.exit(f"❌ loudnorm n'a pas pu rester en mode linéaire (crête {m1['input_tp']} dBTP trop haute) : baisse les bruitages les plus forts ou la crête de la voix, puis relance.")
Gf = 10 ** ((float(m2['output_i']) - float(m1['input_i'])) / 20)    # le gain unique appliqué au mix
os.remove(pre)
If, Pf = mesure(sortie)

# ── les pistes séparées (au même gain final) + la courbe de contrôle ──────────
os.makedirs(base + '_pistes', exist_ok=True)
for n_, x in (('voix', voix), ('musique', musique), ('bruitages', bruit)):
    ecrire_f32(os.path.join(base + '_pistes', n_ + '.wav'), x * Gf)
tm, Mm = momentane(musique * Gf)
tv, Mv = momentane(voix * Gf)
# l'écart voix / musique sur les mots (là où la voix parle)
parle = Mv > Mv.max() - 20
ecart = (Mv - Mm)[parle & (Mm > -60)]
plat = gain_db[np.isfinite(gain_db)]

def svg_courbe(path):
    W, H, ml, mr = 1600, 760, 120, 40
    y_g = (90, 270)   # panneau 1 : le réglage appliqué à la musique (dB)
    y_m = (340, 680)  # panneau 2 : le volume mesuré (LUFS momentané)
    X = lambda t: ml + (t - T0) / (T1 - T0) * (W - ml - mr)
    def Yg(db): return y_g[1] - (db + 7) / 10 * (y_g[1] - y_g[0])        # −7 … +3 dB
    def Ym(l): return y_m[1] - (l + 50) / 45 * (y_m[1] - y_m[0])          # −50 … −5 LUFS
    o = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="DejaVu Sans, sans-serif">',
         f'<rect width="{W}" height="{H}" fill="#FFFFFF"/>',
         f'<text x="{ml}" y="40" font-size="26" font-weight="bold" fill="#111">Musique seule — « {nom} », {T0:.1f} → {T1:.1f} s</text>',
         f'<text x="{ml}" y="70" font-size="18" fill="#555">Gain fixe de la musique : {20 * np.log10(G * Gf):+.1f} dB, sans ducking, sans compresseur ni limiteur. Mix final {If:.1f} LUFS, crête {Pf:.1f} dBTP (loudnorm linéaire, une seule fois).</text>']
    for (y0, y1, titre) in ((y_g[0], y_g[1], 'Réglage appliqué à la musique (dB)'), (y_m[0], y_m[1], 'Volume mesuré, fenêtre 400 ms (LUFS)')):
        o.append(f'<rect x="{ml}" y="{y0}" width="{W - ml - mr}" height="{y1 - y0}" fill="#FAFAFA" stroke="#DDD"/>')
        o.append(f'<text x="{ml + 8}" y="{y0 + 22}" font-size="17" fill="#333" font-weight="bold">{titre}</text>')
    for db in (-6, 0, 2):
        o.append(f'<line x1="{ml}" x2="{W - mr}" y1="{Yg(db):.1f}" y2="{Yg(db):.1f}" stroke="#E2E2E2"/><text x="{ml - 10}" y="{Yg(db) + 6:.1f}" font-size="16" text-anchor="end" fill="#666">{db:+d} dB</text>')
    for l in (-45, -35, -25, -15):
        o.append(f'<line x1="{ml}" x2="{W - mr}" y1="{Ym(l):.1f}" y2="{Ym(l):.1f}" stroke="#E2E2E2"/><text x="{ml - 10}" y="{Ym(l) + 6:.1f}" font-size="16" text-anchor="end" fill="#666">{l}</text>')
    pas_t = 1 if T1 - T0 < 20 else 5
    for s in np.arange(np.ceil(T0 / pas_t) * pas_t, T1 + 1e-6, pas_t):
        o.append(f'<text x="{X(s):.1f}" y="{y_m[1] + 26}" font-size="16" text-anchor="middle" fill="#666">{s:g} s</text>')
    # repères : coupures, drops, bosses
    for (d0, d1, pos, kind, _g) in segs:
        if kind == 'drop' and T0 <= d0 <= T1:
            o.append(f'<line x1="{X(d0):.1f}" x2="{X(d0):.1f}" y1="{y_g[0]}" y2="{y_m[1]}" stroke="#C8A23C" stroke-width="2" stroke-dasharray="6 5"/><text x="{X(d0) + 6:.1f}" y="{y_m[0] + 44}" font-size="16" fill="#8A6A10">drop</text>')
    for (tb, nm) in bosses:
        if T0 <= tb <= T1:
            o.append(f'<line x1="{X(tb):.1f}" x2="{X(tb):.1f}" y1="{y_g[0]}" y2="{y_m[1]}" stroke="#D64545" stroke-width="1.5" stroke-dasharray="3 4"/>'
                     f'<text x="{X(tb) + 6:.1f}" y="{y_g[0] + 44}" font-size="15" fill="#B03030">{nm}</text>')
    for (d0, d1, pos, kind, _g) in segs:
        pass
    for i_, (d0, d1, pos, kind, _g) in enumerate(segs):
        if i_ + 1 < len(segs) and segs[i_ + 1][0] - d1 > 0.05 and T0 <= d1 <= T1:
            c0, c1 = d1, segs[i_ + 1][0]
            o.append(f'<rect x="{X(c0):.1f}" y="{y_g[0]}" width="{X(c1) - X(c0):.1f}" height="{y_m[1] - y_g[0]}" fill="#000" opacity="0.06"/>'
                     f'<text x="{(X(c0) + X(c1)) / 2:.1f}" y="{y_g[1] - 12}" font-size="14" text-anchor="middle" fill="#444">coupure {c1 - c0:.2f} s</text>')
    # panneau 1 : le réglage (ligne pleine ; pas de trait = coupure)
    k = np.arange(0, N, max(1, N // 3000)); pts = []
    for i in k:
        if np.isfinite(gain_db[i]):
            pts.append(f'{X(tt[i]):.1f},{Yg(gain_db[i]):.1f}')
        elif pts:
            o.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#2D6CDF" stroke-width="3"/>'); pts = []
    if pts:
        o.append(f'<polyline points="{" ".join(pts)}" fill="none" stroke="#2D6CDF" stroke-width="3"/>')
    for (d0, d1, pos, kind, _g) in segs:
        pass
    # panneau 2 : voix (gris) et musique (bleu)
    o.append('<polyline points="' + ' '.join(f'{X(a):.1f},{Ym(b):.1f}' for a, b in zip(tv, Mv) if T0 <= a <= T1) + '" fill="none" stroke="#B5B5B5" stroke-width="2"/>')
    o.append('<polyline points="' + ' '.join(f'{X(a):.1f},{Ym(b):.1f}' for a, b in zip(tm, Mm) if T0 <= a <= T1) + '" fill="none" stroke="#2D6CDF" stroke-width="3"/>')
    o.append(f'<g font-size="16"><rect x="{W - mr - 330}" y="{y_m[0] + 10}" width="14" height="4" fill="#2D6CDF"/><text x="{W - mr - 310}" y="{y_m[0] + 18}" fill="#333">musique seule</text>'
             f'<rect x="{W - mr - 180}" y="{y_m[0] + 10}" width="14" height="4" fill="#B5B5B5"/><text x="{W - mr - 160}" y="{y_m[0] + 18}" fill="#333">voix (repère)</text></g>')
    o.append(f'<text x="{ml}" y="{H - 18}" font-size="16" fill="#555">Trait rouge = bosse +2 dB sur un mot crié · trait doré = relance sur le drop (après la coupure) · écart médian voix − musique sur les mots : {np.median(ecart):.1f} dB</text>')
    o.append('</svg>')
    open(path, 'w', encoding='utf-8').write('\n'.join(o))

svg_courbe(base + '_courbe_musique.svg')
print(f'✅ Mix : {If:.1f} LUFS, crête {Pf:.1f} dBTP (loudnorm {m2["normalization_type"]}, une seule fois, gain {20 * np.log10(Gf):+.2f} dB)')
print(f'   Voix : seuil de compression {seuil:.1f} dBFS, ratio 3:1 · musique : gain fixe {20 * np.log10(G):+.1f} dB (référence du morceau {Iref:.1f} LUFS)')
print(f'   Réglage de la musique : {np.unique(np.round(plat, 2)).size} valeurs ; hors bosses = {np.round(plat[env[np.isfinite(gain_db)] == 0], 3).min():+.3f} → {np.round(plat[env[np.isfinite(gain_db)] == 0], 3).max():+.3f} dB')
print(f'   Écart voix − musique (sur les mots) : médiane {np.median(ecart):.1f} dB, 10 % les plus bas {np.percentile(ecart, 10):.1f} dB')
for (d0, d1, pos, kind, _g) in segs:
    print(f'   musique {kind:6s} {d0:7.3f} → {d1:7.3f} s  (morceau à partir de {pos:.3f} s)')
for (tb, _) in bosses:
    print(f'   bosse +2 dB à {tb:.3f} s')
print(f'   → {os.path.relpath(sortie, RACINE)} + {os.path.relpath(base, RACINE)}_pistes/ + {os.path.relpath(base, RACINE)}_courbe_musique.svg')
