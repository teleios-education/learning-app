import { copyFile, mkdir } from 'node:fs/promises';
import { dirname } from 'node:path';

export function narrationFiles(course) {
  return [...new Set(Object.values(course.narration ?? {}).flatMap(clips => Object.values(clips)))];
}

export async function copyPublicFiles(files, output) {
  await Promise.all([...new Set(files.map(name => dirname(output(name))))].map(dir => mkdir(dir, { recursive: true })));
  await Promise.all(files.map(name => copyFile(`src/${name}`, output(name))));
}
