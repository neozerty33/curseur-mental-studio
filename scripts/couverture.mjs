// rendu des images de couverture en PNG pleine résolution : IDS=id1,id2 OUT=dossier node scripts/couverture.mjs
import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const serve = await bundle({entryPoint: path.resolve('src/index.ts')});
for (const id of process.env.IDS.split(',')) {
  const comp = await selectComposition({serveUrl: serve, id});
  await renderStill({composition: comp, serveUrl: serve, frame: 0, output: `${process.env.OUT}/${id}.png`, imageFormat: 'png', scale: 1});
  console.log('ok', id);
}
