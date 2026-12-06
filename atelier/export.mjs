// ═══════════════════════════════════════════════════════════════════════════
//  L'EXPORT : assemble les images du rendu + le mix en une vidéo MP4 haute qualité, prête pour TikTok.
//
//  npm run export -- <nom>
//
//  Réglages (ceux de la série) : H.264 « slow », qualité 15, 22 Mb/s maximum, 1080 × 1920, 60 images/s,
//  son AAC 320 kb/s, lecture rapide sur le web (+faststart).
//  Résultat : medias/<nom>/finale.mp4 (et finale_sans_musique.mp4 si tu as une musique).
//  Marche pareil sur Windows, Mac et Linux (il faut juste FFmpeg, installé par l'installateur du kit).
// ═══════════════════════════════════════════════════════════════════════════
import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const nom = process.argv[2];
const stop = (msg) => { console.error('❌ ' + msg); process.exit(1); };
if (!nom) stop('Dis-moi quelle vidéo exporter. Exemple : npm run export -- exemple');
const M = path.join(racine, 'medias', nom);
const images = path.join(M, 'images');
if (!fs.existsSync(images)) stop(`Pas d'images dans medias/${nom}/images : lance d'abord « npm run rendu -- ${nom} ».`);
const mix = path.join(M, 'mix.wav');
if (!fs.existsSync(mix)) stop(`Pas de son (medias/${nom}/mix.wav) : lance d'abord « npm run mix -- ${nom} ».`);

const run = (cmd, args, show = false) => {
  const r = spawnSync(cmd, args, {encoding: 'utf8', stdio: show ? ['ignore', 'inherit', 'inherit'] : 'pipe'});
  if (r.error && r.error.code === 'ENOENT') stop(`${cmd} est introuvable. Demande à Claude : « Installe FFmpeg sur mon ordinateur. »`);
  if (r.status !== 0) stop(`${cmd} a échoué.\n${r.stderr || ''}`);
  return (r.stdout || '').trim();
};

const n = fs.readdirSync(images).filter((f) => /^f\d{5}\.jpg$/.test(f)).length;
const duree = parseFloat(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', mix]));
const attendu = Math.round(duree * 60);
if (n !== attendu) stop(`Il y a ${n} images au lieu de ${attendu}. Relance « npm run rendu -- ${nom} » pour finir le rendu.`);

console.log(`🎞️  Encodage de ${n} images en haute qualité (quelques minutes)…`);
const hq = path.join(M, '_video_hq.mp4');
run('ffmpeg', ['-v', 'error', '-stats', '-y', '-framerate', '60', '-start_number', '0', '-i', path.join(images, 'f%05d.jpg'), '-frames:v', String(n),
  '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-maxrate', '22M', '-bufsize', '44M', '-profile:v', 'high', '-level', '4.2', '-pix_fmt', 'yuv420p', '-r', '60', '-an', hq], true);
for (const [a, o] of [['mix.wav', 'finale.mp4'], ['mix_sans_musique.wav', 'finale_sans_musique.mp4']]) {
  const A = path.join(M, a);
  if (!fs.existsSync(A)) continue;
  run('ffmpeg', ['-v', 'error', '-y', '-i', hq, '-i', A, '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '320k', '-ar', '48000', '-shortest', '-movflags', '+faststart', path.join(M, o)]);
  console.log(`✅ medias/${nom}/${o}`);
}
fs.rmSync(hq, {force: true});
console.log(`👉 Dernier contrôle :  npm run verifier -- ${nom}`);
