# ═══════════════════════════════════════════════════════════════════════════
#  L'ANALYSE D'UNE VIDÉO DE RÉFÉRENCE : décortique une vidéo qui te plaît.
#
#  npm run analyse -- chemin/vers/reference.mp4
#
#  Résultat dans analyse/<nom de la vidéo>/ :
#   planche_01.jpg…  les images de la vidéo, 5 par seconde, en grilles (avec l'heure sur chaque image)
#   rapport.md        durée, coupes, moments de mouvement (début, durée, type de courbe), couleurs dominantes
#   mouvement.svg     la courbe du mouvement image par image (les pics = la caméra ou un objet bouge vite)
#   couleurs.svg      la palette de la vidéo, avec les codes couleur
# ═══════════════════════════════════════════════════════════════════════════
import json, os, re, subprocess, sys
import numpy as np
from commun import RACINE

if len(sys.argv) < 2 or not os.path.isfile(sys.argv[1]):
    sys.exit('❌ Indique le chemin de la vidéo. Exemple :  npm run analyse -- reference.mp4')
src = os.path.abspath(sys.argv[1])
nom = re.sub(r'[^a-zA-Z0-9-]+', '-', os.path.splitext(os.path.basename(src))[0]).strip('-').lower() or 'reference'
out = os.path.join(RACINE, 'analyse', nom)
os.makedirs(out, exist_ok=True)

info = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,r_frame_rate:format=duration', '-of', 'json', src], capture_output=True, text=True).stdout)
W, H = info['streams'][0]['width'], info['streams'][0]['height']
num, den = map(int, info['streams'][0]['r_frame_rate'].split('/'))
fps = num / den
duree = float(info['format']['duration'])
print(f'🎞️  {os.path.basename(src)} : {W} × {H}, {fps:.0f} images/s, {duree:.1f} s')

# 1. les planches : 5 images par seconde, 6 × 5 par planche (6 secondes par planche), l'heure écrite dessus
print('🖼️  Planches contact…')
for f in os.listdir(out):
    if f.startswith('planche_'):
        os.remove(os.path.join(out, f))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf',
                "fps=5,scale=216:-2,drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=16:fontcolor=white:box=1:boxcolor=black@0.6,tile=6x5:padding=4:color=0x333333",
                '-q:v', '3', os.path.join(out, 'planche_%02d.jpg')], check=True)

# 2. le mouvement : on compare chaque image à la précédente (en petit, en niveaux de gris)
print('📈 Mesure du mouvement…')
w, h = 90, 160
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f'scale={w}:{h},format=gray', '-f', 'rawvideo', '-'], capture_output=True)
img = np.frombuffer(r.stdout, np.uint8).reshape(-1, h, w).astype(np.float32)
diff = np.abs(np.diff(img, axis=0)).mean(axis=(1, 2))
diff = np.concatenate([[0], diff])
t = np.arange(len(diff)) / fps
# les coupes : un saut énorme sur UNE image, sans mouvement autour
seuil_coupe = max(25.0, float(np.percentile(diff, 99.5)))
coupes = [i for i in range(1, len(diff) - 1) if diff[i] > seuil_coupe and diff[i] > 3 * max(diff[i - 1], diff[i + 1], 1)]
# les mouvements : des « bosses » au-dessus du bruit de fond
fond = float(np.median(diff)); seuil = fond + 2.5 * float(np.median(np.abs(diff - fond))) + 1.0
mouvements, i = [], 0
while i < len(diff):
    if diff[i] > seuil and i not in coupes:
        j = i
        while j < len(diff) and diff[j] > seuil * 0.7:
            j += 1
        seg = diff[i:j]
        if j - i >= 3:
            pic = int(np.argmax(seg))
            forme = 'fouet (part fort, freine)' if pic < len(seg) * 0.35 else 'doux (lent-rapide-lent)' if pic < len(seg) * 0.65 else 'accélère jusqu\'au bout'
            mouvements.append((i / fps, (j - i) / fps, forme, float(seg.max())))
        i = j
    else:
        i += 1

# 3. la courbe en SVG
L, HH = 1600, 300
mx = float(diff.max()) or 1
pts = ' '.join(f'{L * k / max(1, len(diff) - 1):.1f},{HH - 20 - (HH - 40) * d / mx:.1f}' for k, d in enumerate(diff))
reperes = ''.join(f'<line x1="{L * s / duree:.1f}" y1="0" x2="{L * s / duree:.1f}" y2="{HH}" stroke="#333" />'
                  f'<text x="{L * s / duree + 3:.1f}" y="{HH - 4}" fill="#888" font-size="12" font-family="monospace">{s}s</text>' for s in range(0, int(duree) + 1, 5))
cps = ''.join(f'<line x1="{L * c / fps / duree:.1f}" y1="0" x2="{L * c / fps / duree:.1f}" y2="{HH}" stroke="#FF5A5A" stroke-dasharray="4 4" />' for c in coupes)
open(os.path.join(out, 'mouvement.svg'), 'w').write(
    f'<svg xmlns="http://www.w3.org/2000/svg" width="{L}" height="{HH}" viewBox="0 0 {L} {HH}"><rect width="100%" height="100%" fill="#020202"/>{reperes}{cps}'
    f'<polyline points="{pts}" fill="none" stroke="#FFE3A3" stroke-width="1.5"/></svg>')

# 4. les couleurs dominantes (moyenne de 40 images, regroupées en 8 familles)
print('🎨 Couleurs dominantes…')
pas = max(1, int(len(diff) / 40))
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', src, '-vf', f"select='not(mod(n\\,{pas}))',scale=60:106", '-vsync', 'vfr', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True)
px = np.frombuffer(r.stdout, np.uint8).reshape(-1, 3).astype(np.float32)
rng = np.random.default_rng(0)
sombre = float((px.max(1) < 40).mean())  # la part de fond très sombre
px = px[px.max(1) >= 40] if (px.max(1) >= 40).sum() > 500 else px  # la palette : les couleurs visibles (hors fond)
px = px[rng.choice(len(px), min(len(px), 60000), replace=False)]
centres = px[rng.choice(len(px), 8, replace=False)]
for _ in range(15):
    lab = np.argmin(((px[:, None, :] - centres[None]) ** 2).sum(2), 1)
    centres = np.array([px[lab == k].mean(0) if (lab == k).any() else centres[k] for k in range(8)])
parts = np.bincount(lab, minlength=8) / len(lab)
ordre = np.argsort(-parts)
pal = [('#%02X%02X%02X' % tuple(int(v) for v in centres[k]), float(parts[k])) for k in ordre]
sw = ''.join(f'<rect x="{k * 200}" y="0" width="200" height="140" fill="{c}"/><text x="{k * 200 + 10}" y="170" fill="#FFF" font-size="20" font-family="monospace">{c}</text>'
             f'<text x="{k * 200 + 10}" y="196" fill="#888" font-size="16" font-family="monospace">{100 * p:.0f} %</text>' for k, (c, p) in enumerate(pal))
open(os.path.join(out, 'couleurs.svg'), 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="210"><rect width="100%" height="100%" fill="#020202"/>{sw}</svg>')

# 5. le rapport
nb_pl = len([f for f in os.listdir(out) if f.startswith('planche_')])
with open(os.path.join(out, 'rapport.md'), 'w', encoding='utf-8') as f:
    f.write(f'# Analyse de « {os.path.basename(src)} »\n\n')
    f.write(f'- Format : {W} × {H}, {fps:.0f} images/s, {duree:.1f} s\n')
    f.write(f'- Planches : {nb_pl} (planche_01.jpg… : 5 images par seconde, 6 secondes par planche)\n')
    f.write(f'- Changements brusques (une coupe, ou un flash) : {len(coupes)}' + (' → à ' + ', '.join(f'{c / fps:.2f} s' for c in coupes[:40]) if coupes else ' → aucun : un plan-séquence') + '\n')
    f.write(f'- Rythme : {len(mouvements)} mouvements rapides, soit un toutes les {duree / max(1, len(mouvements)):.1f} s\n\n')
    f.write('## Les mouvements rapides (caméra ou gros objet)\n\n| Début | Durée | Courbe probable | Force |\n|---|---|---|---|\n')
    for s, d, forme, force in mouvements[:80]:
        f.write(f'| {s:.2f} s | {d:.2f} s | {forme} | {force:.0f} |\n')
    f.write(f'\n## Les couleurs\n\nFond très sombre (presque noir) : {100 * sombre:.0f} % de l\'image.\n\nLes couleurs visibles, de la plus présente à la plus rare :\n\n| Couleur | Part des couleurs visibles |\n|---|---|\n')
    for c, p in pal:
        f.write(f'| `{c}` | {100 * p:.0f} % |\n')
print(f'✅ {nb_pl} planches, {len(coupes)} coupes, {len(mouvements)} mouvements, 8 couleurs → analyse/{nom}/ (ouvre rapport.md)')
