// Lance un script Python de l'atelier avec le bon Python, quel que soit ton ordinateur.
// Priorité au Python du kit (.venv, créé par l'installateur), sinon celui de l'ordinateur
// (« py » ou « python » sur Windows, « python3 » sur Mac et Linux). Utilisé par les commandes « npm run … ».
import fs from 'node:fs';
import {spawnSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const ici = path.dirname(fileURLToPath(import.meta.url));
const racine = path.join(ici, '..');
const [script, ...args] = process.argv.slice(2);
const win = process.platform === 'win32';
const venv = path.join(racine, '.venv', win ? 'Scripts' : 'bin', win ? 'python.exe' : 'python3');
const candidats = [...(fs.existsSync(venv) ? [venv] : []), ...(win ? ['py', 'python', 'python3'] : ['python3', 'python'])];
for (const py of candidats) {
  const r = spawnSync(py, [path.join(ici, script), ...args], {stdio: 'inherit', env: {...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1'}});
  if (r.error && r.error.code === 'ENOENT') continue;
  if (win && r.status === 9009) continue; // le faux « python » de Windows (raccourci vers le Microsoft Store)
  process.exit(r.status ?? 1);
}
console.error('❌ Python est introuvable. Double-clique sur INSTALLER-WINDOWS.bat (ou INSTALLER-MAC.command), ou demande à Claude : « Installe tout ce qu\'il faut pour le kit. »');
process.exit(1);
