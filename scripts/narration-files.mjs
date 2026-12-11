export function narrationFiles(course) {
  return [...new Set(Object.values(course.unitNarration ?? {}).flatMap(prompts =>
    Object.values(prompts).flatMap(clips => Object.values(clips))))];
}
