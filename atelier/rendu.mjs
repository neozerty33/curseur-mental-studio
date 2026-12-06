// ═══════════════════════════════════════════════════════════════════════════
//  LE RENDU : l'ordinateur « photographie » chaque image de ta vidéo, une par une.
//
//  npm run rendu -- <nom>                  → toutes les images, puis un aperçu muet
//  npm run rendu -- <nom> --images 2,15,40 → juste quelques images de contrôle (aux secondes données)
//  npm run rendu -- <nom> --de 10 --a 20   → seulement un morceau (de 10 s à 20 s)
//
//  Chaque image est dessinée dans une page neuve : c'est plus lent que le rendu
//  « vidéo » de Remotion, mais il n'y a jamais d'image ratée ou de scintillement.
//  Si le rendu s'arrête (coupure, ordinateur en veille), relance la même commande :
//  il reprend là où il s'était arrêté.
// ═══════════════════════════════════════════════════════════════════════════
import path from 'node:path';
import fs from 'node:fs';
import os from 'node:os';
import {spawn, spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const ICI = fileURLToPath(import.meta.url);
const RACINE = path.resolve(path.dirname(ICI), '..');
// Optionnel : un navigateur déjà installé (sinon Remotion télécharge le sien tout seul la 1re fois)
const browserExecutable = process.env.NAVIGATEUR || null;

const args = process.argv.slice(2);
const opt = (nom, defaut) => { const i = args.indexOf(nom); return i >= 0 ? args[i + 1] : defaut; };
const nom = args.find((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));
if (!nom) {
  console.error('❌ Dis-moi quelle vidéo rendre. Exemple : npm run rendu -- exemple');
  process.exit(1);
}
const medias = path.join(RACINE, 'medias', nom);

// ─── Le « travailleur » : un des processus qui dessinent les images en parallèle ───
if (args.includes('--travailleur')) {
  const {renderStill, selectComposition, openBrowser} = await import('@remotion/renderer');
  const serveUrl = opt('--serve');
  const [a, b] = opt('--plage').split('-').map(Number);
  const pas = Number(opt('--pas', 1)), dec = Number(opt('--decalage', 0));
  const dossier = opt('--dossier');
  const browser = await openBrowser('chrome', {browserExecutable});
  const composition = await selectComposition({serveUrl, id: nom, browserExecutable, puppeteerInstance: browser});
  for (let f = a + dec; f <= b; f += pas) {
    const sortie = path.join(dossier, `f${String(f).padStart(5, '0')}.jpg`);
    if (fs.existsSync(sortie)) continue; // déjà faite : on reprend après
    await renderStill({composition, serveUrl, output: sortie + '.tmp.jpg', frame: f, browserExecutable,
      puppeteerInstance: browser, imageFormat: 'jpeg', jpegQuality: 96});
    fs.renameSync(sortie + '.tmp.jpg', sortie);
    process.stdout.write('.');
  }
  await browser.close({silent: true});
  process.exit(0);
}

// ─── Le chef d'atelier : prépare le projet, lance les travailleurs, assemble ───
const {bundle} = await import('@remotion/bundler');
const {selectComposition, renderStill} = await import('@remotion/renderer');
console.log('📦 Préparation du projet (30 s environ)…');
const serveUrl = await bundle({entryPoint: path.join(RACINE, 'src/index.ts')});
const composition = await selectComposition({serveUrl, id: nom, browserExecutable}).catch(() => {
  console.error(`❌ Aucune vidéo « ${nom} » dans src/Root.tsx. Vérifie l'orthographe.`);
  process.exit(1);
});
const fps = composition.fps, total = composition.durationInFrames;

// Mode « images de contrôle »
const images = opt('--images');
if (images) {
  const dossier = path.join(medias, 'controle');
  fs.mkdirSync(dossier, {recursive: true});
  for (const s of images.split(',').map(Number)) {
    const f = Math.min(total - 1, Math.round(s * fps));
    const sortie = path.join(dossier, `controle_${s.toFixed(1).padStart(5, '0')}s.jpg`);
    await renderStill({composition, serveUrl, output: sortie, frame: f, browserExecutable, imageFormat: 'jpeg', jpegQuality: 92, scale: 0.5});
    console.log('🖼️ ', path.relative(RACINE, sortie));
  }
  process.exit(0);
}

// Mode « rendu complet » (ou d'un morceau)
const a = Math.max(0, Math.round(Number(opt('--de', 0)) * fps));
const b = Math.min(total - 1, opt('--a') ? Math.round(Number(opt('--a')) * fps) : total - 1);
const dossier = path.join(medias, 'images');
fs.mkdirSync(dossier, {recursive: true});
const n = Number(opt('--travailleurs', Math.max(1, Math.min(6, Math.floor(os.cpus().length / 2) || 1))));
const aFaire = b - a + 1;
console.log(`🎞️  ${aFaire} images à dessiner (${(aFaire / fps).toFixed(1)} s de vidéo), ${n} travailleurs en parallèle.`);
console.log('   Tu peux aller boire un café ☕ (compte 1 à 3 min par seconde de vidéo).');
const t0 = Date.now();
const compte = () => fs.readdirSync(dossier).filter((f) => /^f\d{5}\.jpg$/.test(f) && Number(f.slice(1, 6)) >= a && Number(f.slice(1, 6)) <= b).length;
const minuteur = setInterval(() => {
  const fait = compte(), ecoule = (Date.now() - t0) / 1000;
  const reste = fait > 0 ? (ecoule / fait) * (aFaire - fait) : 0;
  console.log(`   ${fait}/${aFaire} images (${((100 * fait) / aFaire).toFixed(0)} %)${fait ? ` · encore ~${Math.ceil(reste / 60)} min` : ''}`);
}, 30000);
await Promise.all([...Array(n)].map((_, k) => new Promise((ok, ko) => {
  const p = spawn(process.execPath, [ICI, nom, '--travailleur', '--serve', serveUrl, '--plage', `${a}-${b}`,
    '--pas', String(n), '--decalage', String(k), '--dossier', dossier], {stdio: ['ignore', 'ignore', 'inherit']});
  p.on('exit', (code) => (code === 0 ? ok() : ko(new Error(`le travailleur ${k + 1} s'est arrêté (code ${code})`))));
}))).catch((e) => { clearInterval(minuteur); console.error('❌', e.message, '→ relance la même commande pour reprendre.'); process.exit(1); });
clearInterval(minuteur);
const fait = compte();
if (fait < aFaire) { console.error(`❌ Il manque ${aFaire - fait} images. Relance la même commande pour les finir.`); process.exit(1); }
console.log(`✅ ${fait} images en ${((Date.now() - t0) / 60000).toFixed(1)} min.`);

// Aperçu muet rapide (la version finale, en haute qualité et avec le son, c'est « npm run export »)
const apercu = path.join(medias, 'apercu_muet.mp4');
const r = spawnSync('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-start_number', String(a),
  '-i', path.join(dossier, 'f%05d.jpg'), '-frames:v', String(aFaire), '-c:v', 'libx264', '-preset', 'veryfast',
  '-crf', '20', '-pix_fmt', 'yuv420p', apercu], {stdio: 'inherit'});
if (r.status !== 0) { console.error('❌ FFmpeg n\'a pas pu assembler l\'aperçu. Est-il bien installé ? (tape : ffmpeg -version)'); process.exit(1); }
console.log('🎬 Aperçu :', path.relative(RACINE, apercu));
