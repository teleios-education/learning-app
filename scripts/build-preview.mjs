import { createHash } from 'node:crypto';
import { copyFile, readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { courses } from '../src/curriculum/catalogue.js';
import { validateCatalogue } from '../src/curriculum/validate.js';
import { activityTypes } from '../src/features/lesson/activities/index.js';
import { copyPublicFiles, includeTracingAudio, narrationFiles } from './narration-files.mjs';

validateCatalogue(courses, activityTypes);
const directory = resolve(process.argv[2]);
const output = name => resolve(directory, name);

const narratedAudio = courses.flatMap(narrationFiles);
import {coinFiles} from '../src/features/lesson/activities/coin-pictures.js';
const publicFiles = [
  ...coinFiles,
  'nunito-600.ttf', 'nunito-800.ttf', 'nunito-900.ttf', 'Nunito-OFL.txt',
  'style.css', 'app.webmanifest', 'icon-192.png', 'icon-512.png', ...narratedAudio];
await copyPublicFiles(publicFiles, output);
await copyFile('scripts/preview-server.py', output('server.py'));
const html = await readFile('src/index.html', 'utf8');
await writeFile(output('index.html'), html
  .replace('Grown-up’s email', 'Grown-up’s username')
  .replace('for="account-email"', 'for="account-username"')
  .replace('id="account-email" type="email" autocomplete="email"', 'id="account-username" type="text" autocomplete="username"')
  .replace('id="forgot-password">', 'id="forgot-password" hidden>')
  .replace('id="resend-confirmation">', 'id="resend-confirmation" hidden>'));

await build({
  entryPoints: ['src/local-preview.js'],
  outfile: output('app.js'),
  bundle: true,
  format: 'iife',
  target: ['es2022'],
});

const catalogue = Object.fromEntries(courses.map(course => [course.id, {
  lessons: course.lessons.map(lesson => lesson.id), quizzes: course.quizzes?.map(quiz => quiz.id) ?? [],
  narration: narrationFiles(course),
}]));
await writeFile(output('catalogue.json'), JSON.stringify(catalogue) + '\n');

const assets = ['index.html', 'app.js', ...publicFiles];
const worker = includeTracingAudio(await readFile('src/sw.js', 'utf8'), courses);
const hash = createHash('sha256').update(worker);
for (const name of assets) hash.update(await readFile(output(name)));
await writeFile(output('sw.js'), worker.replace('/*__COIN_FILES__*/ []', JSON.stringify(coinFiles.map(name=>'./'+name))).replace('__BUILD_HASH__', hash.digest('hex').slice(0, 16))
  .replace('/*__NARRATION_ASSETS__*/ []', JSON.stringify(narratedAudio.map(name => './' + name))));
