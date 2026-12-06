export function validateCourse(course, activityTypes) {
  const unitPositions = new Map();
  const lessonIds = new Set();
  let previousUnit = -1;

  for (const [position, unit] of course.units.entries()) {
    if (unitPositions.has(unit.id)) throw new Error(`${course.id}: duplicate unit ${unit.id}`);
    unitPositions.set(unit.id, position);
  }

  for (const lesson of course.lessons) {
    const unit = lesson.id.split('-')[0];
    const position = unitPositions.get(unit);
    if (lessonIds.has(lesson.id)) throw new Error(`${course.id}: duplicate lesson ${lesson.id}`);
    if (position === undefined || position < previousUnit) throw new Error(`${lesson.id}: lesson is outside its unit or out of order`);
    if (!activityTypes.has(lesson.type)) throw new Error(`${lesson.id}: unknown activity type ${lesson.type}`);
    for (const stage of ['guided', 'check', 'retry']) {
      if (!Array.isArray(lesson[stage]) || !lesson[stage].length) {
        throw new Error(`${lesson.id}: missing ${stage} activities`);
      }
    }
    lessonIds.add(lesson.id);
    previousUnit = position;
  }
}
