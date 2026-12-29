import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { courses } from '../src/curriculum/catalogue.js';
import { validateCatalogue } from '../src/curriculum/validate.js';
import { activityTypes } from '../src/features/lesson/activities/index.js';
import { copyPublicFiles, includeTracingAudio, narrationFiles } from './narration-files.mjs';

validateCatalogue(courses, activityTypes);

const narratedAudio = courses.flatMap(narrationFiles);
import {coinFiles} from '../src/features/lesson/activities/coin-pictures.js';
const publicFiles = [
  ...coinFiles,
  'nunito-600.ttf', 'nunito-800.ttf', 'nunito-900.ttf', 'Nunito-OFL.txt',
  'index.html', 'style.css', 'app.webmanifest', 'icon-192.png', 'icon-512.png',
  ...narratedAudio,
];
const projectUrl = process.env.SUPABASE_URL || '';
const projectKey = process.env.SUPABASE_PUBLISHABLE_KEY || '';
if (Boolean(projectUrl) !== Boolean(projectKey)) {
  throw new Error('Set both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY.');
}
if (projectUrl && (new URL(projectUrl).protocol !== 'https:' || !projectKey.startsWith('sb_publishable_'))) {
  throw new Error('Use an HTTPS Supabase project URL and a publishable key.');
}
const cloudBuild = process.env.VERCEL === '1';
if (cloudBuild && !projectUrl) throw new Error('Add the Supabase URL and publishable key in Vercel.');

await copyPublicFiles(publicFiles, file => `dist/${file}`);
await build({
  entryPoints: ['src/app.js'],
  outfile: 'dist/app.js',
  bundle: true,
  format: 'esm',
  target: ['es2022'],
  define: {
    'process.env.SUPABASE_URL': JSON.stringify(projectUrl),
    'process.env.SUPABASE_PUBLISHABLE_KEY': JSON.stringify(projectKey),
  },
});
const worker = includeTracingAudio(await readFile('src/sw.js', 'utf8'), courses);
const hash = createHash('sha256').update(worker);
for (const file of [...publicFiles, 'app.js']) hash.update(await readFile(`dist/${file}`));
await writeFile('dist/sw.js', worker.replace('/*__COIN_FILES__*/ []', JSON.stringify(coinFiles.map(name=>'./'+name))).replace('__BUILD_HASH__', hash.digest('hex').slice(0, 16))
  .replace('/*__NARRATION_ASSETS__*/ []', JSON.stringify(narratedAudio.map(name => './' + name))));

if (process.argv.includes('--serve')) {
  const { createServer } = await import('node:http');
  const types = {
    ttf: 'font/ttf', txt: 'text/plain', html: 'text/html', js: 'text/javascript', css: 'text/css',
    png: 'image/png', m4a: 'audio/mp4', webmanifest: 'application/manifest+json',
  };
  const allowed = new Set([...publicFiles, 'app.js', 'sw.js']);
  createServer(async (request, response) => {
    const path = new URL(request.url, 'http://localhost').pathname;
    const file = path === '/' ? 'index.html' : path.slice(1);
    if (!allowed.has(file)) {
      response.writeHead(404).end();
      return;
    }
    response.writeHead(200, {
      'Content-Type': types[file.split('.').at(-1)],
      'Cache-Control': 'no-store',
    }).end(await readFile(`dist/${file}`));
  }).listen(4173, 'localhost', () => console.log('Learning App: http://localhost:4173'));
}
