import { copyFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export function narrationFiles(course) {
  return [...new Set(Object.values(course.narration ?? {}).flatMap(clips => Object.values(clips)))];
}

export async function copyPublicFiles(files, output) {
  await Promise.all([...new Set(files.map(name => dirname(output(name))))].map(dir => mkdir(dir, { recursive: true })));
  await Promise.all(files.map(name => copyFile(`src/${name}`, output(name))));
}

// These tracing clips predate the unit-specific recording folders.
export function includeTracingAudio(worker, courses) {
  const { narration } = courses.find(course => course.id === 'grade-1-maths');
  const files = [6, 7, 8, 9].flatMap(n =>
    Object.values(narration[`Start at the green dot and trace the number ${n}.`]));
  return worker.replace('/*__TRACING_AUDIO__*/ []', JSON.stringify(files.map(file => './' + file)));
}
