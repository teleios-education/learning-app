export function narrationFiles(course) {
  return [...new Set(Object.values(course.unitNarration ?? {}).flatMap(clips => Object.values(clips)))];
}
