import {bundle} from '@remotion/bundler';
import {renderFrames, selectComposition} from '@remotion/renderer';
import path from 'path';
const serve = await bundle({entryPoint: path.resolve('src/index.ts')});
const comp = await selectComposition({serveUrl: serve, id: process.env.ID || 'BoostHook'});
let last = 0;
await renderFrames({composition: comp, serveUrl: serve, outputDir: process.env.OUT, imageFormat: 'jpeg', jpegQuality: 94, concurrency: 3, frameRange: [Number(process.env.F0), Number(process.env.F1)],
  onFrameUpdate: (n) => { if (n - last >= 200) { last = n; console.log('frames', n, '/', comp.durationInFrames); } }, timeoutInMilliseconds: 120000});
console.log('DONE');
