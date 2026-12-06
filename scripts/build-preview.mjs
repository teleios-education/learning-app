import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { build } from 'esbuild';
import { gradeOneMaths } from '../src/curriculum/grade-1-maths/index.js';
import { validateCourse } from '../src/curriculum/validate.js';
import { activityTypes } from '../src/features/lesson/activities/index.js';

validateCourse(gradeOneMaths, activityTypes);
const directory = resolve(process.argv[2]);
const output = name => resolve(directory, name);
await build({
  entryPoints: ['src/local-preview.js'],
  outfile: output('app.js'),
  bundle: true,
  format: 'iife',
  target: ['es2022'],
});

const catalogue = {
  lessons: gradeOneMaths.lessons.map(lesson => lesson.id),
  quizzes: gradeOneMaths.quizzes.map(quiz => quiz.id),
};
await writeFile(output('catalogue.json'), JSON.stringify(catalogue) + '\n');

const assets = ['index.html', 'style.css', 'app.js', 'app.webmanifest', 'icon-192.png', 'icon-512.png', 'IfeMath.m4a'];
const worker = await readFile('src/sw.js', 'utf8');
const hash = createHash('sha256').update(worker);
for (const name of assets) hash.update(await readFile(output(name)));
await writeFile(output('sw.js'), worker.replace('__BUILD_HASH__', hash.digest('hex').slice(0, 16)));
