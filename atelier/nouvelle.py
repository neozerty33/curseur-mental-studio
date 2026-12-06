# ═══════════════════════════════════════════════════════════════════════════
#  NOUVELLE VIDÉO : crée le dossier d'une nouvelle vidéo, prêt à remplir.
#
#  npm run nouvelle -- <nom>          (le nom : en minuscules, sans accent ni espace, ex. « routine-matin »)
#
#  Ça crée src/videos/<nom>/ (blocs.txt, bruitages.txt, musique.txt, Video.tsx, mots.ts)
#  et medias/<nom>/, puis ajoute la vidéo dans src/Root.tsx (pour qu'elle apparaisse dans le Studio).
# ═══════════════════════════════════════════════════════════════════════════
import os, re, subprocess, sys
from commun import RACINE

if len(sys.argv) < 2:
    sys.exit('Indique le nom de ta nouvelle vidéo. Exemple :  npm run nouvelle -- routine-matin')
nom = sys.argv[1]
if not re.fullmatch(r'[a-z0-9][a-z0-9-]*', nom):
    sys.exit(f'❌ « {nom} » : utilise seulement des minuscules sans accent, des chiffres et des tirets (ex. « routine-matin »).')
code = os.path.join(RACINE, 'src', 'videos', nom)
if os.path.exists(code):
    sys.exit(f'❌ La vidéo « {nom} » existe déjà (src/videos/{nom}/). Choisis un autre nom.')
os.makedirs(code); os.makedirs(os.path.join(RACINE, 'medias', nom), exist_ok=True)
composant = 'Video_' + ''.join(m.capitalize() for m in nom.split('-'))
open(os.path.join(code, 'blocs.txt'), 'w', encoding='utf-8').write(
    "// TON TEXTE, découpé en blocs de sous-titres : une ligne = un bloc (ce qui s'affiche en même temps).\n"
    "//   /  = retour à la ligne dans le bloc (3 lignes max)      *mot* = mot doré      #MOT# = mot crié\n"
    "//   [chiffre] = chiffre en cartouche dorée      ~ = espace qui ne se coupe pas : [2~minutes]\n"
    "remplace ce texte / par *ton* texte !\n")
open(os.path.join(code, 'bruitages.txt'), 'w', encoding='utf-8').write(
    "// LES BRUITAGES : une ligne = un son (mode d'emploi en haut de atelier/bruitages.py)\n"
    "// bloc  mot   décalage  son   volume\n"
    "0       ton             pop   -18\n")
open(os.path.join(code, 'musique.txt'), 'w', encoding='utf-8').write(
    "// LA MUSIQUE (facultative) : pose ton fichier dans medias/" + nom + "/musique.mp3\n"
    "// drop = 0 ton            // le mot où tombe le moment fort de la musique (bloc + mot)\n"
    "// drop_musique = 12.4     // la seconde du fichier musique où se trouve ce moment fort\n"
    "volume = 0.27\n")
modele = open(os.path.join(RACINE, 'atelier', 'modele', 'Video.tsx'), encoding='utf-8').read()
modele = (modele.replace('__NOM_MAJ__', nom.upper().replace('-', ' ')).replace('__NOM__', nom)
          .replace('__COMPOSANT__', composant).replace('__SERIE__', 'MA SÉRIE').replace('__PREMIER_MOT__', 'remplace'))
open(os.path.join(code, 'Video.tsx'), 'w', encoding='utf-8').write(modele)
# les mots minutés (provisoires) : le minutage « maquette »
subprocess.run([sys.executable, os.path.join(RACINE, 'atelier', 'sous_titres.py'), nom, '--maquette'], check=True, stdout=subprocess.DEVNULL)
# la vidéo apparaît dans le Studio
pr = os.path.join(RACINE, 'src', 'Root.tsx'); r = open(pr, encoding='utf-8').read()
const = 'DUREE_' + composant.upper()
r = r.replace('// ↑ IMPORTS', f"import {{DUREE as {const}, {composant}}} from './videos/{nom}/Video';\n// ↑ IMPORTS")
r = r.replace('    {/* ↑ VIDÉOS', f'    <Composition id="{nom}" component={{{composant}}} durationInFrames={{Math.round({const} * FPS)}} fps={{FPS}} width={{LARGEUR}} height={{HAUTEUR}} />\n    {{/* ↑ VIDÉOS')
open(pr, 'w', encoding='utf-8').write(r)
print(f'✅ Nouvelle vidéo « {nom} » créée :')
print(f'   src/videos/{nom}/blocs.txt   ← colle ton texte ici (découpé en blocs)')
print(f'   medias/{nom}/                ← pose ta voix ici : voix_source.mp3 (et ta musique : musique.mp3)')
print(f'👉 Ensuite :  npm run maquette -- {nom}   puis   npm run studio')
