import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const times = process.env.T.split(',').map(Number);
const serve = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl: serve, id: process.env.ID || 'exemple'});
for (const t of times) {
  const frame = Math.min(comp.durationInFrames - 1, Math.round(t * 60));
  await renderStill({composition: comp, serveUrl: serve, frame, output: `${process.env.OUT}/s_${String(frame).padStart(5, '0')}.jpg`, imageFormat: 'jpeg', jpegQuality: 85, scale: Number(process.env.SCALE || 0.5)});
}
console.log('ok');
